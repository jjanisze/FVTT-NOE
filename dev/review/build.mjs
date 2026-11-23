#!/usr/bin/env node
/**
 * `npm run build:review` — regenerate `dev/review/items.json` from the repo (PLAN_przeglad.md §3.4).
 *
 *   node dev/review/build.mjs            write items.json
 *   node dev/review/build.mjs --check    fail when the committed items.json is stale (release gate; no vault needed)
 *
 * Reads only tracked files — probes, `packs/`, docs, plans — so the Linux release job rebuilds the same file.
 * NOE page numbers for records the builder knows no page for come from the tracked `noe-pages.json` (see
 * `npm run map:review-noe`, which needs the vault); the generator itself never reads the vault.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ITEM_FIELDS, KINDS, TITLE_MAX, validId } from "./model.mjs";
import { files, DEFAULT_DIR } from "./ledger.mjs";
import { waveOf } from "./waves.mjs";
import { probeItems } from "./sources/probes.mjs";
import { packItems } from "./sources/packs.mjs";
import { wkkItems, raiItems, authorItems, docItems, uiItems } from "./sources/texts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const loadPages = (dir) => {
  try { return JSON.parse(fs.readFileSync(path.join(dir, "noe-pages.json"), "utf8")); } catch { return {}; }
};

/** Everything, ordered by kind then id, with waves and NOE pages filled in. Throws on duplicate or malformed ids. */
export async function buildItems({ root = ROOT, dir = DEFAULT_DIR } = {}) {
  const lists = await Promise.all([
    probeItems({ root }), packItems({ root }), wkkItems({ root }), raiItems({ root }), authorItems({ root }), docItems({ root }), uiItems({ root })
  ]);
  const pages = loadPages(dir);
  const seen = new Set(), items = [];
  const order = Object.keys(KINDS);
  for (const item of lists.flat()) {
    if (!validId(item.id)) throw new Error(`build:review: "${item.id}" is not a valid item id`);
    if (seen.has(item.id)) throw new Error(`build:review: duplicate item id ${item.id}`);
    seen.add(item.id);
    const out = { ...item, noe: item.noe ?? pages[item.id] ?? null, wave: waveOf(item) };
    if (out.title.length > TITLE_MAX) out.title = `${out.title.slice(0, TITLE_MAX - 1)}…`;
    items.push(Object.fromEntries(ITEM_FIELDS.map(k => [k, out[k] ?? null])));
  }
  return items.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** One item per line: a new item is one added line in the diff. */
export const render = items => `{"version":1,"items":[\n${items.map(i => JSON.stringify(i)).join(",\n")}\n]}\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const items = await buildItems();
  const text = render(items);
  const file = files().items;
  if (check) {
    const have = fs.existsSync(file) ? fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n") : "";
    if (have !== text) { console.error("dev/review/items.json is stale — run `npm run build:review` and commit it."); process.exit(1); }
    console.log(`review items: ${items.length}, up to date`);
  } else {
    fs.writeFileSync(file, text);
    const kinds = {};
    for (const i of items) kinds[i.kind] = (kinds[i.kind] ?? 0) + 1;
    console.log(`review items: ${items.length}`, JSON.stringify(kinds));
  }
}
