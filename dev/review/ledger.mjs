/**
 * The ledger — the GM's verdicts (PLAN_przeglad.md §3.2, P-D15).
 *
 *   ledger.json        tracked: id → { s, fp, at, commit?, reason?, ref? } — no free text, ever
 *   notes.local.json   gitignored: id → { note, at } — the GM's own words, backed up with the campaign
 *
 * One writer: every mutation goes through `mutate`, which takes an exclusive lock file, re-reads both files
 * under the lock, applies the change and renames fresh copies into place. The hub's buttons and `review:sync`
 * can therefore run at the same time without losing each other's writes.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LEDGER_FIELDS, LINK_RE, SKIP_REASONS, STORED, validId } from "./model.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DIR = HERE;

export const files = (dir = DEFAULT_DIR) => ({
  items: path.join(dir, "items.json"),
  ledger: path.join(dir, "ledger.json"),
  notes: path.join(dir, "notes.local.json"),
  lock: path.join(dir, ".ledger.lock")
});

const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); }
  catch (error) { if (error.code === "ENOENT") return fallback; throw new Error(`${path.basename(file)}: ${error.message}`); }
};

/** Keys sorted, two-space indent, trailing newline, LF — a stable diff. */
const sortedJson = value => JSON.stringify(value, (key, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : v, 2) + "\n";

function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

export function readItems(dir = DEFAULT_DIR) {
  return readJson(files(dir).items, { version: 1, items: [] });
}

export function readLedger(dir = DEFAULT_DIR) {
  const doc = readJson(files(dir).ledger, { version: 1, entries: {} });
  return doc.entries ?? {};
}

export function readNotes(dir = DEFAULT_DIR) {
  return readJson(files(dir).notes, {});
}

/** Whatever the schema allows for one stored entry — throws on the first thing it does not. */
export function checkEntry(id, entry) {
  if (!validId(id)) throw new Error(`ledger: "${id}" is not an item id`);
  const extra = Object.keys(entry).filter(k => !LEDGER_FIELDS.includes(k));
  if (extra.length) throw new Error(`ledger ${id}: field ${extra.join(", ")} is not allowed (no free text in the tracked ledger)`);
  if (!STORED.includes(entry.s)) throw new Error(`ledger ${id}: status "${entry.s}" is not a stored verdict`);
  if (!/^[0-9a-f]{12}$/.test(entry.fp ?? "")) throw new Error(`ledger ${id}: bad fingerprint`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.at ?? "")) throw new Error(`ledger ${id}: bad date`);
  if (entry.commit !== undefined && !/^[0-9a-f]{7,40}$/.test(entry.commit)) throw new Error(`ledger ${id}: bad commit`);
  if (entry.reason !== undefined && (entry.s !== "pominięte" || !SKIP_REASONS.includes(entry.reason))) throw new Error(`ledger ${id}: reason only for a skip, from the code list`);
  if (entry.s === "pominięte" && entry.reason === undefined) throw new Error(`ledger ${id}: a skip needs a reason code`);
  if (entry.ref !== undefined && !LINK_RE.test(entry.ref)) throw new Error(`ledger ${id}: ref must be a short link, not prose`);
}

async function withLock(lock, run, { timeoutMs = 8000, staleMs = 15000 } = {}) {
  const started = Date.now();
  for (;;) {
    try { fs.closeSync(fs.openSync(lock, "wx")); break; }
    catch (error) {
      if (error.code !== "EEXIST") throw error;
      let age = 0;
      try { age = Date.now() - fs.statSync(lock).mtimeMs; } catch { continue; }
      if (age > staleMs) { try { fs.unlinkSync(lock); } catch { /* another process took it */ } continue; }
      if (Date.now() - started > timeoutMs) throw new Error("ledger is locked by another writer; try again");
      await new Promise(resolve => setTimeout(resolve, 40));
    }
  }
  try { return await run(); }
  finally { try { fs.unlinkSync(lock); } catch { /* already gone */ } }
}

/**
 * `change({ ledger, notes, items })` edits the two maps in place; both files are rewritten if they differ.
 * Returns whatever `change` returns.
 */
export async function mutate(change, dir = DEFAULT_DIR) {
  const f = files(dir);
  return withLock(f.lock, async () => {
    const itemsDoc = readItems(dir), ledger = readLedger(dir), notes = readNotes(dir);
    const before = [sortedJson({ version: 1, entries: ledger }), sortedJson(notes)];
    const result = await change({ ledger, notes, items: new Map(itemsDoc.items.map(i => [i.id, i])) });
    for (const [id, entry] of Object.entries(ledger)) checkEntry(id, entry);
    const after = [sortedJson({ version: 1, entries: ledger }), sortedJson(notes)];
    if (after[0] !== before[0]) writeAtomic(f.ledger, after[0]);
    if (after[1] !== before[1]) writeAtomic(f.notes, after[1]);
    return result;
  });
}

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/**
 * Record a verdict. `status: null` clears the item (back to `nowe`). The fingerprint is the item's current one:
 * a verdict always says "this is what I looked at".
 */
export async function setVerdict(id, { status, reason, commit, ref, note } = {}, { dir = DEFAULT_DIR, date = today() } = {}) {
  return mutate(({ ledger, notes, items }) => {
    const item = items.get(id);
    if (!item) throw new Error(`unknown item ${id} (run npm run build:review?)`);
    if (status === null || status === undefined) { delete ledger[id]; delete notes[id]; return null; }
    const entry = { s: status, fp: item.fp, at: date };
    if (commit) entry.commit = commit;
    if (status === "pominięte") entry.reason = reason ?? "inne";
    if (ref) entry.ref = ref;
    checkEntry(id, entry);
    ledger[id] = entry;
    if (note !== undefined) { if (note) notes[id] = { note: String(note).slice(0, 2000), at: date }; else delete notes[id]; }
    return entry;
  }, dir);
}
