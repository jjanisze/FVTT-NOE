/**
 * `fvtt review:triage` — the single entry to the "Po" step (PLAN_przeglad.md §5.1, P-D13, P-D14).
 *
 * Plain code, zero tokens: it collects what needs an agent after a session, splits it into the cheap tier's list
 * (mechanical) and the strong tier's list (judgement), names what waits for the GM, and writes a brief to
 * `dev/review/triage/<date>.md` (ignored by git — it carries the GM's local notes). An agent without a brief does
 * not guess what to do: the brief is its only input.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { stateOf } from "./model.mjs";
import { effectiveWave } from "./waves.mjs";
import { DEFAULT_DIR } from "./ledger.mjs";

/** The newest commit whose message names the item id — a fix that landed without changing the record. */
export function fixCommit(id, root) {
  const r = spawnSync("git", ["log", "-1", "--format=%h", "--fixed-strings", `--grep=${id}`], { cwd: root, encoding: "utf8", windowsHide: true });
  return r.status === 0 ? r.stdout.trim() || null : null;
}

/**
 * Split by state (§5.2): questions to the author and verified fixes are mechanical; every ❌ and every blocker is
 * judgement; `pytanie→MG` and `nieaktualne` (a changed record the GM must re-confirm) wait for the GM.
 */
export function classify({ items, ledger, notes = {}, overlay = new Map(), fixOf = () => null }) {
  const out = { gm: [], mechanical: [], judgement: [] };
  for (const item of items) {
    const entry = ledger[item.id];
    const state = stateOf(item, entry);
    const base = { id: item.id, title: item.title, wave: effectiveWave(item, overlay), file: item.file, state, ref: entry?.ref ?? null, note: notes[item.id]?.note ?? null };
    if (state === "pytanie-MG" || state === "nieaktualne") out.gm.push(base);
    else if (state === "pytanie-autor") out.mechanical.push({ ...base, action: "move to docs/Pytania-do-autora.md" });
    else if (state === "do poprawy") {
      const fix = fixOf(item.id);
      (fix ? out.mechanical : out.judgement).push(fix ? { ...base, action: `close: fix ${fix} exists`, fix } : base);
    } else if (state === "pominięte" && entry.reason === "blokada") out.judgement.push({ ...base, action: "blocker: fix, then it returns to the queue" });
  }
  return out;
}

export function briefMarkdown(groups, { date }) {
  const list = (title, rows, withAction) => [`## ${title} (${rows.length})`, "",
    ...(rows.length ? rows.flatMap(r => [`- \`${r.id}\` — ${r.title} _[${r.wave}, ${r.state}]_${r.ref ? ` → ${r.ref}` : ""}${withAction && r.action ? ` — **${r.action}**` : ""}`, ...(r.note ? [`  - GM: ${r.note}`] : [])]) : ["_(nothing)_"]), ""];
  return [`# Triaż przeglądu — ${date}`, "",
    "> Brief poza gitem (zawiera notatki MG). Warstwy: PLAN_przeglad.md §5.2. Pozycji „czeka na MG” agent nie rusza.", "",
    ...list("Czeka na MG", groups.gm, false),
    ...list("Mechaniczne — tania warstwa", groups.mechanical, true),
    ...list("Osąd — mocna warstwa", groups.judgement, true)].join("\n");
}

export function writeBrief(groups, { dir = DEFAULT_DIR, date }) {
  const folder = path.join(dir, "triage");
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `${date}.md`);
  fs.writeFileSync(file, briefMarkdown(groups, { date }));
  return file;
}
