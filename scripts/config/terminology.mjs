/**
 * Neuroshima 5e — terminology and ability label overrides.
 * Replaces dnd5e English labels with Neuroshima Polish terminology.
 * Removes honor/sanity abilities, cleans up spellcasting references.
 */
import { CHEMIA_TYPE, CHEMIA_SUBTYPES } from "./chemia-data.mjs";
import { AMMO_CALIBERS } from "./ammo-data.mjs";

export function registerTerminology() {
  const abilities = CONFIG.DND5E.abilities;

  // Override ability labels to Polish (direct strings, no i18n keys)
  abilities.str.label = "Siła";
  abilities.str.abbreviation = "SIŁ";
  abilities.str.fullKey = "sila";
  abilities.str.icon = "modules/neuroshima-2026-overrides/icons/cechy/sila.svg";

  abilities.dex.label = "Zręczność";
  abilities.dex.abbreviation = "ZRC";
  abilities.dex.fullKey = "zrecznosc";
  abilities.dex.icon = "modules/neuroshima-2026-overrides/icons/cechy/zrecznosc.svg";

  abilities.con.label = "Kondycja";
  abilities.con.abbreviation = "KON";
  abilities.con.fullKey = "kondycja";
  abilities.con.icon = "modules/neuroshima-2026-overrides/icons/cechy/kondycja.svg";

  abilities.int.label = "Inteligencja";
  abilities.int.abbreviation = "INT";
  abilities.int.fullKey = "inteligencja";
  abilities.int.icon = "modules/neuroshima-2026-overrides/icons/cechy/inteligencja.svg";

  abilities.wis.label = "Mądrość";
  abilities.wis.abbreviation = "MDR";
  abilities.wis.fullKey = "madrosc";
  abilities.wis.icon = "modules/neuroshima-2026-overrides/icons/cechy/madrosc.svg";

  abilities.cha.label = "Charyzma";
  abilities.cha.abbreviation = "CHA";
  abilities.cha.fullKey = "charyzma";
  abilities.cha.icon = "modules/neuroshima-2026-overrides/icons/cechy/charyzma.svg";

  // Remove honor and sanity — not used in Neuroshima
  delete abilities.hon;
  delete abilities.san;

  // Override currency to gamble
  CONFIG.DND5E.currencies = {
    gb: {
      label: "Gamble",
      abbreviation: "gb",
      conversion: 1
    }
  };

  // Movement units — keep ft/mi in CONFIG (actors store those values in DB
  // and dnd5e crashes on unknown units), but set metric as defaults.
  if (CONFIG.DND5E.defaultUnits) {
    CONFIG.DND5E.defaultUnits.length = { imperial: "m", metric: "m" };
  }
  // Add "pola" (tactical squares, 1.5 m each) if not present
  if (CONFIG.DND5E.movementUnits && !CONFIG.DND5E.movementUnits.sq) {
    CONFIG.DND5E.movementUnits.sq = {
      label: "pola",
      abbreviation: "pol.",
      conversion: 3 / 10,  // matching dnd5e simplified 1.5 m per square
      type: "metric"
    };
  }

  // Level cap: 12 instead of 20
  if (CONFIG.DND5E.maxLevel !== undefined) {
    CONFIG.DND5E.maxLevel = 12;
  }

  // Proficiency bonus stays the same math (d20 PB by level)
  // but maxAbilityScore stays 20
  CONFIG.DND5E.maxAbilityScore = 20;

  // Add Magazine consumable subtype
  if (CONFIG.DND5E.consumableTypes) {
    CONFIG.DND5E.consumableTypes.magazine = {
      label: "Magazynki i Kołczany",
      subtypes: {
         palnaKrotka: "Mag. do broni krótkiej",
         palnaPosr: "Mag. do broni pośredniej",
         palnaDluga: "Mag. do broni długiej",
         palnaCiezka: "Mag. do broni ciężkiej",
         miotana: "Kołczan / Ładownica"
      }
    };
    
    // Sort keys or adjust order? We want it near Amunicja.
    // DND5e sorts categories alphabetically typically, but we can't force index directly.

    // Lekarstwa — leki, chemia i narkotyki są konsumpcyjne, więc dziedziczą
    // natywny pipeline quantity/uses/activity (patrz config/chemia-data.mjs).
    CONFIG.DND5E.consumableTypes[CHEMIA_TYPE] = {
      label: "Lekarstwa",
      subtypes: { ...CHEMIA_SUBTYPES }
    };

    // Replace the D&D fantasy "ammo" subtype list (arrow/bolt/needle/…) with the
    // Neuroshima caliber catalog. Two native `<select>` fields read their options
    // straight from here — an ammo consumable item's own "Rodzaj" field
    // (details-consumable.hbs) and a weapon's "Typ Amunicji" field
    // (details-weapon.hbs, see buildWeaponItemData in weapons-data.mjs) — so
    // without this, both show up blank even once the underlying data holds a real
    // caliber id ("45acp", "12ga_b", …): the <select> just has no matching <option>.
    // `trinket` to techniczny slot dnd5e, w który wpadają dwie rodziny przedmiotów tego
    // modułu: Kolczatki (`items/kolczatka.mjs`) i gadżety smaczkowe (`wkk/items/gadzety.mjs`).
    // Oba trafiają tam nie dlatego, że są błyskotkami, tylko dlatego, że `loot` nie może nieść
    // Aktywności. Bez tej podmiany karta wypisywała pod nazwą przedmiotu angielskie „Trinket",
    // jedyny nieprzetłumaczony podpis w całym ekwipunku.
    if (CONFIG.DND5E.consumableTypes.trinket) {
      CONFIG.DND5E.consumableTypes.trinket.label = "Drobiazg";
    }

    if (CONFIG.DND5E.consumableTypes.ammo) {
      CONFIG.DND5E.consumableTypes.ammo.subtypes = Object.fromEntries(
        AMMO_CALIBERS.map(c => [c.id, c.label])
      );
    }
  }

  console.log("Neuroshima 5e | Terminology overrides applied");
}
