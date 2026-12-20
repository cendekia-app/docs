// Takes the screenshots the docs show, from a running copy of the Cendekia app with its demo data.
//
//   node tools/screens/capture.mjs [--base http://127.0.0.1:5199/] [--only id,id] [--config tools/screens/screens.json]
//
// Each entry of screens.json names the person to sign in as, the page, optional clicks, and what to crop to: the page
// panel, one card (found by a text it holds) or an element. Every shot is taken in light and dark mode and written as
// public/screens/<id>.webp and <id>-dark.webp, which <Shot id="…"> shows by theme. The app's own demo session decides
// the data, so a new app release gives new pictures with no edit here unless a label or a page moved.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const configPath = args.config ?? "tools/screens/screens.json";
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const base = args.base ?? process.env.SCREENS_BASE_URL ?? config.target.base;
const only = args.only ? new Set(args.only.split(",")) : null;
const outDir = path.resolve(config.output ?? "public/screens");
const target = config.target;
fs.mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: process.env.CHROMIUM_ARGS ? process.env.CHROMIUM_ARGS.split(" ") : [],
});
const failures = [];

// Cut the empty page background around the panel, then give it an even margin, so every picture keeps the part that
// matters.
async function tidy(input, margin = 24) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4);
  const corner = at(0, 0);
  if (corner[3] < 255) {
    // A cropped card with rounded corners: fill the corners with the card's own edge colour and keep it as it is.
    const edge = at(Math.min(info.width - 1, 24), Math.floor(info.height / 2));
    return sharp(input).flatten({ background: { r: edge[0], g: edge[1], b: edge[2] } }).png().toBuffer();
  }
  const background = { r: corner[0], g: corner[1], b: corner[2] };
  const trimmed = await sharp(input).trim({ background, threshold: 20 }).toBuffer();
  return sharp(trimmed).extend({ top: margin, bottom: margin, left: margin, right: margin, background }).png().toBuffer();
}

/** Signs in the way the target app's demo mode expects, then opens the route. */
async function open(page, shot, dark) {
  await page.goto(base, { waitUntil: "domcontentloaded" });
  if (target.kind === "preview") {
    await page.evaluate(
      ({ tenant, person, dark }) => {
        localStorage.clear();
        localStorage.setItem("cendekia-demo-account", JSON.stringify({ tenant, person }));
        localStorage.setItem("cendekia-demo-session", "1");
        localStorage.setItem("cendekia-theme", dark ? "dark" : "light");
        localStorage.setItem("cendekia-sidebar", "1");
      },
      { tenant: target.tenant, person: shot.as, dark },
    );
    await page.evaluate((r) => (window.location.hash = r), shot.route);
    await page.reload({ waitUntil: "networkidle" });
  } else if (target.kind === "platform") {
    // The platform web app in mock mode (VITE_API_MOCK=true) picks its demo persona from ?persona=.
    const url = new URL(shot.route.replace(/^\//, ""), base);
    url.searchParams.set("persona", shot.as);
    await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
    await page.goto(url.toString(), { waitUntil: "networkidle" });
  } else throw new Error(`unknown target kind ${target.kind}`);
  await sleep(target.settle ?? 1200);
  await hideDemoHints(page);
}

/** Hides demo-only hints (such as the sample PIN) so they never reach the docs. */
async function hideDemoHints(page) {
  const hints = target.hideText ?? [];
  if (!hints.length) return;
  await page.evaluate((hints) => {
    for (const el of document.querySelectorAll("p, span, div")) {
      if (el.children.length === 0 && hints.some((h) => el.textContent.trim().startsWith(h))) el.style.visibility = "hidden";
    }
  }, hints);
}

async function act(page, step) {
  if (step.clickText) {
    const el = page.getByText(step.clickText, { exact: step.exact ?? false }).first();
    await el.click({ timeout: 5000 });
  }
  if (step.clickRole) await page.getByRole(step.clickRole[0], { name: step.clickRole[1] }).first().click({ timeout: 5000 });
  if (step.click) await page.locator(step.click).first().click({ timeout: 5000 });
  if (step.fill) await page.locator(step.fill[0]).first().fill(step.fill[1]);
  if (step.press) await page.keyboard.press(step.press);
  if (step.type) await page.keyboard.type(step.type, { delay: 40 });
  await sleep(step.wait ?? 700);
}

/** The box to keep: a selector, the card around a text, or the page panel. */
async function region(page, shot) {
  const crop = shot.crop ?? { panel: true };
  if (crop.selector) {
    const loc = page.locator(crop.selector);
    return (crop.last ? loc.last() : loc.first()).boundingBox();
  }
  if (crop.text) {
    return page.evaluate(({ text, minWidth }) => {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = null;
      while (walk.nextNode()) {
        const t = walk.currentNode.textContent.trim();
        const el = walk.currentNode.parentElement;
        if (t === text && el.offsetParent) { node = el; break; }
      }
      if (!node) return null;
      let el = node;
      while (el.parentElement && el !== document.body) {
        const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        if (r >= 12 && el.getBoundingClientRect().width >= minWidth) break;
        el = el.parentElement;
      }
      el.scrollIntoView({ block: "center" });
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    }, { text: crop.text, minWidth: crop.minWidth ?? 280 });
  }
  if (crop.full) return null;
  return page.locator(target.panel ?? "main").first().boundingBox();
}

for (const shot of config.shots) {
  if (only && !only.has(shot.id)) continue;
  for (const dark of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: shot.width ?? 1440, height: shot.height ?? 960 },
      deviceScaleFactor: 2,
      colorScheme: dark ? "dark" : "light",
    });
    try {
      await open(page, shot, dark);
      for (const step of shot.steps ?? []) await act(page, step);
      await hideDemoHints(page);
      const box = await region(page, shot);
      if (shot.crop && !shot.crop.full && !box) throw new Error("crop target not found");
      const pad = shot.crop?.pad ?? 0;
      const clip = box && {
        x: Math.max(0, box.x - pad),
        y: Math.max(0, box.y - pad),
        width: box.width + pad * 2,
        height: Math.min(box.height + pad * 2, (shot.height ?? 960) - Math.max(0, box.y - pad)),
      };
      const png = await page.screenshot({ clip: clip ?? undefined });
      const file = path.join(outDir, `${shot.id}${dark ? "-dark" : ""}.webp`);
      await sharp(await tidy(png)).resize({ width: Math.min(1600, Math.round((clip?.width ?? shot.width ?? 1440) * 2)), withoutEnlargement: true }).webp({ quality: 82 }).toFile(file);
      console.log(`ok   ${path.basename(file)}`);
    } catch (e) {
      failures.push(`${shot.id}${dark ? " (dark)" : ""}: ${e.message.split("\n")[0]}`);
      console.error(`fail ${shot.id}${dark ? " (dark)" : ""}: ${e.message.split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
}
await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} screenshot(s) failed. A label or page probably changed in this app release:`);
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}
