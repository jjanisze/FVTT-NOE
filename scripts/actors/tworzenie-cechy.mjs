/**
 * Neuroshima 5e — krok 2 okna „Tworzenie postaci”: Cechy Bazowe (NOE s. 48–49; PLAN_tworzenie_postaci.md E2).
 *
 * Zakładki wg D2 (ustawienie świata `tworzenieSposobyCech`): **Zestaw A/B/C** (wartości rozdane pod klasę, wybór z
 * zamianą), **Zakup za 27 pkt** (8–15, licznik punktów) i **Gotowe wg klasy** (s. 49, zawsze — to zestaw A za 27 pkt).
 * Wymaganie klasy blokuje [Zapisz] z powodem przy Cesze. Zapis idzie do księgi (§3.1): baza podmieniona, reszta wpisów
 * zostaje, wynik liczony od nowa — ponowienie kroku po Pochodzeniu przelicza, nie nadpisuje. Ten sam zapis ustawia
 * limit 18 w danych (`abilities.<k>.max`, §3.2).
 *
 * Szkic (niezapisane wartości) żyje w oknie; zapis — w jednym `actor.update` (wartości, limit i flaga).
 *
 * Zmiana klasy po zapisie (krok 1 [Zmień klasę]) otwiera krok od nowa: zapis pamięta klasę (`klasaCech`), fakt
 * `cechy` w `faktyPostaci` cofa krok, a szkic rozdaje ten sam zestaw (albo gotowe) pod nową klasę. Karta trzyma stare
 * wartości, dopóki gracz nie zapisze nowych; premie z Pochodzenia i Sztuczki zostają w księdze.
 */

import { CLASSES } from "../config/classes-data.mjs";
import { CECHY, NAZWY_CECH, SKROTY_CECH, ZESTAWY_CECH, KOSZT_CECHY, BUDZET_ZAKUPU, LIMIT_CECHY } from "../config/tworzenie-data.mjs";
import {
  ocenBaze, dozwoloneSposoby, domyslnyRozklad, zamienWartosc, pustyZakup, zmienZakup, gotoweCechy, rozkladCech,
  zmienBaze, przeliczKsiege, premieKsiegi, oznaczZrobiony, wymaganieKlasy, kupowanieCech, ZRODLA_KSIEGI
} from "../config/tworzenie-rules.mjs";
import { sposobyCechSwiata } from "../config/settings.mjs";
import { esc, button } from "../ui/noe.mjs";
import {
  stanTworzenia, rozpocznijTworzenie, faktyPostaci, zapiszStan, zmianyLimitu, klasaTworzenia
} from "./tworzenie-stan.mjs";

const SPOSOBY = Object.freeze({
  zestaw: "Zestaw A, B, C",
  zakup: `Zakup za ${BUDZET_ZAKUPU.bg} pkt`,
  gotowe: "Gotowe wg klasy"
});

const _klasa = klasaTworzenia;
const _mod = v => Math.floor((Number(v) - 10) / 2);
const _znak = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

/** Metoda zapisana w stanie: `"zestaw:A"`, `"zakup"`, `"gotowe"`. */
export function metodaZeSzkicu(s) {
  return s.sposob === "zestaw" ? `zestaw:${s.zestaw}` : s.sposob;
}

/** Zakładki dostępne w świecie: dozwolone sposoby (D2) i zawsze „Gotowe”. */
export function zakladkiCech(ustawienie = sposobyCechSwiata()) {
  return [...dozwoloneSposoby(ustawienie), "gotowe"];
}

/** Cechy zapisane pod inną klasę niż obecna — krok otwarty od nowa po zmianie klasy. */
export function cechyPodInnaKlase(stan, klasa) {
  return !!(stan?.baza && stan.klasaCech && klasa && stan.klasaCech !== klasa);
}

/**
 * Szkic kroku na oknie: z zapisanej bazy, jeśli jest, inaczej domyślny pod klasę. Klasa zmieniona od ostatniego
 * szkicu albo od zapisu — szkic od nowa: ta sama zakładka i ten sam zestaw, rozdany pod nową klasę; zakup od zera.
 */
export function szkicCech(app) {
  const actor = app.actor;
  const klasa = _klasa(actor);
  const zakladki = zakladkiCech();
  if (app.szkicCech && app.szkicCech.klasa === klasa) {
    if (!zakladki.includes(app.szkicCech.sposob)) app.szkicCech.sposob = zakladki[0];
    return app.szkicCech;
  }
  const stan = stanTworzenia(actor);
  const s = { klasa, sposob: zakladki[0], zestaw: "A", rozkladZestawu: domyslnyRozklad("A", klasa), zakup: pustyZakup() };
  const [metoda, klucz] = String(stan?.metodaCech ?? "").split(":");
  if (stan?.baza && zakladki.includes(metoda)) {
    const odNowa = cechyPodInnaKlase(stan, klasa);
    s.sposob = metoda;
    if (metoda === "zestaw" && ZESTAWY_CECH[klucz]) {
      s.zestaw = klucz;
      s.rozkladZestawu = odNowa ? domyslnyRozklad(klucz, klasa) : rozkladCech(stan.baza);
    }
    if (metoda === "zakup" && !odNowa) s.zakup = rozkladCech(stan.baza);
  }
  app.szkicCech = s;
  return s;
}

/** Baza ze szkicu wg zakładki. */
export function bazaSzkicu(s) {
  if (s.sposob === "gotowe") return gotoweCechy(s.klasa) ?? pustyZakup();
  if (s.sposob === "zakup") return { ...s.zakup };
  return { ...s.rozkladZestawu };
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

function _zakladki(s, zakladki, klasa) {
  const etykieta = id => (id === "gotowe" && klasa ? `Gotowe: ${CLASSES[klasa]?.label ?? klasa}` : SPOSOBY[id]);
  return `<nav class="noe-tabs neuro-tw-cechy__sposoby" aria-label="Sposób ustalania Cech">${zakladki.map(id =>
    `<button type="button" class="noe-tab${s.sposob === id ? " is-active" : ""}" data-action="sposobCech" data-sposob="${id}"
      aria-pressed="${s.sposob === id}">${esc(etykieta(id))}</button>`).join("")}</nav>`;
}

function _panelSposobu(s, klasa) {
  if (s.sposob === "zestaw") {
    const przyciski = Object.entries(ZESTAWY_CECH).map(([k, z]) =>
      `<button type="button" class="noe-btn${s.zestaw === k ? " is-active" : ""}" data-action="zestawCech" data-zestaw="${k}"
        aria-pressed="${s.zestaw === k}"><strong>${k}</strong><span class="noe-num">${z.join("·")}</span></button>`).join("");
    return `<div class="neuro-tw__pasek"><div class="noe-seg neuro-tw-cechy__zestawy" role="group" aria-label="Zestaw">${przyciski}</div>
      <span class="neuro-tw__opis">Wartości rozdane pod klasę; zmiana przy Cesze zamienia się z Cechą, która tę wartość miała.</span></div>`;
  }
  if (s.sposob === "zakup") {
    const { wydane } = kupowanieCech(s.zakup, BUDZET_ZAKUPU.bg);
    const zostalo = BUDZET_ZAKUPU.bg - wydane;
    return `<div class="neuro-tw__pasek">
        <span class="noe-badge ${zostalo === 0 ? "noe-badge--ok" : "noe-badge--info"}">Wydane <strong class="noe-num">${wydane}</strong> z ${BUDZET_ZAKUPU.bg} pkt · zostało <strong class="noe-num">${zostalo}</strong></span>
        <span class="neuro-tw__opis">Każda Cecha od 8 do 15; koszt z tabeli Kupowania cech (s. 48). Nie trzeba wydać wszystkiego.</span>
        ${button("Od nowa", { icon: "fa-solid fa-eraser", action: "zakupOdNowa", title: "Wszystkie Cechy po 8" })}
      </div>`;
  }
  return `<p class="neuro-tw__opis">Gotowe wartości według klas (s. 49) — „jeśli chcesz to szybko mieć za sobą”. To zestaw A
      ułożony pod ${esc(CLASSES[klasa]?.label ?? "klasę")}.</p>`;
}

function _komorkaBazy(s, c, wartosc) {
  if (s.sposob === "zestaw") {
    const wartosci = [...new Set(ZESTAWY_CECH[s.zestaw])];
    return `<select class="noe-input noe-input--num" data-cecha-zestaw="${c}" aria-label="${esc(NAZWY_CECH[c])}">${wartosci.map(v =>
      `<option value="${v}"${v === wartosc ? " selected" : ""}>${v}</option>`).join("")}</select>`;
  }
  if (s.sposob === "zakup") {
    const minus = zmienZakup(s.zakup, c, -1);
    const plus = zmienZakup(s.zakup, c, +1);
    return `<span class="neuro-tw-cechy__zakup">
        ${button(`${SKROTY_CECH[c]} −1`, { iconOnly: true, icon: "fa-solid fa-minus", action: "zakupCechy", disabled: !minus.zmieniono, title: minus.zmieniono ? undefined : minus.powod, attrs: { "data-cecha": c, "data-krok": "-1" } })}
        <strong class="noe-num neuro-tw-cechy__wartosc">${wartosc}</strong>
        ${button(`${SKROTY_CECH[c]} +1`, { iconOnly: true, icon: "fa-solid fa-plus", action: "zakupCechy", disabled: !plus.zmieniono, title: plus.zmieniono ? undefined : plus.powod, attrs: { "data-cecha": c, "data-krok": "1" } })}
        <span class="noe-subtitle">${KOSZT_CECHY[wartosc] ?? "?"} pkt</span>
      </span>`;
  }
  return `<strong class="noe-num neuro-tw-cechy__wartosc">${wartosc}</strong>`;
}

function _opisZrodel(zrodla) {
  return zrodla.map(w => `${ZRODLA_KSIEGI[w.zrodlo] ?? w.zrodlo}${w.opis ? ` (${w.opis})` : ""}: ${_znak(w.zastosowano)}${w.utracone ? `, przepada ${w.utracone}` : ""}`).join("; ");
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
    let uwaga = "";
    if (wym?.cecha === c) {
      uwaga = ocena.wymaganie.spelnia
        ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check" inert></i> ${esc(CLASSES[klasa]?.label ?? "")} wymaga ${wym.min}</span>`
        : `<span class="noe-badge noe-badge--cond" data-neuro-wymaganie><i class="fa-solid fa-lock" inert></i> ${esc(ocena.wymaganie.opis)}</span>`;
    }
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
        ${esc(CLASSES[klasa]?.label ?? klasa)}: ${s.sposob === "zakup" ? "zakup zaczyna się od zera" : "ten sam sposób rozdany pod nową klasę"}.
        Na karcie zostają stare wartości, dopóki nie zapiszesz; premie z Pochodzenia i Sztuczki zostają.${stan.sztuczkaWybor?.rodzaj === "sztuczka" ? " Potem sprawdź Sztuczkę — jej wymagania liczą się od nowa." : ""}</span></div>
    </div>` : "";
  const bledy = ocena.poprawny ? "" : `<ul class="neuro-tw__bledy">${ocena.bledy.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
  const zapisz = button(k.zrobiony ? "Zapisz zmiany" : "Zapisz Cechy", {
    variant: "primary", icon: "fa-solid fa-check", action: "zapiszCechy",
    // Otwarty menedżer awansu nadpisze aktora swoją kopią przy zakończeniu — zapis teraz by przepadł (§8 E2).
    disabled: !ocena.poprawny || zablokowany || !!app.menedzer,
    title: zablokowany ? k.powod : app.menedzer ? "Okno awansu jest otwarte — dokończ je albo zamknij"
      : ocena.poprawny ? "Wartości trafią na kartę; limit 18 do zatwierdzenia tworzenia" : ocena.bledy.join("; ")
  });

  return `<p class="neuro-tw__opis">Ustal Cechy Bazowe (s. 48–49): gotowy zestaw albo zakup za ${BUDZET_ZAKUPU.bg} punktów.
      ${wym ? `${esc(CLASSES[klasa]?.label ?? "")} wymaga ${esc(NAZWY_CECH[wym.cecha])} co najmniej ${wym.min}.` : ""}
      Przy tworzeniu żadna Cecha nie przekroczy ${LIMIT_CECHY.tworzenie}.</p>
    ${uwagaOdNowa}
    ${_zakladki(s, zakladki, klasa)}
    ${_panelSposobu(s, klasa)}
    <table class="neuro-tw-cechy">
      <thead><tr><th scope="col">Cecha</th><th scope="col">Baza</th><th scope="col">Inne</th><th scope="col">Wynik</th><th scope="col">Mod.</th><th scope="col" aria-label="Uwagi"></th></tr></thead>
      <tbody>${wiersze}</tbody>
    </table>
    ${bledy}
    <div class="neuro-tw__pasek" data-neuro-tw-stopka>${zapisane}${zapisz}</div>`;
}

function _opisMetody(metoda) {
  const [m, klucz] = String(metoda ?? "").split(":");
  if (m === "zestaw") return `zestaw ${klucz}`;
  if (m === "zakup") return `zakup za ${BUDZET_ZAKUPU.bg} pkt`;
  if (m === "gotowe") return "gotowe wartości klasy";
  return "—";
}

/** Zmiana wartości zestawu przy Cesze (select) — zamiana z Cechą, która ją miała. */
export function podepnijCechy(app, root) {
  for (const sel of root.querySelectorAll("select[data-cecha-zestaw]")) {
    sel.addEventListener("change", ev => {
      const s = szkicCech(app);
      s.rozkladZestawu = zamienWartosc(s.rozkladZestawu, ev.currentTarget.dataset.cechaZestaw, Number(ev.currentTarget.value));
      app.render();
    });
  }
}

/* -------------------------------------------- */
/*  Akcje (this = okno)                          */
/* -------------------------------------------- */

export const AKCJE_CECH = Object.freeze({
  sposobCech(_ev, target) {
    szkicCech(this).sposob = target.dataset.sposob;
    this.render();
  },
  zestawCech(_ev, target) {
    const s = szkicCech(this);
    s.zestaw = target.dataset.zestaw;
    s.rozkladZestawu = domyslnyRozklad(s.zestaw, s.klasa);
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

export const __testing = Object.freeze({ SPOSOBY, _opisMetody });
