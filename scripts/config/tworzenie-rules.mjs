/**
 * Neuroshima 5e — tworzenie postaci: czyste zasady (PLAN_tworzenie_postaci.md §3, E0).
 *
 * Czysty: bez `game`, bez `CONFIG`, bez dokumentów. Okno „Tworzenie postaci” (`actors/tworzenie-postaci.mjs`, E1),
 * kreator towarzysza, Poligon i `pregeny.js` wołają te same funkcje — jedna ocena, jedna księga. Dane RAW:
 * `config/tworzenie-data.mjs`; wymagania Sztuczek i wieloklasowości jako struktura: `config/wymagania.mjs`.
 *
 * ## Reguły
 *
 *   - **Cechy Bazowe** (s. 48–49): zestaw A/B/C albo zakup za 27 pkt (8–15); gotowe wartości wg klasy to zestaw A.
 *     Każdy zestaw kosztuje dokładnie 27 pkt, więc zestaw jest też legalnym zakupem. Wymaganie klasy (Cecha główna
 *     15) przy rozdzielaniu bazy (s. 49: „pamiętając, że musisz spełnić minimalne wymaganie wybranej klasy”).
 *   - **Limit** (D1): przy tworzeniu 18, potem 20 (s. 18). Premia ponad limit przepada i trafia do księgi jako
 *     `utracone`; ujemne zmiany (odmowa choroby albo fobii) nie znają limitu.
 *   - **Księga** (§3.1): lista `{ cecha, delta, zrodlo }` — baza (delta = wartość), potem zmiany w kolejności.
 *     Wynik liczy się zawsze od nowa z żądanych delt, więc ponowienie kroku Cech przelicza, a nie nadpisuje.
 *   - **Obowiązki** (s. 56, 201–202, D3, D4): Rdza — choroba, Rtęć — fobia, wiek 30–49 — jedna z dwóch (wybiera
 *     gracz), wiek ≥ 50 — obie. Obowiązkowa nie ma odmowy.
 *   - **Choroba i fobia** (s. 109, 112): przyjęcie +1 do wybranej Cechy (≤ 18; Cechy na limicie wyłączone), odmowa
 *     obu −1 (tylko dobrowolna); choroba daje 3 dawki leku.
 *   - **Sprzęt** (s. 50, 59, D5, D6): budżet = (A) klasy + 50 za rezygnację ze Sztuczki + 100 gb × poziom przy
 *     starcie wyżej; reszta → amunicja, `⌊reszta ÷ (cena × mnożnik Koloru)⌋`.
 *   - **Kolory a PW** (s. 201–203, D19): Rdza −2, Rtęć −3, Stal +1, Chrom +2 przy każdym awansie.
 *   - **Fuks startowy** (s. 51, 202, D12): 1; Rtęć 0.
 */

import { CLASSES } from "./classes-data.mjs";
import { POCHODZENIA, ORIGIN_ABILITIES, ZACHOWANIA } from "./pochodzenia-data.mjs";
import { CHRONIC_DISEASES } from "./diseases-data.mjs";
import { PHOBIAS } from "./phobias-data.mjs";
import { KOBALT_AMMO } from "../wkk/config/ammo-data.mjs";
import {
  CECHY, SKROTY_CECH, ZESTAWY_CECH, KOSZT_CECHY, BUDZET_ZAKUPU, SPOSOBY_CECH, LIMIT_CECHY, PODSUMOWANIE_KLAS,
  GOTOWE_CECHY, SYLWETKI, WIEK, KOLORY_TWORZENIA, GAMBLE_ZAMIAST_SZTUCZKI, GAMBLE_ZA_POZIOM, NOWKA_SZTUKA_MAKS,
  FUKSY_STARTOWE, DAWKI_LEKU_STARTOWE
} from "./tworzenie-data.mjs";

export { KOSZT_CECHY };

const EPS = 1e-9;
const _num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const _int = v => Math.trunc(_num(v));

/** Rozkład jako `{str: …}` z tablicy (kolejność `CECHY`) albo z obiektu. */
export function rozkladCech(rozklad) {
  if (Array.isArray(rozklad)) return Object.fromEntries(CECHY.map((c, i) => [c, rozklad[i]]));
  return Object.fromEntries(CECHY.map(c => [c, rozklad?.[c]]));
}

/* -------------------------------------------- */
/*  Krok 2 — Cechy Bazowe (s. 48–49)             */
/* -------------------------------------------- */

/**
 * Kupowanie cech z budżetem (s. 48): każda wartość 8–15 z tabeli, suma kosztów ≤ budżet.
 * @param {number[]|Record<string, number>} rozklad  sześć wartości (tablica albo `{str: 8, …}`)
 * @param {number} budzet  27 dla BG, 24 dla ludzkiego towarzysza (`BUDZET_ZAKUPU`)
 * @returns {{poprawny: boolean, wydane: number, budzet: number, bledy: string[]}}
 */
export function kupowanieCech(rozklad, budzet = BUDZET_ZAKUPU.bg) {
  const wartosci = Array.isArray(rozklad) ? rozklad : CECHY.map(id => rozklad?.[id]);
  const bledy = [];
  if (wartosci.length !== 6) bledy.push(`potrzeba 6 wartości, jest ${wartosci.length}`);
  let wydane = 0;
  for (const v of wartosci) {
    const k = KOSZT_CECHY[_num(v)];
    if (k === undefined) bledy.push(`wartość ${v} poza tabelą kupowania (8–15)`);
    else wydane += k;
  }
  if (wydane > budzet) bledy.push(`wydane ${wydane} > budżet ${budzet}`);
  return { poprawny: !bledy.length, wydane, budzet, bledy };
}

/** Który zestaw (s. 48) to ten rozkład w dowolnej kolejności — `"A"`, `"B"`, `"C"` albo `null`. */
export function ktoryZestaw(rozklad) {
  const a = CECHY.map(c => _num(rozkladCech(rozklad)[c])).sort((x, y) => y - x);
  for (const [klucz, z] of Object.entries(ZESTAWY_CECH)) {
    if (a.every((v, i) => v === z[i])) return klucz;
  }
  return null;
}

/** Gotowe wartości klasy (s. 49) jako nowy obiekt albo `null`. */
export function gotoweCechy(klasa) {
  return GOTOWE_CECHY[klasa] ? { ...GOTOWE_CECHY[klasa] } : null;
}

/** Wymaganie klasy (s. 48: „Wymagana wartość Cechy”) — `{ cecha, min }` albo `null`. */
export function wymaganieKlasy(klasa) {
  const r = CLASSES[klasa]?.requirement;
  return r ? { cecha: r.ability, min: _num(r.value) } : null;
}

/**
 * Czy Cechy spełniają wymaganie klasy.
 * @returns {{spelnia: boolean, cecha: string|null, min: number|null, ma: number|null, opis: string}}
 */
export function spelniaWymaganieKlasy(klasa, cechy) {
  const w = wymaganieKlasy(klasa);
  if (!w) return { spelnia: true, cecha: null, min: null, ma: null, opis: "" };
  const ma = _num(cechy?.[w.cecha]);
  const spelnia = ma >= w.min;
  const label = CLASSES[klasa]?.label ?? klasa;
  return {
    spelnia, cecha: w.cecha, min: w.min, ma,
    opis: spelnia ? "" : `${label} wymaga ${SKROTY_CECH[w.cecha]} ${w.min} (jest ${ma})`
  };
}

/**
 * Ocena Cech Bazowych z kroku 2. Legalność nie zależy od zakładki, w której gracz je ustawił: rozkład jest legalny,
 * gdy pasuje do któregoś dozwolonego sposobu (D2), i spełnia wymaganie klasy.
 *
 * @param {object} p
 * @param {Record<string, number>|number[]} p.baza
 * @param {string|null} [p.klasa]
 * @param {string[]} [p.dozwolone]  klucze `SPOSOBY_CECH`; domyślnie oba
 * @returns {{poprawny: boolean, bledy: string[], zestaw: string|null, zakup: ReturnType<typeof kupowanieCech>,
 *   gotowe: boolean, wymaganie: ReturnType<typeof spelniaWymaganieKlasy>}}
 */
export function ocenBaze({ baza, klasa = null, dozwolone = Object.keys(SPOSOBY_CECH) } = {}) {
  const b = rozkladCech(baza);
  const zestaw = ktoryZestaw(b);
  const zakup = kupowanieCech(b, BUDZET_ZAKUPU.bg);
  const g = klasa ? GOTOWE_CECHY[klasa] : null;
  const gotowe = !!g && CECHY.every(c => _num(b[c]) === g[c]);
  const wymaganie = spelniaWymaganieKlasy(klasa, b);
  const bledy = [];
  const okZestaw = dozwolone.includes("zestaw") && !!zestaw;
  const okZakup = dozwolone.includes("zakup") && zakup.poprawny;
  if (!okZestaw && !okZakup) {
    if (dozwolone.includes("zakup")) bledy.push(...zakup.bledy);
    else bledy.push("to nie jest żaden z zestawów A, B, C");
  }
  if (!wymaganie.spelnia) bledy.push(wymaganie.opis);
  return { poprawny: !bledy.length, bledy, zestaw, zakup, gotowe, wymaganie };
}

/**
 * Sposoby ustalania Cech dozwolone w świecie (D2): ustawienie `oba` | `zestaw` | `zakup` → klucze `SPOSOBY_CECH`.
 * Nieznana wartość = oba (bezpieczny domyślny wg s. 48).
 */
export function dozwoloneSposoby(ustawienie) {
  if (ustawienie === "zestaw" || ustawienie === "zakup") return [ustawienie];
  return Object.keys(SPOSOBY_CECH);
}

/**
 * Kolejność Cech pod klasę: od najwyższej w *Gotowych wartościach* (s. 49), remisy w kolejności karty. Bez klasy —
 * kolejność karty.
 */
export function kolejnoscPodKlase(klasa) {
  const g = GOTOWE_CECHY[klasa];
  if (!g) return [...CECHY];
  return [...CECHY].sort((a, b) => (g[b] - g[a]) || (CECHY.indexOf(a) - CECHY.indexOf(b)));
}

/**
 * Zestaw (s. 48) rozdany pod klasę: najwyższa wartość do Cechy, którą klasa ceni najwyżej. Dla zestawu A daje dokładnie
 * Gotowe wartości klasy; dla B i C — ten sam porządek, więc wymaganie klasy jest od razu spełnione.
 * @returns {Record<string, number>|null}
 */
export function domyslnyRozklad(zestaw, klasa = null) {
  const z = ZESTAWY_CECH[zestaw];
  if (!z) return null;
  const kolejnosc = kolejnoscPodKlase(klasa);
  return Object.fromEntries(CECHY.map(c => [c, z[kolejnosc.indexOf(c)]]));
}

/**
 * Przypisanie wartości zestawu do Cechy z zamianą: Cecha, która tę wartość miała, dostaje dotychczasową wartość
 * wskazanej. Rozkład zostaje permutacją zestawu. Wartość spoza rozkładu — bez zmian.
 */
export function zamienWartosc(rozklad, cecha, wartosc) {
  const r = rozkladCech(rozklad);
  const v = _int(wartosc);
  if (!CECHY.includes(cecha) || _int(r[cecha]) === v) return r;
  const inna = CECHY.find(c => c !== cecha && _int(r[c]) === v);
  if (!inna) return r;
  return { ...r, [inna]: _int(r[cecha]), [cecha]: v };
}

/**
 * Zamiana wartości dwóch Cech (szablon: wartość przeciągnięta na inną Cechę). W odróżnieniu od `zamienWartosc` nie
 * szuka Cechy po wartości — przy powtórzonych wartościach (szablon B: trzy razy 15) zamienia dokładnie te dwie.
 * Nieznana Cecha albo ta sama — bez zmian.
 */
export function zamienCechy(rozklad, a, b) {
  const r = rozkladCech(rozklad);
  if (!CECHY.includes(a) || !CECHY.includes(b) || a === b) return r;
  return { ...r, [a]: r[b], [b]: r[a] };
}

/** Rozkład zakupu na start: wszystkie Cechy po 8 (0 pkt). */
export function pustyZakup() {
  return Object.fromEntries(CECHY.map(c => [c, 8]));
}

/**
 * Zakup (s. 48): Cecha o `krok` (±1) w granicach 8–15 i budżetu.
 * @returns {{rozklad: Record<string, number>, zmieniono: boolean, powod: string, wydane: number, zostalo: number}}
 */
export function zmienZakup(rozklad, cecha, krok, budzet = BUDZET_ZAKUPU.bg) {
  const r = rozkladCech(rozklad);
  const wydane = kupowanieCech(r, budzet).wydane;
  const wynik = (nowy, zmieniono, powod = "") => {
    const w = kupowanieCech(nowy, budzet).wydane;
    return { rozklad: nowy, zmieniono, powod, wydane: w, zostalo: budzet - w };
  };
  if (!CECHY.includes(cecha)) return wynik(r, false, `nieznana Cecha „${cecha}”`);
  const v = _int(r[cecha]) + Math.sign(_int(krok));
  if (KOSZT_CECHY[v] === undefined) return wynik(r, false, v > 15 ? "najwyżej 15 przy zakupie" : "najmniej 8 przy zakupie");
  const nowy = { ...r, [cecha]: v };
  const koszt = kupowanieCech(nowy, budzet).wydane;
  if (koszt > budzet) return wynik(r, false, `brak punktów: ${SKROTY_CECH[cecha]} ${v} kosztuje ${KOSZT_CECHY[v] - KOSZT_CECHY[_int(r[cecha])]}, zostało ${budzet - wydane}`);
  return wynik(nowy, true);
}

/* -------------------------------------------- */
/*  Limit 18 / 20 i księga (§3.1, §3.2, D1)      */
/* -------------------------------------------- */

/** Źródła wpisów księgi. */
export const ZRODLA_KSIEGI = Object.freeze({
  baza: "Cechy Bazowe",
  pochodzenie: "Pochodzenie",
  sztuczka: "Sztuczka",
  choroba: "Choroba",
  fobia: "Fobia",
  odmowa: "Odmowa choroby albo fobii",
  awans: "Rozwój Cechy z awansu",
  mg: "MG"
});

/** Źródła, które przychodzą po [Zatwierdź] — limit BG 20 (s. 18) zamiast 18. */
const ZRODLA_PO_TWORZENIU = new Set(["awans", "mg"]);

/** Limit dla wpisu: jawny `limit`, inaczej 20 dla awansu i MG, 18 dla reszty. */
export function limitWpisu(wpis) {
  if (Number.isFinite(wpis?.limit)) return wpis.limit;
  return ZRODLA_PO_TWORZENIU.has(wpis?.zrodlo) ? LIMIT_CECHY.bg : LIMIT_CECHY.tworzenie;
}

/**
 * Jedna zmiana Cechy z limitem. Dodatnia część ponad limit przepada; wartość już ponad limitem nie spada.
 * @returns {{wartosc: number, zastosowano: number, utracone: number}}
 */
export function zastosujDelte(wartosc, delta, limit = LIMIT_CECHY.tworzenie) {
  const v = _int(wartosc);
  const d = _int(delta);
  if (d <= 0) return { wartosc: Math.max(0, v + d), zastosowano: Math.max(-v, d), utracone: 0 };
  const zastosowano = Math.max(0, Math.min(d, limit - v));
  return { wartosc: v + zastosowano, zastosowano, utracone: d - zastosowano };
}

/** Wpisy bazy do księgi. */
export function wpisyBazy(baza) {
  const b = rozkladCech(baza);
  return CECHY.map(c => ({ cecha: c, delta: _int(b[c]), zrodlo: "baza" }));
}

/**
 * Wynik księgi: wartości Cech i, dla każdego wpisu, ile naprawdę weszło i ile przepadło. Liczone od nowa z żądanych
 * delt — zapisane wcześniej `utracone` nie mają znaczenia.
 * @param {{cecha: string, delta: number, zrodlo: string, limit?: number, opis?: string}[]} ksiega
 * @returns {{wartosci: Record<string, number>, wpisy: object[], utracone: object[]}}
 */
export function przeliczKsiege(ksiega = []) {
  const wartosci = Object.fromEntries(CECHY.map(c => [c, 0]));
  const wpisy = [];
  for (const w of ksiega ?? []) {
    if (!CECHY.includes(w?.cecha)) throw new Error(`księga: nieznana Cecha „${w?.cecha}”`);
    if (w.zrodlo === "baza") {
      wartosci[w.cecha] = _int(w.delta);
      wpisy.push({ ...w, zastosowano: _int(w.delta), utracone: 0 });
      continue;
    }
    const r = zastosujDelte(wartosci[w.cecha], w.delta, limitWpisu(w));
    wartosci[w.cecha] = r.wartosc;
    wpisy.push({ ...w, zastosowano: r.zastosowano, utracone: r.utracone });
  }
  return { wartosci, wpisy, utracone: wpisy.filter(w => w.utracone > 0) };
}

/** Księga z nową bazą: wpisy bazy podmienione, reszta zostaje w kolejności (ponowienie kroku Cech). */
export function zmienBaze(ksiega, baza) {
  return [...wpisyBazy(baza), ...(ksiega ?? []).filter(w => w.zrodlo !== "baza")];
}

/** Kolejność źródeł w księdze: kolejność kroków RAW, potem awans i MG. */
const _RANGA_ZRODLA = Object.fromEntries(Object.keys(ZRODLA_KSIEGI).map((z, i) => [z, i]));

/**
 * Księga z podmienionymi wpisami jednego źródła (Pochodzenie po menedżerze tła, po jego cofnięciu — pusta lista).
 * Wpisy idą na miejsce swojego źródła, nie na koniec, bo limit liczy się po kolei: baza, Pochodzenie, Sztuczka…
 */
export function zamienWpisy(ksiega, zrodlo, wpisy = []) {
  const reszta = (ksiega ?? []).filter(w => w.zrodlo !== zrodlo);
  const nowe = (wpisy ?? []).map(w => ({ ...w, zrodlo }));
  const ranga = w => _RANGA_ZRODLA[w.zrodlo] ?? Number.MAX_SAFE_INTEGER;
  return [...reszta, ...nowe]
    .map((w, i) => ({ w, i }))
    .sort((a, b) => (ranga(a.w) - ranga(b.w)) || (a.i - b.i))
    .map(x => x.w);
}

/**
 * Wpisy Pochodzenia do księgi z premii tła (`AbilityScoreImprovement.configuration.fixed`). Żądana delta to premia
 * z podręcznika; ile weszło, liczy `przeliczKsiege` (limit 18).
 */
export function wpisyPochodzenia(pochodzenie, fixed = {}) {
  return CECHY
    .filter(c => _int(fixed?.[c]) > 0)
    .map(c => ({ cecha: c, delta: _int(fixed[c]), zrodlo: "pochodzenie", opis: pochodzenie }));
}

/** Suma tego, co weszło z wpisów spoza bazy, na Cechę — kolumna „inne źródła” w kroku Cech. */
export function premieKsiegi(ksiega = []) {
  const { wpisy } = przeliczKsiege(ksiega);
  const out = Object.fromEntries(CECHY.map(c => [c, { suma: 0, zrodla: [] }]));
  for (const w of wpisy) {
    if (w.zrodlo === "baza") continue;
    out[w.cecha].suma += w.zastosowano;
    out[w.cecha].zrodla.push(w);
  }
  return out;
}

/**
 * D16: wartości na karcie inne niż wynik księgi — pokazujemy, nie blokujemy.
 * @returns {{cecha: string, karta: number, ksiega: number, opis: string}[]}
 */
export function pozaKsiega(wartosciKsiegi, naKarcie) {
  return CECHY
    .filter(c => _int(naKarcie?.[c]) !== _int(wartosciKsiegi?.[c]))
    .map(c => ({
      cecha: c, karta: _int(naKarcie?.[c]), ksiega: _int(wartosciKsiegi?.[c]),
      opis: `${SKROTY_CECH[c]} ${_int(naKarcie?.[c])} (księga ${_int(wartosciKsiegi?.[c])})`
    }));
}

/**
 * Premie, które nie zmieszczą się pod limitem — ostrzeżenie w oknie ASI przed zatwierdzeniem kroku (§3.2.2).
 * @param {Record<string, number>} cechy   wartości przed premią
 * @param {Record<string, number>} premie  `{dex: 1, …}`
 * @returns {{cecha: string, utracone: number, opis: string}[]}
 */
export function ostrzezeniaLimitu(cechy, premie, limit = LIMIT_CECHY.tworzenie) {
  const out = [];
  for (const [c, d] of Object.entries(premie ?? {})) {
    const { utracone } = zastosujDelte(cechy?.[c], d, limit);
    if (utracone > 0) out.push({ cecha: c, utracone, opis: `+${utracone} ${SKROTY_CECH[c] ?? c} przepada — limit ${limit} przy tworzeniu` });
  }
  return out;
}

/**
 * Co z premii ASI dnd5e naprawdę weszło: różnica `configuration.fixed` − `value.assignments` (§3.2.2).
 * @returns {Record<string, number>}  tylko Cechy ze stratą
 */
export function utraconeZAsi(fixed = {}, assignments = {}) {
  const out = {};
  for (const [c, d] of Object.entries(fixed ?? {})) {
    const lost = _int(d) - _int(assignments?.[c]);
    if (_int(d) > 0 && lost > 0) out[c] = lost;
  }
  return out;
}

/* -------------------------------------------- */
/*  Klasa i wieloklasowość (s. 48, 58–59)        */
/* -------------------------------------------- */

/** Klasa z k6 (s. 48, Podsumowanie klas). */
export function klasaZRzutu(k6) {
  return Object.entries(PODSUMOWANIE_KLAS).find(([, k]) => k.k6 === _int(k6))?.[0] ?? null;
}

/**
 * Awans w klasie (s. 58: „innej klasie, której wymagania spełniasz”; s. 59: „musisz spełniać wymaganie wstępne
 * dla danej klasy”). Kolejny poziom w posiadanej klasie — bez warunku; nowa klasa — jej wymaganie.
 * @param {{klasa: string, klasyPostaci?: string[], cechy: Record<string, number>}} p
 * @returns {{spelnia: boolean, nowa: boolean, wymaganie: ReturnType<typeof spelniaWymaganieKlasy>|null}}
 */
export function mozeAwansowacW({ klasa, klasyPostaci = [], cechy } = {}) {
  if (klasyPostaci.includes(klasa)) return { spelnia: true, nowa: false, wymaganie: null };
  const wymaganie = spelniaWymaganieKlasy(klasa, cechy);
  return { spelnia: wymaganie.spelnia, nowa: true, wymaganie };
}

/* -------------------------------------------- */
/*  Krok 3 — Pochodzenie (s. 50, 60–65)          */
/* -------------------------------------------- */

/** Czy wynik kości mieści się w zapisie „3–4” / „7”. */
export function wZakresie(zapis, wynik) {
  const m = /^(\d+)(?:\s*[–-]\s*(\d+))?$/.exec(String(zapis ?? "").trim());
  if (!m) return false;
  const od = Number(m[1]), do_ = Number(m[2] ?? m[1]);
  return _int(wynik) >= od && _int(wynik) <= do_;
}

/** Pochodzenie z k12. */
export function pochodzenieZRzutu(k12) {
  return Object.entries(POCHODZENIA).find(([, p]) => wZakresie(p.roll, k12))?.[0] ?? null;
}

/** Zdolność Pochodzenia z k6 (lista „wybierz lub wylosuj jedną”). */
export function zdolnoscPochodzeniaZRzutu(pochodzenie, k6) {
  return Object.entries(ORIGIN_ABILITIES)
    .find(([, a]) => a.origin === pochodzenie && wZakresie(a.roll, k6))?.[0] ?? null;
}

/** Zachowanie z Tabeli zachowań (k4). */
export function zachowanieZRzutu(pochodzenie, k4) {
  return ZACHOWANIA[pochodzenie]?.[_int(k4) - 1] ?? null;
}

/* -------------------------------------------- */
/*  Krok 4 — Sztuczka albo gamble (s. 50)        */
/* -------------------------------------------- */

/** „Jeśli chcesz mieć to szybko za sobą” — Sztuczka domyślna. */
export const SZTUCZKA_SZYBKA = "cwiczenieCzyniMistrza";

/* -------------------------------------------- */
/*  Kolory Neuroshimy (s. 201–203)               */
/* -------------------------------------------- */

/** Profil Koloru przy tworzeniu; nieznany klucz = bez Koloru. */
export function profilKoloru(kolor) {
  return KOLORY_TWORZENIA[kolor] ?? KOLORY_TWORZENIA.brak;
}

/**
 * Mnożnik ceny Koloru dla pozycji (D6: także sklep startowy i reszta → amunicja).
 * @param {string} kolor
 * @param {string|null} kategoria  `KATEGORIE_CEN_KOLORU` albo `null`
 */
export function mnoznikCeny(kolor, kategoria = null) {
  const c = profilKoloru(kolor).ceny ?? {};
  let m = _num(c.wszystko) || 1;
  if (kategoria && Number.isFinite(c[kategoria])) m *= c[kategoria];
  return m;
}

/** Korekta PW Koloru przy jednym awansie (Śmiertelność, Wytrwałość, Nieśmiertelność). */
export function pwKoloruZaPoziom(kolor) {
  return _int(profilKoloru(kolor).pwZaPoziom);
}

/** Korekta PW Koloru dla postaci na danym poziomie: tylko awanse, bez 1. poziomu. */
export function korektaPwKoloru(kolor, poziomCalkowity) {
  return pwKoloruZaPoziom(kolor) * Math.max(0, _int(poziomCalkowity) - 1);
}

/**
 * PW za jeden awans (s. 58): wartość klasy + mod. KON + korekta Koloru. RAW nie daje dolnego progu za poziom —
 * łączny próg PW ≥ 1 trzyma `computeNeuroshimaPW`.
 */
export function pwZaPoziom({ klasa, modKon = 0, kolor = "brak" } = {}) {
  const pw = CLASSES[klasa]?.pw;
  if (!pw) return null;
  return pw.perLevel + _int(modKon) + pwKoloruZaPoziom(kolor);
}

/** Fuksy na start (s. 51; Rtęć s. 202: brak Fuksów). */
export function fuksyStartowe(kolor) {
  const f = profilKoloru(kolor).fuksy;
  return Number.isFinite(f) ? f : FUKSY_STARTOWE;
}

/* -------------------------------------------- */
/*  Krok 5 — wygląd i wiek (s. 56)               */
/* -------------------------------------------- */

/** Sylwetka z k6. */
export function sylwetkaZRzutu(k6) {
  return Object.entries(SYLWETKI).find(([, s]) => s.k6.includes(_int(k6)))?.[0] ?? null;
}

/** Wzory rzutów wzrostu i wagi sylwetki (zapis Foundry). */
export function wzorySylwetki(sylwetka) {
  const s = SYLWETKI[sylwetka];
  if (!s) return null;
  return { wzrost: `${s.wzrost.baza} + ${s.wzrost.k10}d10`, waga: `${s.waga.baza} + ${s.waga.k10}d10` };
}

/** Wzrost (cm) i waga (kg) z sum kości k10. */
export function wzrostIWaga(sylwetka, sumaWzrostu, sumaWagi) {
  const s = SYLWETKI[sylwetka];
  if (!s) return null;
  return { wzrost: s.wzrost.baza + _int(sumaWzrostu), waga: s.waga.baza + _int(sumaWagi) };
}

/** Wzór wieku: 10 + 5k10. */
export const WZOR_WIEKU = `${WIEK.baza} + ${WIEK.k10}d10`;

/** Wiek z sumy 5k10. */
export function wiekZRzutu(suma5k10) {
  return WIEK.baza + _int(suma5k10);
}

/**
 * Obowiązki choroby i fobii (s. 56, 201–202; D3, D4).
 *
 * @param {{wiek?: number|null, kolor?: string, wybor?: "choroba"|"fobia"|null}} p
 *   `wybor` — co gracz wybrał przy wieku 30–49 (D4); bez niego `jednaZDwoch` zostaje otwarte
 * @returns {{choroba: {obowiazkowa: boolean, zrodla: string[]}, fobia: {obowiazkowa: boolean, zrodla: string[]},
 *   jednaZDwoch: boolean}}  `jednaZDwoch` — wiek wymaga jednej z dwóch, a żadna nie jest jeszcze obowiązkowa
 */
export function obowiazki({ wiek = null, kolor = "brak", wybor = null } = {}) {
  const p = profilKoloru(kolor);
  const choroba = { obowiazkowa: false, zrodla: [] };
  const fobia = { obowiazkowa: false, zrodla: [] };
  if (p.choroba) { choroba.obowiazkowa = true; choroba.zrodla.push(kolor); }
  if (p.fobia) { fobia.obowiazkowa = true; fobia.zrodla.push(kolor); }
  const w = Number.isFinite(Number(wiek)) && wiek !== null ? Number(wiek) : null;
  let jednaZDwoch = false;
  if (w !== null && w >= WIEK.oba) {
    choroba.obowiazkowa = true; choroba.zrodla.push("wiek");
    fobia.obowiazkowa = true; fobia.zrodla.push("wiek");
  } else if (w !== null && w >= WIEK.jednoZDwoch && !choroba.obowiazkowa && !fobia.obowiazkowa) {
    // „Z pewnością cierpi na chorobę przewlekłą lub ma fobię” — stan; obowiązek z Koloru już go spełnia.
    if (wybor === "choroba") { choroba.obowiazkowa = true; choroba.zrodla.push("wiek"); }
    else if (wybor === "fobia") { fobia.obowiazkowa = true; fobia.zrodla.push("wiek"); }
    else jednaZDwoch = true;
  }
  return { choroba, fobia, jednaZDwoch };
}

/* -------------------------------------------- */
/*  Choroba i fobia (s. 109, 112)                */
/* -------------------------------------------- */

const _zTabeliK8 = (tabela, k8) => Object.entries(tabela).find(([, d]) => d.roll === _int(k8))?.[0] ?? null;

/** Choroba przewlekła z k8 (Tabela losowych chorób przewlekłych). */
export function chorobaZRzutu(k8) {
  return _zTabeliK8(CHRONIC_DISEASES, k8);
}

/** Fobia z k8 (Tabela losowych fobii). */
export function fobiaZRzutu(k8) {
  return _zTabeliK8(PHOBIAS, k8);
}

/** Leki choroby (Hemofilia ma dwa — D21: 3 dawki tego, który wybierze gracz). */
export function lekiChoroby(choroba) {
  const d = CHRONIC_DISEASES[choroba];
  return d ? [d.medicine, ...(d.medicineAlt ?? [])].filter(Boolean) : [];
}

/**
 * Cechy do nagrody +1 (s. 109, 112: „maksymalnie do 18”): Cechy na limicie wyłączone, z powodem.
 * @returns {{cecha: string, dostepna: boolean, powod: string}[]}
 */
export function cechyDoNagrody(cechy, limit = LIMIT_CECHY.tworzenie) {
  return CECHY.map(c => {
    const dostepna = _int(cechy?.[c]) < limit;
    return { cecha: c, dostepna, powod: dostepna ? "" : `${SKROTY_CECH[c]} ma już ${_int(cechy?.[c])} — limit ${limit} przy tworzeniu` };
  });
}

/**
 * Rozstrzygnięcie choroby albo fobii z kroku 7.
 *
 * @param {object} p
 * @param {"choroba"|"fobia"} p.rodzaj
 * @param {string|null} p.wybor        klucz przyjętej choroby/fobii; `null` — odmowa obu
 * @param {boolean} p.obowiazkowa       D3: bez odmowy
 * @param {string} p.cecha              Cecha nagrody (+1) albo kary (−1)
 * @param {Record<string, number>} p.cechy  bieżący wynik księgi
 * @returns {{ok: boolean, blad: string|null, wpis: object|null, dawki: number}}
 */
export function rozstrzygnijChorobeFobie({ rodzaj, wybor = null, obowiazkowa = false, cecha, cechy } = {}) {
  const nie = blad => ({ ok: false, blad, wpis: null, dawki: 0 });
  if (rodzaj !== "choroba" && rodzaj !== "fobia") return nie(`nieznany rodzaj „${rodzaj}”`);
  if (!CECHY.includes(cecha)) return nie("wybierz Cechę");
  if (wybor === null) {
    if (obowiazkowa) return nie(rodzaj === "choroba" ? "Choroba jest obowiązkowa — trzeba przyjąć jedną z dwóch." : "Fobia jest obowiązkowa — trzeba przyjąć jedną z dwóch.");
    return { ok: true, blad: null, wpis: { cecha, delta: -1, zrodlo: "odmowa", opis: rodzaj }, dawki: 0 };
  }
  const tabela = rodzaj === "choroba" ? CHRONIC_DISEASES : PHOBIAS;
  if (!tabela[wybor]) return nie(`„${wybor}” nie ma w tabeli k8`);
  const c = cechyDoNagrody(cechy).find(x => x.cecha === cecha);
  if (!c.dostepna) return nie(c.powod);
  return {
    ok: true, blad: null,
    wpis: { cecha, delta: 1, zrodlo: rodzaj, opis: wybor },
    dawki: rodzaj === "choroba" ? DAWKI_LEKU_STARTOWE : 0
  };
}

/**
 * Księga po rozstrzygnięciu choroby albo fobii: znika poprzedni wpis tego rodzaju (przyjęcie i odmowa), dochodzi nowy.
 * Odmowa drugiego rodzaju zostaje (`opis` odmowy to rodzaj).
 * @param {object[]} ksiega
 * @param {"choroba"|"fobia"} rodzaj
 * @param {object|null} wpis  z `rozstrzygnijChorobeFobie`; `null` — cofnięcie
 */
export function zamienRozstrzygniecie(ksiega, rodzaj, wpis = null) {
  const bez = (ksiega ?? []).filter(w => w.zrodlo !== rodzaj && !(w.zrodlo === "odmowa" && w.opis === rodzaj));
  if (!wpis) return zamienWpisy(bez, rodzaj, []);
  return zamienWpisy(bez, wpis.zrodlo, [...bez.filter(w => w.zrodlo === wpis.zrodlo), wpis]);
}

/**
 * Krok 7 na stanie: co jest obowiązkowe (wiek i Kolor z kroku 6 — `stan.wyglad`), co rozstrzygnięte, czy krok gotowy.
 * Rozstrzygnięta = przyjęta albo odmówiona (odmowa tylko dobrowolnej, D3). Wylosowana, a nierozstrzygnięta — czeka.
 * @param {object|null} stan
 * @param {{kolor?: string}} [o]
 * @returns {{choroba: object, fobia: object, jednaZDwoch: boolean, gotowe: boolean}}
 */
export function stanChorobyFobii(stan, { kolor = "brak" } = {}) {
  const w = stan?.wyglad ?? null;
  const ob = obowiazki({ wiek: w?.wiek ?? null, kolor, wybor: w?.wybor ?? null });
  const jeden = rodzaj => {
    const s = stan?.[rodzaj] ?? null;
    const przyjeta = !!s?.wybor;
    const odmowa = !przyjeta && !!s?.odmowa;
    const rzuty = Array.isArray(s?.rzuty) && s.rzuty.length ? s.rzuty : null;
    return {
      rodzaj, ...ob[rodzaj], rzuty, przyjeta, odmowa,
      rozstrzygnieta: przyjeta || (odmowa && !ob[rodzaj].obowiazkowa),
      czeka: !!rzuty && !przyjeta && !odmowa
    };
  };
  const choroba = jeden("choroba");
  const fobia = jeden("fobia");
  const ok = x => (!x.obowiazkowa || x.przyjeta) && !x.czeka;
  return { choroba, fobia, jednaZDwoch: ob.jednaZDwoch, gotowe: !ob.jednaZDwoch && ok(choroba) && ok(fobia) };
}

/**
 * Ocena kroku 6 (s. 56): wzrost, waga i wiek — dodatnie liczby całkowite; wiek 30–49 bez obowiązku z Koloru wymaga
 * wyboru choroby albo fobii (D4).
 * @returns {string[]} błędy
 */
export function ocenWyglad({ wzrost, waga, wiek, wybor = null, kolor = "brak" } = {}) {
  const bledy = [];
  const dodatnia = v => Number.isInteger(Number(v)) && Number(v) > 0 && String(v).trim() !== "";
  if (!dodatnia(wzrost)) bledy.push("Wzrost: wylosuj albo wpisz (cm).");
  if (!dodatnia(waga)) bledy.push("Waga: wylosuj albo wpisz (kg).");
  if (!dodatnia(wiek)) bledy.push("Wiek: wylosuj (10 + 5k10) albo wpisz.");
  else if (obowiazki({ wiek: Number(wiek), kolor, wybor }).jednaZDwoch) bledy.push("Wiek 30–49: wybierz chorobę albo fobię (s. 56).");
  return bledy;
}

/* -------------------------------------------- */
/*  Sprzęt, budżet, reszta (§3.4)                */
/* -------------------------------------------- */

/** Korekta budżetu startowego (D36): całe gamble, w granicach ±9999. Śmieci i ułamki — do liczby całkowitej albo 0. */
export const KOREKTA_BUDZETU = Object.freeze({ min: -9999, max: 9999, krok: 10 });
export function korektaBudzetu(v) {
  return Math.min(KOREKTA_BUDZETU.max, Math.max(KOREKTA_BUDZETU.min, _int(v)));
}

/**
 * Budżet sprzętu początkowego.
 * @param {{klasa: string, opcja?: "A"|"B", gamble?: boolean, poziom?: number, korekta?: number}} p
 *   `gamble` — 50 gambli zamiast Sztuczki (s. 50); `poziom` — start na wyższym poziomie (s. 59); `korekta` — więcej
 *   albo mniej gambli na start za zgodą MG (D36, poza RAW: widać ją w Podsumowaniu i na szepcie po zatwierdzeniu).
 *   Budżet nie spada poniżej 0.
 * @returns {{gb: number, skladniki: {zrodlo: string, opis: string, gb: number}[], korekta: number}}
 */
export function budzetSprzetu({ klasa, opcja = "A", gamble = false, poziom = 1, korekta = 0 } = {}) {
  const c = CLASSES[klasa];
  if (!c) throw new Error(`budżet: nieznana klasa „${klasa}”`);
  const skladniki = [];
  if (opcja === "A") skladniki.push({ zrodlo: "klasa", opis: `${c.label}, opcja (A)`, gb: _num(c.startingEquipment?.choice?.A?.gb) });
  if (gamble) skladniki.push({ zrodlo: "gamble", opis: "50 gambli zamiast Sztuczki", gb: GAMBLE_ZAMIAST_SZTUCZKI });
  const n = _int(poziom);
  if (n > 1) skladniki.push({ zrodlo: "poziom", opis: `start na ${n}. poziomie: ${GAMBLE_ZA_POZIOM} gb × ${n}`, gb: GAMBLE_ZA_POZIOM * n });
  const k = korektaBudzetu(korekta);
  if (k) skladniki.push({ zrodlo: "korekta", opis: "korekta budżetu", gb: k });
  return { gb: Math.max(0, skladniki.reduce((s, x) => s + x.gb, 0)), skladniki, korekta: k };
}

/** „Nówka sztuka”: osobne miejsce na jeden przedmiot wart najwyżej 100 gb (cena z mnożnikiem Koloru). */
export function nowkaSztuka(cena, { kolor = "brak", kategoria = null } = {}) {
  const wartosc = _num(cena) * mnoznikCeny(kolor, kategoria);
  return { dozwolona: wartosc <= NOWKA_SZTUKA_MAKS + EPS, wartosc, maks: NOWKA_SZTUKA_MAKS };
}

const _KOBALT_KALIBRY = new Set(KOBALT_AMMO.map(c => c.id));

/**
 * Kalibry, na które da się zamienić resztę (D5): cena > 0 i dostępność > 0; WKK tylko przy włączonym Kobalcie.
 * @param {object[]} kalibry  `AMMO_CALIBERS`
 */
export function kalibryNaReszte(kalibry, { kobalt = false } = {}) {
  return (kalibry ?? []).filter(c => _num(c.price) > 0 && _num(c.avail) > 0 && (kobalt || !_KOBALT_KALIBRY.has(c.id)));
}

/**
 * Reszta → amunicja (D5): `⌊reszta ÷ (cena × mnożnik Koloru)⌋` sztuk; reszta z dzielenia przepada.
 * @returns {{sztuk: number, cena: number, koszt: number, przepada: number}}
 */
export function resztaNaAmunicje(reszta, kaliber, { kolor = "brak" } = {}) {
  const cena = _num(kaliber?.price) * mnoznikCeny(kolor, "amunicja");
  const r = Math.max(0, _num(reszta));
  if (!(cena > 0)) return { sztuk: 0, cena, koszt: 0, przepada: r };
  const sztuk = Math.floor(r / cena + EPS);
  const koszt = Math.round(sztuk * cena * 100) / 100;
  return { sztuk, cena, koszt, przepada: Math.round((r - koszt) * 100) / 100 };
}

/** Najtańszy nabój z listy (z mnożnikiem Koloru) — reszta poniżej jego ceny przepada z komunikatem. */
export function najtanszyNaboj(kalibry, { kolor = "brak" } = {}) {
  let best = null;
  for (const c of kalibry ?? []) {
    const cena = _num(c.price) * mnoznikCeny(kolor, "amunicja");
    if (cena > 0 && (!best || cena < best.cena)) best = { kaliber: c, cena };
  }
  return best;
}

/* -------------------------------------------- */
/*  Stan okna: kroki, wznowienie (§3.1, D9)      */
/* -------------------------------------------- */

/** Kroki okna w kolejności RAW (s. 48–56, §3). */
export const KROKI = Object.freeze([
  Object.freeze({ id: "klasa", nr: 1, label: "Klasa" }),
  Object.freeze({ id: "cechy", nr: 2, label: "Cechy" }),
  Object.freeze({ id: "pochodzenie", nr: 3, label: "Pochodzenie" }),
  Object.freeze({ id: "sztuczka", nr: 4, label: "Sztuczka albo gamble" }),
  Object.freeze({ id: "sprzet", nr: 5, label: "Sprzęt" }),
  Object.freeze({ id: "wyglad", nr: 6, label: "Wygląd i wiek" }),
  Object.freeze({ id: "choroba", nr: 7, label: "Choroba i fobia" }),
  Object.freeze({ id: "podsumowanie", nr: 8, label: "Podsumowanie" })
]);

const _KLUCZE_KROKOW = KROKI.map(k => k.id);

/** Kroki, którym fakt z karty może tylko cofnąć wpis (`stanKrokow`). */
const KROKI_Z_FAKTEM = new Set(["cechy", "pochodzenie", "sztuczka", "sprzet", "choroba"]);

/** Wersja kształtu flagi `tworzenie`. */
export const WERSJA_STANU = 1;

/**
 * Nowy stan tworzenia (`flags.<mod>.tworzenie`).
 * @param {{poziomDocelowy?: number, teraz?: string}} [o]
 */
export function nowyStan({ poziomDocelowy = 1, teraz = null } = {}) {
  return {
    wersja: WERSJA_STANU,
    krok: "klasa",
    zrobione: [],
    poziomDocelowy: Math.min(12, Math.max(1, _int(poziomDocelowy) || 1)),
    metodaCech: null,
    klasaCech: null,
    baza: null,
    sprzet: null,
    sprzetSzkic: null,
    ksiega: [],
    budzet: null,
    obowiazki: null,
    wyglad: null,
    choroba: null,
    fobia: null,
    zakonczono: false,
    rozpoczeto: teraz
  };
}

/** Stan z flagi: brakujące pola z domyślnych, nieznane kroki odpadają; `null`, gdy flagi nie ma. */
export function normalizujStan(flaga) {
  if (!flaga || typeof flaga !== "object") return null;
  const s = { ...nowyStan(), ...flaga };
  s.zrobione = [...new Set((Array.isArray(flaga.zrobione) ? flaga.zrobione : []).filter(k => _KLUCZE_KROKOW.includes(k)))];
  if (!_KLUCZE_KROKOW.includes(s.krok)) s.krok = "klasa";
  s.poziomDocelowy = Math.min(12, Math.max(1, _int(s.poziomDocelowy) || 1));
  s.ksiega = Array.isArray(s.ksiega) ? s.ksiega : [];
  s.zakonczono = s.zakonczono === true;
  return s;
}

/**
 * Kroki z ich stanem. Krok jest zrobiony, gdy jest w `zrobione`; Klasa — gdy postać ma klasę (fakt z karty wygrywa z
 * flagą w obie strony). Cechy, Pochodzenie i Sztuczka potrzebują i wpisu, i faktu (`fakty.cechy`: Cechy zapisane pod
 * obecną klasę — zmiana klasy otwiera krok od nowa; `fakty.pochodzenie`: tło; `fakty.sztuczka`: wybrana Sztuczka na
 * karcie albo gamble; `fakty.sprzet`: wydany sprzęt pasuje do klasy i budżetu; `fakty.choroba`: obowiązki z wieku i
 * Koloru spełnione — zmiana wieku albo Koloru cofa krok): przedmiot zdjęty z karty cofa krok, ale
 * sam przedmiot go nie robi — krok Pochodzenia ma jeszcze zachowanie i [Dalej]. Dostępny jest krok, którego
 * wszystkie poprzednie są zrobione (kolejność RAW, D9); bieżący — pierwszy niezrobiony. Zrobiony krok da się ponowić
 * aż do [Zatwierdź] (`zakonczono`).
 * @param {object|null} stan  wynik `normalizujStan`
 * @param {{klasa?: boolean, cechy?: boolean, pochodzenie?: boolean, sztuczka?: boolean}} [fakty]  brak klucza = bez
 *   faktu (tylko wpis)
 * @returns {{id: string, nr: number, label: string, zrobiony: boolean, dostepny: boolean, biezacy: boolean, powod: string}[]}
 */
export function stanKrokow(stan, fakty = {}) {
  const s = stan ?? nowyStan();
  const zrobiony = id => {
    if (id === "klasa") return !!fakty.klasa;
    if (KROKI_Z_FAKTEM.has(id) && id in fakty) return !!fakty[id] && s.zrobione.includes(id);
    return s.zrobione.includes(id);
  };
  const pierwszyNiezrobiony = KROKI.find(k => !zrobiony(k.id))?.id ?? "podsumowanie";
  let poprzednieZrobione = true;
  let brakujacy = null;
  return KROKI.map(k => {
    const z = zrobiony(k.id);
    const dostepny = poprzednieZrobione && !s.zakonczono;
    const out = {
      ...k, zrobiony: z, dostepny, biezacy: k.id === pierwszyNiezrobiony && !s.zakonczono,
      powod: s.zakonczono ? "Tworzenie zatwierdzone" : dostepny ? "" : `Najpierw: ${brakujacy}`
    };
    if (!z && poprzednieZrobione) { poprzednieZrobione = false; brakujacy = `${k.nr}. ${k.label}`; }
    return out;
  });
}

/** Stan po zrobieniu kroku: krok w `zrobione`, bieżący — następny niezrobiony. */
export function oznaczZrobiony(stan, krok, fakty = {}) {
  const s = normalizujStan(stan) ?? nowyStan();
  if (!_KLUCZE_KROKOW.includes(krok)) throw new Error(`tworzenie: nieznany krok „${krok}”`);
  s.zrobione = [...new Set([...s.zrobione, krok])];
  s.krok = stanKrokow(s, fakty).find(k => k.biezacy)?.id ?? "podsumowanie";
  return s;
}

/** Stan po wycofaniu kroku (D9): krok znika z `zrobione`, wraca jako bieżący. Późniejsze zostają — ponowienie je sprawdzi. */
export function cofnijKrok(stan, krok) {
  const s = normalizujStan(stan) ?? nowyStan();
  s.zrobione = s.zrobione.filter(k => k !== krok);
  s.krok = krok;
  return s;
}

export const __testing = Object.freeze({ ZRODLA_PO_TWORZENIU });
