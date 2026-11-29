/**
 * Neuroshima 5e — stan tworzenia postaci na aktorze (PLAN_tworzenie_postaci.md §3.1, §3.2).
 *
 * Flaga `flags.<mod>.tworzenie`, fakty z karty i limit 18 przy tworzeniu (D1). Wspólne dla okna
 * (`tworzenie-postaci.mjs`) i kroków (`tworzenie-cechy.mjs`, `tworzenie-pochodzenie.mjs`) — osobny plik, żeby kroki
 * nie importowały okna (cykl importów przy definicji klasy). Zasady są czyste: `config/tworzenie-rules.mjs`.
 */

import { CECHY, LIMIT_CECHY } from "../config/tworzenie-data.mjs";
import { nowyStan, normalizujStan, stanKrokow, przeliczKsiege, pozaKsiega, budzetSprzetu, stanChorobyFobii } from "../config/tworzenie-rules.mjs";
import { kolorNeuroshimy } from "../config/settings.mjs";
import { CLASSES } from "../config/classes-data.mjs";
import { jestTowarzyszem } from "./towarzysze.mjs";

export const MODULE_ID = "neuroshima-2026-overrides";
export const FLAG_TWORZENIE = "tworzenie";

/** Czy postać w ogóle dotyczy tworzenie: postać gracza, nie towarzysz. */
export function tworzenieDotyczy(actor) {
  return actor?.type === "character" && !jestTowarzyszem(actor);
}

/** Stan tworzenia z flagi albo `null` (postać spoza okna). */
export function stanTworzenia(actor) {
  return normalizujStan(actor?.getFlag(MODULE_ID, FLAG_TWORZENIE));
}

/** Postać w trakcie tworzenia: ma stan i nie jest zatwierdzona — wtedy obowiązuje limit 18 (D1). */
export function wTrakcieTworzenia(actor) {
  const s = stanTworzenia(actor);
  return !!s && !s.zakonczono;
}

/**
 * Zapis okna awansu dnd5e (`isAdvancement` — tylko `AdvancementManager` go stawia) na postaci w trakcie tworzenia.
 * Cofnięcie klasy zdejmuje jej PW i postać spada do 0 — to nie obrażenia: umieranie, Stopień Zranienia i krew z
 * modułu Splatter tego nie widzą (Uwaga MG 2026-11-29). Poza tworzeniem i poza oknem awansu — wszystko jak zawsze.
 */
export function awansWTworzeniu(actor, options) {
  return options?.isAdvancement === true && wTrakcieTworzenia(actor);
}

/** Klasa, pod którą idzie tworzenie (identyfikator pierwszej klasy postaci) albo `null`. */
export function klasaTworzenia(actor) {
  const klasy = actor?.itemTypes?.class ?? [];
  const pierwsza = klasy.find(c => c.id === actor?.system?.details?.originalClass) ?? klasy[0];
  return pierwsza?.system?.identifier ?? null;
}

/** Wydany sprzęt pasuje do klasy i budżetu; bez wydanego (albo krok „na karcie”) — prawda, decyduje wpis. */
function _sprzetAktualny(stan, klasa) {
  const sp = stan?.sprzet;
  if (!sp?.dane) return true;
  if (sp.klasa !== klasa || !CLASSES[klasa]) return false;
  // Korekta budżetu (D36) jest częścią wydanego sprzętu — zmienia się tylko razem z nim, więc nie cofa kroku.
  const gb = budzetSprzetu({ klasa, opcja: sp.opcja, gamble: stan.sztuczkaWybor?.rodzaj === "gamble", poziom: stan.poziomDocelowy, korekta: sp.korekta }).gb;
  return gb === sp.budzet;
}

/** Fakty z karty, które wygrywają z flagą (`stanKrokow`). */
export function faktyPostaci(actor) {
  const stan = stanTworzenia(actor);
  const wybor = stan?.sztuczkaWybor;
  const maSztuczke = id => (actor?.itemTypes?.feat ?? []).some(f => f.flags?.[MODULE_ID]?.sztuczka === id);
  return {
    klasa: (actor?.itemTypes?.class?.length ?? 0) > 0,
    // Krok 2: Cechy zapisane pod inną klasę (zmiana klasy po Cechach) — krok od nowa. Stan sprzed `klasaCech` — bez faktu.
    cechy: !stan?.klasaCech || stan.klasaCech === klasaTworzenia(actor),
    // Krok 5: sprzęt wydany dla innej klasy albo przy innym budżecie (gamble, poziom startowy) — krok do zmiany.
    sprzet: _sprzetAktualny(stan, klasaTworzenia(actor)),
    // Krok 7: obowiązki z wieku i Koloru spełnione. Stan sprzed E5 (krok „na karcie”, bez wpisów) — bez faktu.
    choroba: !(stan?.wyglad || stan?.choroba || stan?.fobia) || stanChorobyFobii(stan, { kolor: kolorNeuroshimy() }).gotowe,
    pochodzenie: (actor?.itemTypes?.background?.length ?? 0) > 0,
    // Krok 4: gamble — zawsze; Sztuczka — gdy jej przedmiot jest na karcie (zdjęta z karty cofa krok).
    sztuczka: wybor?.rodzaj === "gamble" || (wybor?.rodzaj === "sztuczka" && maSztuczke(wybor.id))
  };
}

/** Kroki z ich stanem dla tej postaci. */
export function krokiPostaci(actor) {
  return stanKrokow(stanTworzenia(actor) ?? nowyStan(), faktyPostaci(actor));
}

/** Cechy z danych źródłowych karty (bez efektów). */
export function cechyNaKarcie(actor) {
  const src = actor?.system?._source?.abilities ?? {};
  return Object.fromEntries(CECHY.map(c => [c, Number(src[c]?.value) || 0]));
}

/**
 * Limit Cech w danych (§3.2): `abilities.<k>.max` = 18 przy tworzeniu, `null` (domyślne 20 dnd5e, s. 18) po nim.
 * Zwraca tylko zmiany — puste, gdy karta już ma ten limit.
 */
export function zmianyLimitu(actor, limit = LIMIT_CECHY.tworzenie) {
  const src = actor?.system?._source?.abilities ?? {};
  const out = {};
  for (const c of CECHY) {
    if ((src[c]?.max ?? null) !== limit) out[`system.abilities.${c}.max`] = limit;
  }
  return out;
}

/** Zapis stanu (i opcjonalnie innych pól karty) jednym `update`. */
export async function zapiszStan(actor, stan, inne = {}) {
  await actor.update({ ...inne, [`flags.${MODULE_ID}.${FLAG_TWORZENIE}`]: stan });
}

/** Rozpoczyna tworzenie (flaga i limit 18), jeśli jeszcze go nie ma. Zwraca stan. */
export async function rozpocznijTworzenie(actor, { poziomDocelowy = 1 } = {}) {
  const jest = stanTworzenia(actor);
  if (jest) return jest;
  const stan = nowyStan({ poziomDocelowy, teraz: new Date().toISOString() });
  await zapiszStan(actor, stan, zmianyLimitu(actor));
  return stan;
}

/** Księga postaci przeliczona i porównana z kartą (D16: pokazujemy, nie blokujemy). */
export function ksiegaPostaci(actor) {
  const stan = stanTworzenia(actor);
  const ksiega = stan?.ksiega ?? [];
  const wynik = przeliczKsiege(ksiega);
  const maBaze = ksiega.some(w => w.zrodlo === "baza");
  return { ...wynik, maBaze, poza: maBaze ? pozaKsiega(wynik.wartosci, cechyNaKarcie(actor)) : [] };
}
