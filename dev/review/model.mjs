/**
 * Human-review registry — the shared vocabulary (PLAN_przeglad.md §3).
 *
 * An *item* is the smallest thing the GM can call good or bad. `items.json` is generated from the repo
 * (never by hand); `ledger.json` holds the GM's verdicts keyed by item id. Neither file carries rulebook
 * text or campaign content: ids, short titles, statuses, fingerprints, dates and commits only (P-D15, P-D16).
 */

import { createHash } from "node:crypto";

/** Item kinds and their id prefixes (§3.1). */
export const KINDS = Object.freeze({
  proba: "próba Poligonu",
  paczka: "rekord paczki",
  wkk: "zasada WKK",
  rai: "odczyt RAI",
  autor: "pytanie do autora",
  doc: "sekcja dokumentacji",
  ui: "rodzina UI"
});

/** Rule layers (docs/Kobalt.md: NOE, RAI, WKK). */
export const LAYERS = Object.freeze(["NOE", "RAI", "WKK"]);

/** Waves (§4): A before the beta, B during it, C trusted to the tests or sampled. */
export const WAVES = Object.freeze(["A1", "A2", "A3", "A4", "A5", "B", "C"]);

/** Verdicts the GM can give; `nowe` and `nieaktualne` are states the registry derives, never stores. */
export const STORED = Object.freeze(["ok", "do poprawy", "pytanie-autor", "pytanie-MG", "pominięte"]);
export const STATES = Object.freeze(["nowe", ...STORED, "nieaktualne"]);

/** Why an item was skipped — a code, never prose (the prose goes to the local notes file). */
export const SKIP_REASONS = Object.freeze(["blokada", "poza zakresem", "ufam testom", "inne"]);

/** Keys 1–5 in the hub (§3.6). */
export const KEYS = Object.freeze({ 1: "ok", 2: "do poprawy", 3: "pytanie-autor", 4: "pytanie-MG", 5: "pominięte" });

/** The only fields an `items.json` entry may carry. The schema test refuses anything else. */
export const ITEM_FIELDS = Object.freeze(["id", "kind", "title", "group", "file", "ref", "noe", "layer", "wave", "fp"]);
export const TITLE_MAX = 160;

/** The only fields a ledger entry may carry — no free text (P-D15). */
export const LEDGER_FIELDS = Object.freeze(["s", "fp", "at", "commit", "reason", "ref"]);
export const LINK_RE = /^[\w:./#§-]{1,60}$/;

const ID_RE = {
  proba: /^proba:[\p{L}\d_-]+\/[\p{L}\d_.-]+$/u,
  paczka: /^paczka:[a-z0-9-]+\/[A-Za-z0-9]{16}$/,
  wkk: /^wkk:\d+$/,
  rai: /^rai:[a-z0-9-]+\/\d+$/,
  autor: /^autor:\d+$/,
  doc: /^doc:[A-Za-z0-9_-]+#[a-z0-9-]+$/,
  ui: /^ui:\d{2}$/
};

export function idKind(id) { return typeof id === "string" ? id.slice(0, id.indexOf(":")) : ""; }
export function validId(id) { return !!ID_RE[idKind(id)]?.test(id); }

/** Folded text: CRLF → LF, runs of whitespace → one space, trimmed. The unit of every fingerprint. */
export function fold(text) { return String(text ?? "").replaceAll("\r\n", "\n").replace(/\s+/g, " ").trim(); }

/** Stable JSON: object keys sorted, undefined dropped — the same data always gives the same text. */
export function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).filter(k => value[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${stable(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** The fingerprint of an item: 12 hex characters of SHA-256 over its normalised content (§3.3). */
export function fingerprint(content) {
  const text = typeof content === "string" ? fold(content) : stable(content);
  return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

/** `a.b.c` slug for headings and anchors: lower case, Polish letters folded, hyphens. */
export function slug(text) {
  return String(text).toLocaleLowerCase("pl").replace(/ł/g, "l").normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/**
 * Whether a change of fingerprint sends a verdict back to the queue. `ok`, `do poprawy` and the questions
 * follow the content; a skip stays unless it was a blocker — the fix is what unblocks it (§3.3, §5).
 */
export function staleOnChange(entry) {
  return entry.s !== "pominięte" || entry.reason === "blokada";
}

/** The state the GM sees for an item given its ledger entry (§3.3). */
export function stateOf(item, entry) {
  if (!entry) return "nowe";
  if (entry.fp !== item.fp && staleOnChange(entry)) return "nieaktualne";
  return entry.s;
}
