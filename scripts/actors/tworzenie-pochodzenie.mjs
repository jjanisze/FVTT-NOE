/**
 * Neuroshima 5e — krok 3 okna „Tworzenie postaci”: Pochodzenie (NOE s. 50, 60–65; PLAN_tworzenie_postaci.md E2).
 *
 *   - **12 kart** z premią +1/+1, trzema zdolnościami (k6) i zdaniem opisu; [Losuj k12] na czacie; [Wybierz] uruchamia
 *     menedżera awansu tła (ASI z `fixed` i ItemChoice zdolności). Okno czeka na **zamknięcie** menedżera (§5).
 *   - **[Losuj k6]** w kroku zdolności menedżera: rzut na czacie i zaznaczenie wylosowanej zdolności (hak
 *     `renderItemChoiceFlow`, tylko tło z flagą `originId`).
 *   - **Ostrzeżenie o utraconym +1** (§3.2.2): w kroku ASI menedżera, przed zatwierdzeniem, gdy premia nie mieści się
 *     pod limitem 18 (hak `renderAbilityScoreImprovementFlow`, tylko postać w trakcie tworzenia). dnd5e sam obcina
 *     premię do `abilities.<k>.max`; my mówimy, co przepada. Ta sama uwaga na karcie Pochodzenia w oknie.
 *   - **Księga**: po zamknięciu menedżera wpisy Pochodzenia (żądane +1/+1) trafiają do księgi na swoje miejsce; ile
 *     weszło, liczy `przeliczKsiege`. Cofnięcie tła ([Zmień Pochodzenie], `forDeletedItem`) zdejmuje wpisy i krok.
 *   - **Zachowanie** (Tabela zachowań, „możesz”): jedno z czterech, k4 na czacie albo własne → `details.trait` (D11).
 *     [Dalej] kończy krok; zachowanie nie jest wymagane.
 */

import { POCHODZENIA, ZACHOWANIA, abilitiesOf, attrBonus } from "../config/pochodzenia-data.mjs";
import { CECHY, SKROTY_CECH, LIMIT_CECHY } from "../config/tworzenie-data.mjs";
import {
  pochodzenieZRzutu, zdolnoscPochodzeniaZRzutu, zachowanieZRzutu, ostrzezeniaLimitu, wpisyPochodzenia, zamienWpisy,
  przeliczKsiege, oznaczZrobiony, cofnijKrok
} from "../config/tworzenie-rules.mjs";
import { esc, button } from "../ui/noe.mjs";
import { przyciskPodgladu, uuidyZPaczki } from "../ui/podglad-dokumentu.mjs";
import { potwierdzWOknie } from "./tworzenie-pytanie.mjs";
import {
  MODULE_ID, stanTworzenia, rozpocznijTworzenie, wTrakcieTworzenia, faktyPostaci, zapiszStan, zmianyLimitu,
  cechyNaKarcie
} from "./tworzenie-stan.mjs";

const PACK_POCHODZENIA = `${MODULE_ID}.pochodzenia`;
const PACK_ZDOLNOSCI_POCHODZEN = `${MODULE_ID}.zdolnosci-pochodzenia`;
const MARK_K6 = "data-neuro-tw-k6";
const MARK_LIMIT = "data-neuro-tw-limit";
const AdvancementManager = () => globalThis.dnd5e?.applications?.advancement?.AdvancementManager ?? null;

let _cache = null;

/** Pochodzenia z paczki (id dokumentu, ikona) po kluczu. */
async function _pochodzeniaZPaczki() {
  if (_cache) return _cache;
  const pack = game.packs.get(PACK_POCHODZENIA);
  if (!pack) return {};
  const index = await pack.getIndex({ fields: [`flags.${MODULE_ID}.originId`, "img"] });
  _cache = Object.fromEntries(index.filter(e => e.type === "background")
    .map(e => [e.flags?.[MODULE_ID]?.originId, { id: e._id, img: e.img, name: e.name }]).filter(([k]) => k));
  return _cache;
}

/** Tło postaci i klucz jego Pochodzenia (flaga, inaczej `identifier`). */
export function pochodzeniePostaci(actor) {
  const bg = actor?.itemTypes?.background?.[0] ?? null;
  const klucz = bg ? (bg.getFlag(MODULE_ID, "originId") ?? bg.system?.identifier ?? null) : null;
  return { bg, klucz: POCHODZENIA[klucz] ? klucz : null };
}

/** Premia ASI tła i to, co dnd5e naprawdę nadało. */
function _asiTla(bg) {
  const asi = bg?.advancement?.byType?.AbilityScoreImprovement?.[0] ?? null;
  return { fixed: { ...(asi?.configuration?.fixed ?? {}) }, assignments: { ...(asi?.value?.assignments ?? {}) } };
}

/**
 * Stan z księgą zgodną z tłem na karcie: wpisy Pochodzenia z premii tła albo żadne, gdy tła nie ma. Czysta względem
 * stanu — zwraca nowy obiekt.
 */
export function stanZPochodzeniem(actor, stan) {
  const { bg, klucz } = pochodzeniePostaci(actor);
  const wpisy = bg ? wpisyPochodzenia(klucz ?? bg.name, _asiTla(bg).fixed) : [];
  return { ...stan, ksiega: zamienWpisy(stan.ksiega, "pochodzenie", wpisy) };
}

/* -------------------------------------------- */
/*  HTML                                         */
/* -------------------------------------------- */

const _premia = klucz => POCHODZENIA[klucz].attrs.map(a => `+1 ${SKROTY_CECH[a]}`).join(" · ");

/** Ostrzeżenia limitu dla premii Pochodzenia przy bieżących Cechach (wynik księgi albo karta). */
function _ostrzezenia(app, klucz) {
  const stan = stanTworzenia(app.actor);
  const cechy = stan?.ksiega?.some(w => w.zrodlo === "baza")
    ? przeliczKsiege(zamienWpisy(stan.ksiega, "pochodzenie", [])).wartosci
    : cechyNaKarcie(app.actor);
  return ostrzezeniaLimitu(cechy, attrBonus(klucz), LIMIT_CECHY.tworzenie);
}

function _karta(app, klucz, { img, wybrana = false, wylosowana = false, akcja = "", uuidy = new Map() } = {}) {
  const p = POCHODZENIA[klucz];
  // Zdolność: karta w dymku, klik — okno przedmiotu z pełnym opisem (Uwaga MG 2026-11-29); bez wpisu w paczce — skrót.
  const zdolnosci = abilitiesOf(klucz).map(a => {
    const uuid = uuidy.get(a.id)?.uuid ?? null;
    return `<dt class="noe-num">${esc(a.roll)}</dt><dd${uuid ? "" : ` data-tooltip="${esc(a.text)}"`}>${przyciskPodgladu(uuid, a.label)}</dd>`;
  }).join("");
  const limit = _ostrzezenia(app, klucz).map(o =>
    `<span class="noe-badge noe-badge--warn"><i class="fa-solid fa-triangle-exclamation" inert></i> ${esc(o.opis)}</span>`).join("");
  return `<article class="neuro-tw-klasa neuro-tw-poch${wybrana ? " is-wybrana" : ""}${wylosowana ? " is-wylosowana" : ""}" data-pochodzenie="${klucz}">
      <header class="neuro-tw-klasa__glowa">
        <img class="neuro-tw-klasa__ikona" src="${esc(img ?? "icons/svg/village.svg")}" alt="">
        <div><h3 class="neuro-tw-klasa__nazwa">${esc(p.label)}</h3><span class="noe-subtitle">k12: ${esc(p.roll)} · ${esc(_premia(klucz))}</span></div>
        ${wybrana ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check" inert></i> Wybrane</span>` : ""}
        ${wylosowana && !wybrana ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-dice" inert></i> Wylosowane</span>` : ""}
      </header>
      <p class="neuro-tw__opis neuro-tw-poch__opis">${esc(p.flavour)}</p>
      <dl class="noe-summary neuro-tw-klasa__dane neuro-tw-poch__zdolnosci"><dt>k6</dt><dd>Zdolność (jedna)</dd>${zdolnosci}</dl>
      ${limit}
      <div class="neuro-tw-klasa__akcje">${akcja}</div>
    </article>`;
}

function _zachowanie(app, klucz) {
  const lista = ZACHOWANIA[klucz] ?? [];
  const obecne = String(app.actor.system?.details?.trait ?? "").trim();
  const nr = lista.indexOf(obecne);
  const wlasne = obecne && nr < 0;
  const opcje = lista.map((z, i) => `<label class="neuro-tw-poch__zach">
      <input type="radio" name="neuro-zachowanie" value="${i}" data-zachowanie-nr="${i}"${nr === i ? " checked" : ""}>
      <span class="noe-num">${i + 1}</span><span>${esc(z)}</span></label>`).join("");
  return `<fieldset class="noe-fieldset neuro-tw-poch__zachowania">
      <legend>Zachowanie (k4, możesz)</legend>
      ${opcje}
      <label class="neuro-tw-poch__zach">
        <input type="radio" name="neuro-zachowanie" value="wlasne" data-zachowanie-nr="wlasne"${wlasne ? " checked" : ""}>
        <span class="noe-num">—</span>
        <input type="text" class="noe-input" data-zachowanie-wlasne placeholder="własne zachowanie" value="${wlasne ? esc(obecne) : ""}">
      </label>
      <div class="neuro-tw__pasek">${button("Losuj k4", { icon: "fa-solid fa-dice-four", action: "losujZachowanie", title: "Rzut k4 na czacie; wynik trafia do Cech charakteru" })}
        ${obecne ? button("Bez zachowania", { icon: "fa-solid fa-eraser", action: "bezZachowania" }) : ""}
        <span class="neuro-tw__opis">Trafia do Cech charakteru w Biografii.</span></div>
    </fieldset>`;
}

/**
 * Treść kroku Pochodzenie.
 * @param {object} app  okno (`actor`, `menedzer`, `wylosowanePochodzenie`)
 * @param {object} k    krok ze `stanKrokow`
 */
export async function htmlPochodzenie(app, k) {
  const paczka = await _pochodzeniaZPaczki();
  const uuidy = await uuidyZPaczki(PACK_ZDOLNOSCI_POCHODZEN, e => e.flags?.[MODULE_ID]?.originAbilityId, [`flags.${MODULE_ID}.originAbilityId`]);
  const { bg, klucz } = pochodzeniePostaci(app.actor);
  const zablokowany = !k.dostepny && !k.zrobiony;
  const zatwierdzone = stanTworzenia(app.actor)?.zakonczono === true;
  const czeka = app.menedzer ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-hourglass-half" inert></i> Okno awansu jest otwarte — dokończ je albo zamknij</span>` : "";

  if (bg) {
    const zdolnosc = app.actor.itemTypes.feat.find(f => f.getFlag(MODULE_ID, "origin") === klucz);
    const akcja = zatwierdzone ? "" : button("Zmień Pochodzenie", { icon: "fa-solid fa-rotate-left", action: "zmienPochodzenie", disabled: !!app.menedzer, title: "Cofa tło: premię do Cech i zdolność" });
    const karta = klucz
      ? _karta(app, klucz, { img: paczka[klucz]?.img ?? bg.img, wybrana: true, akcja, uuidy })
      : `<article class="neuro-tw-klasa is-wybrana"><h3 class="neuro-tw-klasa__nazwa">${esc(bg.name)}</h3><p class="neuro-tw__opis">Tło spoza kompendium Pochodzenia.</p><div class="neuro-tw-klasa__akcje">${akcja}</div></article>`;
    // Zrobiony krok: dalej prowadzi stopka okna ([Dalej: Sztuczka]).
    const dalej = k.zrobiony ? "" : button("Dalej", {
      variant: "primary", icon: "fa-solid fa-check", action: "dalejPochodzenie",
      disabled: zablokowany || !!app.menedzer, title: zablokowany ? k.powod : "Zachowanie zapisane — Pochodzenie gotowe"
    });
    return `<p class="neuro-tw__opis">Pochodzenie (s. 50, 60–65): +1 do dwóch Cech i jedna zdolność regionu.
        ${zdolnosc ? `Zdolność: <strong>${esc(zdolnosc.name)}</strong>.` : `<span class="noe-badge noe-badge--warn">Bez zdolności Pochodzenia — wybierz ją ponownie przez [Zmień Pochodzenie]</span>`}</p>
      <div class="neuro-tw-poch__wybrane">${karta}${klucz ? _zachowanie(app, klucz) : ""}</div>
      ${czeka ? `<div class="neuro-tw__pasek">${czeka}</div>` : ""}
      ${dalej ? `<div class="neuro-tw__pasek" data-neuro-tw-stopka>${dalej}</div>` : ""}`;
  }

  const karty = Object.keys(POCHODZENIA).map(id => _karta(app, id, {
    img: paczka[id]?.img,
    uuidy,
    wylosowana: app.wylosowanePochodzenie === id,
    akcja: button("Wybierz", {
      variant: "primary", icon: "fa-solid fa-check", action: "wybierzPochodzenie",
      disabled: zablokowany || !!app.menedzer, title: zablokowany ? k.powod : app.menedzer ? "Okno awansu jest otwarte" : "",
      attrs: { "data-pochodzenie": id }
    })
  })).join("");
  return `<p class="neuro-tw__opis">Wybierz albo wylosuj Pochodzenie (s. 50, 60–65). Daje +1 do dwóch Cech i jedną z trzech
      zdolności regionu — wybraną albo wylosowaną k6 w oknie awansu.</p>
    <div class="neuro-tw__pasek">${button("Losuj k12", {
      icon: "fa-solid fa-dice-d12", action: "losujPochodzenie", disabled: zablokowany || !!app.menedzer,
      title: zablokowany ? k.powod : "Rzut k12 na czacie; wylosowane Pochodzenie od razu otwiera okno awansu"
    })}${czeka}</div>
    <div class="neuro-tw-klasy">${karty}</div>`;
}

/** Zmiana zachowania: radio z listy albo własny tekst. */
export function podepnijPochodzenie(app, root) {
  const { klucz } = pochodzeniePostaci(app.actor);
  if (!klucz) return;
  const lista = ZACHOWANIA[klucz] ?? [];
  const wlasne = root.querySelector("[data-zachowanie-wlasne]");
  for (const r of root.querySelectorAll("input[data-zachowanie-nr]")) {
    r.addEventListener("change", ev => {
      const nr = ev.currentTarget.dataset.zachowanieNr;
      if (nr === "wlasne") return wlasne?.focus();
      void _ustawZachowanie(app.actor, lista[Number(nr)] ?? "");
    });
  }
  wlasne?.addEventListener("change", ev => void _ustawZachowanie(app.actor, ev.currentTarget.value.trim()));
}

async function _ustawZachowanie(actor, tekst) {
  if (String(actor.system?.details?.trait ?? "") === tekst) return;
  await actor.update({ "system.details.trait": tekst });
}

/* -------------------------------------------- */
/*  Menedżer tła                                 */
/* -------------------------------------------- */

/** Tło z paczki przez menedżera awansu; po jego zamknięciu — księga i przerysowanie. */
export async function uruchomPochodzenie(app, klucz) {
  if (app.menedzer || app.actor.itemTypes.background.length) return;
  const wpis = (await _pochodzeniaZPaczki())[klucz];
  const doc = wpis ? await game.packs.get(PACK_POCHODZENIA)?.getDocument(wpis.id) : null;
  if (!doc) return ui.notifications.error(`Brak Pochodzenia „${POCHODZENIA[klucz]?.label ?? klucz}” w kompendium Pochodzenia.`);
  const stan = stanTworzenia(app.actor) ?? await rozpocznijTworzenie(app.actor);
  // Limit 18 musi być w danych, zanim ASI tła go przeczyta (postacie zaczęte przed E2).
  const limit = zmianyLimitu(app.actor);
  if (Object.keys(limit).length) await zapiszStan(app.actor, stan, limit);
  const dane = game.items.fromCompendium(doc);
  const AM = AdvancementManager();
  const manager = AM ? AM.forNewItem(app.actor, dane, app.opcjeMenedzera?.() ?? {}) : null;
  if (!manager?.steps?.length) {
    await app.actor.createEmbeddedDocuments("Item", [dane]);
    return poPochodzeniu(app);
  }
  await app._czekajNaMenedzera(manager, () => poPochodzeniu(app),
    { krok: "pochodzenie" });
}

/** Po menedżerze tła (dodanie albo cofnięcie): księga z tła na karcie; bez tła — krok cofnięty. */
export async function poPochodzeniu(app) {
  const actor = app.actor;
  const stan = stanTworzenia(actor);
  if (stan && actor.isOwner) {
    let nowy = stanZPochodzeniem(actor, stan);
    if (!faktyPostaci(actor).pochodzenie) nowy = cofnijKrok(nowy, "pochodzenie");
    await zapiszStan(actor, nowy);
  }
  app.widok = "pochodzenie";
  if (faktyPostaci(actor).pochodzenie) app.wylosowanePochodzenie = null;
  if (app.rendered) app.render();
}

async function _cofnijPochodzenie(app) {
  const bg = app.actor.itemTypes.background[0];
  if (!bg || app.menedzer) return;
  const AM = AdvancementManager();
  const manager = AM ? AM.forDeletedItem(app.actor, bg.id, app.opcjeMenedzera?.() ?? {}) : null;
  if (!manager?.steps?.length) {
    await bg.delete();
    return poPochodzeniu(app);
  }
  await app._czekajNaMenedzera(manager, () => poPochodzeniu(app), { krok: "pochodzenie", opis: "Cofanie Pochodzenia" });
}

/* -------------------------------------------- */
/*  Akcje (this = okno)                          */
/* -------------------------------------------- */

export const AKCJE_POCHODZENIA = Object.freeze({
  async wybierzPochodzenie(_ev, target) {
    await uruchomPochodzenie(this, target.dataset.pochodzenie);
  },
  async losujPochodzenie() {
    const roll = await new Roll("1d12").evaluate();
    const id = pochodzenieZRzutu(roll.total);
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `Tworzenie postaci — Pochodzenie (k12): <strong>${esc(POCHODZENIA[id]?.label ?? "?")}</strong> (NOE s. 50)`
    });
    this.wylosowanePochodzenie = id;
    this.render();
    if (id) await uruchomPochodzenie(this, id);
  },
  async zmienPochodzenie() {
    const bg = this.actor.itemTypes.background[0];
    if (!bg || this.menedzer) return;
    const ok = await potwierdzWOknie(this, {
      tytul: `Zmień Pochodzenie — ${this.actor.name}`, ikona: "fa-solid fa-rotate-left",
      tresc: `<p>Pochodzenie <strong>${esc(bg.name)}</strong> zniknie z postaci razem z premią do Cech i zdolnością. Potem wybierzesz je od nowa.</p>`,
      tak: "Zmień Pochodzenie", nie: "Zostaw", domyslnie: "nie"
    });
    if (ok) await _cofnijPochodzenie(this);
  },
  async losujZachowanie() {
    const { klucz } = pochodzeniePostaci(this.actor);
    if (!klucz) return;
    const roll = await new Roll("1d4").evaluate();
    const tekst = zachowanieZRzutu(klucz, roll.total);
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `Tworzenie postaci — zachowanie (k4, ${esc(POCHODZENIA[klucz].label)}): <em>${esc(tekst ?? "?")}</em>`
    });
    if (tekst) await _ustawZachowanie(this.actor, tekst);
  },
  async bezZachowania() {
    await _ustawZachowanie(this.actor, "");
  },
  async dalejPochodzenie() {
    const stan = stanTworzenia(this.actor);
    if (!stan || !faktyPostaci(this.actor).pochodzenie) return;
    await zapiszStan(this.actor, oznaczZrobiony(stanZPochodzeniem(this.actor, stan), "pochodzenie", faktyPostaci(this.actor)));
    this.widok = null;
    this.render();
  }
});

/* -------------------------------------------- */
/*  Haki w menedżerze awansu                     */
/* -------------------------------------------- */

/** Postacie w [Losowa postać]: krok zdolności tła losuje k6 sam, raz na krok (`tworzenie-losowa.mjs`). */
const _autoK6 = new Set();
const _autoK6Zrobione = new WeakSet();

/** Włącza albo wyłącza samoczynny rzut k6 zdolności Pochodzenia dla postaci. */
export function autoZdolnoscK6(actorId, wlacz) {
  if (wlacz) _autoK6.add(actorId);
  else _autoK6.delete(actorId);
}

/** Krok zdolności tła: [Losuj k6] zaznacza wylosowaną zdolność (s. 50: „wybierz lub wylosuj”). */
function _onRenderItemChoiceFlow(flow, element) {
  const item = flow.advancement?.item;
  const klucz = item?.type === "background" ? item.getFlag?.(MODULE_ID, "originId") : null;
  if (!klucz || !POCHODZENIA[klucz] || !element) return;
  element.querySelector(`[${MARK_K6}]`)?.remove();
  const pasek = document.createElement("div");
  pasek.setAttribute(MARK_K6, "");
  pasek.className = "neuro-tw-k6";
  pasek.innerHTML = `<button type="button" class="noe-btn neuro-tw-k6__rzut"><i class="fa-solid fa-dice-six" inert></i> Losuj k6</button>
    <span>${abilitiesOf(klucz).map(a => `${esc(a.roll)}: ${esc(a.label)}`).join(" · ")}</span>`;
  pasek.querySelector("button").addEventListener("click", ev => {
    ev.preventDefault();
    void losujZdolnosc(flow, klucz);
  });
  element.prepend(pasek);
  const actorId = flow.advancement?.actor?.id;
  if (actorId && _autoK6.has(actorId) && !_autoK6Zrobione.has(flow)) {
    _autoK6Zrobione.add(flow);
    void losujZdolnosc(flow, klucz);
  }
}

/**
 * Rzut k6 na zdolność Pochodzenia i zaznaczenie jej w kroku ItemChoice: poprzedni wybór z tego poziomu cofnięty, nowy
 * zastosowany, krok przerysowany.
 * @returns {Promise<string|null>} id wylosowanej zdolności
 */
export async function losujZdolnosc(flow, klucz) {
  const roll = await new Roll("1d6").evaluate();
  const id = zdolnoscPochodzeniaZRzutu(klucz, roll.total);
  const actor = flow.advancement?.actor;
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor: actor ? game.actors.get(actor.id) ?? actor : undefined }),
    flavor: `Tworzenie postaci — zdolność Pochodzenia (k6, ${esc(POCHODZENIA[klucz].label)}): <strong>${esc(abilitiesOf(klucz).find(a => a.id === id)?.label ?? "?")}</strong>`
  });
  const cel = (flow.pool ?? []).find(i => i.getFlag?.(MODULE_ID, "originAbilityId") === id);
  if (!cel) return id;
  const uuid = cel.flags?.dnd5e?.sourceId ?? cel.uuid;
  for (const juz of [...(flow.selected?.keys?.() ?? [])]) {
    if (juz !== uuid) await flow.advancement.reverse(flow.level, { uuid: juz });
  }
  if (!flow.selected?.has?.(uuid)) await flow.advancement.apply(flow.level, { selected: [uuid] });
  await flow.render();
  return id;
}

/**
 * Krok ASI menedżera: „+1 ZRC przepada — limit 18 przy tworzeniu” przed zatwierdzeniem (§3.2.2). Wartość „przed”
 * to źródło minus to, co ten krok już nadał — tak samo przed i po zastosowaniu premii.
 */
function _onRenderAsiFlow(flow, element) {
  const adv = flow.advancement;
  const actor = adv?.actor;
  if (!actor || !element || !wTrakcieTworzenia(actor)) return;
  element.querySelector(`[${MARK_LIMIT}]`)?.remove();
  const przed = {};
  const fixed = {};
  for (const c of CECHY) {
    const src = Number(actor.system?._source?.abilities?.[c]?.value) || 0;
    przed[c] = src - (Number(adv.value?.assignments?.[c]) || 0);
    fixed[c] = Number(adv.configuration?.fixed?.[c]) || 0;
  }
  const limit = Math.min(...CECHY.map(c => Number(actor.system?.abilities?.[c]?.max) || LIMIT_CECHY.bg));
  const ostrz = ostrzezeniaLimitu(przed, fixed, limit);
  const naLimicie = CECHY.filter(c => !fixed[c] && przed[c] >= limit && (adv.configuration?.points ?? 0) > 0);
  if (!ostrz.length && !naLimicie.length) return;
  const box = document.createElement("div");
  box.setAttribute(MARK_LIMIT, "");
  box.className = "noe-callout noe-callout--attention neuro-tw-limit";
  box.setAttribute("role", "note");
  const linie = [
    ...ostrz.map(o => esc(o.opis)),
    ...naLimicie.map(c => `${SKROTY_CECH[c]} ma już ${przed[c]} — limit ${limit} przy tworzeniu`)
  ];
  box.innerHTML = `<i class="fa-solid fa-triangle-exclamation noe-callout__icon" inert></i><div class="noe-callout__body">
    <strong class="noe-callout__title">Limit Cech przy tworzeniu (s. 49)</strong>
    <ul class="noe-callout__text">${linie.map(l => `<li>${l}</li>`).join("")}</ul></div>`;
  element.prepend(box);
}

export function registerTworzeniePochodzenie() {
  Hooks.on("renderItemChoiceFlow", _onRenderItemChoiceFlow);
  Hooks.on("renderAbilityScoreImprovementFlow", _onRenderAsiFlow);
}

export const __testing = Object.freeze({ _pochodzeniaZPaczki, _asiTla, _onRenderAsiFlow, cofnijPochodzenie: _cofnijPochodzenie, MARK_K6, MARK_LIMIT });
