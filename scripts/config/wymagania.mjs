/**
 * Neuroshima 5e — wymagania jako struktura: Sztuczki (NOE s. 102–108) i wieloklasowość (s. 59)
 * (PLAN_tworzenie_postaci.md E0, D7, D20).
 *
 * Czysty: bez `game`, bez `CONFIG`. Tekst `req` z `sztuczki-data.mjs` (dosłownie wiersz „Wymagania” z podręcznika,
 * skrótami z karty) to zamknięty słownik; `parsujWymagania` go rozbiera i **rzuca** przy każdej frazie spoza słownika,
 * więc nowa Sztuczka z niesparsowanym `req` nie przejdzie testu `tworzenie-zasady`. Tę samą ocenę (`ocenWymagania`)
 * dostaje krok Sztuczki, awans (ItemChoice na 4/8/12, PROFESJA_LUB_SZTUCZKA) i wymaganie nowej klasy (E3b).
 *
 * ## Słownik
 *
 *   „Brak”                                  — bez wymagań
 *   „ZRC 15+”                                — Cecha co najmniej N
 *   „INT lub MDR 13+”, „CHA/MDR/INT 15+”     — dowolna z wymienionych Cech co najmniej N
 *   „ZRC 15+ lub SIŁ 15+”                    — jedna z dwóch klauzul
 *   „biegłość Pojazdy”, „Biegłość: A + B”    — biegłość w umiejętności (klucze polskie, `NEURO_SKILLS`)
 *   „… + narzędzia małego hakera”            — biegłość w zestawie narzędzi (`TOOL_DEFS`)
 *   „biegłość w 3 zestawach narzędzi”        — liczba biegłości w zestawach (bez instrumentów; s. 104 „trzech
 *                                              rodzajach narzędzi”)
 *   „biegłość broń miotana”, „broń palna pośrednia/ciężka” — biegłość w jednej z kategorii broni
 *   „wyszkolenie w lekkim/średnim pancerzu”, „w ciężkich pancerzach” — wyszkolenie w pancerzu
 *   „brak pancerza, hełmu i tarczy”          — **warunek działania, nie wyboru** (`dzialanie: true`): Sztuczkę da się
 *                                              wybrać w pancerzu, tylko nie działa, dopóki postać go nosi (silnik TT;
 *                                              MG 2026-11-27). Ochraniacze to też pancerz (D4)
 *
 * Klauzule rozdziela przecinek; wszystkie wymagania wyboru muszą być spełnione. Niespełniony warunek działania trafia
 * do `nieDziala` (informacja), nie do `braki`.
 */

import { NEURO_SKILLS } from "./skills.mjs";
import { TOOL_DEFS, TOOLKIT_KEYS } from "./tools.mjs";
import { NEURO_WEAPON_TYPES } from "./weapons.mjs";
import { SZTUCZKI } from "./sztuczki-data.mjs";
import { CLASSES } from "./classes-data.mjs";
import { CECHY, SKROTY_CECH } from "./tworzenie-data.mjs";

const _norm = s => String(s ?? "").trim().replace(/\s+/g, " ").replace(/[.]$/, "").toLocaleLowerCase("pl");

/** Skrót Cechy → klucz. */
const CECHA_ZE_SKROTU = Object.freeze(Object.fromEntries(Object.entries(SKROTY_CECH).map(([k, s]) => [_norm(s), k])));

/** Etykieta umiejętności → klucz. */
const UMIEJETNOSC_Z_ETYKIETY = Object.freeze(Object.fromEntries(Object.entries(NEURO_SKILLS).map(([k, s]) => [_norm(s.label), k])));

/** „narzędzia małego X” → klucz. */
const NARZEDZIE_Z_ETYKIETY = Object.freeze(Object.fromEntries(
  Object.entries(TOOL_DEFS).filter(([, d]) => d.type === "tool").map(([k, d]) => [_norm(d.label), k])));

/** „broń X” → klucz kategorii broni. */
const BRON_Z_ETYKIETY = Object.freeze(Object.fromEntries(Object.entries(NEURO_WEAPON_TYPES).map(([k, l]) => [_norm(l), k])));

/** Pancerze: forma z tekstu → klucz biegłości dnd5e. */
const PANCERZ_Z_PRZYMIOTNIKA = Object.freeze({
  lekkim: "lgt", lekkich: "lgt", średnim: "med", średnich: "med", ciężkim: "hvy", ciężkich: "hvy"
});
const PANCERZ_ETYKIETA = Object.freeze({ lgt: "lekkich pancerzach", med: "średnich pancerzach", hvy: "ciężkich pancerzach", shl: "tarczach" });

/* -------------------------------------------- */
/*  Parser                                        */
/* -------------------------------------------- */

const RE_CECHY = /^([\p{L}]+(?:\s*(?:\/|lub)\s*[\p{L}]+)*)\s+(\d+)\+$/u;

function _cechy(fraza) {
  const m = RE_CECHY.exec(fraza);
  if (!m) return null;
  const cechy = m[1].split(/\s*(?:\/|\blub\b)\s*/u).map(s => CECHA_ZE_SKROTU[_norm(s)]);
  if (!cechy.length || cechy.some(c => !c)) return null;
  return { typ: "cecha", cechy, min: Number(m[2]) };
}

function _bron(reszta, tekst) {
  // „miotana”, „palna pośrednia/ciężka” — ukośnik dzieli ostatnie słowo; początek wspólny.
  const slowa = reszta.split(" ");
  const ostatnie = slowa.pop().split("/");
  const kategorie = ostatnie.map(o => BRON_Z_ETYKIETY[_norm(`broń ${[...slowa, o].join(" ")}`)]);
  if (kategorie.some(k => !k)) throw new Error(`wymagania: nieznana kategoria broni „${reszta}” w „${tekst}”`);
  return { typ: "bron", kategorie };
}

function _bieglosci(lista, tekst) {
  const out = [];
  for (const czesc of lista.split(/\s*\+\s*/)) {
    const c = _norm(czesc);
    let m;
    if ((m = /^w (\d+) zestawach narzędzi$/.exec(c))) { out.push({ typ: "zestawyNarzedzi", ile: Number(m[1]) }); continue; }
    if ((m = /^broń (.+)$/.exec(c))) { out.push(_bron(m[1], tekst)); continue; }
    if (NARZEDZIE_Z_ETYKIETY[c]) { out.push({ typ: "narzedzie", klucz: NARZEDZIE_Z_ETYKIETY[c] }); continue; }
    if (UMIEJETNOSC_Z_ETYKIETY[c]) { out.push({ typ: "umiejetnosc", klucz: UMIEJETNOSC_Z_ETYKIETY[c] }); continue; }
    throw new Error(`wymagania: nieznana biegłość „${czesc}” w „${tekst}”`);
  }
  return out;
}

function _klauzula(fraza, tekst) {
  const f = _norm(fraza);
  const cechy = _cechy(fraza.trim());
  if (cechy) return [cechy];
  let m;
  if ((m = /^biegłość:?\s+(.+)$/.exec(f))) return _bieglosci(m[1], tekst);
  if ((m = /^wyszkolenie w (\p{L}+) pancerz(?:u|ach)$/u.exec(f))) {
    const klucz = PANCERZ_Z_PRZYMIOTNIKA[m[1]];
    if (!klucz) throw new Error(`wymagania: nieznany pancerz „${m[1]}” w „${tekst}”`);
    return [{ typ: "pancerz", klucz }];
  }
  if (/ lub /.test(f)) {
    const opcje = fraza.split(/\s+lub\s+/).map(s => {
      const c = _cechy(s.trim());
      if (!c) throw new Error(`wymagania: nieznana alternatywa „${s}” w „${tekst}”`);
      return c;
    });
    return [{ typ: "lub", warunki: opcje }];
  }
  throw new Error(`wymagania: nieznana fraza „${fraza}” w „${tekst}”`);
}

/**
 * Rozbiór tekstu wymagań. Rzuca przy frazie spoza słownika.
 * @param {string} tekst
 * @returns {{brak: boolean, warunki: object[]}}
 */
export function parsujWymagania(tekst) {
  let t = String(tekst ?? "").trim().replace(/\.$/, "");
  if (!t) throw new Error("wymagania: pusty tekst");
  if (_norm(t) === "brak") return { brak: true, warunki: [] };
  const warunki = [];
  // „brak pancerza, hełmu i tarczy” ma przecinek w środku — zdejmujemy ją przed podziałem.
  const bp = /(?:^|,\s*)brak pancerza(?:,\s*hełmu i tarczy)?$/iu.exec(t);
  if (bp) {
    warunki.push({ typ: "bezPancerza", helm: /hełmu/iu.test(bp[0]), tarcza: /tarczy/iu.test(bp[0]), dzialanie: true });
    t = t.slice(0, bp.index);
  }
  const klauzule = t ? t.split(/\s*,\s*/) : [];
  const out = [];
  for (const k of klauzule) out.push(..._klauzula(k, tekst));
  return { brak: false, warunki: [...out, ...warunki] };
}

/* -------------------------------------------- */
/*  Opis                                          */
/* -------------------------------------------- */

const _lista = (xs, spojnik = "lub") => xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${spojnik} ${xs.at(-1)}`;

/** Warunek po polsku, krótko: „ZRC 15”, „biegłość: Pojazdy”. */
export function opisWarunku(w) {
  switch (w?.typ) {
    case "cecha": return `${_lista(w.cechy.map(c => SKROTY_CECH[c]))} ${w.min}+`;
    case "lub": return w.warunki.map(opisWarunku).join(" lub ");
    case "umiejetnosc": return `biegłość: ${NEURO_SKILLS[w.klucz]?.label ?? w.klucz}`;
    case "narzedzie": return `biegłość: ${(TOOL_DEFS[w.klucz]?.label ?? w.klucz).toLocaleLowerCase("pl")}`;
    case "zestawyNarzedzi": return `biegłość w ${w.ile} zestawach narzędzi`;
    case "bron": return `biegłość: ${_lista(w.kategorie.map(k => (NEURO_WEAPON_TYPES[k] ?? k).toLocaleLowerCase("pl")))}`;
    case "pancerz": return `wyszkolenie w ${PANCERZ_ETYKIETA[w.klucz] ?? w.klucz}`;
    case "bezPancerza": return `brak ${_lista(["pancerza", w.helm && "hełmu", w.tarcza && "tarczy"].filter(Boolean), "i")}`;
    default: return String(w?.typ ?? "?");
  }
}

/* -------------------------------------------- */
/*  Stan postaci i ocena                          */
/* -------------------------------------------- */

const _zbior = v => new Set(v instanceof Set ? v : Array.isArray(v) ? v : []);

/**
 * Stan do oceny wymagań ze zwykłych danych aktora (bez dokumentów): `system` przygotowanego aktora albo `_source`.
 * Biegłość = `value ≥ 1` (½ z Toczenia się nie liczy).
 * @param {object} system  `actor.system`
 * @param {{pancerz?: boolean, ochraniacze?: boolean, helm?: boolean, tarcza?: boolean}} [noszone]  z lalki (warstwa
 *   Foundry); ochraniacze rąk i nóg to też pancerz (autor systemu, 2026-10-03 — D4 w `tt-rules.mjs`)
 */
export function stanPostaci(system, noszone = {}) {
  const s = system ?? {};
  const cechy = Object.fromEntries(CECHY.map(c => [c, Number(s.abilities?.[c]?.value) || 0]));
  const biegle = obj => Object.entries(obj ?? {}).filter(([, v]) => Number(v?.value) >= 1).map(([k]) => k);
  return {
    cechy,
    umiejetnosci: new Set(biegle(s.skills)),
    narzedzia: new Set(biegle(s.tools)),
    bron: _zbior(s.traits?.weaponProf?.value),
    pancerze: _zbior(s.traits?.armorProf?.value),
    noszone: { pancerz: !!noszone.pancerz, ochraniacze: !!noszone.ochraniacze, helm: !!noszone.helm, tarcza: !!noszone.tarcza }
  };
}

function _ocenJeden(w, stan) {
  const st = stan ?? {};
  switch (w.typ) {
    case "cecha": {
      const najlepsza = w.cechy.reduce((b, c) => (Number(st.cechy?.[c]) || 0) > (Number(st.cechy?.[b]) || 0) ? c : b, w.cechy[0]);
      const ma = Number(st.cechy?.[najlepsza]) || 0;
      return { spelnia: ma >= w.min, brak: ma >= w.min ? "" : `${opisWarunku(w)} (jest ${w.cechy.map(c => `${SKROTY_CECH[c]} ${Number(st.cechy?.[c]) || 0}`).join(", ")})` };
    }
    case "lub": {
      const r = w.warunki.map(x => _ocenJeden(x, st));
      const ok = r.some(x => x.spelnia);
      return { spelnia: ok, brak: ok ? "" : r.map(x => x.brak).join(" albo ") };
    }
    case "umiejetnosc": {
      const ok = _zbior(st.umiejetnosci).has(w.klucz);
      return { spelnia: ok, brak: ok ? "" : opisWarunku(w) };
    }
    case "narzedzie": {
      const ok = _zbior(st.narzedzia).has(w.klucz);
      return { spelnia: ok, brak: ok ? "" : opisWarunku(w) };
    }
    case "zestawyNarzedzi": {
      const n = [..._zbior(st.narzedzia)].filter(k => TOOLKIT_KEYS.includes(k)).length;
      return { spelnia: n >= w.ile, brak: n >= w.ile ? "" : `${opisWarunku(w)} (jest ${n})` };
    }
    case "bron": {
      const ok = w.kategorie.some(k => _zbior(st.bron).has(k));
      return { spelnia: ok, brak: ok ? "" : opisWarunku(w) };
    }
    case "pancerz": {
      const ok = _zbior(st.pancerze).has(w.klucz);
      return { spelnia: ok, brak: ok ? "" : opisWarunku(w) };
    }
    case "bezPancerza": {
      const n = st.noszone ?? {};
      const ok = !n.pancerz && !n.ochraniacze && !(w.helm && n.helm) && !(w.tarcza && n.tarcza);
      const noszone = [n.pancerz && "pancerz", n.ochraniacze && "ochraniacze (to też pancerz)",
        w.helm && n.helm && "hełm", w.tarcza && n.tarcza && "tarcza"].filter(Boolean);
      const bez = _lista(["pancerza", w.helm && "hełmu", w.tarcza && "tarczy"].filter(Boolean), "i");
      return { spelnia: ok, brak: ok ? "" : `działa tylko bez ${bez} — teraz noszone: ${noszone.join(", ")}` };
    }
    default: throw new Error(`wymagania: nieznany typ warunku „${w.typ}”`);
  }
}

/**
 * Ocena wymagań na stanie postaci.
 * @param {{brak: boolean, warunki: object[]}} wymagania  wynik `parsujWymagania`
 * @param {ReturnType<typeof stanPostaci>} stan
 * @returns {{spelnia: boolean, warunki: {opis: string, dzialanie: boolean, spelnia: boolean, brak: string}[],
 *   braki: string[], nieDziala: string[]}}  `spelnia`/`braki` — wymagania wyboru; `nieDziala` — warunki działania,
 *   które dziś nie są spełnione (wybrać można, nie zadziała)
 */
export function ocenWymagania(wymagania, stan) {
  if (!wymagania || wymagania.brak) return { spelnia: true, warunki: [], braki: [], nieDziala: [] };
  const warunki = wymagania.warunki.map(w => ({ opis: opisWarunku(w), dzialanie: !!w.dzialanie, ..._ocenJeden(w, stan) }));
  const braki = warunki.filter(w => !w.spelnia && !w.dzialanie).map(w => w.brak);
  const nieDziala = warunki.filter(w => !w.spelnia && w.dzialanie).map(w => w.brak);
  return { spelnia: !braki.length, warunki, braki, nieDziala };
}

/* -------------------------------------------- */
/*  Sztuczki i klasy                              */
/* -------------------------------------------- */

let _sztuczki = null;

/** Wymagania wszystkich Sztuczek, rozebrane raz (rzuca, jeśli któreś `req` jest spoza słownika). */
export function wymaganiaSztuczek() {
  _sztuczki ??= Object.freeze(Object.fromEntries(Object.entries(SZTUCZKI).map(([id, s]) => [id, Object.freeze(parsujWymagania(s.req))])));
  return _sztuczki;
}

/** Wymagania jednej Sztuczki albo `null` (nieznany identyfikator). */
export function wymaganiaSztuczki(id) {
  return wymaganiaSztuczek()[id] ?? null;
}

/** Wymaganie wstępne klasy (s. 48, 59) w tej samej postaci co Sztuczki. */
export function wymaganiaKlasy(klasa) {
  const r = CLASSES[klasa]?.requirement;
  if (!r) return { brak: true, warunki: [] };
  return { brak: false, warunki: [{ typ: "cecha", cechy: [r.ability], min: Number(r.value) }] };
}
