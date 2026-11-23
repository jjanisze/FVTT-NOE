/**
 * Import of the Poligon's own verdicts into the ledger (PLAN_przeglad.md §3.5, R2).
 *
 * The Poligon keeps one verdict per probe in the world setting `poligonWerdykty`
 * (`"<station>/<probe>": { verdict: "ok" | "bad" | "note", note, commit, at, user }`). The registry's probe ids are
 * `proba:<station>/<probe>`, so the mapping is direct:
 *
 *   ok   → ok            bad → do poprawy            note (💬) → the note only, no verdict
 *
 * A verdict given in the hub is never overwritten by an older Poligon one: the newer day wins, a tie keeps the ledger.
 * The verdict's note is the GM's own text and goes to `notes.local.json` (P-D15), never to the tracked ledger.
 */

import { mutate, DEFAULT_DIR } from "./ledger.mjs";
import { stateOf } from "./model.mjs";

const STATUS = { ok: "ok", bad: "do poprawy" };
const day = iso => (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null);

/** `{ apply, notes, unchanged, unknown, older }` — pure: what the import would do. */
export function planSync({ items, ledger, notes = {}, werdykty }) {
  const byId = new Map(items.map(i => [i.id, i]));
  const plan = { apply: [], notes: [], unchanged: 0, unknown: [], older: [] };
  for (const [key, w] of Object.entries(werdykty ?? {})) {
    const id = `proba:${key}`;
    const item = byId.get(id);
    if (!item) { plan.unknown.push(id); continue; }
    const at = day(w.at);
    const note = typeof w.note === "string" ? w.note.trim() : "";
    const status = STATUS[w.verdict];
    if (!status) {
      if (note && notes[id]?.note !== note) plan.notes.push({ id, note, at });
      else plan.unchanged++;
      continue;
    }
    const entry = ledger[id];
    if (entry && (!at || entry.at >= at)) { if (entry.at > (at ?? "")) plan.older.push(id); else plan.unchanged++; continue; }
    if (entry && entry.s === status && stateOf(item, entry) === status) { plan.unchanged++; continue; }
    plan.apply.push({ id, status, commit: /^[0-9a-f]{7,40}$/.test(w.commit ?? "") ? w.commit : null, note, at });
  }
  return plan;
}

export async function applySync(plan, { dir = DEFAULT_DIR, date } = {}) {
  return mutate(({ ledger, notes, items }) => {
    for (const a of plan.apply) {
      const item = items.get(a.id);
      const entry = { s: a.status, fp: item.fp, at: a.at ?? date };
      if (a.commit) entry.commit = a.commit;
      ledger[a.id] = entry;
      if (a.note) notes[a.id] = { note: a.note.slice(0, 2000), at: entry.at };
    }
    for (const n of plan.notes) notes[n.id] = { note: n.note.slice(0, 2000), at: n.at ?? date };
    return { applied: plan.apply.length, notes: plan.notes.length };
  }, dir);
}
