/**
 * Waves (PLAN_przeglad.md §4, P-D6): what the January table touches is reviewed first.
 *
 *   A1 character creation · A2 combat · A3 trade and rest · A4 the player's look · A5 the way in (README, hub start)
 *   B  during the beta · C  trusted to the tests or sampled
 *
 * The tracked rules below are generic — a station, a pack, a document. Which creatures and items the *scenario*
 * uses is campaign content and stays out of the public repo: the GM's confirmed list lives in the ignored
 * `scenario.local.json` (`{ "A2": ["paczka:bestiariusz/…"], … }`) and overrides the rule per item at read time.
 */

import fs from "node:fs";
import path from "node:path";
import { WAVES } from "./model.mjs";

const set = (...v) => new Set(v);

/** Station → wave. Stations not named fall to B (vehicles, chase, drones, production, scavenging …). */
export const STATION_WAVE = new Map([
  ["kreator", "A1"], ["sala-prob", "A1"],
  ["strzelnica", "A2"], ["arena", "A2"], ["lazaret", "A2"], ["ruch", "A2"],
  ["bazar", "A3"], ["droga", "A3"],
  ["garderoba", "A4"], ["galeria", "C"],
  ["magazyn", "C"], ["plac", "C"]
]);

/** Pack → wave. Bestiariusz is B until the scenario list promotes its creatures. */
export const PACK_WAVE = new Map([
  ["klasy", "A1"], ["profesje", "A1"], ["zdolnosci-klasowe", "A1"], ["sztuczki", "A1"], ["pochodzenia", "A1"], ["zdolnosci-pochodzenia", "A1"],
  ["bron", "A2"], ["amunicja", "A2"], ["magazynki", "A2"], ["granaty", "A2"], ["pancerze", "A2"],
  ["lekarstwa", "A3"], ["sprzet", "A3"], ["narzedzia", "A3"], ["tabele", "A3"],
  ["schematy", "C"]
]);

/** Documentation file → wave. */
export const DOC_WAVE = new Map([
  ["Pierwsze-kroki", "A1"], ["Zdolnosci", "A1"],
  ["TT-i-reakcje", "A2"], ["Umieranie-i-zdrowie", "A2"], ["Ruch-i-teren", "A2"], ["Krwawienia", "A2"],
  ["Handel-i-postoj", "A3"], ["Wyprawy", "A3"],
  ["README", "A5"], ["docs-README", "A5"], ["Instalacja", "A5"], ["FAQ", "A5"]
]);

/** UI families the player meets at the table: the four sheets, the item sheet, chat cards, the hotbar. */
export const UI_A4 = set("01", "02", "05", "09", "26", "28", "29");

/** The tracked, generic wave of an item. */
export function waveOf(item) {
  const [, rest] = item.id.split(":");
  switch (item.kind) {
    case "proba": return STATION_WAVE.get(rest.split("/")[0]) ?? "B";
    case "paczka": return PACK_WAVE.get(rest.split("/")[0]) ?? "B";
    case "doc": return DOC_WAVE.get(rest.split("#")[0]) ?? "B";
    case "ui": return UI_A4.has(rest) ? "A4" : "B";
    case "wkk": case "rai": case "autor": return "B";
    default: return "B";
  }
}

/** The GM-confirmed overlay (ignored file) — `{ wave: [ids] }` → `Map<id, wave>`; unknown waves are an error. */
export function readOverlay(dir) {
  const file = path.join(dir, "scenario.local.json");
  if (!fs.existsSync(file)) return new Map();
  const data = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  const map = new Map();
  for (const [wave, ids] of Object.entries(data)) {
    if (!WAVES.includes(wave)) throw new Error(`scenario.local.json: "${wave}" is not a wave`);
    for (const id of ids) map.set(id, wave);
  }
  return map;
}

/** The wave to show: the overlay wins over the tracked rule. */
export const effectiveWave = (item, overlay) => overlay?.get(item.id) ?? item.wave;
