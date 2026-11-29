import { SETTING_SWAY, resetPoscigSway } from "../scenes/poscig-motion.mjs";
const MODULE_ID = "neuroshima-2026-overrides";

/**
 * Kolor Kobaltu — see `docs/Kobalt.md` (player/GM-facing rule catalog, Polish) and
 * `PLAN_kobalt.md` (dev-side architecture) for the full writeup. Unlike the book's own Kolory
 * (Rdza/Stal/Rtęć/Chrom — mutually exclusive campaign-start profiles; `kolorNeuroshimy` below, of which only the
 * Stopień Zranienia bleed is wired so far — `combat/bleeding.mjs`),
 * Kobalt is a stackable set of home-rule patches to mechanics that are untested or don't hold up
 * on a VTT. One world-scope boolean, same shape as `forsowanieEnabled` in `combat/rerolls.mjs`.
 * Default `true`: the GM's assumption is 80%+ of tables play with it on.
 */
/**
 * `game` doesn't exist outside a running Foundry client — `dev/packs/build-packs.mjs` calls
 * this (via `latarka.mjs`'s `_light()`/`_descriptionTail()`) from plain Node to bake a
 * flavor-text description into the compendium, and until now that threw `ReferenceError: game
 * is not defined`, unnoticed because nobody had rebuilt the `bron`/`sprzet` packs since Kobalt
 * shipped. Falls back to the setting's own registered default (see below) rather than crashing.
 */
export function isKobaltEnabled() {
  if (typeof game === "undefined") return true; // matches `kobaltEnabled`'s own `default: true`
  return game.settings.get(MODULE_ID, "kobaltEnabled");
}

/**
 * Podustawienia Kobaltu M5 (PLAN_m5_postoj U54): „Sen (WKK)” — RO za sen poniżej 6 h i uporczywa Bezsenność
 * schodząca odsypianiem (D20, D35); „Jakość wody (WKK)” — RO przy brudnej i skażonej wodzie (D37). Obie domyślnie
 * włączone i działają tylko z włączonym Kobaltem — inny stół z WKK może chcieć wyłączyć je osobno.
 */
export function isKobaltSen() {
  if (typeof game === "undefined") return true;
  return isKobaltEnabled() && game.settings.get(MODULE_ID, "kobaltSen") !== false;
}

export function isKobaltWoda() {
  if (typeof game === "undefined") return true;
  return isKobaltEnabled() && game.settings.get(MODULE_ID, "kobaltWoda") !== false;
}

/** Kolory Neuroshimy (s. 201–203) — jeden na kampanię. */
export const KOLORY_NEUROSHIMY = Object.freeze({
  brak: "Bez Koloru", rdza: "Rdza", rtec: "Rtęć", stal: "Stal", chrom: "Chrom"
});

/** Kolor kampanii: klucz `KOLORY_NEUROSHIMY`. Z jego zasad działa na razie krwawienie przy Stopniu Zranienia. */
export function kolorNeuroshimy() {
  if (typeof game === "undefined") return "brak";
  return game.settings.get(MODULE_ID, "kolorNeuroshimy") ?? "brak";
}

/** Sposoby ustalania Cech w świecie (D2, s. 48). */
export const SPOSOBY_CECH_SWIATA = Object.freeze({
  oba: "Oba: szablon albo przydział ręczny za 27 punktów",
  zestaw: "Tylko szablony C, A, B",
  zakup: "Tylko przydział ręczny za 27 punktów"
});

/** Ustawienie D2: klucz `SPOSOBY_CECH_SWIATA`. */
export function sposobyCechSwiata() {
  if (typeof game === "undefined") return "oba";
  return game.settings.get(MODULE_ID, "tworzenieSposobyCech") ?? "oba";
}

export function registerSettings() {
  game.settings.register(MODULE_ID, SETTING_SWAY, {
    name: "Animacja pojazdów na planszy pościgu",
    hint: "Delikatne kołysanie pojazdów przyciągniętych do toru. Ustawienie osobne dla każdego użytkownika.",
    scope: "user", config: true, type: Boolean, default: true,
    onChange: resetPoscigSway
  });
  game.settings.register(MODULE_ID, "kobaltEnabled", {
    name: "Kolor Kobaltu",
    hint: "Włącza zasady domowe WKK — m.in. zasięgi latarek, koszt Pomocy medycznej, skup po połowie ceny. "
      + "Można łączyć z dowolnym innym Kolorem. Pełna lista — co włącza, a co działa zawsze: "
      + "github.com/jjanisze/FVTT-NOE/blob/master/docs/Kobalt.md",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "kobaltSen", {
    name: "Kobalt: sen (WKK)",
    hint: "RO na Kondycję za sen poniżej 6 h, Bezsenność schodzi tylko odsypianiem (12 h / 18 h snu). Działa z Kolorem Kobaltu.",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(MODULE_ID, "kobaltWoda", {
    name: "Kobalt: jakość wody (WKK)",
    hint: "RO przy piciu brudnej i skażonej wody (Nędzne utrzymanie, zapasy). Działa z Kolorem Kobaltu.",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(MODULE_ID, "kolorNeuroshimy", {
    name: "Kolor Neuroshimy",
    hint: "Zasady opcjonalne z Teczki MG (s. 201–203). Na razie działa z nich tylko krwawienie przy każdym Stopniu "
      + "Zranienia (Rdza, Rtęć, Stal) — reszta Koloru zostaje przy stole.",
    scope: "world", config: true, type: String, choices: KOLORY_NEUROSHIMY, default: "brak"
  });
  game.settings.register(MODULE_ID, "tworzenieSposobyCech", {
    name: "Tworzenie postaci: Cechy Bazowe",
    hint: "Którymi sposobami gracze ustalają Cechy w oknie Tworzenie postaci (s. 48: MG może dopuścić tylko jeden). "
      + "Szablon A (Gotowe wartości według klas, s. 49) jest zawsze dostępny — kosztuje dokładnie 27 punktów.",
    scope: "world", config: true, type: String, choices: SPOSOBY_CECH_SWIATA, default: "oba"
  });

  game.settings.register(MODULE_ID, "weaponSoundVolume", {
    name: "Głośność efektów dźwiękowych",
    hint: "Ustawienie głośności (od 0 do 1) dla efektów dźwiękowych broni (np. strzał, przeładowanie, zacięcie).",
    scope: "client",
    config: true,
    type: Number,
    range: {
      min: 0,
      max: 1,
      step: 0.05
    },
    default: 0.5
  });

  // Inject a Reset button for the volume
  Hooks.on("renderSettingsConfig", (app, html) => {
    // We look for our setting in the rendered HTML
    const input = html[0].querySelector(`input[name="${MODULE_ID}.weaponSoundVolume"]`);
    if (!input) return;

    const formGroup = input.closest(".form-group");
    if (!formGroup) return;

    const formFields = formGroup.querySelector(".form-fields");
    if (!formFields) return;

    // Create the Reset button
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.title = "Zresetuj do 50%";
    resetBtn.innerHTML = '<i class="fas fa-undo"></i>';
    resetBtn.style.flex = "0 0 30px";
    resetBtn.style.marginLeft = "8px";

    resetBtn.addEventListener("click", () => {
      input.value = 0.5;
      // Trigger vanilla Foundry range slider update manually
      const event = new Event("change", { bubbles: true });
      input.dispatchEvent(event);
      
      // Foundry's range span has a corresponding class .range-value
      const rangeValue = formFields.querySelector(".range-value");
      if (rangeValue) {
        rangeValue.textContent = "0.5";
      }
    });

    formFields.appendChild(resetBtn);
  });
}
