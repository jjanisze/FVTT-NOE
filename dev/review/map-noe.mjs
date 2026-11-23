#!/usr/bin/env node
/**
 * `npm run map:review-noe` — fill `dev/review/noe-pages.json` (id → "s. N") for records that carry no page of their own
 * (PLAN_przeglad.md §3.4, P-D16). Needs the private vault: it reads the NOE Markdown to find the printed page whose
 * *heading* (or, for equipment, the first cell of a table row) is exactly the record's name. The result is page numbers only — no rulebook text — and is tracked, so
 * `build:review` (which never reads the vault) and the Linux release job reproduce `items.json`.
 *
 *   NOE_DIR=<path to Podrecznik/NOE> node dev/review/map-noe.mjs [--dry]
 *
 * A name with more than three heading pages is ambiguous and left unmapped (the hub then offers candidates).
 * These pages are an agent's mapping, not a ruling: the GM sees the page beside the record and says if it is wrong.
 */

import fs from "node:fs";
import path from "node:path";
import { createNoe } from "../hub/noe.mjs";
import os from "node:os";
import { buildItems } from "./build.mjs";
import { DEFAULT_DIR } from "./ledger.mjs";

const root = process.env.NOE_DIR;
if (!root || !fs.existsSync(root)) { console.error("Set NOE_DIR to the vault's Podrecznik/NOE folder."); process.exit(2); }
const dry = process.argv.includes("--dry");
const noe = createNoe(() => root);
const file = path.join(DEFAULT_DIR, "noe-pages.json");
const mapping = {}, stats = {};

// Items as the sources alone describe them (an empty mapping folder): a page this tool wrote last time is not "their own".
const bare = fs.mkdtempSync(path.join(os.tmpdir(), "review-map-"));
const items = await buildItems({ dir: bare });
fs.rmSync(bare, { recursive: true, force: true });

for (const item of items) {
  if (item.kind === "proba" || item.kind === "doc" || item.kind === "ui" || item.kind === "wkk") continue;
  const byHeading = noe.headingPages(item.title), hits = (byHeading.length ? byHeading : noe.rowPages(item.title)).sort((a, b) => a - b);
  const bucket = (stats[item.group] ??= { items: 0, mapped: 0, had: 0 });
  bucket.items++;
  if (item.noe) { bucket.had++; continue; }
  if (hits.length && hits.length <= 3) { mapping[item.id] = `s. ${hits[0]}`; bucket.mapped++; }
}

const text = `${JSON.stringify(Object.fromEntries(Object.entries(mapping).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`;
if (!dry) fs.writeFileSync(file, text);
const total = Object.values(stats).reduce((n, s) => n + s.mapped, 0);
console.log(`${dry ? "would map" : "mapped"} ${total} records${dry ? "" : ` → ${path.relative(process.cwd(), file)}`}`);
for (const [group, s] of Object.entries(stats)) console.log(`  ${group.padEnd(24)} ${String(s.mapped + s.had).padStart(4)} / ${String(s.items).padStart(4)} have a page`);
console.log(`(then: npm run build:review)`);
