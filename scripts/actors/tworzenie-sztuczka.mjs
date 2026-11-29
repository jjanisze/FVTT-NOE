/**
 * Neuroshima 5e — krok 4 okna „Tworzenie postaci”: Sztuczka albo 50 gambli (NOE s. 50, 102–108;
 * PLAN_tworzenie_postaci.md E3).
 *
 *   - **Lista** 53 Sztuczek wg kategorii, przy każdej wymagania i ich stan na postaci (spełnione / czego brakuje),
 *     filtr „tylko dostępne” i szukanie po nazwie. Ocena — `actors/wymagania-postaci.mjs` (ta sama co w awansie).
 *   - **[Szybko]**: Ćwiczenie czyni mistrza (s. 50: „jeśli chcesz to mieć szybko za sobą”). Rozwój Cechy idzie przez
 *     menedżera awansu z limitem 18 w danych (§3.2).
 *   - **[Biorę 50 gambli]** zamiast Sztuczki — budżet sprzętu (E4) dolicza 50 gb (`budzetSprzetu({ gamble })`).
 *   - **D7**: niespełnione wymaganie blokuje gracza; MG wybiera mimo to po potwierdzeniu, a wybór zostaje oznaczony w
 *     stanie (`sztuczkaWybor.mg` — braki) i widać go w oknie.
 *   - **Księga**: po zamknięciu menedżera premia ASI Sztuczki (stała albo przydzielona) trafia do księgi jako źródło
 *     „sztuczka”; [Zmień] cofa Sztuczkę `forDeletedItem` razem z premią i wpisami.
 *
 * Stan: `flags.<mod>.tworzenie.sztuczkaWybor = { rodzaj: "sztuczka"|"gamble", id?, mg? }`.
 */

import { SZTUCZKI, SZTUCZKI_CATEGORIES } from "../config/sztuczki-data.mjs";
import { CECHY } from "../config/tworzenie-data.mjs";
import {
  SZTUCZKA_SZYBKA, zamienWpisy, oznaczZrobiony, cofnijKrok
} from "../config/tworzenie-rules.mjs";
import { GAMBLE_ZAMIAST_SZTUCZKI } from "../config/tworzenie-data.mjs";
import { esc, button } from "../ui/noe.mjs";
import { przyciskPodgladu } from "../ui/podglad-dokumentu.mjs";
import { potwierdzWOknie } from "./tworzenie-pytanie.mjs";
import { MODULE_ID, stanTworzenia, rozpocznijTworzenie, faktyPostaci, zapiszStan, zmianyLimitu } from "./tworzenie-stan.mjs";
import { ocenSztuczke, stanWymagan, kluczSztuczki } from "./wymagania-postaci.mjs";

const PACK_SZTUCZKI = `${MODULE_ID}.sztuczki`;
const AdvancementManager = () => globalThis.dnd5e?.applications?.advancement?.AdvancementManager ?? null;

let _cache = null;

/** Sztuczki z paczki (id dokumentu, ikona) po kluczu. */
async function _sztuczkiZPaczki() {
  if (_cache) return _cache;
  const pack = game.packs.get(PACK_SZTUCZKI);
  if (!pack) return {};
  const index = await pack.getIndex({ fields: [`flags.${MODULE_ID}.sztuczka`, "img"] });
  _cache = Object.fromEntries(index.map(e => [e.flags?.[MODULE_ID]?.sztuczka, { id: e._id, uuid: e.uuid, img: e.img, name: e.name }]).filter(([k]) => k));
  return _cache;
}

/** Sztuczka postaci z kroku 4 (przedmiot) — najnowsza o tym kluczu. */
export function sztuczkaZKroku(actor, id) {
  if (!id) return null;
  return actor?.itemTypes?.feat?.filter(f => kluczSztuczki(f) === id).at(-1) ?? null;
}

/**
 * Wpisy Sztuczki do księgi z jej ASI: żądana delta to stała premia albo przydział gracza (większa z dwóch) — ile
 * weszło, liczy `przeliczKsiege` (limit 18).
 */
export function wpisySztuczki(id, fixed = {}, assignments = {}) {
  return CECHY
    .map(c => ({ c, d: Math.max(Number(fixed?.[c]) || 0, Number(assignments?.[c]) || 0) }))
    .filter(x => x.d > 0)
    .map(x => ({ cecha: x.c, delta: x.d, zrodlo: "sztuczka", opis: id }));
}

function _asi(item) {
  const asi = item?.advancement?.byType?.AbilityScoreImprovement?.[0] ?? null;
  return { fixed: { ...(asi?.configuration?.fixed ?? {}) }, assignments: { ...(asi?.value?.assignments ?? {}) } };
}

/* -------------------------------------------- */
/*  HTML                                         */
/* -------------------------------------------- */

/** Warunek działania niespełniony teraz (Kuloodporność w pancerzu): wybrać można, nie zadziała. */
function _nieDziala(ocena) {
  return ` <span class="noe-badge noe-badge--info" data-neuro-tw-nie-dziala><i class="fa-solid fa-circle-info" inert></i> ${esc(ocena.nieDziala.join("; "))}</span>`;
}

function _wiersz(app, id, ocena, wpis, { zablokowany, k }) {
  const img = wpis?.img;
  const s = SZTUCZKI[id];
  const ok = ocena?.spelnia !== false;
  const gm = game.user.isGM;
  const stanWym = s.req === "Brak" ? `<span class="noe-badge noe-badge--ok">bez wymagań</span>`
    : ok ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check" inert></i> ${esc(s.req)}</span>`
      : `<span class="noe-badge noe-badge--cond" data-neuro-tw-braki><i class="fa-solid fa-lock" inert></i> ${esc(ocena.braki.join("; "))}</span>`;
  const nieDziala = ok && ocena?.nieDziala?.length ? _nieDziala(ocena) : "";
  const akcja = button(ok ? "Wybierz" : gm ? "Wybierz (MG)" : "Wybierz", {
    variant: ok ? "primary" : null, icon: ok ? "fa-solid fa-check" : "fa-solid fa-user-shield", action: "wybierzSztuczke",
    disabled: zablokowany || !!app.menedzer || (!ok && !gm),
    title: zablokowany ? k.powod : app.menedzer ? "Okno awansu jest otwarte" : ok ? "" : gm ? "Wymagania niespełnione — jako MG możesz mimo to (D7)" : `Wymagania: ${ocena.braki.join("; ")}`,
    attrs: { "data-sztuczka": id }
  });
  return `<li class="neuro-tw-szt${ok ? "" : " is-brak"}" data-sztuczka="${id}" data-nazwa="${esc(s.label.toLowerCase())}"${!ok && app.tylkoDostepne !== false ? " hidden" : ""}>
      <img class="neuro-tw-szt__ikona" src="${esc(img ?? "icons/svg/upgrade.svg")}" alt="">
      <div class="neuro-tw-szt__tresc">
        <strong class="neuro-tw-szt__nazwa">${przyciskPodgladu(wpis?.uuid ?? null, s.label)}</strong>${id === SZTUCZKA_SZYBKA ? ` <span class="noe-badge noe-badge--info">szybko</span>` : ""}
        <span class="neuro-tw__opis">${esc(s.text)}</span>
        <span>${stanWym}${nieDziala}</span>
      </div>
      <div class="neuro-tw-szt__akcja">${akcja}</div>
    </li>`;
}

function _wybrane(app, k, wybor) {
  const zatwierdzone = stanTworzenia(app.actor)?.zakonczono === true;
  const zmien = zatwierdzone ? "" : button("Zmień", { icon: "fa-solid fa-rotate-left", action: "zmienSztuczke", disabled: !!app.menedzer, title: wybor.rodzaj === "gamble" ? "Wraca do wyboru Sztuczki" : "Cofa Sztuczkę razem z premią do Cech" });
  if (wybor.rodzaj === "gamble") {
    return `<div class="noe-callout" role="note"><i class="fa-solid fa-coins noe-callout__icon" inert></i>
        <div class="noe-callout__body"><strong class="noe-callout__title">${GAMBLE_ZAMIAST_SZTUCZKI} gambli zamiast Sztuczki</strong>
        <span class="noe-callout__text">Krok Sprzęt doliczy je do budżetu na wyposażenie (s. 50).</span></div></div>
      <div class="neuro-tw__pasek">${zmien}</div>`;
  }
  const s = SZTUCZKI[wybor.id];
  const item = sztuczkaZKroku(app.actor, wybor.id);
  const mg = wybor.mg?.length ? `<span class="noe-badge noe-badge--warn" data-neuro-tw-mg><i class="fa-solid fa-user-shield" inert></i> MG dopuścił mimo: ${esc(wybor.mg.join("; "))}</span>` : "";
  // Wymagania wybranej już Sztuczki mogą przestać być spełnione — np. po zmianie klasy i Cech od nowa (inne biegłości).
  const ocena = mg ? null : ocenSztuczke(app.actor, wybor.id);
  const juzNie = ocena && !ocena.spelnia
    ? `<span class="noe-badge noe-badge--cond" data-neuro-tw-juz-nie><i class="fa-solid fa-triangle-exclamation" inert></i> Wymagania już niespełnione: ${esc(ocena.braki.join("; "))} — zmień Sztuczkę albo Cechy</span>` : "";
  const teraz = ocena?.spelnia && ocena.nieDziala?.length ? _nieDziala(ocena) : "";
  return `<div class="neuro-tw-szt neuro-tw-szt--wybrana">
      <img class="neuro-tw-szt__ikona" src="${esc(item?.img ?? "icons/svg/upgrade.svg")}" alt="">
      <div class="neuro-tw-szt__tresc">
        <strong class="neuro-tw-szt__nazwa">${przyciskPodgladu(item?.uuid ?? null, s?.label ?? wybor.id)}</strong> <span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check" inert></i> Wybrana</span>
        <span class="neuro-tw__opis">${esc(s?.text ?? "")}</span>
        <span class="neuro-tw__opis">Wymagania: ${esc(s?.req ?? "—")}</span>
        ${mg}${juzNie}${teraz}
      </div>
    </div>
    <div class="neuro-tw__pasek">${zmien}${item ? button("Pokaż", { icon: "fa-solid fa-eye", action: "pokazSztuczke" }) : ""}</div>`;
}

/**
 * Treść kroku Sztuczka albo gamble.
 * @param {object} app  okno (`actor`, `menedzer`, `tylkoDostepne`)
 * @param {object} k    krok ze `stanKrokow`
 */
export async function htmlSztuczka(app, k) {
  const stan = stanTworzenia(app.actor);
  const wybor = stan?.sztuczkaWybor;
  const czeka = app.menedzer ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-hourglass-half" inert></i> Okno awansu jest otwarte — dokończ je albo zamknij</span>` : "";
  const intro = `<p class="neuro-tw__opis">Wybierz jedną Sztuczkę, której wymagania spełniasz, albo weź ${GAMBLE_ZAMIAST_SZTUCZKI} gambli na
      wyposażenie (s. 50). Szybko: Ćwiczenie czyni mistrza — +1 do dwóch Cech albo +2 do jednej (przy tworzeniu najwyżej 18).</p>`;
  if (wybor && (wybor.rodzaj === "gamble" || sztuczkaZKroku(app.actor, wybor.id))) {
    return `${intro}${_wybrane(app, k, wybor)}${czeka ? `<div class="neuro-tw__pasek">${czeka}</div>` : ""}`;
  }

  const zablokowany = !k.dostepny && !k.zrobiony;
  const paczka = await _sztuczkiZPaczki();
  const stanW = stanWymagan(app.actor);
  const oceny = Object.fromEntries(Object.keys(SZTUCZKI).map(id => [id, ocenSztuczke(app.actor, id, stanW)]));
  const dostepne = Object.values(oceny).filter(o => o?.spelnia !== false).length;
  const grupy = Object.entries(SZTUCZKI_CATEGORIES).map(([kat, label]) => {
    const ids = Object.keys(SZTUCZKI).filter(id => SZTUCZKI[id].category === kat);
    if (!ids.length) return "";
    const wiersze = ids.map(id => _wiersz(app, id, oceny[id], paczka[id], { zablokowany, k })).join("");
    return `<section class="neuro-tw-szt__grupa" data-kategoria="${kat}"><h3 class="noe-section"><span class="noe-section__title">${esc(label)}</span></h3><ul class="neuro-tw-szt__lista">${wiersze}</ul></section>`;
  }).join("");
  const filtr = app.tylkoDostepne !== false;
  const pasek = `<div class="neuro-tw__pasek">
      ${button("Szybko: Ćwiczenie czyni mistrza", { variant: "primary", icon: "fa-solid fa-forward", action: "wybierzSztuczke", disabled: zablokowany || !!app.menedzer, title: zablokowany ? k.powod : "", attrs: { "data-sztuczka": SZTUCZKA_SZYBKA } })}
      ${button(`Biorę ${GAMBLE_ZAMIAST_SZTUCZKI} gambli`, { icon: "fa-solid fa-coins", action: "bioreGamble", disabled: zablokowany || !!app.menedzer, title: zablokowany ? k.powod : "Zamiast Sztuczki — do budżetu sprzętu" })}
      ${czeka}
    </div>
    <div class="neuro-tw__pasek">
      <label class="neuro-tw-szt__filtr"><input type="checkbox" data-neuro-tw-filtr${filtr ? " checked" : ""}> Tylko dostępne (${dostepne} z ${Object.keys(SZTUCZKI).length})</label>
      <input type="search" class="noe-input neuro-tw-szt__szukaj" data-neuro-tw-szukaj placeholder="szukaj Sztuczki" value="${esc(app.szukajSztuczki ?? "")}">
    </div>`;
  return `${intro}${pasek}<div class="neuro-tw-szt__grupy">${grupy}</div>`;
}

/** Filtr „tylko dostępne” i szukanie — bez przerysowania, tylko `hidden` na wierszach. */
export function podepnijSztuczke(app, root) {
  const filtr = root.querySelector("[data-neuro-tw-filtr]");
  const szukaj = root.querySelector("[data-neuro-tw-szukaj]");
  if (!filtr && !szukaj) return;
  const zastosuj = () => {
    const tylko = filtr?.checked !== false;
    const q = String(szukaj?.value ?? "").trim().toLowerCase();
    app.tylkoDostepne = tylko;
    app.szukajSztuczki = q;
    for (const li of root.querySelectorAll(".neuro-tw-szt[data-sztuczka]")) {
      li.hidden = (tylko && li.classList.contains("is-brak")) || (!!q && !li.dataset.nazwa.includes(q));
    }
    for (const g of root.querySelectorAll(".neuro-tw-szt__grupa")) g.hidden = ![...g.querySelectorAll(".neuro-tw-szt")].some(li => !li.hidden);
  };
  filtr?.addEventListener("change", zastosuj);
  szukaj?.addEventListener("input", zastosuj);
  zastosuj();
}

/* -------------------------------------------- */
/*  Menedżer Sztuczki                            */
/* -------------------------------------------- */

/**
 * Sztuczka z paczki przez menedżera awansu. Wymagania sprawdzone tu (D7): gracz z brakami — odmowa; MG — pytanie.
 * @returns {Promise<boolean>} czy wybór ruszył
 */
export async function uruchomSztuczke(app, id, { bezPytania = false } = {}) {
  if (app.menedzer || !SZTUCZKI[id]) return false;
  const ocena = ocenSztuczke(app.actor, id);
  let mg = null;
  if (ocena && !ocena.spelnia) {
    if (!game.user.isGM) {
      ui.notifications.warn(`${SZTUCZKI[id].label}: ${ocena.braki.join("; ")}`);
      return false;
    }
    const ok = bezPytania || await potwierdzWOknie(app, {
      tytul: `Sztuczka mimo wymagań — ${SZTUCZKI[id].label}`, ikona: "fa-solid fa-user-shield",
      tresc: `<p>Postać nie spełnia wymagań: <strong>${esc(ocena.braki.join("; "))}</strong>.</p>
        <p>Jako MG możesz mimo to dać tę Sztuczkę (D7). Wybór zostanie oznaczony w oknie tworzenia.</p>`,
      tak: "Daj mimo to (MG)", nie: "Anuluj", domyslnie: "nie"
    });
    if (!ok) return false;
    mg = ocena.braki;
  }
  const wpis = (await _sztuczkiZPaczki())[id];
  const doc = wpis ? await game.packs.get(PACK_SZTUCZKI)?.getDocument(wpis.id) : null;
  if (!doc) { ui.notifications.error(`Brak Sztuczki „${SZTUCZKI[id].label}” w kompendium Sztuczki.`); return false; }
  const stan = stanTworzenia(app.actor) ?? await rozpocznijTworzenie(app.actor);
  // Wybór i limit zapisane PRZED menedżerem: jego zakończenie nadpisuje aktora kopią z chwili otwarcia (§8 E2).
  await zapiszStan(app.actor, { ...stan, sztuczkaWybor: { rodzaj: "sztuczka", id, ...(mg ? { mg } : {}) } }, zmianyLimitu(app.actor));
  const dane = game.items.fromCompendium(doc);
  const AM = AdvancementManager();
  const manager = AM ? AM.forNewItem(app.actor, dane, app.opcjeMenedzera?.() ?? {}) : null;
  if (!manager?.steps?.length) {
    await app.actor.createEmbeddedDocuments("Item", [dane]);
    await poSztuczce(app);
    return true;
  }
  await app._czekajNaMenedzera(manager, () => poSztuczce(app), { krok: "sztuczka" });
  return true;
}

/** Po menedżerze Sztuczki (dodanie albo cofnięcie): księga i krok wg tego, co jest na karcie. */
export async function poSztuczce(app) {
  const actor = app.actor;
  const stan = stanTworzenia(actor);
  if (stan && actor.isOwner) {
    const wybor = stan.sztuczkaWybor;
    const item = wybor?.rodzaj === "sztuczka" ? sztuczkaZKroku(actor, wybor.id) : null;
    let nowy;
    if (item) {
      const { fixed, assignments } = _asi(item);
      nowy = oznaczZrobiony({ ...stan, ksiega: zamienWpisy(stan.ksiega, "sztuczka", wpisySztuczki(wybor.id, fixed, assignments)) }, "sztuczka", faktyPostaci(actor));
    } else if (wybor?.rodzaj === "gamble") {
      nowy = stan;
    } else {
      // Menedżer zamknięty bez zakończenia albo Sztuczka cofnięta: bez wyboru, bez wpisów, krok do zrobienia.
      // `null`, nie pominięty klucz — `update` scala obiekty flagi, więc brakujący klucz zostałby stary.
      nowy = cofnijKrok({ ...stan, sztuczkaWybor: null, ksiega: zamienWpisy(stan.ksiega, "sztuczka", []) }, "sztuczka");
    }
    await zapiszStan(actor, nowy);
  }
  if (app.rendered) app.render();
}

/* -------------------------------------------- */
/*  Akcje (this = okno)                          */
/* -------------------------------------------- */

export const AKCJE_SZTUCZKI = Object.freeze({
  async wybierzSztuczke(_ev, target) {
    await uruchomSztuczke(this, target.dataset.sztuczka);
  },
  async bioreGamble() {
    if (this.menedzer) return;
    const stan = stanTworzenia(this.actor) ?? await rozpocznijTworzenie(this.actor);
    // Fakt „gamble” jest dopiero w tym zapisie — przekazany wprost, żeby bieżący krok przeszedł dalej.
    const nowy = oznaczZrobiony({ ...stan, sztuczkaWybor: { rodzaj: "gamble" }, ksiega: zamienWpisy(stan.ksiega, "sztuczka", []) },
      "sztuczka", { ...faktyPostaci(this.actor), sztuczka: true });
    await zapiszStan(this.actor, nowy);
    this.widok = null;
    this.render();
  },
  async zmienSztuczke() {
    if (this.menedzer) return;
    const stan = stanTworzenia(this.actor);
    const wybor = stan?.sztuczkaWybor;
    if (!wybor) return;
    const item = wybor.rodzaj === "sztuczka" ? sztuczkaZKroku(this.actor, wybor.id) : null;
    if (item) {
      const ok = await potwierdzWOknie(this, {
        tytul: `Zmień Sztuczkę — ${this.actor.name}`, ikona: "fa-solid fa-rotate-left",
        tresc: `<p>Sztuczka <strong>${esc(item.name)}</strong> zniknie z postaci razem z premią do Cech i biegłościami, które dała.</p>`,
        tak: "Zmień Sztuczkę", nie: "Zostaw", domyslnie: "nie"
      });
      if (!ok) return;
      await zapiszStan(this.actor, { ...stan, sztuczkaWybor: null });
      const AM = AdvancementManager();
      const manager = AM ? AM.forDeletedItem(this.actor, item.id, this.opcjeMenedzera()) : null;
      if (!manager?.steps?.length) { await item.delete(); await poSztuczce(this); }
      else await this._czekajNaMenedzera(manager, () => poSztuczce(this), { krok: "sztuczka", opis: "Cofanie Sztuczki" });
    } else {
      await zapiszStan(this.actor, { ...stan, sztuczkaWybor: null });
      await poSztuczce(this);
    }
    this.widok = "sztuczka";
    this.render();
  },
  pokazSztuczke() {
    const wybor = stanTworzenia(this.actor)?.sztuczkaWybor;
    sztuczkaZKroku(this.actor, wybor?.id)?.sheet?.render(true);
  }
});

export const __testing = Object.freeze({ _sztuczkiZPaczki, _asi });
