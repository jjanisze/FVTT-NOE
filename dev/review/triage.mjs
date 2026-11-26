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

/**
 * Open Poligon findings (Uwagi) → the same two tiers (§5.2): one that a commit already names is mechanical (close it and
 * mark it), every other one carries judgement. A finding is not a registry item: its id is the journal page id, which is
 * also what `game.poligon.uwagi.oznacz(id, …)` takes.
 */
export function classifyUwagi(findings, { fixOf = () => null } = {}) {
  const out = { mechanical: [], judgement: [] };
  for (const f of findings ?? []) {
    if (f.status) continue;
    const text = String(f.text ?? f.name ?? "").trim();
    const fix = fixOf(f.id);
    const row = {
      uwaga: true, id: `uwaga:${f.id}`, page: f.id, text, severity: f.severity ?? null, at: String(f.createdAt ?? "").slice(0, 10),
      station: f.context?.station ?? null, probe: f.context?.probe ?? null, scene: f.context?.scene?.name ?? null, actor: f.context?.actor ?? null,
      commit: f.context?.commit ?? null, dirty: f.context?.dirty ?? null, shot: f.shot ?? null
    };
    if (fix) out.mechanical.push({ ...row, fix, action: `close: fix ${fix} exists` });
    else out.judgement.push(row);
  }
  return out;
}

const oneLine = (text, max = 110) => { const t = String(text).replace(/\s+/g, " ").trim(); return t.length > max ? `${t.slice(0, max - 1)}…` : t; };

function uwagaRows(r, withAction) {
  const where = [r.station, r.probe].filter(Boolean).join("/");
  const tag = [where || "bez stanowiska", r.severity, r.at].filter(Boolean).join(", ");
  const seen = [r.scene && `scena „${r.scene}”`, r.actor && `aktor „${r.actor}”`, r.commit && `commit ${r.commit}${r.dirty ? ` (+${r.dirty} niezatwierdzonych plików)` : ""}`].filter(Boolean).join(", ");
  return [`- 🐞 \`${r.id}\` — ${oneLine(r.text)} _[${tag}]_${withAction && r.action ? ` — **${r.action}**` : ""}`,
    ...(r.text.length > 110 ? [`  - GM: ${r.text}`] : []),
    ...(seen ? [`  - widziane: ${seen}`] : []), ...(r.shot ? [`  - zrzut: ${r.shot}`] : [])];
}

/**
 * `uwagi`: `{ ran: true, mechanical, judgement }` from `classifyUwagi`, or `{ ran: false, reason }` when the Poligon could
 * not be asked — the brief then says so out loud, because a brief with no Uwagi must never mean "there were none".
 */
export function briefMarkdown(groups, { date, uwagi = null }) {
  const extra = key => (uwagi?.ran ? uwagi[key] : []);
  const list = (title, rows, withAction, uwagiRows = []) => {
    const all = [...rows, ...uwagiRows];
    return [`## ${title} (${all.length})`, "",
      ...(all.length ? all.flatMap(r => r.uwaga ? uwagaRows(r, withAction) : [`- \`${r.id}\` — ${r.title} _[${r.wave}, ${r.state}]_${r.ref ? ` → ${r.ref}` : ""}${withAction && r.action ? ` — **${r.action}**` : ""}`, ...(r.note ? [`  - GM: ${r.note}`] : [])]) : ["_(nothing)_"]), ""];
  };
  const uwagiLine = !uwagi ? null
    : uwagi.ran ? `> Uwagi Poligonu otwarte: ${uwagi.mechanical.length + uwagi.judgement.length} — 🐞 poniżej, w warstwie, do której należą; po naprawie \`game.poligon.uwagi.oznacz(id, "→ link")\`.`
    : `> ⚠ **Uwagi Poligonu NIEPOBRANE** (${uwagi.reason}). Ten brief jest niekompletny: uruchom Poligon i ponów \`fvtt review:triage\`, albo daj \`--from=<eksport poligon:findings>\`.`;
  return [`# Triaż przeglądu — ${date}`, "",
    "> Brief poza gitem (zawiera notatki MG i Uwagi). Warstwy: PLAN_przeglad.md §5.2. Pozycji „czeka na MG” agent nie rusza.",
    ...(uwagiLine ? [uwagiLine] : []), "",
    ...list("Czeka na MG", groups.gm, false),
    ...list("Mechaniczne — tania warstwa", groups.mechanical, true, extra("mechanical")),
    ...list("Osąd — mocna warstwa", groups.judgement, true, extra("judgement"))].join("\n");
}

export function writeBrief(groups, { dir = DEFAULT_DIR, date, uwagi = null }) {
  const folder = path.join(dir, "triage");
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `${date}.md`);
  fs.writeFileSync(file, briefMarkdown(groups, { date, uwagi }));
  return file;
}
