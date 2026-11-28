/**
 * Neuroshima 5e — krok 6 okna „Tworzenie postaci”: Wygląd i wiek (NOE s. 50, 56; PLAN_tworzenie_postaci.md E5, D4).
 *
 *   - **Imię, płeć, opis wyglądu** (s. 50: „Nazwij swoją postać”) — nazwa aktora i `system.details`.
 *   - **Sylwetka** (k6): Atletyczna, Krępa, Szczupła — wzory wzrostu i wagi (`SYLWETKI`); [Losuj k6], [Rzuć] przy
 *     wzroście i wadze; każdą liczbę da się wpisać.
 *   - **Wiek**: wpisany albo 10 + 5k10. Obowiązki (s. 56, Kolory s. 201–202): 30–49 — choroba albo fobia (wybiera gracz,
 *     D4; obowiązek z Koloru już to spełnia), 50+ — obie. Wybór idzie do kroku 7.
 *   - [Losuj wszystko] rzuca sylwetkę, wzrost, wagę i wiek naraz (jeden rzut na czacie na każdą rzecz).
 *
 * Zapis: `system.details` (`height` „182 cm”, `weight` „84 kg”, `age`, `gender`, `appearance`), imię i
 * `stan.wyglad = { sylwetka, wzrost, waga, wiek, plec, wybor }` — jednym `update`. Szkic żyje w oknie (`app.szkicWygladu`).
 */

import { SYLWETKI } from "../config/tworzenie-data.mjs";
import {
  sylwetkaZRzutu, wzorySylwetki, WZOR_WIEKU, obowiazki, ocenWyglad, oznaczZrobiony
} from "../config/tworzenie-rules.mjs";
import { kolorNeuroshimy, KOLORY_NEUROSHIMY } from "../config/settings.mjs";
import { esc, button } from "../ui/noe.mjs";
import { MODULE_ID, FLAG_TWORZENIE, stanTworzenia, rozpocznijTworzenie, faktyPostaci } from "./tworzenie-stan.mjs";

const _liczba = v => {
  const m = /\d+/.exec(String(v ?? ""));
  return m ? Number(m[0]) : null;
};

/** Szkic kroku: z zapisu, inaczej z karty. */
export function szkicWygladu(app) {
  if (app.szkicWygladu) return app.szkicWygladu;
  const actor = app.actor;
  const d = actor.system?.details ?? {};
  const w = stanTworzenia(actor)?.wyglad ?? {};
  app.szkicWygladu = {
    imie: actor.name ?? "",
    plec: w.plec ?? d.gender ?? "",
    opis: d.appearance ?? "",
    sylwetka: w.sylwetka ?? null,
    wzrost: w.wzrost ?? _liczba(d.height),
    waga: w.waga ?? _liczba(d.weight),
    wiek: w.wiek ?? _liczba(d.age),
    wybor: w.wybor ?? null
  };
  return app.szkicWygladu;
}

function _nazwaKoloru(kolor) {
  return KOLORY_NEUROSHIMY?.[kolor]?.label ?? KOLORY_NEUROSHIMY?.[kolor] ?? kolor;
}

/** Linia obowiązków dla wieku i Koloru. */
function _htmlObowiazki(s, kolor, zablokowany) {
  if (!(Number(s.wiek) > 0)) return "";
  const ob = obowiazki({ wiek: Number(s.wiek), kolor, wybor: s.wybor });
  const opis = rodzaj => {
    const o = ob[rodzaj];
    if (!o.obowiazkowa) return null;
    const zrodla = o.zrodla.map(z => (z === "wiek" ? `wiek ${s.wiek}` : `Kolor ${_nazwaKoloru(z)}`)).join(", ");
    return `${rodzaj === "choroba" ? "choroba przewlekła" : "fobia"} (${zrodla})`;
  };
  const lista = [opis("choroba"), opis("fobia")].filter(Boolean);
  const wybor = ob.jednaZDwoch || (Number(s.wiek) >= 30 && Number(s.wiek) < 50 && s.wybor)
    ? `<fieldset class="neuro-tw-wyglad__wybor"><legend class="noe-label">Wiek 30–49: choroba albo fobia (D4)</legend>
        ${["choroba", "fobia"].map(r => `<label><input type="radio" name="neuro-tw-wybor" data-neuro-tw-wyglad="wybor" value="${r}"${s.wybor === r ? " checked" : ""}${zablokowany ? " disabled" : ""}> ${r === "choroba" ? "Choroba przewlekła" : "Fobia"}</label>`).join("")}
      </fieldset>` : "";
  const tekst = lista.length ? `Krok 7: ${lista.join(" i ")}.` : ob.jednaZDwoch ? "Wybierz, co będzie w kroku 7." : "Bez obowiązkowej choroby i fobii — krok 7 pozwoli wylosować je dobrowolnie (+1 do Cechy).";
  return `<div class="noe-callout" role="note" data-neuro-tw-obowiazki><i class="fa-solid fa-notes-medical noe-callout__icon" inert></i>
      <div class="noe-callout__body"><strong class="noe-callout__title">Obowiązki z wieku i Koloru</strong>
        <span class="noe-callout__text">${esc(tekst)}</span></div></div>${wybor}`;
}

/**
 * Treść kroku Wygląd i wiek.
 * @param {object} app  okno (`actor`, `menedzer`, `szkicWygladu`)
 * @param {object} k    krok ze `stanKrokow`
 */
export function htmlWyglad(app, k) {
  const s = szkicWygladu(app);
  const kolor = kolorNeuroshimy();
  const zablokowany = (!k.dostepny && !k.zrobiony) || !!app.menedzer || stanTworzenia(app.actor)?.zakonczono === true;
  const dis = zablokowany ? " disabled" : "";
  const pole = (nazwa, wartosc, attrs = "") => `<input class="noe-input" data-neuro-tw-wyglad="${nazwa}" value="${esc(wartosc ?? "")}"${attrs}${dis}>`;
  const sylwetki = Object.entries(SYLWETKI).map(([id, sy]) => {
    const wz = wzorySylwetki(id);
    return `<label class="neuro-tw-wyglad__sylwetka${s.sylwetka === id ? " is-wybrana" : ""}">
        <input type="radio" name="neuro-tw-sylwetka" data-neuro-tw-wyglad="sylwetka" value="${id}"${s.sylwetka === id ? " checked" : ""}${dis}>
        <strong>${esc(sy.label)}</strong> <span class="noe-subtitle">k6: ${sy.k6.join("–")}</span>
        <span class="neuro-tw__opis">wzrost ${esc(wz.wzrost.replace("d10", "k10"))} cm · waga ${esc(wz.waga.replace("d10", "k10"))} kg</span>
      </label>`;
  }).join("");
  const bledy = ocenWyglad({ ...s, kolor });
  const zapisz = button(k.zrobiony ? "Zapisz zmiany" : "Zapisz i dalej", {
    variant: "primary", icon: "fa-solid fa-check", action: "zapiszWyglad", disabled: zablokowany || !!bledy.length,
    title: zablokowany ? k.powod : bledy.join("; ")
  });
  return `<p class="neuro-tw__opis">Nazwij postać, wybierz albo wylosuj sylwetkę, wzrost, wagę i wiek (s. 50, 56). Wiek decyduje o
      chorobie i fobii: 30–49 lat — jedna z dwóch, 50+ — obie.</p>
    <div class="neuro-tw__pasek">${button("Losuj wszystko", { icon: "fa-solid fa-dice", action: "losujWyglad", attrs: { "data-co": "wszystko" }, disabled: zablokowany, title: "Sylwetka k6, wzrost, waga i wiek 10 + 5k10 — rzuty na czacie" })}</div>
    <section class="neuro-tw-sprzet__sekcja">
      <h3 class="noe-section"><span class="noe-section__title">Imię i wygląd</span></h3>
      <div class="neuro-tw-wyglad__pola">
        <label><span class="noe-label">Imię</span>${pole("imie", s.imie, ` type="text"`)}</label>
        <label><span class="noe-label">Płeć</span>${pole("plec", s.plec, ` type="text"`)}</label>
        <label class="neuro-tw-wyglad__opis"><span class="noe-label">Wygląd (opis)</span><textarea class="noe-input" data-neuro-tw-wyglad="opis" rows="2"${dis}>${esc(s.opis ?? "")}</textarea></label>
      </div>
    </section>
    <section class="neuro-tw-sprzet__sekcja">
      <h3 class="noe-section"><span class="noe-section__title">Sylwetka, wzrost i waga</span></h3>
      <div class="neuro-tw-wyglad__sylwetki">${sylwetki}</div>
      <div class="neuro-tw-wyglad__pola">
        <span class="neuro-tw__pasek">${button("Losuj k6", { icon: "fa-solid fa-dice-six", action: "losujWyglad", attrs: { "data-co": "sylwetka" }, disabled: zablokowany })}</span>
        <label><span class="noe-label">Wzrost (cm)</span>${pole("wzrost", s.wzrost, ` type="number" min="1" step="1"`)}</label>
        ${button("Rzuć", { icon: "fa-solid fa-dice-d10", action: "losujWyglad", attrs: { "data-co": "wzrost" }, disabled: zablokowany || !s.sylwetka, title: s.sylwetka ? `wzrost: ${wzorySylwetki(s.sylwetka).wzrost.replace("d10", "k10")}` : "Najpierw sylwetka" })}
        <label><span class="noe-label">Waga (kg)</span>${pole("waga", s.waga, ` type="number" min="1" step="1"`)}</label>
        ${button("Rzuć", { icon: "fa-solid fa-dice-d10", action: "losujWyglad", attrs: { "data-co": "waga" }, disabled: zablokowany || !s.sylwetka, title: s.sylwetka ? `waga: ${wzorySylwetki(s.sylwetka).waga.replace("d10", "k10")}` : "Najpierw sylwetka" })}
      </div>
    </section>
    <section class="neuro-tw-sprzet__sekcja">
      <h3 class="noe-section"><span class="noe-section__title">Wiek</span></h3>
      <div class="neuro-tw-wyglad__pola">
        <label><span class="noe-label">Wiek (lata)</span>${pole("wiek", s.wiek, ` type="number" min="1" step="1"`)}</label>
        ${button("Losuj 10 + 5k10", { icon: "fa-solid fa-dice-d10", action: "losujWyglad", attrs: { "data-co": "wiek" }, disabled: zablokowany })}
      </div>
      ${_htmlObowiazki(s, kolor, zablokowany)}
    </section>
    ${bledy.length ? `<ul class="neuro-tw__bledy">${bledy.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    <div class="neuro-tw__pasek" data-neuro-tw-stopka>${zapisz}</div>`;
}

/** Pola do szkicu: tekst bez przerysowania, liczby, sylwetka i wybór — z przerysowaniem (ocena, obowiązki). */
export function podepnijWyglad(app, root) {
  for (const el of root.querySelectorAll("[data-neuro-tw-wyglad]")) {
    const pole = el.dataset.neuroTwWyglad;
    const wartosc = () => (["wzrost", "waga", "wiek"].includes(pole) ? (el.value === "" ? null : Number(el.value)) : el.value);
    if (el.type === "radio") {
      el.addEventListener("change", () => { if (el.checked) { szkicWygladu(app)[pole] = el.value; app.render(); } });
      continue;
    }
    el.addEventListener("input", () => { szkicWygladu(app)[pole] = wartosc(); });
    if (["wzrost", "waga", "wiek"].includes(pole)) el.addEventListener("change", () => app.render());
  }
}

async function _rzut(actor, formula, flavor) {
  const roll = await new Roll(formula).evaluate();
  await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Tworzenie postaci — ${flavor} (s. 56)` });
  return roll;
}

/**
 * Rzut kroku: sylwetka (k6), wzrost, waga, wiek albo wszystko naraz. Wynik do szkicu.
 * @param {object} app
 * @param {"sylwetka"|"wzrost"|"waga"|"wiek"|"wszystko"} co
 */
export async function losujWyglad(app, co) {
  const s = szkicWygladu(app);
  const actor = app.actor;
  if (co === "sylwetka" || co === "wszystko") {
    const r = await _rzut(actor, "1d6", "sylwetka (k6)");
    s.sylwetka = sylwetkaZRzutu(r.total);
  }
  if ((co === "wzrost" || co === "wszystko") && s.sylwetka) {
    const r = await _rzut(actor, wzorySylwetki(s.sylwetka).wzrost, `wzrost, sylwetka ${SYLWETKI[s.sylwetka].label.toLowerCase()} (cm)`);
    s.wzrost = r.total;
  }
  if ((co === "waga" || co === "wszystko") && s.sylwetka) {
    const r = await _rzut(actor, wzorySylwetki(s.sylwetka).waga, `waga, sylwetka ${SYLWETKI[s.sylwetka].label.toLowerCase()} (kg)`);
    s.waga = r.total;
  }
  if (co === "wiek" || co === "wszystko") {
    const r = await _rzut(actor, WZOR_WIEKU, "wiek (10 + 5k10)");
    s.wiek = r.total;
  }
  if (app.rendered) app.render();
}

/**
 * Zapis kroku: karta (imię, `details`) i `stan.wyglad` jednym `update`, krok zrobiony.
 * @returns {Promise<{ok: boolean, bledy: string[]}>}
 */
export async function zapiszWyglad(actor, s) {
  const kolor = kolorNeuroshimy();
  const bledy = ocenWyglad({ ...s, kolor });
  if (bledy.length) return { ok: false, bledy };
  const stan = stanTworzenia(actor) ?? await rozpocznijTworzenie(actor);
  const wiek = Number(s.wiek);
  // Wybór D4 tylko przy wieku 30–49 bez obowiązku z Koloru; inaczej nic nie znaczy.
  const wybor = obowiazki({ wiek, kolor, wybor: null }).jednaZDwoch ? s.wybor : null;
  const wyglad = { sylwetka: s.sylwetka ?? null, wzrost: Number(s.wzrost), waga: Number(s.waga), wiek, plec: String(s.plec ?? ""), wybor };
  const nowy = oznaczZrobiony({ ...stan, wyglad }, "wyglad", faktyPostaci(actor));
  const imie = String(s.imie ?? "").trim();
  await actor.update({
    ...(imie && imie !== actor.name ? { name: imie } : {}),
    "system.details.height": `${wyglad.wzrost} cm`,
    "system.details.weight": `${wyglad.waga} kg`,
    "system.details.age": String(wiek),
    "system.details.gender": wyglad.plec,
    "system.details.appearance": String(s.opis ?? ""),
    [`flags.${MODULE_ID}.${FLAG_TWORZENIE}`]: nowy
  });
  return { ok: true, bledy: [] };
}

export const AKCJE_WYGLADU = Object.freeze({
  async losujWyglad(_ev, target) {
    await losujWyglad(this, target.dataset.co);
  },
  async zapiszWyglad() {
    if (this.menedzer) return;
    const r = await zapiszWyglad(this.actor, szkicWygladu(this));
    if (!r.ok) return ui.notifications.warn(r.bledy[0]);
    this.szkicWygladu = null;
    this.widok = null;
    this.render();
  }
});
