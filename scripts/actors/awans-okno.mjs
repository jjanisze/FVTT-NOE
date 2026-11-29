/**
 * Neuroshima 5e — okno awansu (AdvancementManager) po neuroshimowemu.
 *
 * Uwagi MG z przejścia „Zwiadowca od zera” (2026-11-25, stanowisko Kreator). Okno awansu to ten sam kreator, przez który
 * przechodzi każdy gracz, a dnd5e pisze go po angielsku i pod dnd5e. Co tu poprawiamy:
 *
 *  1. **Punkty Wytrzymałości.** Krok „Kość Wytrzymałości” pokazywał „MAX 8 = FINAL 16”: 8 to ściana kości, 16 to PW klasy
 *     (`actors/pw.mjs`), a nagłówek nazywał jedno i drugie Kością Wytrzymałości. Krok jest teraz o PW: „Klasa 16 (+ KON) = Razem”.
 *  2. **Biegłości.** Podpowiedź kroku („3 from …, or Tresura”) budujemy sami, po polsku i osobnym akapitem na rodzaj wyboru
 *     (`config/awans-teksty.mjs`). Stałe napisy okna — w `lang/pl.json`, wygląd — w `styles/noe/dnd5e-bridge.css`.
 *  3. **Niedokończony wybór nie ginie po cichu.** „Dalej” przy niewybranej biegłości, zdolności albo biomie pyta, czy na pewno.
 *  4. **Mój biom** (Zwiadowca): krok pokazywał tylko liczbę („Brak → 2”). Biomy wybiera się tu, w kroku; zapis do flagi
 *     `biomy` (jak w oknie z karty — `actors/party-travel.mjs`) następuje przy zakończeniu awansu, nie w trakcie
 *     (menedżer pracuje na kopii aktora, więc przerwany awans niczego nie zostawia).
 *  5. **Cechy** (Premia do Cech Bazowych z Pochodzenia, Rozwój Cechy ze Sztuczki — Uwaga MG 2026-11-29). dnd5e rysuje
 *     wartość jako pole liczbowe: przy stałej premii pole dało się edytować, a wpis i tak wracał. Wartość to teraz odczyt
 *     (bez fokusu, bez zaznaczania) — zmieniają ją tylko [−]/[+]. Stała premia nie ma ramek: Cechy z premią w kolorze,
 *     reszta przygaszona. Cecha zablokowana (poza listą Sztuczki) albo na limicie — wyszarzona, bez [−]/[+].
 *  6. **Opis zdolności** (Uwaga MG 2026-11-29). Listy przedmiotów w krokach ItemGrant i ItemChoice (zdolności klasy,
 *     „Mój wróg”, zdolność Pochodzenia, Sztuczka) — karta dnd5e w dymku nad nazwą (`ui/podglad-dokumentu.mjs`); klik
 *     otwiera okno przedmiotu, jak dotąd w dnd5e.
 *
 * Punkty zaczepienia: prototypy przepływów dnd5e (jak `kobalt-advancement.mjs`), hooki `render<Przepływ>` i akcje menedżera.
 */

import { CLASSES } from "../config/classes-data.mjs";
import { BIOMY } from "../config/podroz-data.mjs";
import { toolProficiencyIcon } from "../config/proficiency-icons-data.mjs";
import { podpowiedzBieglosci, liczbyPW, opisPW, rzutObronnyNa } from "../config/awans-teksty.mjs";
import { biomeSlots, getBiomy, setBiomy } from "./party-travel.mjs";
import { potwierdzWOknie } from "./tworzenie-pytanie.mjs";
import { registerPodgladDokumentu } from "../ui/podglad-dokumentu.mjs";

const MODULE_ID = "neuroshima-2026-overrides";
const BIOM_ADVANCEMENT = "mojBiom";
/** Wybrane biomy żyją na menedżerze, dopóki awans trwa (`Set` id z `BIOMY`). */
const KLUCZ_BIOMOW = "neuroBiomyWybor";

const esc = s => foundry.utils.escapeHTML(String(s ?? ""));
const flows = () => globalThis.dnd5e?.applications?.advancement ?? {};

/* -------------------------------------------- */
/*  1. Punkty Wytrzymałości                      */
/* -------------------------------------------- */

const pwKlasy = flow => CLASSES[flow.advancement?.item?.system?.identifier]?.pw ?? null;

function patchPunktyWytrzymalosci() {
  const Flow = flows().HitPointsFlow;
  if (!Flow?.prototype?._prepareContext) { console.warn(`${MODULE_ID} | HitPointsFlow not found — krok PW zostaje po dnd5e`); return; }

  const prepare = Flow.prototype._prepareContext;
  Flow.prototype._prepareContext = async function(options) {
    const context = await prepare.call(this, options);
    const pw = pwKlasy(this);
    if (!pw || !context?.hp) return context;
    const liczby = liczbyPW({
      pw, pierwszy: !!context.isFirstClassLevel, mod: Number(context.hp.modifier?.value) || 0,
      bonus: Number(context.hp.bonus) || 0, razem: Number(context.hp.total)
    });
    context.hp = { ...context.hp, max: liczby.max, average: liczby.average, ...(liczby.poprzednio != null ? { previous: liczby.poprzednio } : {}) };
    return context;
  };

  const header = Flow.prototype._prepareHeaderContext;
  Flow.prototype._prepareHeaderContext = async function(context, options) {
    context = await header.call(this, context, options);
    const pw = pwKlasy(this);
    if (!pw) return context;
    context.title = "Punkty Wytrzymałości";
    context.hint = opisPW(pw);
    return context;
  };
}

/* -------------------------------------------- */
/*  2. Biegłości — podpowiedź po polsku           */
/* -------------------------------------------- */

/** @param {{grants: Set<string>, choices: {count: number, pool: Set<string>}[]}} config */
function podpowiedzZKonfiguracji(config) {
  const Trait = globalThis.dnd5e.documents.Trait;
  const label = key => esc(Trait.keyLabel(key));
  const choices = (config.choices ?? []).map(c => {
    const pool = [...(c.pool ?? [])];
    if (pool.length === 1 && pool[0].endsWith(":*")) return { count: c.count, any: esc(Trait.traitLabel(pool[0].split(":")[0], c.count)) };
    return { count: c.count, items: pool.map(label) };
  });
  const grants = [...(config.grants ?? [])];
  const rzut = k => k.startsWith("saves:");
  return podpowiedzBieglosci({
    grants: grants.filter(k => !rzut(k)).map(label), choices, rzutyObronne: grants.filter(rzut).map(k => k.slice(6))
  });
}

/**
 * Po narysowaniu kroku Biegłości:
 *  - nagłówek listy „Cechy” (dnd5e: Traits) to biegłości, nie cechy postaci;
 *  - `saves:int` to „Rzut Obronny na Inteligencję”, nie „Inteligencja” (biegłość w Rzucie Obronnym, nie w Testach Cechy —
 *    Uwaga MG 2026-11-29);
 *  - każdy zestaw narzędzi dostaje własny glif. `Trait.keyIcon("tool:tool:kowala")` bierze ikonę kategorii „tool”
 *    (klucz `parts[0]`) i nigdy nie dochodzi do narzędzia, więc wszystkie zestawy miały ten sam klucz francuski
 *    (Uwaga MG 2026-11-25), mimo że 34 glify narzędzi leżą w `icons/tools/` (`config/proficiency-icons-data.mjs`).
 */
function onRenderBieglosci(flow, element) {
  const naglowek = element.querySelector(".items-header .item-name");
  if (naglowek) naglowek.textContent = "Twoje biegłości";
  for (const li of element.querySelectorAll("li[data-key^='saves:']")) {
    const tytul = li.querySelector(".title");
    const nazwa = rzutObronnyNa(li.dataset.key.split(":").at(-1));
    if (tytul && nazwa) tytul.textContent = nazwa;
  }
  for (const li of element.querySelectorAll("li[data-key^='tool:']")) {
    const id = li.dataset.key.split(":").at(-1);
    if (CONFIG.DND5E.tools?.[id]) li.querySelector("dnd5e-icon")?.setAttribute("src", toolProficiencyIcon(id));
  }
}

function patchPodpowiedzBieglosci() {
  const Flow = flows().TraitFlow;
  if (!Flow?.prototype?._prepareHeaderContext) { console.warn(`${MODULE_ID} | TraitFlow not found — podpowiedź biegłości zostaje po angielsku`); return; }
  const header = Flow.prototype._prepareHeaderContext;
  Flow.prototype._prepareHeaderContext = async function(context, options) {
    context = await header.call(this, context, options);
    // Własny tekst autora zaawansowania zostaje; tylko wygenerowany przez dnd5e zamieniamy.
    if (this.advancement.hint) return context;
    try { context.hint = podpowiedzZKonfiguracji(this.advancement.configuration); }
    catch (err) { console.warn(`${MODULE_ID} | podpowiedź biegłości po polsku się nie udała — zostaje wersja dnd5e`, err); }
    return context;
  };
}

/* -------------------------------------------- */
/*  3. Niedokończony wybór                        */
/* -------------------------------------------- */

const jestBiomem = flow => flow?.advancement?.identifier === BIOM_ADVANCEMENT;

/**
 * Czego jeszcze nie wybrano w bieżącym kroku menedżera — lista zdań dla gracza (pusta, gdy wszystko wybrane).
 * @param {AdvancementManager} manager
 * @returns {Promise<string[]>}
 */
export async function niewybrane(manager) {
  const flow = manager?.step?.flow;
  if (!flow?.advancement) return [];
  const { TraitFlow, ItemChoiceFlow, ScaleValueFlow } = flows();

  if (TraitFlow && flow instanceof TraitFlow) {
    const dostepne = await flow.advancement.availableChoices();
    return dostepne ? [esc(dostepne.label)] : [];
  }
  if (ItemChoiceFlow && flow instanceof ItemChoiceFlow) {
    const wymagane = Number(flow.advancement.configuration?.choices?.[flow.level]?.count) || 0;
    const wybrane = Object.keys(flow.advancement.value?.added?.[flow.level] ?? {}).length;
    return wybrane < wymagane ? [`${esc(flow.advancement.name)}: wybrano ${wybrane} z ${wymagane}`] : [];
  }
  if (ScaleValueFlow && flow instanceof ScaleValueFlow && jestBiomem(flow)) {
    const miejsca = Number(flow.advancement.valueForLevel(flow.level)?.value) || 0;
    const wybrane = manager[KLUCZ_BIOMOW]?.size ?? 0;
    return wybrane < miejsca ? [`Mój biom: wybrano ${wybrane} z ${miejsca}`] : [];
  }
  return [];
}

/**
 * Pyta, czy iść dalej mimo niewybranych rzeczy. `true` — idziemy. Menedżer w oknie tworzenia postaci (`neuroOkno`,
 * D31) pyta w treści tego okna; samodzielny — oknem dialogu.
 */
async function potwierdzNiepelne(manager) {
  const braki = await niewybrane(manager);
  if (!braki.length) return true;
  return potwierdzWOknie(manager.neuroOkno ?? null, {
    tytul: "Niedokończony wybór", ikona: "fa-solid fa-triangle-exclamation",
    tresc: `<p>Nie wybrano wszystkiego w tym kroku:</p><ul>${braki.map(b => `<li>${b}</li>`).join("")}</ul>`
      + "<p>Jeśli pójdziesz dalej, to, czego nie wybrałeś, nie zostanie nadane postaci.</p>",
    tak: "Dalej bez wyboru", nie: "Wróć i wybierz", domyslnie: "nie"
  });
}

function patchOstrzezenieONiepelnym() {
  const Manager = flows().AdvancementManager;
  const actions = Manager?.DEFAULT_OPTIONS?.actions;
  if (!actions?.next || !actions?.complete) { console.warn(`${MODULE_ID} | AdvancementManager actions not found — brak ostrzeżenia o niedokończonym wyborze`); return; }
  for (const akcja of ["next", "complete"]) {
    const original = actions[akcja];
    actions[akcja] = async function(event, target) {
      if (!(await potwierdzNiepelne(this))) return undefined;
      return original.call(this, event, target);
    };
  }
}

/* -------------------------------------------- */
/*  4. Mój biom w kroku awansu                    */
/* -------------------------------------------- */

function biomyHtml(miejsca, wybrane) {
  const pelne = wybrane.size >= miejsca;
  const rows = BIOMY.map(b => `
    <label class="neuro-biom-option">
      <input type="checkbox" value="${b.id}" ${wybrane.has(b.id) ? "checked" : ""} ${pelne && !wybrane.has(b.id) ? "disabled" : ""}>
      <i class="${b.icon}" inert></i>
      <span>${esc(b.label)}</span>
    </label>`).join("");
  return `<legend>Twoje biomy — wybierz ${miejsca} (wybrano ${wybrane.size})</legend><div class="neuro-biom-grid">${rows}</div>`;
}

function onRenderBiomy(flow, element) {
  if (!jestBiomem(flow) || !flow.manager) return;
  const miejsca = Number(flow.advancement.valueForLevel(flow.level)?.value) || 0;
  if (!miejsca) return;
  const manager = flow.manager;
  const wybrane = manager[KLUCZ_BIOMOW] ??= new Set(getBiomy(manager.actor));
  // Awans o poziom wyżej może mieć więcej miejsc, nigdy mniej niż było — ale po cofnięciu poziomu przytnij.
  while (wybrane.size > miejsca) wybrane.delete([...wybrane].at(-1));

  element.querySelector("[data-neuro-biom-wybor]")?.remove();
  // „Brak → 2” mówi to samo, co tytuł pola poniżej (ile biomów) — bez wyboru nic nie wnosi.
  const skala = element.querySelector(".initial-scale-value")?.parentElement;
  if (skala) skala.hidden = true;
  const fs = document.createElement("fieldset");
  fs.dataset.neuroBiomWybor = "";
  fs.innerHTML = biomyHtml(miejsca, wybrane);
  // Zmiana nie ma iść do formularza przepływu (submitOnChange → apply + przerysowanie); odświeżamy tylko ten kawałek.
  fs.addEventListener("change", ev => {
    ev.stopPropagation();
    const box = ev.target.closest("input[type=checkbox]");
    if (!box) return;
    if (box.checked) wybrane.add(box.value); else wybrane.delete(box.value);
    fs.innerHTML = biomyHtml(miejsca, wybrane);
  });
  element.append(fs);
  flow.manager.setPosition?.();
}

/** Przy zakończeniu awansu — wybrane biomy do flagi postaci. */
async function zapiszBiomy(manager) {
  const wybrane = manager?.[KLUCZ_BIOMOW];
  if (!wybrane || !manager.actor || !biomeSlots(manager.actor)) return;
  await setBiomy(manager.actor, [...wybrane]);
}

/* -------------------------------------------- */
/*  5. Cechy: odczyt, nie pole                    */
/* -------------------------------------------- */

/**
 * Klasy stanu na liście Cech przepływu ASI. Czyta to, co dnd5e już narysował (szablon
 * `advancement-ability-score-control.hbs`), zanim pole stanie się odczytem: `readonly` od dnd5e znaczy „zablokowana albo
 * na limicie”, kłódka w `.delta` — zablokowana, tekst w `.delta` („+1”) — zmieniona w tym kroku.
 *  - lista bez przycisków (`neuro-asi--staly`): stała premia, nic do zrobienia;
 *  - `neuro-asi--zmieniona`: Cecha, którą ten krok podnosi;
 *  - `neuro-asi--niedostepna`: przy rozdawaniu punktów — kłódka albo limit, a nic nie przydzielono.
 * @param {HTMLElement} lista  `.ability-scores`
 */
export function oznaczCechyAsi(lista) {
  const staly = !lista.querySelector("button.control-button");
  lista.classList.toggle("neuro-asi--staly", staly);
  for (const li of lista.querySelectorAll("li[data-score]")) {
    const pole = li.querySelector("input[type=number]");
    if (!pole) continue;
    const zmieniona = !!li.querySelector(".delta")?.textContent.trim();
    const zablokowana = !!li.querySelector(".delta .fa-lock");
    li.classList.toggle("neuro-asi--zmieniona", zmieniona);
    li.classList.toggle("neuro-asi--niedostepna", !staly && !zmieniona && (zablokowana || pole.readOnly));
    // Odczyt: [−]/[+] dnd5e piszą do pola same (`valueAsNumber`) — `readonly` im nie przeszkadza, a pole idzie do
    // formularza (w przeciwieństwie do `disabled`).
    pole.readOnly = true;
    pole.tabIndex = -1;
    pole.setAttribute("aria-readonly", "true");
  }
}

function onRenderCechy(_flow, element) {
  const root = element instanceof HTMLElement ? element : element?.[0];
  const lista = root?.querySelector(".ability-scores");
  if (lista) oznaczCechyAsi(lista);
}

/* -------------------------------------------- */
/*  Rejestracja                                   */
/* -------------------------------------------- */

export function registerAwansOkno() {
  patchPunktyWytrzymalosci();
  patchPodpowiedzBieglosci();
  patchOstrzezenieONiepelnym();
  Hooks.on("renderTraitFlow", onRenderBieglosci);
  Hooks.on("renderScaleValueFlow", onRenderBiomy);
  Hooks.on("renderAbilityScoreImprovementFlow", onRenderCechy);
  Hooks.on("dnd5e.advancementManagerComplete", zapiszBiomy);
  // 6. Listy zdolności i Sztuczek w krokach awansu: karta w dymku nad nazwą (klik — okno przedmiotu, jak w dnd5e).
  registerPodgladDokumentu();
}
