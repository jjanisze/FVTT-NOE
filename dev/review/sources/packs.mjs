/**
 * Compendium records (`paczka:<pack>/<id>`) — every top-level Item, Actor and RollTable in `packs/`, read from
 * copies of the checked-out LevelDB (the same method as validate-packs: no LOCK, no churn in the working tree).
 *
 * The fingerprint covers what the GM judges — name, type, numbers, descriptions, activities, effects, advancement —
 * and skips what a rebuild may change without the record changing: `_stats`, order, ownership, folder, `_key` and
 * image paths (the icon library is reviewed on its own, §3.5).
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { classicLevel } from "../../agent/lib/packs.mjs";
import { fingerprint } from "../model.mjs";

const FOUNDRY_APP = "C:/Program Files/Foundry Virtual Tabletop/resources/app";
const TOP = /^!(items|actors|tables)![A-Za-z0-9]+$/;
const DROP = new Set(["_stats", "sort", "ownership", "folder", "_key"]);
const IMAGE = /\.(?:webp|png|svg|jpe?g|gif|avif)(?:\?.*)?$/i;

/** The record as the reviewer sees it, minus what a rebuild churns. */
export function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (DROP.has(k) || (typeof v === "string" && IMAGE.test(v))) continue;
      out[k] = normalize(v);
    }
    return out;
  }
  return value;
}

/** Read every pack: `Map<packName, Map<docId, doc>>` — top-level documents, with embedded Items/effects/results attached. */
export async function readPacks(root, { only } = {}) {
  const ClassicLevel = classicLevel(FOUNDRY_APP);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "neuro-review-"));
  const packs = new Map();
  try {
    for (const entry of fs.readdirSync(path.join(root, "packs"), { withFileTypes: true }).filter(d => d.isDirectory())) {
      if (only && !only.includes(entry.name)) continue;
      const copy = path.join(scratch, entry.name);
      fs.mkdirSync(copy);
      for (const f of fs.readdirSync(path.join(root, "packs", entry.name), { withFileTypes: true })) {
        if (f.isFile() && f.name !== "LOCK") fs.copyFileSync(path.join(root, "packs", entry.name, f.name), path.join(copy, f.name));
      }
      const db = new ClassicLevel(copy, { keyEncoding: "utf8", valueEncoding: "json", createIfMissing: false });
      await db.open();
      const docs = new Map(), embedded = [];
      for await (const [key, value] of db.iterator()) {
        const m = /^!([a-z.]+)!(.+)$/.exec(key);
        if (!m) continue;
        if (TOP.test(key)) docs.set(m[2], value);
        else if (m[1] !== "folders") embedded.push([m[1], m[2], value]);
      }
      await db.close();
      // Embedded records live under `<parent>.<child>` keys; attach them so one fingerprint covers the whole record.
      for (const [kind, id, value] of embedded) {
        const parent = docs.get(id.split(".")[0]);
        if (!parent) continue;
        const bag = (parent.__embedded ??= {});
        (bag[kind] ??= []).push(value);
      }
      for (const doc of docs.values()) {
        for (const list of Object.values(doc.__embedded ?? {})) list.sort((a, b) => String(a._id) < String(b._id) ? -1 : String(a._id) > String(b._id) ? 1 : 0);
      }
      packs.set(entry.name, docs);
    }
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
  return packs;
}

export async function packItems({ root }) {
  const items = [];
  for (const [pack, docs] of await readPacks(root)) {
    for (const doc of docs.values()) {
      items.push({
        id: `paczka:${pack}/${doc._id}`, kind: "paczka", title: String(doc.name ?? doc._id), group: pack,
        file: `packs/${pack}`, ref: doc.type ?? null, noe: doc.system?.source?.page || null, layer: "NOE", wave: null,
        fp: fingerprint(normalize(doc)), doc
      });
    }
  }
  return items.sort((a, b) => a.id < b.id ? -1 : 1);
}

/** One pack's records by document id — what the hub shows next to the rulebook. */
export async function packDocs(root, pack) {
  return (await readPacks(root, { only: [pack] })).get(pack) ?? new Map();
}
