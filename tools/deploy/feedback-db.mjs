// Finds the feedback D1 database in the Cloudflare account, creates it on the first deploy, and writes its id into
// wrangler.jsonc so the build picks it up. Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, like wrangler itself.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const name = "cendekia-docs-feedback";
const placeholder = "00000000-0000-0000-0000-000000000000";
const wrangler = (...args) => execFileSync("npx", ["wrangler", ...args], { encoding: "utf8" });

function find() {
  const out = wrangler("d1", "list", "--json");
  const list = JSON.parse(out.slice(out.indexOf("[")));
  const db = list.find((d) => d.name === name);
  return db?.uuid ?? db?.id ?? null;
}

let id = find();
if (!id) {
  console.log(`Creating the D1 database ${name}.`);
  wrangler("d1", "create", name);
  id = find();
}
if (!id) {
  console.error(`Could not find or create the D1 database ${name}.`);
  process.exit(1);
}

const config = readFileSync("wrangler.jsonc", "utf8");
if (!config.includes(placeholder) && !config.includes(id)) {
  console.error("wrangler.jsonc has neither the placeholder id nor this database's id; leaving it as it is.");
  process.exit(1);
}
writeFileSync("wrangler.jsonc", config.replace(placeholder, id));
console.log(`Using D1 database ${name} (${id}).`);
