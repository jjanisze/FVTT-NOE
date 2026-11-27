/**
 * Neuroshima 5e — krok 5 „Sprzęt”: sklep startowy, budżet i pozycje zestawu klasy (NOE s. 50, 59, 66–101, 201–203;
 * PLAN_tworzenie_postaci.md §3.4, D5, D6, D17, E4).
 *
 * Czysty: bez `game`, bez dokumentów. Warstwa Foundry — `actors/tworzenie-sprzet.mjs`.
 *
 * ## Reguły
 *
 *   - **Zestaw klasy**: plecak (z Zasobami: prowiant, woda) i stały sprzęt zawsze; (A) gamble na zakupy albo (B) lista
 *     przedmiotów (`ZESTAWY_KLAS`). Wybory z „zawsze” (instrument do 50 gb, „jeden dowolny zestaw narzędzi”) i tytuły
 *     dwóch książek naukowca (D28) gracz robi w kroku — bez nich zestawu nie da się wziąć.
 *   - **Budżet** — `budzetSprzetu` (A + 50 za rezygnację ze Sztuczki + 100 gb × poziom przy starcie wyżej). Sklep
 *     działa też przy (B), gdy budżet z gambli albo z poziomu jest większy od zera.
 *   - **Sklep**: każdy towar handlu (`towarHandlu` — przedmiot z dostępnością, nie zaślepka); dostępności się przy
 *     tworzeniu nie losuje (D6). Cena z podręcznika razy mnożnik Koloru (D6): Rdza ×2 wszystko; Stal ×½ broń i
 *     amunicja (rozdział Broń: broń, amunicja, granaty, miny, ulepszenia; pancerze nie); Chrom ×½ środki leczące.
 *   - **Nówka sztuka** (Asgard, s. 60): osobne miejsce na jeden przedmiot wart najwyżej 100 gb (cena z Kolorem);
 *     niewykorzystana część nie przechodzi do budżetu.
 *   - **Reszta → amunicja** (D5) — `resztaNaAmunicje`; reszta poniżej najtańszego naboju przepada.
 */

import { KATALOG } from "./recipes-data.mjs";
import { towarHandlu, grupaTowaru } from "./handel-rules.mjs";
import { GRUPY_TOWARU } from "./handel-data.mjs";
import { mnoznikCeny, nowkaSztuka } from "./tworzenie-rules.mjs";
import { ZESTAWY_KLAS, ZASOBY_REF, wpisPozycji } from "./zestawy-data.mjs";

const EPS = 1e-9;
const _num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const _r2 = v => Math.round(_num(v) * 100) / 100;

/* -------------------------------------------- */
/*  Ceny z Kolorem (D6)                          */
/* -------------------------------------------- */

/**
 * Kategorie katalogu → kategoria cenowa Koloru (`KATEGORIE_CEN_KOLORU`). Broń = rozdział Broń bez amunicji (s. 116–129:
 * broń biała, dystansowa, granaty, miny i ładunki, ulepszenia); amunicja = amunicja, pociski, magazynki; leczenie =
 * lekarstwa (s. 131). Pancerze to osobny rozdział — bez mnożnika Stali.
 */
export const KATEGORIE_KOLORU = Object.freeze({
  bron: Object.freeze(["bron-biala", "bron-miotana", "luki", "kusze", "bron-palna", "granaty", "ulepszenia-biale", "ulepszenia-dystansowe"]),
  amunicja: Object.freeze(["amunicja", "amunicja-ciezka", "pociski", "magazynki"]),
  leczenie: Object.freeze(["leki"])
});

/** Kategoria cenowa Koloru wpisu katalogu albo `null`. Ulepszenia (`addon:`) są bronią, także optyka. */
export function kategoriaKoloru(wpis) {
  if (!wpis) return null;
  if (String(wpis.ref ?? "").startsWith("addon:")) return "bron";
  for (const [kat, lista] of Object.entries(KATEGORIE_KOLORU)) if (lista.includes(wpis.kategoria)) return kat;
  return null;
}

/** Cena przy tworzeniu: z podręcznika razy mnożnik Koloru. */
export function cenaStartowa(wpis, { kolor = "brak" } = {}) {
  return _r2(_num(wpis?.cena) * mnoznikCeny(kolor, kategoriaKoloru(wpis)));
}

/* -------------------------------------------- */
/*  Katalog sklepu                               */
/* -------------------------------------------- */

/** Grupy sklepu w kolejności listy (`GRUPY_TOWARU` punktu handlowego). */
export const GRUPY_SKLEPU = Object.freeze(Object.entries(GRUPY_TOWARU).map(([id, g]) => Object.freeze({ id, label: g.label })));

const _katalogi = new Map();

/**
 * Towar sklepu startowego: wpisy katalogu z ceną po Kolorze, grupą i wagą, po grupie i nazwie.
 * @returns {ReadonlyArray<{ref: string, nazwa: string, cena: number, cenaPodr: number, waga: number, grupa: string, kategoria: string}>}
 */
export function katalogSklepu({ kobalt = false, kolor = "brak" } = {}) {
  const klucz = `${kobalt ? 1 : 0}:${kolor}`;
  if (_katalogi.has(klucz)) return _katalogi.get(klucz);
  const kolejnosc = Object.keys(GRUPY_TOWARU);
  const wpisy = [...KATALOG.values()]
    .filter(w => _num(w.cena) > 0 && towarHandlu(w, { kobalt }))
    .map(w => Object.freeze({
      ref: w.ref, nazwa: w.nazwa, cena: cenaStartowa(w, { kolor }), cenaPodr: _num(w.cena), waga: _num(w.waga),
      grupa: grupaTowaru(w), kategoria: w.kategoria
    }))
    .sort((a, b) => (kolejnosc.indexOf(a.grupa) - kolejnosc.indexOf(b.grupa)) || a.nazwa.localeCompare(b.nazwa, "pl"));
  const out = Object.freeze(wpisy);
  _katalogi.set(klucz, out);
  return out;
}

/** Wpis sklepu po `ref` albo `null`. */
export function wpisSklepu(ref, o = {}) {
  return katalogSklepu(o).find(w => w.ref === ref) ?? null;
}

/**
 * Wydatki koszyka względem budżetu. Pozycje spoza sklepu liczą się jako `nieznane` (bez ceny).
 * @param {number} budzet
 * @param {{ref: string, ilosc: number}[]} koszyk
 * @returns {{wydane: number, zostalo: number, przekroczono: boolean, pozycje: object[], nieznane: string[]}}
 */
export function rachunek(budzet, koszyk = [], o = {}) {
  const pozycje = [];
  const nieznane = [];
  for (const p of koszyk ?? []) {
    const w = wpisSklepu(p.ref, o);
    const ilosc = Math.max(0, Math.trunc(_num(p.ilosc)));
    if (!ilosc) continue;
    if (!w) { nieznane.push(p.ref); continue; }
    pozycje.push({ ...w, ilosc, suma: _r2(w.cena * ilosc) });
  }
  const wydane = _r2(pozycje.reduce((s, p) => s + p.suma, 0));
  const zostalo = _r2(_num(budzet) - wydane);
  return { wydane, zostalo, przekroczono: zostalo < -EPS, pozycje, nieznane };
}

/** Koszyk po zmianie ilości pozycji o `krok` (bez ujemnych, pozycje z 0 znikają). */
export function zmienKoszyk(koszyk = [], ref, krok) {
  const out = (koszyk ?? []).map(p => ({ ...p }));
  const p = out.find(x => x.ref === ref);
  if (p) p.ilosc = Math.max(0, Math.trunc(_num(p.ilosc)) + Math.trunc(_num(krok)));
  else if (krok > 0) out.push({ ref, ilosc: Math.trunc(_num(krok)) });
  return out.filter(x => x.ilosc > 0);
}

/* -------------------------------------------- */
/*  Zestaw klasy                                 */
/* -------------------------------------------- */

/** Wybory gracza z „zawsze” klasy: `{ wybor, opis, maksCena? }[]`. */
export function wyboryKlasy(klasa) {
  return (ZESTAWY_KLAS[klasa]?.zawsze ?? []).filter(x => x.wybor);
}

/**
 * Do czego wybór się odnosi: instrument (kategoria „instrumenty”, cena z Kolorem ≤ `maksCena`) albo dowolny zestaw
 * narzędzi (kategoria „zestawy”). Po nazwie.
 */
export function opcjeWyboru(wybor, { kolor = "brak" } = {}) {
  const w = typeof wybor === "string" ? { wybor } : wybor ?? {};
  const kat = w.wybor === "instrument" ? "instrumenty" : w.wybor === "zestawNarzedzi" ? "zestawy" : null;
  if (!kat) return [];
  return [...KATALOG.values()]
    .filter(k => k.kategoria === kat && !k.zaslepka && (w.maksCena == null || cenaStartowa(k, { kolor }) <= w.maksCena + EPS))
    .map(k => ({ ref: k.ref, nazwa: k.nazwa, cena: cenaStartowa(k, { kolor }) }))
    .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
}

/** Ile tytułów książek zestaw ma do nazwania (pozycje z `losuj`). */
export function liczbaKsiazek(klasa) {
  return (ZESTAWY_KLAS[klasa]?.plecak ?? []).filter(p => p.losuj).reduce((n, p) => n + p.ilosc, 0);
}

/**
 * Pozycje zestawu klasy do wydania: plecak, stały sprzęt, wybory, (B) przy tej opcji i Zasoby. Pozycja z tytułem
 * (książka) idzie po jednej sztuce z numerem `ksiazka`; tytuły — `ksiazki[nr]`.
 * @param {string} klasa
 * @param {{opcja?: "A"|"B", wybory?: Record<string, string>, ksiazki?: string[]}} [o]
 * @returns {{ref: string, ilosc: number, ksiazka?: number, tytul?: string, zrodlo: string}[]}
 */
export function pozycjeSprzetu(klasa, { opcja = "A", wybory = {}, ksiazki = [] } = {}) {
  const z = ZESTAWY_KLAS[klasa];
  if (!z) throw new Error(`sprzęt: nieznana klasa „${klasa}”`);
  const out = [];
  let nr = 0;
  for (const p of z.plecak) {
    if (p.losuj) {
      for (let i = 0; i < p.ilosc; i++, nr++) out.push({ ref: p.ref, ilosc: 1, ksiazka: nr, tytul: String(ksiazki?.[nr] ?? "").trim(), zrodlo: "plecak" });
    } else out.push({ ref: p.ref, ilosc: p.ilosc, zrodlo: "plecak" });
  }
  for (const [zasob, ile] of Object.entries(z.zasoby)) out.push({ ref: ZASOBY_REF[zasob], ilosc: ile, zrodlo: "plecak" });
  for (const p of z.zawsze) {
    if (p.ref) out.push({ ref: p.ref, ilosc: p.ilosc, zrodlo: "zawsze" });
    else if (p.wybor && wybory?.[p.wybor]) out.push({ ref: wybory[p.wybor], ilosc: 1, zrodlo: "wybor" });
  }
  if (opcja === "B") for (const p of z.B) out.push({ ref: p.ref, ilosc: p.ilosc, zrodlo: "B" });
  return out;
}

/** Waga pozycji (zestaw WKK z Kobaltem — realistyczna). */
export function wagaPozycji(pozycje = [], { kobalt = false } = {}) {
  let kg = 0;
  for (const p of pozycje) kg += (wpisPozycji(p.ref, { kobalt })?.waga ?? 0) * _num(p.ilosc);
  return Math.round(kg * 1000) / 1000;
}

/**
 * Ocena kroku przed wydaniem: braki wyborów i tytułów, budżet, Nówka sztuka. Ostrzeżenia nie blokują.
 * @param {object} o
 * @param {string} o.klasa
 * @param {"A"|"B"} o.opcja
 * @param {Record<string, string>} [o.wybory]
 * @param {string[]} [o.ksiazki]
 * @param {number} o.budzet                   gb
 * @param {{ref: string, ilosc: number}[]} [o.koszyk]
 * @param {string|null} [o.nowka]             `ref` przedmiotu Nówki sztuki
 * @param {boolean} [o.maNowke]               postać ma zdolność Nówka sztuka
 * @param {string} [o.kolor]
 * @param {boolean} [o.kobalt]
 * @returns {{bledy: string[], rachunek: ReturnType<typeof rachunek>}}
 */
export function ocenSprzet({ klasa, opcja, wybory = {}, ksiazki = [], budzet = 0, koszyk = [], nowka = null, maNowke = false, kolor = "brak", kobalt = false } = {}) {
  const bledy = [];
  if (!ZESTAWY_KLAS[klasa]) return { bledy: ["Najpierw klasa."], rachunek: rachunek(0, []) };
  if (opcja !== "A" && opcja !== "B") bledy.push("Wybierz (A) gamble albo (B) zestaw przedmiotów.");
  for (const w of wyboryKlasy(klasa)) {
    const ref = wybory?.[w.wybor];
    if (!ref) bledy.push(`Wybierz: ${w.opis}.`);
    else if (!opcjeWyboru(w, { kolor }).some(o => o.ref === ref)) bledy.push(`${w.opis}: ten przedmiot się nie nadaje.`);
  }
  const n = liczbaKsiazek(klasa);
  for (let i = 0; i < n; i++) if (!String(ksiazki?.[i] ?? "").trim()) bledy.push(`Książka ${i + 1}: wylosuj albo wpisz tytuł.`);
  const r = rachunek(budzet, koszyk, { kobalt, kolor });
  if (r.przekroczono) bledy.push(`Zakupy przekraczają budżet: ${r.wydane} z ${_r2(budzet)} gb.`);
  if (r.nieznane.length) bledy.push(`Poza sklepem: ${r.nieznane.join(", ")}.`);
  if (nowka) {
    const w = KATALOG.get(nowka);
    if (!maNowke) bledy.push("Nówka sztuka: postać nie ma tej zdolności (Asgard).");
    else if (!w || !towarHandlu(w, { kobalt })) bledy.push("Nówka sztuka: tego przedmiotu nie ma w sklepie.");
    else {
      const ns = nowkaSztuka(w.cena, { kolor, kategoria: kategoriaKoloru(w) });
      if (!ns.dozwolona) bledy.push(`Nówka sztuka: ${w.nazwa} wart ${ns.wartosc} gb — najwyżej ${ns.maks}.`);
    }
  }
  return { bledy, rachunek: r };
}

export const __testing = Object.freeze({ _katalogi });
