/**
 * Neuroshima 5e — krok 7 okna „Tworzenie postaci”: Choroba i fobia (NOE s. 56, 109–112, 201–202; PLAN_tworzenie_postaci.md
 * E5, D3, D4, D21).
 *
 *   - **Obowiązki** z kroku 6 (wiek, wybór D4) i z Koloru (Rdza — choroba, Rtęć — fobia): `stanChorobyFobii`.
 *     Bez obowiązku chorobę i fobię można wylosować dobrowolnie (s. 51: „jeśli chcesz, żeby twoja postać przewlekle na
 *     coś chorowała”).
 *   - **2 × k8** na czacie, wynik zapisany w stanie (zamknięcie okna go nie zmienia). Przyjęcie jednej z dwóch: +1 do
 *     wybranej Cechy (najwyżej 18 — Cechy na limicie wyłączone z powodem), wpis na zakładce Stan zdrowia
 *     (`addDisease`/`addPhobia`), przy chorobie 3 dawki leku przypięte do wpisu (`itemId`); Hemofilia — lek do wyboru
 *     (D21). Odmowa obu: −1 do wybranej Cechy — tylko dobrowolna (D3). Ten sam wynik dwa razy — dwie karty tej samej
 *     choroby.
 *   - [Zmień] cofa przyjęcie albo odmowę (wpis, lek, księga); wylosowana para zostaje.
 *
 * Stan: `stan.choroba`, `stan.fobia` = `{ rzuty: [k8, k8], wybor, odmowa, cecha, lek, entryId, itemId }`. Szkic
 * wyboru (która z dwóch, Cecha, lek) żyje w oknie (`app.szkicChoroby`).
 */

import { CHRONIC_DISEASES } from "../config/diseases-data.mjs";
import { PHOBIAS } from "../config/phobias-data.mjs";
import { CECHY, NAZWY_CECH, SKROTY_CECH, DAWKI_LEKU_STARTOWE } from "../config/tworzenie-data.mjs";
import {
  chorobaZRzutu, fobiaZRzutu, lekiChoroby, cechyDoNagrody, rozstrzygnijChorobeFobie, zamienRozstrzygniecie,
  przeliczKsiege, stanChorobyFobii, oznaczZrobiony, cofnijKrok
} from "../config/tworzenie-rules.mjs";
import { chemiaKeyByName } from "../config/chemia-data.mjs";
import { kolorNeuroshimy, KOLORY_NEUROSHIMY } from "../config/settings.mjs";
import { daneWyniku } from "../production/wynik.mjs";
import { addDisease, addPhobia, getChoroby, getFobie } from "./health-panel.mjs";
import { esc, button } from "../ui/noe.mjs";
import { healthGlyph } from "../ui/health-icons.mjs";
import { potwierdzWOknie } from "./tworzenie-pytanie.mjs";
import { MODULE_ID, stanTworzenia, rozpocznijTworzenie, faktyPostaci, zapiszStan } from "./tworzenie-stan.mjs";

const ZNACZNIK = "tworzenieChoroba";
const RODZAJE = Object.freeze({
  choroba: { label: "Choroba przewlekła", tabela: CHRONIC_DISEASES, zRzutu: chorobaZRzutu, s: "s. 109" },
  fobia: { label: "Fobia", tabela: PHOBIAS, zRzutu: fobiaZRzutu, s: "s. 112" }
});

const _zmianyCech = wartosci => Object.fromEntries(CECHY.map(c => [`system.abilities.${c}.value`, wartosci[c]]));

/** Szkic wyboru dla rodzaju: która z dwóch, Cecha nagrody/kary, lek. */
function _szkic(app, rodzaj) {
  app.szkicChoroby ??= {};
  app.szkicChoroby[rodzaj] ??= { nr: 0, cecha: null, cechaOdmowy: null, lek: 0 };
  return app.szkicChoroby[rodzaj];
}

function _zrodla(o) {
  return o.zrodla.map(z => (z === "wiek" ? "wiek" : `Kolor ${KOLORY_NEUROSHIMY[z] ?? z}`)).join(", ");
}

function _opis(rodzaj, klucz) {
  const d = RODZAJE[rodzaj].tabela[klucz];
  if (!d) return "";
  if (rodzaj === "choroba") return `Lekarstwo: ${[d.medicine, ...(d.medicineAlt ?? [])].filter(Boolean).join(" albo ")}. ${d.stages?.[0] ?? ""}`;
  return d.effect ?? "";
}

function _selectCech(rodzaj, pole, wybrana, cechy, { nagroda }) {
  const dostep = nagroda ? cechyDoNagrody(cechy) : CECHY.map(c => ({ cecha: c, dostepna: true, powod: "" }));
  return `<select class="noe-input" data-neuro-tw-choroba="${rodzaj}" data-pole="${pole}" aria-label="${nagroda ? "Cecha +1" : "Cecha −1"}">
      <option value="">— Cecha ${nagroda ? "+1" : "−1"} —</option>
      ${dostep.map(x => `<option value="${x.cecha}"${x.cecha === wybrana ? " selected" : ""}${x.dostepna ? "" : ` disabled title="${esc(x.powod)}"`}>${esc(NAZWY_CECH[x.cecha])} (${cechy[x.cecha]})${x.dostepna ? "" : ` — ${esc(x.powod)}`}</option>`).join("")}
    </select>`;
}

function _htmlRodzaj(app, rodzaj, st, stan, cechy, zablokowany) {
  const R = RODZAJE[rodzaj];
  const o = st[rodzaj];
  const s = stan?.[rodzaj] ?? {};
  const znak = o.obowiazkowa
    ? `<span class="noe-badge noe-badge--cond" data-neuro-tw-obowiazkowa>obowiązkowa: ${esc(_zrodla(o))}</span>`
    : `<span class="noe-badge noe-badge--info">dobrowolna</span>`;
  let tresc;
  if (o.przyjeta) {
    const d = R.tabela[s.wybor];
    const lek = rodzaj === "choroba" && s.lek ? ` · ${DAWKI_LEKU_STARTOWE} dawki: ${esc(s.lek)}` : "";
    tresc = `<div class="neuro-tw-szt neuro-tw-szt--wybrana" data-neuro-tw-przyjeta="${rodzaj}">
        ${healthGlyph(rodzaj, s.wybor)}<div class="neuro-tw-szt__tresc"><strong class="neuro-tw-szt__nazwa">${esc(d?.label ?? s.wybor)}</strong>
          <span class="neuro-tw__opis">+1 ${esc(SKROTY_CECH[s.cecha] ?? "")}${lek}. Wpis na zakładce Stan zdrowia.</span></div>
        <div class="neuro-tw-szt__akcja">${button("Zmień", { icon: "fa-solid fa-rotate-left", action: "zmienChorobe", disabled: zablokowany, attrs: { "data-rodzaj": rodzaj }, title: "Cofa przyjęcie: wpis, lek i premię; wylosowana para zostaje" })}</div>
      </div>`;
  } else if (o.odmowa) {
    tresc = `<div class="neuro-tw-szt${o.obowiazkowa ? " is-brak" : ""}" data-neuro-tw-odmowa="${rodzaj}">
        <div class="neuro-tw-szt__tresc"><strong class="neuro-tw-szt__nazwa">Odmowa obu</strong>
          <span class="neuro-tw__opis">−1 ${esc(SKROTY_CECH[s.cecha] ?? "")}.${o.obowiazkowa ? " Teraz obowiązkowa — trzeba przyjąć jedną z dwóch." : ""}</span></div>
        <div class="neuro-tw-szt__akcja">${button("Zmień", { icon: "fa-solid fa-rotate-left", action: "zmienChorobe", disabled: zablokowany, attrs: { "data-rodzaj": rodzaj } })}</div>
      </div>`;
  } else if (o.rzuty) {
    const sz = _szkic(app, rodzaj);
    const klucze = o.rzuty.map(k => R.zRzutu(k));
    const opcje = klucze.map((klucz, i) => `<label class="neuro-tw-szt${sz.nr === i ? " neuro-tw-szt--wybrana" : ""}" data-neuro-tw-opcja="${rodzaj}">
        <input type="radio" name="neuro-tw-${rodzaj}" data-neuro-tw-choroba="${rodzaj}" data-pole="nr" value="${i}"${sz.nr === i ? " checked" : ""}${zablokowany ? " disabled" : ""}>
        ${healthGlyph(rodzaj, klucz)}<div class="neuro-tw-szt__tresc"><strong class="neuro-tw-szt__nazwa">k8 = ${o.rzuty[i]}: ${esc(R.tabela[klucz]?.label ?? "?")}</strong>
          <span class="neuro-tw__opis">${esc(_opis(rodzaj, klucz))}</span></div>
      </label>`).join("");
    const wybrany = klucze[sz.nr] ?? klucze[0];
    const leki = rodzaj === "choroba" ? lekiChoroby(wybrany) : [];
    const lekSel = leki.length > 1 ? `<select class="noe-input" data-neuro-tw-choroba="${rodzaj}" data-pole="lek" aria-label="Lek (D21)">
        ${leki.map((l, i) => `<option value="${i}"${sz.lek === i ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "";
    const przyjmij = `${_selectCech(rodzaj, "cecha", sz.cecha, cechy, { nagroda: true })}${lekSel}
      ${button("Przyjmij", { variant: "primary", icon: "fa-solid fa-check", action: "przyjmijChorobe", disabled: zablokowany || !sz.cecha, attrs: { "data-rodzaj": rodzaj }, title: sz.cecha ? "" : "Wybierz Cechę +1 (najwyżej 18)" })}`;
    const odmow = o.obowiazkowa ? "" : `<span class="neuro-tw__pasek">${_selectCech(rodzaj, "cechaOdmowy", sz.cechaOdmowy, cechy, { nagroda: false })}
      ${button("Odmów obu", { icon: "fa-solid fa-xmark", action: "odmowChoroby", disabled: zablokowany || !sz.cechaOdmowy, attrs: { "data-rodzaj": rodzaj }, title: "−1 do wybranej Cechy (D3: tylko dobrowolna)" })}</span>`;
    tresc = `<div class="neuro-tw-szt__lista">${opcje}</div><div class="neuro-tw__pasek">${przyjmij}</div>${odmow}`;
  } else {
    tresc = `<div class="neuro-tw__pasek">${button(o.obowiazkowa ? "Losuj 2 × k8" : "Losuj 2 × k8 (dobrowolnie)", {
      variant: o.obowiazkowa ? "primary" : null, icon: "fa-solid fa-dice", action: "losujChorobe", disabled: zablokowany,
      attrs: { "data-rodzaj": rodzaj }, title: `Dwa rzuty k8 na czacie (${R.s}); przyjęcie jednej — +1 do Cechy` })}</div>`;
  }
  return `<section class="neuro-tw-sprzet__sekcja" data-neuro-tw-rodzaj="${rodzaj}">
      <h3 class="noe-section"><span class="noe-section__title">${esc(R.label)}</span> ${znak}</h3>
      ${tresc}
    </section>`;
}

/**
 * Treść kroku Choroba i fobia.
 * @param {object} app  okno (`actor`, `menedzer`, `szkicChoroby`)
 * @param {object} k    krok ze `stanKrokow`
 */
export function htmlChoroba(app, k) {
  const stan = stanTworzenia(app.actor);
  const st = stanChorobyFobii(stan, { kolor: kolorNeuroshimy() });
  const zablokowany = (!k.dostepny && !k.zrobiony) || !!app.menedzer || stan?.zakonczono === true;
  const { wartosci } = przeliczKsiege(stan?.ksiega ?? []);
  const intro = `<p class="neuro-tw__opis">Choroba przewlekła i fobia (s. 109–112): dwa rzuty k8, przyjęcie jednej daje +1 do wybranej Cechy
      (najwyżej 18), a choroba — 3 dawki leku. Odmowa obu: −1 do Cechy, tylko gdy nie są obowiązkowe (wiek, Kolor).</p>`;
  if (!stan?.wyglad) {
    return `${intro}<p class="noe-badge noe-badge--cond"><i class="fa-solid fa-lock" inert></i> Najpierw: 6. Wygląd i wiek — wiek mówi, co jest obowiązkowe</p>`;
  }
  const braki = [];
  for (const r of ["choroba", "fobia"]) {
    const o = st[r];
    if (o.czeka) braki.push(`${RODZAJE[r].label}: przyjmij jedną z dwóch${o.obowiazkowa ? "" : " albo odmów obu"}.`);
    else if (o.obowiazkowa && !o.przyjeta) braki.push(`${RODZAJE[r].label} jest obowiązkowa (${_zrodla(o)}) — wylosuj i przyjmij.`);
  }
  // Zrobiony krok: dalej prowadzi stopka okna ([Dalej: Podsumowanie]).
  const dalej = k.zrobiony ? "" : button("Dalej", {
    variant: "primary", icon: "fa-solid fa-check", action: "dalejChoroba", disabled: zablokowany || !st.gotowe,
    title: braki.join(" ") || "Choroba i fobia gotowe"
  });
  return `${intro}
    ${_htmlRodzaj(app, "choroba", st, stan, wartosci, zablokowany)}
    ${_htmlRodzaj(app, "fobia", st, stan, wartosci, zablokowany)}
    ${braki.length ? `<ul class="neuro-tw__bledy">${braki.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    ${dalej ? `<div class="neuro-tw__pasek" data-neuro-tw-stopka>${dalej}</div>` : ""}`;
}

/** Wybór z dwóch, Cecha i lek — do szkicu, z przerysowaniem. */
export function podepnijChorobe(app, root) {
  for (const el of root.querySelectorAll("[data-neuro-tw-choroba]")) {
    el.addEventListener("change", () => {
      if (el.type === "radio" && !el.checked) return;
      const sz = _szkic(app, el.dataset.neuroTwChoroba);
      const pole = el.dataset.pole;
      sz[pole] = ["nr", "lek"].includes(pole) ? Number(el.value) : (el.value || null);
      if (pole === "nr") sz.lek = 0;
      app.render();
    });
  }
}

/* -------------------------------------------- */
/*  Zapis                                        */
/* -------------------------------------------- */

/** 2 × k8 na czacie; para do stanu. */
export async function losujChorobe(actor, rodzaj) {
  const R = RODZAJE[rodzaj];
  if (!R) return null;
  const stan = stanTworzenia(actor) ?? await rozpocznijTworzenie(actor);
  if (stan[rodzaj]?.rzuty?.length) return stan[rodzaj].rzuty;
  const roll = await new Roll("2d8").evaluate();
  const rzuty = roll.dice[0].results.map(r => r.result);
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `Tworzenie postaci — ${R.label.toLowerCase()} (2 × k8, ${R.s}): <strong>${rzuty.map(k => esc(R.tabela[R.zRzutu(k)]?.label ?? "?")).join(", ")}</strong>`
  });
  await zapiszStan(actor, { ...stan, [rodzaj]: { rzuty, wybor: null, odmowa: false, cecha: null, lek: null, entryId: null, itemId: null } });
  return rzuty;
}

/**
 * Przyjęcie jednej z dwóch: księga (+1), Cechy na karcie, wpis zdrowia, przy chorobie 3 dawki leku przypięte do wpisu.
 * @param {Actor} actor
 * @param {"choroba"|"fobia"} rodzaj
 * @param {{nr: number, cecha: string, lek?: number}} wybor
 * @returns {Promise<{ok: boolean, blad: string|null}>}
 */
export async function przyjmijChorobe(actor, rodzaj, { nr = 0, cecha, lek = 0 } = {}) {
  const R = RODZAJE[rodzaj];
  const stan = stanTworzenia(actor);
  const s = stan?.[rodzaj];
  if (!R || !s?.rzuty?.length) return { ok: false, blad: "Najpierw rzut 2 × k8." };
  const klucz = R.zRzutu(s.rzuty[nr]);
  const st = stanChorobyFobii(stan, { kolor: kolorNeuroshimy() });
  const bez = zamienRozstrzygniecie(stan.ksiega, rodzaj, null);
  const res = rozstrzygnijChorobeFobie({ rodzaj, wybor: klucz, obowiazkowa: st[rodzaj].obowiazkowa, cecha, cechy: przeliczKsiege(bez).wartosci });
  if (!res.ok) return { ok: false, blad: res.blad };
  const ksiega = zamienRozstrzygniecie(bez, rodzaj, res.wpis);
  let itemId = null;
  let lekNazwa = null;
  let entry;
  if (rodzaj === "choroba") {
    lekNazwa = lekiChoroby(klucz)[lek] ?? lekiChoroby(klucz)[0] ?? null;
    const klLeku = chemiaKeyByName(lekNazwa);
    const w = klLeku ? await daneWyniku(`chemia:${klLeku}`) : null;
    if (w) {
      const data = foundry.utils.deepClone(w.data);
      data.system.quantity = res.dawki;
      foundry.utils.setProperty(data, `flags.${MODULE_ID}.${ZNACZNIK}`, rodzaj);
      const [item] = await actor.createEmbeddedDocuments("Item", [data]);
      itemId = item?.id ?? null;
    }
    entry = await addDisease(actor, klucz, { itemId, ...(lekNazwa ? { medicine: lekNazwa } : {}) });
  } else {
    entry = await addPhobia(actor, klucz);
  }
  const zapis = { ...s, wybor: klucz, odmowa: false, cecha, lek: lekNazwa, entryId: entry?.id ?? null, itemId };
  await zapiszStan(actor, { ...stanTworzenia(actor), ksiega, [rodzaj]: zapis }, _zmianyCech(przeliczKsiege(ksiega).wartosci));
  return { ok: true, blad: null };
}

/** Odmowa obu (dobrowolna): −1 do Cechy w księdze i na karcie. */
export async function odmowChoroby(actor, rodzaj, { cecha } = {}) {
  const stan = stanTworzenia(actor);
  const s = stan?.[rodzaj];
  if (!RODZAJE[rodzaj] || !s?.rzuty?.length) return { ok: false, blad: "Najpierw rzut 2 × k8." };
  const st = stanChorobyFobii(stan, { kolor: kolorNeuroshimy() });
  const res = rozstrzygnijChorobeFobie({ rodzaj, wybor: null, obowiazkowa: st[rodzaj].obowiazkowa, cecha, cechy: przeliczKsiege(stan.ksiega).wartosci });
  if (!res.ok) return { ok: false, blad: res.blad };
  const ksiega = zamienRozstrzygniecie(stan.ksiega, rodzaj, res.wpis);
  await zapiszStan(actor, { ...stan, ksiega, [rodzaj]: { ...s, wybor: null, odmowa: true, cecha } }, _zmianyCech(przeliczKsiege(ksiega).wartosci));
  return { ok: true, blad: null };
}

/** Cofnięcie przyjęcia albo odmowy: wpis zdrowia, lek (jeśli jeszcze jest), księga, Cechy; para k8 zostaje. */
export async function zmienChorobe(actor, rodzaj) {
  const stan = stanTworzenia(actor);
  const s = stan?.[rodzaj];
  if (!s) return false;
  if (s.entryId) {
    if (rodzaj === "choroba") await actor.setFlag(MODULE_ID, "choroby", getChoroby(actor).filter(e => e.id !== s.entryId));
    else await actor.setFlag(MODULE_ID, "fobie", getFobie(actor).filter(e => e.id !== s.entryId));
  }
  if (s.itemId && actor.items.has(s.itemId)) await actor.deleteEmbeddedDocuments("Item", [s.itemId]);
  const ksiega = zamienRozstrzygniecie(stan.ksiega, rodzaj, null);
  const nowy = cofnijKrok({ ...stanTworzenia(actor), ksiega, [rodzaj]: { rzuty: s.rzuty ?? null, wybor: null, odmowa: false, cecha: null, lek: null, entryId: null, itemId: null } }, "choroba");
  await zapiszStan(actor, nowy, _zmianyCech(przeliczKsiege(ksiega).wartosci));
  return true;
}

export const AKCJE_CHOROBY = Object.freeze({
  async losujChorobe(_ev, target) {
    if (this.menedzer) return;
    await losujChorobe(this.actor, target.dataset.rodzaj);
    this.render();
  },
  async przyjmijChorobe(_ev, target) {
    const rodzaj = target.dataset.rodzaj;
    const sz = _szkic(this, rodzaj);
    const r = await przyjmijChorobe(this.actor, rodzaj, sz);
    if (!r.ok) ui.notifications.warn(r.blad);
    this.render();
  },
  async odmowChoroby(_ev, target) {
    const rodzaj = target.dataset.rodzaj;
    const r = await odmowChoroby(this.actor, rodzaj, { cecha: _szkic(this, rodzaj).cechaOdmowy });
    if (!r.ok) ui.notifications.warn(r.blad);
    this.render();
  },
  async zmienChorobe(_ev, target) {
    const rodzaj = target.dataset.rodzaj;
    const ok = await potwierdzWOknie(this, {
      tytul: `Zmień: ${RODZAJE[rodzaj]?.label ?? rodzaj} — ${this.actor.name}`, ikona: "fa-solid fa-rotate-left",
      tresc: "<p>Wpis na zakładce Stan zdrowia, lek z kroku i premia (albo kara) do Cechy znikną. Wylosowana para zostaje.</p>",
      tak: "Zmień", nie: "Zostaw", domyslnie: "nie"
    });
    if (!ok) return;
    await zmienChorobe(this.actor, rodzaj);
    this.widok = "choroba";
    this.render();
  },
  async dalejChoroba() {
    const stan = stanTworzenia(this.actor);
    if (!stan || !stanChorobyFobii(stan, { kolor: kolorNeuroshimy() }).gotowe) return;
    await zapiszStan(this.actor, oznaczZrobiony(stan, "choroba", { ...faktyPostaci(this.actor), choroba: true }));
    this.widok = null;
    this.render();
  }
});

export const __testing = Object.freeze({ ZNACZNIK, RODZAJE });
