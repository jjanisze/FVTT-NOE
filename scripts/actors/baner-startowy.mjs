/**
 * Baner „Ta postać nie ma jeszcze klasy” na czystej karcie postaci.
 *
 * Powód (Uwaga MG z przeglądu, 2026-11-25, `proba:kreator/awans`): gracz, który otwiera nową, pustą postać, nie ma
 * na karcie żadnej wskazówki, że tworzenie zaczyna się od przeciągnięcia klasy z kompendium — okno awansu
 * (Kość Wytrzymałości, umiejętności, zdolności) otwiera się dopiero po upuszczeniu klasy. Opis kroków był tylko
 * w `docs/Pierwsze-kroki.md`.
 *
 * Baner stoi nad treścią karty tak długo, jak postać nie ma żadnego przedmiotu typu `class`; zniknie sam po
 * upuszczeniu klasy (aktualizacja aktora przerysowuje kartę). Nie jest to okno jednorazowe — zamknięte raz zostawiłoby
 * zagubionego gracza z tym samym problemem. Widzi go właściciel postaci. Nie dotyczy towarzyszy i dronów (mają
 * własnego kreatora) ani aktorów innych typów niż `character`. MG może go ukryć dla jednej postaci, która celowo
 * nie ma klasy.
 *
 * Wygląd: komponent `noe-callout` (styles/noe/components.css). Przy pierwszym narysowaniu karty baner rozbłyska
 * i wygasa do spokojnego stanu (przejście, nie pętla); pulsowanie w pętli włącza dopiero komponent, i tylko gdy
 * system nie prosi o ograniczenie ruchu (P8).
 */

import { jestTowarzyszem } from "./towarzysze.mjs";

const MODULE_ID = "neuroshima-2026-overrides";
const HIDE_FLAG = "banerStartowyUkryty";
const MARK = "data-neuro-baner-startowy";
const PACK_KLASY = `${MODULE_ID}.klasy`;

/** Karty, które już dostały rozbłysk wejścia — kolejne przerysowania tej samej karty już nie błyskają. */
const flashed = new WeakSet();

/**
 * Czy ta postać ma dostać baner. Czysta funkcja stanu aktora — testowana osobno od rysowania.
 * @param {Actor} actor
 * @returns {boolean}
 */
export function banerStartowyPotrzebny(actor) {
  if (!actor || actor.type !== "character") return false;
  if (!actor.isOwner) return false;
  if (jestTowarzyszem(actor)) return false;
  if (actor.getFlag(MODULE_ID, HIDE_FLAG)) return false;
  return actor.itemTypes.class.length === 0;
}

/** Markup banera — statyczny, bez danych z aktora. */
export function banerStartowyHtml({ gm = false } = {}) {
  return `<i class="fa-solid fa-compass noe-callout__icon" inert></i>
    <div class="noe-callout__body">
      <strong class="noe-callout__title">Ta postać nie ma jeszcze klasy</strong>
      <span class="noe-callout__text">Tworzenie zaczyna się od klasy: przeciągnij ją z kompendium na tę kartę, a okno awansu poprowadzi cię dalej. Potem Pochodzenie i startowa Sztuczka.</span>
    </div>
    <div class="noe-callout__actions">
      <button type="button" class="noe-btn noe-btn--primary" data-baner-akcja="klasy"><i class="fa-solid fa-book-open" inert></i> Otwórz klasy</button>
      ${gm ? `<button type="button" class="noe-btn" data-baner-akcja="ukryj" data-tooltip="Ta postać ma być bez klasy — nie pokazuj baneru (tylko MG)">Ukryj</button>` : ""}
    </div>`;
}

function _build(actor) {
  const el = document.createElement("aside");
  el.className = "noe-callout noe-callout--attention noe-callout--pulse neuro-baner-startowy";
  el.setAttribute(MARK, "");
  el.setAttribute("role", "note");
  el.innerHTML = banerStartowyHtml({ gm: game.user.isGM });
  el.addEventListener("click", async event => {
    const button = event.target.closest("[data-baner-akcja]");
    if (!button) return;
    event.preventDefault();
    if (button.dataset.banerAkcja === "ukryj") {
      await actor.setFlag(MODULE_ID, HIDE_FLAG, true);
    } else {
      const pack = game.packs.get(PACK_KLASY);
      if (pack?.visible) pack.render(true);
      else ui.notifications.warn("Kompendium klas jest dla ciebie niedostępne — poproś MG o dostęp.");
    }
  });
  return el;
}

function _rootOf(html, app) {
  return html instanceof HTMLElement ? html
    : html?.[0] instanceof HTMLElement ? html[0]
    : app?.element instanceof HTMLElement ? app.element
    : null;
}

function _onRenderActorSheet(app, html) {
  const actor = app.document ?? app.actor;
  const host = _rootOf(html, app)?.querySelector(".window-content");
  const header = host?.querySelector(":scope > .sheet-header");
  if (!actor || !header) return;
  const present = host.querySelector(`:scope > [${MARK}]`);
  if (!banerStartowyPotrzebny(actor)) { present?.remove(); return; }
  if (present) return;
  const el = _build(actor);
  if (!flashed.has(app)) {
    flashed.add(app);
    el.classList.add("is-fresh");
    // Dwa kadry: najpierw stan „świeży” trafia na ekran, dopiero potem klasa schodzi i zaczyna się przejście.
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("is-fresh")));
  }
  header.after(el);
}

export function registerBanerStartowy() {
  for (const hookName of ["renderActorSheet", "renderCharacterActorSheet"]) Hooks.on(hookName, _onRenderActorSheet);
  console.log("Neuroshima 5e | Baner startowy karty zarejestrowany");
}
