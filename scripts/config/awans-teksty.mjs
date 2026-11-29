/**
 * Neuroshima 5e — teksty okna awansu, które da się policzyć bez Foundry (Uwagi MG 2026-11-25, Zwiadowca od zera).
 *
 * Świat gra w języku `en` z polskimi nadpisaniami modułu, więc `Intl.ListFormat(game.i18n.lang)` w dnd5e daje
 * „Śledztwo, or Tresura” i „3 from …, and 1 from …” — a lista biegłości klasy jest długa i zlewała się w jeden
 * akapit. Tu budujemy podpowiedź kroku sami: po polsku i osobnym akapitem na każdy rodzaj wyboru.
 */

/**
 * Lista po polsku: „A, B i C” (`conjunction`), „A, B lub C” (`disjunction`) albo „A, B, C” (`unit`).
 * @param {string[]} items
 * @param {"conjunction"|"disjunction"|"unit"} [type]
 * @returns {string}
 */
export function listaPl(items, type = "conjunction") {
  const list = (items ?? []).filter(Boolean);
  return list.length ? new Intl.ListFormat("pl", { style: "long", type }).format(list) : "";
}

/**
 * Liczby kroku „Punkty Wytrzymałości”. dnd5e liczy rząd „Max + modyfikator = Razem” z kości (k8 → 8), a PW Neuroshimy
 * są płaskie (`actors/pw.mjs`): 16 na pierwszym poziomie, 4 na kolejnych. „Razem” (`razem`) już jest PW z modułu, więc
 * stare PW wyliczamy odejmując przyrost tego poziomu; bez „Razem” (krok jeszcze nie zatwierdzony) zostaje wartość dnd5e.
 * @param {{pw: {first: number, perLevel: number}, pierwszy: boolean, mod?: number, bonus?: number, razem: number}} p
 * @returns {{max: number, average: number, poprzednio: number|null}}
 */
export function liczbyPW({ pw, pierwszy, mod = 0, bonus = 0, razem }) {
  const przyrost = pierwszy ? pw.first : pw.perLevel;
  return {
    max: pw.first,
    average: pw.perLevel,
    poprzednio: pierwszy || !Number.isFinite(razem) ? null : Math.max(0, razem - przyrost - mod - bonus)
  };
}

/** Podpowiedź kroku „Punkty Wytrzymałości”: skąd biorą się liczby i czym jest Kość Wytrzymałości. */
export function opisPW({ first, perLevel, hd }) {
  const kosc = String(hd).replace(/^d/i, "k");
  return `<p>Zaczynasz z <strong>${first} PW</strong> plus modyfikator KON. Każdy kolejny poziom daje <strong>+${perLevel} PW</strong> plus modyfikator KON.</p>`
    + `<p>Kość Wytrzymałości (${kosc}) to osobna pula: wydajesz ją na Krótkim odpoczynku.</p>`;
}

/** Cechy w bierniku — „Rzut Obronny na Inteligencję”. */
export const CECHY_BIERNIK = Object.freeze({
  str: "Siłę", dex: "Zręczność", con: "Kondycję", int: "Inteligencję", wis: "Mądrość", cha: "Charyzmę"
});

/**
 * Biegłość klasy w Rzucie Obronnym, nie w Testach Cechy (Uwaga MG 2026-11-29): dnd5e podpisuje klucz `saves:int` samą
 * nazwą Cechy („Inteligencja”), co czyta się jak biegłość we wszystkim, co robi się Inteligencją.
 * @param {string} cecha  klucz dnd5e (`int`)
 * @returns {string|null}  „Rzut Obronny na Inteligencję”
 */
export function rzutObronnyNa(cecha) {
  return CECHY_BIERNIK[cecha] ? `Rzut Obronny na ${CECHY_BIERNIK[cecha]}` : null;
}

/**
 * Podpowiedź kroku Biegłości jako akapity HTML.
 *
 *  - Rzuty Obronne klasy: „Rzuty Obronne na: Inteligencję i Zręczność” (osobno — to nie biegłość w Cesze),
 *  - stałe biegłości: „Otrzymujesz: …”,
 *  - wybór z puli: „Wybierz 3 z: A, B, C” (jedna rzecz: „Wybierz 1 z: A, B lub C”),
 *  - wybór „dowolnych” (jedna pula z gwiazdką): „Wybierz 2: Biegłości w umiejętnościach”.
 *
 * Nazwy przychodzą już przetłumaczone i bezpieczne dla HTML — funkcja niczego nie ucieka sama.
 * @param {{grants?: string[], choices?: {count: number, items?: string[], any?: string}[], rzutyObronne?: string[]}} p
 *   `rzutyObronne` — klucze Cech (`int`), nie etykiety
 * @returns {string}
 */
export function podpowiedzBieglosci({ grants = [], choices = [], rzutyObronne = [] } = {}) {
  const akapity = [];
  const ro = rzutyObronne.map(c => CECHY_BIERNIK[c]).filter(Boolean);
  if (ro.length) akapity.push(`<p><strong>${ro.length > 1 ? "Rzuty Obronne" : "Rzut Obronny"} na:</strong> ${listaPl(ro)}.</p>`);
  if (grants.length) akapity.push(`<p><strong>Otrzymujesz:</strong> ${listaPl(grants)}.</p>`);
  for (const wybor of choices) {
    const ile = Number(wybor.count) || 0;
    if (!ile) continue;
    if (wybor.any) {
      akapity.push(`<p><strong>Wybierz ${ile}:</strong> ${wybor.any}.</p>`);
    } else if (wybor.items?.length) {
      const lista = listaPl(wybor.items, ile > 1 ? "unit" : "disjunction");
      akapity.push(`<p><strong>Wybierz ${ile} z:</strong> ${lista}.</p>`);
    }
  }
  return akapity.join("");
}
