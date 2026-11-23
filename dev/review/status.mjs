/**
 * Status and report (PLAN_przeglad.md §3.7): how much of each wave the GM has seen, by kind and by state.
 * Pure functions over `items`, `ledger` and the wave overlay — the CLI, the hub and the public list share them.
 */

import { KINDS, STATES, stateOf } from "./model.mjs";
import { effectiveWave } from "./waves.mjs";

const empty = () => ({ total: 0, ...Object.fromEntries(STATES.map(s => [s, 0])) });

/** `{ total, states, waves, kinds, orphans }` — `orphans` are ledger ids no item carries any more. */
export function summarize({ items, ledger, overlay = new Map() }) {
  const states = empty(), waves = {}, kinds = {};
  for (const item of items) {
    const state = stateOf(item, ledger[item.id]);
    const wave = effectiveWave(item, overlay);
    for (const bucket of [states, (waves[wave] ??= empty()), (kinds[item.kind] ??= empty())]) { bucket.total++; bucket[state]++; }
  }
  const ids = new Set(items.map(i => i.id));
  return { total: items.length, states, waves, kinds, orphans: Object.keys(ledger).filter(id => !ids.has(id)).sort() };
}

/** Items with their derived state, optionally filtered — the queue. */
export function queue({ items, ledger, overlay = new Map(), wave, kind, state, group }) {
  return items
    .map(item => ({ ...item, wave: effectiveWave(item, overlay), state: stateOf(item, ledger[item.id]) }))
    .filter(i => (!wave || i.wave === wave) && (!kind || i.kind === kind) && (!state || i.state === state) && (!group || i.group === group));
}

const pct = (n, total) => total ? `${Math.round((100 * n) / total)}%` : "—";
const seen = b => b.total - b.nowe;

export function statusMarkdown(summary) {
  const row = (label, b) => `| ${label} | ${b.total} | ${b.ok} | ${b["do poprawy"]} | ${b["pytanie-autor"] + b["pytanie-MG"]} | ${b["pominięte"]} | ${b.nieaktualne} | ${b.nowe} | ${pct(seen(b), b.total)} |`;
  const head = "| | razem | ok | do poprawy | pytania | pominięte | nieaktualne | nowe | obejrzane |\n|---|--:|--:|--:|--:|--:|--:|--:|--:|";
  const waveRows = Object.keys(summary.waves).sort().map(w => row(w, summary.waves[w]));
  const kindRows = Object.keys(summary.kinds).map(k => row(KINDS[k] ?? k, summary.kinds[k]));
  return [`# Stan przeglądu`, "", head, ...waveRows, row("**razem**", { ...summary.states, total: summary.total }), "", "## Rodzaje", "", head, ...kindRows,
    ...(summary.orphans.length ? ["", `Wpisy księgi bez pozycji (${summary.orphans.length}): ${summary.orphans.slice(0, 10).join(", ")}${summary.orphans.length > 10 ? " …" : ""}`] : []), ""].join("\n");
}
