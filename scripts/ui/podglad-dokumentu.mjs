/**
 * Neuroshima 5e — podgląd przedmiotu: karta dnd5e w dymku, okno przedmiotu po kliknięciu.
 *
 * Uwaga MG 2026-11-29: Sztuczki, zdolności klas i zdolności Pochodzeń w oknie Tworzenie postaci nie mówiły, co robią —
 * gracz widział nazwę i najwyżej jednozdaniowy skrót. Teraz:
 *
 *   - **Przycisk podglądu** (`przyciskPodgladu`, atrybut `data-neuro-podglad-uuid`): najechanie — dymek z kartą
 *     przedmiotu dnd5e (ta sama co w Oporządzeniu i w sklepie startowym, D38: opis, aktywności, użycia), liczona raz na
 *     uuid przy pierwszym najechaniu; klik albo Enter — okno przedmiotu z pełnym opisem. Paczki modułu dają graczom
 *     OBSERVER, więc gracz dostaje okno tylko do odczytu. Tak samo dnd5e otwiera przedmioty z list okna awansu (`viewItem`).
 *   - **Listy okna awansu** (ItemGrant „Zdolności klasowe”, ItemChoice „Mój wróg”, „Zdolność z Pochodzenia”, Sztuczka
 *     przy awansie): ten sam dymek nad nazwą; klik — okno przedmiotu, jak dotąd w dnd5e, teraz widać, że się da.
 *
 * Karta bez stanu „na postaci” (Niewyposażone, Brak biegłości) i bez podpowiedzi przypinania (`oczyscKarte`).
 */
import { esc } from "./noe.mjs";

/** Klasy dymka dnd5e (karta przedmiotu ma wygląd tylko w `#tooltip` i `.locked-tooltip`); `neuro-tw-podglad` — znacznik. */
export const KLASY_DYMKA = "dnd5e2 dnd5e-tooltip item-tooltip document-tooltip themed theme-light neuro-tw-podglad";

/**
 * Z karty znika to, co mówi o przedmiocie na postaci („Niewyposażone”, „Brak biegłości”) — w podglądzie to nieprawda —
 * i podpowiedź przypinania dymka (środkowy przycisk). Właściwości broni zostają.
 */
export function oczyscKarte(html) {
  const loc = v => game.i18n.localize(String(v?.label ?? v ?? ""));
  const pomin = new Set([loc("DND5E.Unequipped"), loc("DND5E.Equipped"), ...Object.values(CONFIG.DND5E?.proficiencyLevels ?? {}).map(loc)]);
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  for (const el of tpl.content.querySelectorAll(".lock-hint")) el.remove();
  for (const li of tpl.content.querySelectorAll(".pills > .pill")) if (pomin.has(li.textContent.trim())) li.remove();
  for (const ul of tpl.content.querySelectorAll(".pills")) if (!ul.children.length) ul.remove();
  return tpl.innerHTML;
}

/** Dymek z gotową kartą na elemencie (core TooltipManager czyta `data-tooltip-html`). */
export function ustawDymek(el, html) {
  el.dataset.tooltipHtml = html;
  el.dataset.tooltipClass = KLASY_DYMKA;
  el.dataset.tooltipDirection = el.dataset.tooltipDirection || "LEFT";
}

const _karty = new Map();   // uuid → Promise<html|null>
const _gotowe = new Map();  // uuid → html|null

/** Karta dnd5e dokumentu o tym uuid (HTML, oczyszczona) albo `null`. Raz na uuid. */
export function kartaDokumentu(uuid) {
  if (!uuid) return Promise.resolve(null);
  if (!_karty.has(uuid)) {
    _karty.set(uuid, (async () => {
      const doc = await fromUuid(uuid);
      const r = doc ? await (doc.richTooltip?.() ?? doc.system?.richTooltip?.()) : null;
      return r?.content ? oczyscKarte(r.content) : null;
    })()
      .catch(e => { console.warn(`neuroshima-2026-overrides | podgląd ${uuid}:`, e); return null; })
      .then(html => { _gotowe.set(uuid, html); return html; }));
  }
  return _karty.get(uuid);
}

async function _naNajechanie(ev) {
  const el = ev.currentTarget;
  if (el.dataset.tooltipHtml) return;
  const html = await kartaDokumentu(el.dataset.neuroPodgladUuid ?? el.closest("[data-uuid]")?.dataset.uuid);
  if (!html || !el.isConnected) return;
  ustawDymek(el, html);
  if (el.matches(":hover")) game.tooltip.activate(el);
}

/** Dymek z kartą: od razu z pamięci, inaczej przy pierwszym najechaniu. */
export function podepnijDymek(el, uuid) {
  const gotowa = _gotowe.get(uuid);
  if (gotowa) ustawDymek(el, gotowa);
  else el.addEventListener("pointerenter", _naNajechanie);
}

/** Okno przedmiotu (dla gracza bez prawa edycji — tylko do odczytu). */
export async function otworzDokument(uuid) {
  game.tooltip?.deactivate?.();
  const doc = uuid ? await fromUuid(uuid).catch(() => null) : null;
  if (!doc?.sheet) return ui.notifications.warn("Nie znalazłem opisu tego przedmiotu.");
  return doc.sheet.render({ force: true });
}

/**
 * Nazwa jako przycisk podglądu; bez uuid — sama nazwa.
 * @param {string|null} uuid
 * @param {string} tekst
 * @param {{klasa?: string}} [o]
 */
export function przyciskPodgladu(uuid, tekst, { klasa = "" } = {}) {
  if (!uuid) return esc(tekst);
  return `<button type="button" class="neuro-podglad${klasa ? ` ${klasa}` : ""}" data-neuro-podglad-uuid="${esc(uuid)}"
      aria-label="${esc(`${tekst} — opis`)}">${esc(tekst)}</button>`;
}

/** Przyciski podglądu w `root`: dymek i okno po kliknięciu. */
export function podepnijPodglady(root) {
  for (const el of root.querySelectorAll("[data-neuro-podglad-uuid]")) {
    podepnijDymek(el, el.dataset.neuroPodgladUuid);
    el.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      void otworzDokument(el.dataset.neuroPodgladUuid);
    });
  }
}

/**
 * Index paczki z flagami — uuid po kluczu z flagi (raz na paczkę).
 * @param {string} pack  `<moduł>.<paczka>`
 * @param {(entry: object) => string|null} klucz
 * @returns {Promise<Map<string, {uuid: string, name: string, img: string}>>}
 */
const _indeksy = new Map();
export function uuidyZPaczki(pack, klucz, fields = []) {
  const id = `${pack}|${fields.join(",")}`;
  if (!_indeksy.has(id)) {
    _indeksy.set(id, (async () => {
      const p = game.packs.get(pack);
      if (!p) return new Map();
      const index = await p.getIndex({ fields });
      return new Map(index.map(e => [klucz(e), { uuid: e.uuid, name: e.name, img: e.img }]).filter(([k]) => k));
    })().catch(() => new Map()));
  }
  return _indeksy.get(id);
}

/** Listy przedmiotów w krokach okna awansu: dymek z kartą nad nazwą (klik już otwiera okno — dnd5e `viewItem`). */
function _naListachAwansu(_flow, element) {
  for (const el of element?.querySelectorAll?.("li[data-uuid] .item-name") ?? []) {
    el.classList.add("neuro-podglad-wiersz");
    podepnijDymek(el, el.closest("[data-uuid]").dataset.uuid);
  }
}

export function registerPodgladDokumentu() {
  Hooks.on("renderItemGrantFlow", _naListachAwansu);
  Hooks.on("renderItemChoiceFlow", _naListachAwansu);
}
