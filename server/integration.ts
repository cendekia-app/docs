import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const CLIENT_UI = `
(function () {
  var SVG = "http://www.w3.org/2000/svg";
  var INSET = 12;
  var TURN = 5;
  var raf = 0;
  var list = null;
  var svg = null;
  var base = null;
  var lit = null;
  var clip = null;
  var ro = new ResizeObserver(schedule);
  var mo = new MutationObserver(schedule);

  function mount(ul) {
    list = ul;
    svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "cd-rail");
    svg.setAttribute("aria-hidden", "true");
    var cid = "cd-rail-clip";
    svg.innerHTML =
      '<defs><clipPath id="' +
      cid +
      '"><rect x="-4" width="24" /></clipPath></defs><path class="cd-rail-base" /><path class="cd-rail-lit" clip-path="url(#' +
      cid +
      ')" />';
    base = svg.querySelector(".cd-rail-base");
    lit = svg.querySelector(".cd-rail-lit");
    clip = svg.querySelector("rect");
    ul.prepend(svg);
    ro.observe(ul);
    mo.observe(ul, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current", "class"] });
  }

  function draw() {
    var ul = document.querySelector("[data-blume-toc] blume-toc ul");
    if (ul !== list || (ul && !ul.querySelector(".cd-rail"))) {
      if (svg) svg.remove();
      ro.disconnect();
      mo.disconnect();
      svg = null;
      list = null;
      if (ul) mount(ul);
    }
    if (!list || !svg) return;
    var links = [].slice.call(list.querySelectorAll("li > a"));
    if (!links.length) return;
    var listRect = list.getBoundingClientRect();
    if (!listRect.height) return;
    var top0 = listRect.top - list.scrollTop;
    var rows = links.map(function (a) {
      var r = a.getBoundingClientRect();
      var li = a.closest("li");
      var depth = Number((li && li.getAttribute("data-depth")) || 2);
      return {
        x: depth >= 3 ? INSET + 0.5 : 0.5,
        top: r.top - top0,
        bottom: r.bottom - top0,
        on: a.getAttribute("aria-current") === "location",
      };
    });
    var d = "M" + rows[0].x + " " + rows[0].top;
    rows.forEach(function (row, i) {
      var next = rows[i + 1];
      if (!next) {
        d += "V" + row.bottom;
        return;
      }
      if (next.x === row.x) return;
      d += "V" + (row.bottom - TURN) + "L" + next.x + " " + (next.top + TURN);
    });
    base.setAttribute("d", d);
    lit.setAttribute("d", d);
    var h = rows[rows.length - 1].bottom;
    svg.setAttribute("height", String(h));
    svg.setAttribute("viewBox", "0 0 " + (INSET + 2) + " " + h);
    svg.setAttribute("width", String(INSET + 2));
    var on = rows.filter(function (r) {
      return r.on;
    });
    if (on.length) {
      var y = on[0].top + 4;
      var ch = Math.max(on[on.length - 1].bottom - 4 - y, 0);
      clip.setAttribute("y", "0");
      clip.setAttribute("height", String(ch));
      clip.style.transform = "translateY(" + y + "px)";
      clip.style.height = ch + "px";
      lit.style.opacity = "1";
    } else {
      lit.style.opacity = "0";
    }
  }

  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }

  function sync() {
    var suffix = " - Dokumentasi Cendekia";
    if (document.title.endsWith(suffix)) {
      document.title = document.title.slice(0, -suffix.length) + " | Dokumentasi Cendekia";
    }
    var p = location.pathname;
    document.documentElement.dataset.docsVersion = p === "/v2" || p.startsWith("/v2/") ? "v2" : "v1";
    var b = document.querySelector("[data-blume-search-open]");
    if (b) {
      b.setAttribute("data-blume-tooltip", "Cari (/)");
      b.setAttribute("aria-keyshortcuts", "/ Meta+K Control+K");
    }
    schedule();
    setTimeout(schedule, 150);
    setTimeout(schedule, 400);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    if (window.customElements && customElements.whenDefined) {
      customElements.whenDefined("blume-toc").then(schedule);
    }
  }

  sync();
  addEventListener("DOMContentLoaded", sync);
  addEventListener("load", schedule);
  addEventListener("astro:after-swap", sync);
  addEventListener("astro:page-load", sync);
  addEventListener("resize", schedule);
  addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
    var btn = document.querySelector("[data-blume-search-open]");
    if (btn) {
      e.preventDefault();
      btn.click();
    }
  });
})();
`;

const rewriteTitleSeparator = async (rootDir: string): Promise<void> => {
  const entries = await readdir(rootDir, { withFileTypes: true });
  await Promise.all(
    entries.map(async (entry) => {
      const fullPath = join(rootDir, entry.name);
      if (entry.isDirectory()) {
        await rewriteTitleSeparator(fullPath);
        return;
      }
      if (!entry.name.endsWith(".html")) return;
      const html = await readFile(fullPath, "utf8");
      const next = html
        .replace(/<title>([^<]*) - Dokumentasi Cendekia<\/title>/g, "<title>$1 | Dokumentasi Cendekia</title>")
        .replace(/content="([^"]*) - Dokumentasi Cendekia"([^>]*?(?:og:title|twitter:title|og:image:alt|twitter:image:alt))/g, 'content="$1 | Dokumentasi Cendekia"$2')
        .replace(/((?:og:title|twitter:title|og:image:alt|twitter:image:alt)"[^>]*?content=")([^"]*) - Dokumentasi Cendekia"/g, '$1$2 | Dokumentasi Cendekia"');
      if (next !== html) {
        await writeFile(fullPath, next, "utf8");
      }
    }),
  );
};

/** Mounts POST /feedback and injects the client UI enhancements (TOC rail, / search shortcut, v1 header state, | title separator). */
export const docsRoutes = (): AstroIntegration => ({
  name: "cendekia-docs-routes",
  hooks: {
    "astro:config:setup": ({ injectRoute, injectScript, updateConfig }) => {
      updateConfig({ prefetch: { prefetchAll: false, defaultStrategy: "hover" } });
      injectRoute({ pattern: "/feedback", entrypoint: fileURLToPath(new URL("./feedback.ts", import.meta.url)), prerender: false });
      injectScript("page", CLIENT_UI);
    },
    "astro:build:done": async ({ dir }) => {
      await rewriteTitleSeparator(fileURLToPath(dir));
    },
  },
});
