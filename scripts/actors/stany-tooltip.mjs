/**
 * Podpowiedź Stanu na karcie postaci (zakładka „Stany”, lista „Stany”).
 *
 * dnd5e drukuje każdy wiersz listy jako `data-tooltip-html="{{ dnd5e-tooltip }}"` — pusty znacznik „ładuję”
 * (kręcący się spinner) bez uuid. Rozwiązuje go `Tooltips5e._onTooltipActivate` tylko wtedy, gdy wiersz jest
 * `content-link` (ma `reference`): wtedy pobiera stronę zasad i podmienia spinner na jej opis. Neuroshima
 * celowo kasuje `reference` (`config/conditions.mjs`: strony SRD opisują wersję D&D), więc żaden z 32 Stanów
 * nie miał kto podmienić spinnera — najechanie pokazywało zamarznięty spinner na zawsze (Uwaga Poligonu
 * 2026-11-25, stanowisko Kreator).
 *
 * Tu każdy wiersz bez `reference` dostaje gotową podpowiedź z tekstem podręcznika (`description` Stanu —
 * ten sam, który trafia do efektu z paska żetonu), w znaczniku `effect-tooltip` samego dnd5e, więc wygląd
 * i motyw zostają systemowe. Stan bez opisu traci podpowiedź, zamiast dostać spinner bez końca.
 */

const TOOLTIP_CLASS = "dnd5e2 dnd5e-tooltip effect-tooltip document-tooltip";

/** Markup of dnd5e's `effect-tooltip.hbs`, minus the duration line (a Stan in the list is not a running effect). */
export function stanTooltipHtml({ name, img, description }) {
  const esc = foundry.utils.escapeHTML;
  return `<section class="content">
    <section class="header"><div class="top">
      <img src="${esc(img ?? "")}" alt="${esc(name)}">
      <div class="name name-stacked"><span class="title">${esc(name)}</span></div>
    </div></section>
    <section class="description">${description}</section>
  </section>`;
}

/**
 * Give one condition row its tooltip. Rows with a `reference` are left to dnd5e. Returns what was done.
 * @param {HTMLElement} row
 * @param {object} [conditionTypes=CONFIG.DND5E.conditionTypes]
 * @returns {"kept"|"set"|"cleared"}
 */
export function decorateStanRow(row, conditionTypes = CONFIG.DND5E?.conditionTypes) {
  if (row.dataset.uuid) return "kept";
  const def = conditionTypes?.[row.dataset.conditionId];
  if (!def?.description) {
    delete row.dataset.tooltipHtml;
    return "cleared";
  }
  row.dataset.tooltipHtml = stanTooltipHtml(def);
  row.dataset.tooltipClass = TOOLTIP_CLASS;
  row.dataset.tooltipDirection ??= "LEFT";
  return "set";
}

function _rootOf(html, app) {
  return html instanceof HTMLElement ? html
    : html?.[0] instanceof HTMLElement ? html[0]
    : app?.element instanceof HTMLElement ? app.element
    : null;
}

function _onRenderActorSheet(app, html) {
  _rootOf(html, app)?.querySelectorAll("li.condition[data-condition-id]").forEach(row => decorateStanRow(row));
}

export function registerStanyTooltip() {
  for (const hookName of ["renderActorSheet", "renderCharacterActorSheet", "renderNPCActorSheet"]) {
    Hooks.on(hookName, _onRenderActorSheet);
  }
  console.log("Neuroshima 5e | Podpowiedzi Stanów zarejestrowane");
}
