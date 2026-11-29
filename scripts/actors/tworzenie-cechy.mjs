/**
 * Neuroshima 5e — krok 2 okna „Tworzenie postaci”: Cechy Bazowe (NOE s. 48–49; PLAN_tworzenie_postaci.md E2, D32).
 *
 * Dwie zakładki (D32, MG 2026-11-29): **Szablon** — zestawy z s. 48 od najbardziej wyrównanego do najbardziej
 * skrajnego: C Wszechstronny, A Wyspecjalizowany, B Skrajny (D33 — podręcznik ich nie nazywa), rozdane pod klasę wg
 * Gotowych wartości według klas (s. 49: najwyższa wartość do Cechy, którą klasa ceni najwyżej; szablon A to dokładnie
 * ta tabela, więc to on jest wybrany na start); wartości zamienia się przeciągnięciem na inną Cechę albo kliknięciem
 * jednej, potem drugiej. **Przydział ręczny** — zakup za 27 pkt (8–15, licznik punktów). Ustawienie świata D2
 * (`tworzenieSposobyCech`): „tylko zestawy” chowa Przydział ręczny; „tylko zakup” zostawia z szablonów sam A — tabelę
 * z s. 49, która kosztuje dokładnie 27 punktów.
 *
 * Wymaganie klasy blokuje [Zapisz] z powodem przy Cesze. Zapis idzie do księgi (§3.1): baza podmieniona, reszta wpisów
 * zostaje, wynik liczony od nowa — ponowienie kroku po Pochodzeniu przelicza, nie nadpisuje. Ten sam zapis ustawia
 * limit 18 w danych (`abilities.<k>.max`, §3.2).
 *
 * Szkic (niezapisane wartości) żyje w oknie; zapis — w jednym `actor.update` (wartości, limit i flaga).
 *
 * Zmiana klasy po zapisie (krok 1 [Zmień klasę]) otwiera krok od nowa: zapis pamięta klasę (`klasaCech`), fakt
 * `cechy` w `faktyPostaci` cofa krok, a szkic rozdaje ten sam szablon pod nową klasę. Karta trzyma stare wartości,
 * dopóki gracz nie zapisze nowych; premie z Pochodzenia i Sztuczki zostają w księdze.
 */

import { CLASSES } from "../config/classes-data.mjs";
import { CECHY, NAZWY_CECH, SKROTY_CECH, ZESTAWY_CECH, KOSZT_CECHY, BUDZET_ZAKUPU, LIMIT_CECHY } from "../config/tworzenie-data.mjs";
import {
  ocenBaze, dozwoloneSposoby, domyslnyRozklad, zamienCechy, pustyZakup, zmienZakup, rozkladCech,
  zmienBaze, przeliczKsiege, premieKsiegi, oznaczZrobiony, wymaganieKlasy, kupowanieCech, ZRODLA_KSIEGI
} from "../config/tworzenie-rules.mjs";
import { sposobyCechSwiata } from "../config/settings.mjs";
import { esc, button } from "../ui/noe.mjs";
import {
  stanTworzenia, rozpocznijTworzenie, faktyPostaci, zapiszStan, zmianyLimitu, klasaTworzenia
} from "./tworzenie-stan.mjs";

const SPOSOBY = Object.freeze({
  zestaw: "Szablon",
  zakup: "Przydział ręczny"
});

/**
 * Szablony (zestawy z s. 48) w kolejności okna: od najbardziej wyrównanego do najbardziej skrajnego (D33, MG 2026-11-29).
 * Nazwy są nasze — podręcznik ma tylko litery. Rozrzut wartości: C 15/12/12/12/12/10 najmniejszy, A 15…8 pośrodku,
 * B 15/15/15/8/8/8 największy.
 */
export const SZABLONY = Object.freeze([
  Object.freeze({ id: "C", label: "Wszechstronny" }),
  Object.freeze({ id: "A", label: "Wyspecjalizowany" }),
  Object.freeze({ id: "B", label: "Skrajny" })
]);

/** Szablon na start: A — Gotowe wartości według klas (s. 49); jest w każdym ustawieniu świata. */
const SZABLON_NA_START = "A";

/** Typ danych przeciąganej wartości — własny, żeby płótno, pasek makr i karty go nie czytały. */
const TYP_ZETONU = "application/x-neuro-tw-cecha";

const _klasa = klasaTworzenia;
const _mod = v => Math.floor((Number(v) - 10) / 2);
const _znak = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const _nazwaSzablonu = id => SZABLONY.find(z => z.id === id)?.label ?? id;

/** Metoda zapisana w stanie: `"zestaw:A"`, `"zakup"`; `"gotowe"` (s. 49) — z [Losowej postaci] i sprzed D32. */
export function metodaZeSzkicu(s) {
  return s.sposob === "zestaw" ? `zestaw:${s.zestaw}` : s.sposob;
}

/** Zakładki dostępne w świecie: Szablon zawsze (przy „tylko zakup” — sam A, s. 49), Przydział ręczny wg D2. */
export function zakladkiCech(ustawienie = sposobyCechSwiata()) {
  const d = dozwoloneSposoby(ustawienie);
  return d.includes("zestaw") ? d : ["zestaw", ...d];
}

/** Szablony dostępne w świecie: wszystkie, a przy „tylko zakup” sam A — Gotowe wartości według klas (s. 49). */
export function szablonyCech(ustawienie = sposobyCechSwiata()) {
  return dozwoloneSposoby(ustawienie).includes("zestaw") ? SZABLONY : SZABLONY.filter(z => z.id === "A");
}

/** Cechy zapisane pod inną klasę niż obecna — krok otwarty od nowa po zmianie klasy. */
export function cechyPodInnaKlase(stan, klasa) {
  return !!(stan?.baza && stan.klasaCech && klasa && stan.klasaCech !== klasa);
}

/**
 * Szkic kroku na oknie: z zapisanej bazy, jeśli jest, inaczej domyślny pod klasę. Klasa zmieniona od ostatniego
 * szkicu albo od zapisu — szkic od nowa: ta sama zakładka i ten sam szablon, rozdany pod nową klasę; zakup od zera.
 */
export function szkicCech(app) {
  const actor = app.actor;
  const klasa = _klasa(actor);
  const zakladki = zakladkiCech();
  const szablony = szablonyCech().map(z => z.id);
  if (app.szkicCech && app.szkicCech.klasa === klasa) {
    const s = app.szkicCech;
    if (!zakladki.includes(s.sposob)) s.sposob = zakladki[0];
    if (!szablony.includes(s.zestaw)) {
      s.zestaw = SZABLON_NA_START;
      s.rozkladZestawu = domyslnyRozklad(s.zestaw, klasa);
    }
    return s;
  }
  const stan = stanTworzenia(actor);
  const s = {
    klasa, sposob: zakladki[0], zestaw: SZABLON_NA_START, rozkladZestawu: domyslnyRozklad(SZABLON_NA_START, klasa),
    zakup: pustyZakup(), wybrana: null
  };
  const [metoda, klucz] = String(stan?.metodaCech ?? "").split(":");
  // „gotowe” (s. 49) to szablon A rozdany pod klasę.
  const sposob = metoda === "gotowe" ? "zestaw" : metoda;
  const zestaw = metoda === "gotowe" ? "A" : klucz;
  if (stan?.baza && zakladki.includes(sposob)) {
    const odNowa = cechyPodInnaKlase(stan, klasa);
    if (sposob === "zestaw" && szablony.includes(zestaw)) {
      s.sposob = sposob;
      s.zestaw = zestaw;
      s.rozkladZestawu = odNowa ? domyslnyRozklad(zestaw, klasa) : rozkladCech(stan.baza);
    }
    if (sposob === "zakup") {
      s.sposob = sposob;
      if (!odNowa) s.zakup = rozkladCech(stan.baza);
    }
  }
  app.szkicCech = s;
  return s;
}

/** Baza ze szkicu wg zakładki. */
export function bazaSzkicu(s) {
  if (s.sposob === "zakup") return { ...s.zakup };
  return { ...s.rozkladZestawu };
}

/** Czy rozkład szablonu jest taki, jak rozdany pod klasę (wtedy [Ułóż pod klasę] nie ma czego robić). */
function _ulozonyPodKlase(s) {
  const d = domyslnyRozklad(s.zestaw, s.klasa);
  return !!d && CECHY.every(c => Number(s.rozkladZestawu?.[c]) === d[c]);
}

/**
 * Zapis Cech Bazowych: ocena (sposób z D2, wymaganie klasy), księga z nową bazą, wartości na karcie, limit 18 i krok
 * zrobiony — jednym `update`.
 * @returns {Promise<{ok: boolean, bledy: string[]}>}
 */
export async function zapiszCechy(actor, { baza, metoda }) {
  const stan = stanTworzenia(actor) ?? await rozpocznijTworzenie(actor);
  const ocena = ocenBaze({ baza, klasa: _klasa(actor), dozwolone: dozwoloneSposoby(sposobyCechSwiata()) });
  if (!ocena.poprawny) return { ok: false, bledy: ocena.bledy };
  const ksiega = zmienBaze(stan.ksiega, baza);
  const { wartosci } = przeliczKsiege(ksiega);
  const zmiany = { ...zmianyLimitu(actor) };
  for (const c of CECHY) zmiany[`system.abilities.${c}.value`] = wartosci[c];
  const nowy = oznaczZrobiony({ ...stan, baza: rozkladCech(baza), metodaCech: metoda, klasaCech: _klasa(actor), ksiega },
    "cechy", { ...faktyPostaci(actor), cechy: true });
  await zapiszStan(actor, nowy, zmiany);
  return { ok: true, bledy: [] };
}

/* -------------------------------------------- */
/*  HTML                                         */
/* -------------------------------------------- */

function _zakladki(s, zakladki) {
  if (zakladki.length < 2) return "";
  return `<nav class="noe-tabs neuro-tw-cechy__sposoby" aria-label="Sposób ustalania Cech">${zakladki.map(id =>
    `<button type="button" class="noe-tab${s.sposob === id ? " is-active" : ""}" data-action="sposobCech" data-sposob="${id}"
      aria-pressed="${s.sposob === id}">${esc(SPOSOBY[id])}</button>`).join("")}</nav>`;
}

function _panelSposobu(s, klasa) {
  if (s.sposob === "zestaw") {
    const szablony = szablonyCech();
    const przyciski = szablony.map(({ id, label }) =>
      `<button type="button" class="noe-btn neuro-tw-cechy__szablon${s.zestaw === id ? " is-active" : ""}" data-action="zestawCech"
        data-zestaw="${id}" aria-pressed="${s.zestaw === id}">
        <span class="neuro-tw-cechy__szablon-nazwa"><span class="neuro-tw-cechy__szablon-litera">${id}</span> ${esc(label)}</span>
        <span class="noe-num neuro-tw-cechy__szablon-wartosci">${ZESTAWY_CECH[id].join("·")}</span></button>`).join("");
    const nazwaKlasy = esc(CLASSES[klasa]?.label ?? "klasa");
    const tylkoA = szablony.length === 1
      ? ` MG dopuścił tylko zakup — szablon A to Gotowe wartości według klas (s. 49), które kosztują dokładnie ${BUDZET_ZAKUPU.bg} punktów.`
      : "";
    const uloz = button("Ułóż pod klasę", {
      icon: "fa-solid fa-arrow-down-wide-short", action: "ulozPodKlase", disabled: _ulozonyPodKlase(s),
      title: _ulozonyPodKlase(s) ? "Wartości już stoją tak, jak ceni je klasa" : "Najwyższe wartości z powrotem do Cech, które klasa ceni najbardziej"
    });
    return `<div class="neuro-tw__pasek"><div class="noe-seg neuro-tw-cechy__zestawy" role="group" aria-label="Szablon">${przyciski}</div></div>
      <div class="neuro-tw__pasek">
        <span class="neuro-tw__opis neuro-tw-cechy__opis-szablonu">Najwyższe wartości trafiają do Cech, które ${nazwaKlasy} ceni najbardziej (Gotowe wartości
          według klas, s. 49). Przeciągnij wartość na inną Cechę, żeby je zamienić — albo kliknij jedną, potem drugą.${tylkoA}</span>
        ${uloz}
      </div>`;
  }
  const { wydane } = kupowanieCech(s.zakup, BUDZET_ZAKUPU.bg);
  const zostalo = BUDZET_ZAKUPU.bg - wydane;
  return `<div class="neuro-tw__pasek">
      <span class="noe-badge neuro-tw-cechy__licznik ${zostalo === 0 ? "noe-badge--ok" : "noe-badge--info"}">Wydane <strong class="noe-num">${wydane}</strong> z ${BUDZET_ZAKUPU.bg} pkt · zostało <strong class="noe-num">${zostalo}</strong></span>
      <span class="neuro-tw__opis">Zakup za ${BUDZET_ZAKUPU.bg} punktów: każda Cecha od 8 do 15, koszt z tabeli Kupowania cech (s. 48). Nie trzeba wydać wszystkiego.</span>
      ${button("Od nowa", { icon: "fa-solid fa-eraser", action: "zakupOdNowa", title: "Wszystkie Cechy po 8" })}
    </div>`;
}

function _komorkaBazy(s, c, wartosc) {
  if (s.sposob === "zestaw") {
    const wybrana = s.wybrana === c;
    return `<span class="neuro-tw-cechy__zeton${wybrana ? " is-wybrany" : ""}" role="button" tabindex="0" draggable="true"
        data-neuro-tw-zeton="${c}" aria-pressed="${wybrana}"
        aria-label="${esc(NAZWY_CECH[c])} ${wartosc}: przeciągnij na inną Cechę albo kliknij, potem drugą, żeby zamienić"><i class="fa-solid fa-grip-vertical" inert></i><strong class="noe-num">${wartosc}</strong></span>`;
  }
  const minus = zmienZakup(s.zakup, c, -1);
  const plus = zmienZakup(s.zakup, c, +1);
  return `<span class="neuro-tw-cechy__zakup">
      ${button(`${SKROTY_CECH[c]} −1`, { iconOnly: true, icon: "fa-solid fa-minus", action: "zakupCechy", disabled: !minus.zmieniono, title: minus.zmieniono ? undefined : minus.powod, attrs: { "data-cecha": c, "data-krok": "-1" } })}
      <strong class="noe-num neuro-tw-cechy__wartosc">${wartosc}</strong>
      ${button(`${SKROTY_CECH[c]} +1`, { iconOnly: true, icon: "fa-solid fa-plus", action: "zakupCechy", disabled: !plus.zmieniono, title: plus.zmieniono ? undefined : plus.powod, attrs: { "data-cecha": c, "data-krok": "1" } })}
      <span class="noe-subtitle neuro-tw-cechy__koszt">${KOSZT_CECHY[wartosc] ?? "?"} pkt</span>
    </span>`;
}

function _opisZrodel(zrodla) {
  return zrodla.map(w => `${ZRODLA_KSIEGI[w.zrodlo] ?? w.zrodlo}${w.opis ? ` (${w.opis})` : ""}: ${_znak(w.zastosowano)}${w.utracone ? `, przepada ${w.utracone}` : ""}`).join("; ");
}

/**
 * Plakietka wymagania klasy: ten sam tekst spełnionego i niespełnionego (zmienia się ikona i kolor), żeby kolumna nie
 * zmieniała szerokości pod kursorem przy przejściu przez próg (MG 2026-11-29). Pełny powód — w podpowiedzi i pod tabelą.
 */
function _plakietkaWymagania(klasa, wym, ocena) {
  const tekst = `${esc(CLASSES[klasa]?.label ?? "")} wymaga ${wym.min}`;
  return ocena.wymaganie.spelnia
    ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check fa-fw" inert></i> ${tekst}</span>`
    : `<span class="noe-badge noe-badge--cond" data-neuro-wymaganie data-tooltip="${esc(ocena.wymaganie.opis)}"><i class="fa-solid fa-lock fa-fw" inert></i> ${tekst}</span>`;
}

/**
 * Treść kroku Cechy.
 * @param {object} app  okno (`actor`, `szkicCech`)
 * @param {object} k    krok ze `stanKrokow`
 */
export function htmlCechy(app, k) {
  const actor = app.actor;
  const stan = stanTworzenia(actor);
  const klasa = _klasa(actor);
  const s = szkicCech(app);
  const zakladki = zakladkiCech();
  const baza = bazaSzkicu(s);
  const dozwolone = dozwoloneSposoby(sposobyCechSwiata());
  const ocena = ocenBaze({ baza, klasa, dozwolone });
  const ksiega = zmienBaze(stan?.ksiega ?? [], baza);
  const { wartosci } = przeliczKsiege(ksiega);
  const premie = premieKsiegi(ksiega);
  const wym = wymaganieKlasy(klasa);
  const zablokowany = !k.dostepny && !k.zrobiony;

  const wiersze = CECHY.map(c => {
    const p = premie[c];
    const utracone = p.zrodla.reduce((n, w) => n + (w.utracone || 0), 0);
    let uwaga = wym?.cecha === c ? _plakietkaWymagania(klasa, wym, ocena) : "";
    if (utracone) uwaga += ` <span class="noe-badge noe-badge--warn"><i class="fa-solid fa-triangle-exclamation" inert></i> ${utracone} przepada — limit ${LIMIT_CECHY.tworzenie}</span>`;
    return `<tr data-cecha="${c}"${wym?.cecha === c && !ocena.wymaganie.spelnia ? ` class="is-brak"` : ""}>
        <th scope="row"><span class="neuro-tw-cechy__nazwa">${esc(NAZWY_CECH[c])}</span> <span class="noe-subtitle">${SKROTY_CECH[c]}</span></th>
        <td>${_komorkaBazy(s, c, Number(baza[c]))}</td>
        <td class="noe-num"${p.zrodla.length ? ` data-tooltip="${esc(_opisZrodel(p.zrodla))}"` : ""}>${p.suma ? _znak(p.suma) : "—"}</td>
        <td><strong class="noe-num neuro-tw-cechy__wynik">${wartosci[c]}</strong></td>
        <td class="noe-num">${_znak(_mod(wartosci[c]))}</td>
        <td><div class="neuro-tw-cechy__uwagi">${uwaga}</div></td>
      </tr>`;
  }).join("");

  const odNowa = cechyPodInnaKlase(stan, klasa);
  const zapisane = stan?.baza && !odNowa ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-floppy-disk" inert></i> Zapisane: ${esc(_opisMetody(stan.metodaCech))}</span>` : "";
  const uwagaOdNowa = odNowa ? `<div class="noe-callout noe-callout--attention" role="note" data-neuro-tw-cechy-od-nowa>
      <i class="fa-solid fa-rotate noe-callout__icon" inert></i>
      <div class="noe-callout__body"><strong class="noe-callout__title">Klasa zmieniona — Cechy od nowa</strong>
        <span class="noe-callout__text">Cechy zapisano dla klasy ${esc(CLASSES[stan.klasaCech]?.label ?? stan.klasaCech)}, teraz klasa to
        ${esc(CLASSES[klasa]?.label ?? klasa)}: ${s.sposob === "zakup" ? "zakup zaczyna się od zera" : "ten sam szablon rozdany pod nową klasę"}.
        Na karcie zostają stare wartości, dopóki nie zapiszesz; premie z Pochodzenia i Sztuczki zostają.${stan.sztuczkaWybor?.rodzaj === "sztuczka" ? " Potem sprawdź Sztuczkę — jej wymagania liczą się od nowa." : ""}</span></div>
    </div>` : "";
  // Zawsze w drzewie (pusta lista nie zajmuje miejsca), żeby treść pod tabelą nie skakała przy przejściu przez próg.
  const bledy = `<ul class="neuro-tw__bledy" data-neuro-tw-bledy>${ocena.bledy.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
  const zapisz = button(k.zrobiony ? "Zapisz zmiany" : "Zapisz Cechy", {
    variant: "primary", icon: "fa-solid fa-check", action: "zapiszCechy",
    // Otwarty menedżer awansu nadpisze aktora swoją kopią przy zakończeniu — zapis teraz by przepadł (§8 E2).
    disabled: !ocena.poprawny || zablokowany || !!app.menedzer,
    title: zablokowany ? k.powod : app.menedzer ? "Okno awansu jest otwarte — dokończ je albo zamknij"
      : ocena.poprawny ? "Wartości trafią na kartę; limit 18 do zatwierdzenia tworzenia" : ocena.bledy.join("; ")
  });

  return `<p class="neuro-tw__opis">Ustal Cechy Bazowe (s. 48–49): szablon albo przydział ręczny za ${BUDZET_ZAKUPU.bg} punktów.
      ${wym ? `${esc(CLASSES[klasa]?.label ?? "")} wymaga ${esc(NAZWY_CECH[wym.cecha])} co najmniej ${wym.min}.` : ""}
      Przy tworzeniu żadna Cecha nie przekroczy ${LIMIT_CECHY.tworzenie}.</p>
    ${uwagaOdNowa}
    ${_zakladki(s, zakladki)}
    ${_panelSposobu(s, klasa)}
    <table class="neuro-tw-cechy neuro-tw-cechy--${s.sposob}"${s.sposob === "zestaw" ? " data-neuro-tw-zamiana" : ""}>
      <colgroup><col class="neuro-tw-cechy__k-cecha"><col class="neuro-tw-cechy__k-baza"><col class="neuro-tw-cechy__k-inne">
        <col class="neuro-tw-cechy__k-wynik"><col class="neuro-tw-cechy__k-mod"><col></colgroup>
      <thead><tr><th scope="col">Cecha</th><th scope="col">Baza</th><th scope="col">Inne</th><th scope="col">Wynik</th><th scope="col">Mod.</th><th scope="col" aria-label="Uwagi"></th></tr></thead>
      <tbody>${wiersze}</tbody>
    </table>
    ${bledy}
    <div class="neuro-tw__pasek" data-neuro-tw-stopka>${zapisane}${zapisz}</div>`;
}

function _opisMetody(metoda) {
  const [m, klucz] = String(metoda ?? "").split(":");
  if (m === "zestaw") return `szablon ${klucz} (${_nazwaSzablonu(klucz)})`;
  if (m === "zakup") return `przydział ręczny za ${BUDZET_ZAKUPU.bg} pkt`;
  if (m === "gotowe") return `szablon A (${_nazwaSzablonu("A")})`;
  return "—";
}

/* -------------------------------------------- */
/*  Zamiana wartości szablonu                    */
/* -------------------------------------------- */

/** Zamiana wartości dwóch Cech szablonu i przerysowanie; fokus wraca na wartość Cechy docelowej. */
function _zamien(app, a, b) {
  const s = szkicCech(app);
  s.wybrana = null;
  if (a && b && a !== b) s.rozkladZestawu = zamienCechy(s.rozkladZestawu, a, b);
  app._fokusZetonu = b;
  app.render();
}

/**
 * Klik (albo Enter/Spacja) na wartości szablonu: pierwsza wybrana czeka podświetlona, druga zamienia się z nią; ta sama
 * drugi raz — wybór zdjęty. Zaznaczenie bez przerysowania okna; zamiana — z.
 */
function _wybierz(app, tabela, c) {
  const s = szkicCech(app);
  if (s.wybrana && s.wybrana !== c) return _zamien(app, s.wybrana, c);
  s.wybrana = s.wybrana === c ? null : c;
  for (const z of tabela.querySelectorAll("[data-neuro-tw-zeton]")) {
    const ta = z.dataset.neuroTwZeton === s.wybrana;
    z.classList.toggle("is-wybrany", ta);
    z.setAttribute("aria-pressed", String(ta));
  }
}

/**
 * Szablon: przeciąganie wartości na inną Cechę (cały wiersz jest celem) i klik-klik dla klawiatury i ekranów dotykowych
 * (HTML5 drag & drop nie działa dotykiem). Dane przeciągania mają własny typ — nic poza tą tabelą ich nie przyjmie.
 */
export function podepnijCechy(app, root) {
  const tabela = root.querySelector("table[data-neuro-tw-zamiana]");
  if (!tabela) return;
  let zrodlo = null;
  const wyczysc = () => tabela.querySelectorAll(".is-cel, .is-ciagniety").forEach(e => e.classList.remove("is-cel", "is-ciagniety"));
  const nasze = ev => !!zrodlo && [...(ev.dataTransfer?.types ?? [])].includes(TYP_ZETONU);

  tabela.addEventListener("dragstart", ev => {
    const z = ev.target.closest?.("[data-neuro-tw-zeton]");
    if (!z) return;
    zrodlo = z.dataset.neuroTwZeton;
    ev.dataTransfer.setData(TYP_ZETONU, zrodlo);
    ev.dataTransfer.effectAllowed = "move";
    z.classList.add("is-ciagniety");
  });
  tabela.addEventListener("dragover", ev => {
    if (!nasze(ev)) return;
    const tr = ev.target.closest?.("tbody tr[data-cecha]");
    if (!tr) return;
    ev.preventDefault();
    ev.dataTransfer.dropEffect = "move";
    for (const x of tabela.querySelectorAll("tr.is-cel")) if (x !== tr) x.classList.remove("is-cel");
    tr.classList.toggle("is-cel", tr.dataset.cecha !== zrodlo);
  });
  tabela.addEventListener("dragleave", ev => {
    const tr = ev.target.closest?.("tbody tr[data-cecha]");
    if (tr && !tr.contains(ev.relatedTarget)) tr.classList.remove("is-cel");
  });
  tabela.addEventListener("drop", ev => {
    if (!nasze(ev)) return;
    const tr = ev.target.closest?.("tbody tr[data-cecha]");
    if (!tr) return;
    ev.preventDefault();
    ev.stopPropagation();
    const a = ev.dataTransfer.getData(TYP_ZETONU) || zrodlo;
    zrodlo = null;
    wyczysc();
    if (a !== tr.dataset.cecha) _zamien(app, a, tr.dataset.cecha);
  });
  tabela.addEventListener("dragend", () => { zrodlo = null; wyczysc(); });

  tabela.addEventListener("click", ev => {
    const z = ev.target.closest?.("[data-neuro-tw-zeton]");
    if (z) _wybierz(app, tabela, z.dataset.neuroTwZeton);
  });
  tabela.addEventListener("keydown", ev => {
    const z = ev.target.closest?.("[data-neuro-tw-zeton]");
    if (!z) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      _wybierz(app, tabela, z.dataset.neuroTwZeton);
    } else if (ev.key === "Escape" && szkicCech(app).wybrana) {
      // Esc zdejmuje wybór, nie zamyka okna.
      ev.preventDefault();
      ev.stopPropagation();
      _wybierz(app, tabela, szkicCech(app).wybrana);
    }
  });

  if (app._fokusZetonu) {
    tabela.querySelector(`[data-neuro-tw-zeton="${app._fokusZetonu}"]`)?.focus();
    app._fokusZetonu = null;
  }
}

/* -------------------------------------------- */
/*  Akcje (this = okno)                          */
/* -------------------------------------------- */

export const AKCJE_CECH = Object.freeze({
  sposobCech(_ev, target) {
    const s = szkicCech(this);
    s.sposob = target.dataset.sposob;
    s.wybrana = null;
    this.render();
  },
  zestawCech(_ev, target) {
    const s = szkicCech(this);
    s.zestaw = target.dataset.zestaw;
    s.rozkladZestawu = domyslnyRozklad(s.zestaw, s.klasa);
    s.wybrana = null;
    this.render();
  },
  ulozPodKlase() {
    const s = szkicCech(this);
    s.rozkladZestawu = domyslnyRozklad(s.zestaw, s.klasa);
    s.wybrana = null;
    this.render();
  },
  zakupCechy(_ev, target) {
    const s = szkicCech(this);
    const r = zmienZakup(s.zakup, target.dataset.cecha, Number(target.dataset.krok));
    if (r.zmieniono) s.zakup = r.rozklad;
    this.render();
  },
  zakupOdNowa() {
    szkicCech(this).zakup = pustyZakup();
    this.render();
  },
  async zapiszCechy() {
    if (this.menedzer) return ui.notifications.warn("Okno awansu jest otwarte — dokończ je albo zamknij.");
    const s = szkicCech(this);
    const wynik = await zapiszCechy(this.actor, { baza: bazaSzkicu(s), metoda: metodaZeSzkicu(s) });
    if (!wynik.ok) return ui.notifications.warn(`Cechy: ${wynik.bledy.join("; ")}`);
    this.widok = null;
    this.render();
  }
});

export const __testing = Object.freeze({ SPOSOBY, SZABLONY, TYP_ZETONU, _opisMetody });
