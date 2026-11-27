/**
 * Kolor Kobaltu, zasada 49 (docs/Kobalt.md): zawartość plecaków klas waży realistycznie.
 *
 * Paczka `sprzet` niesie wagę bez Kobaltu — dobraną tak, żeby plecak klasy ważył tyle, co w podręczniku
 * (`wkk/config/zawartosc-plecakow.mjs`). Z Kobaltem przedmiot z flagą `zawartoscPlecaka` dostaje w danych
 * przygotowanych `wagaKobalt`; udźwig dnd5e (`totalWeight` = ilość × `weight.value`) i nasz rozkład udźwigu liczą już
 * z niej. Źródło się nie zmienia, więc wyłączenie Kobaltu przywraca wagę z paczki. Waga zmieniona na karcie
 * (źródło inne niż `wagaNoe`) wygrywa z obiema — to świadoma decyzja gracza albo MG.
 */

import { isKobaltEnabled } from "../../config/settings.mjs";

const MODULE_ID = "neuroshima-2026-overrides";

/**
 * Waga do danych przygotowanych albo `null` (bez zmiany). Czysta.
 * @param {{flagi?: object, wagaZrodla?: number, kobalt?: boolean}} p
 */
export function wagaPrzygotowana({ flagi, wagaZrodla, kobalt } = {}) {
  if (!kobalt || !flagi?.zawartoscPlecaka) return null;
  const k = Number(flagi.wagaKobalt);
  if (!Number.isFinite(k) || Number(wagaZrodla) !== Number(flagi.wagaNoe)) return null;
  return k;
}

function _kobalt() {
  try { return isKobaltEnabled(); } catch { return false; } // ustawienia jeszcze niezarejestrowane
}

/** Owija `Item#prepareBaseData` (po dnd5e). Wołane w `init`. */
export function registerWagaPlecakow() {
  const ItemClass = CONFIG.Item.documentClass;
  const original = ItemClass.prototype.prepareBaseData;
  ItemClass.prototype.prepareBaseData = function (...args) {
    const wynik = original.apply(this, args);
    const w = wagaPrzygotowana({
      flagi: this.flags?.[MODULE_ID], wagaZrodla: this._source?.system?.weight?.value, kobalt: _kobalt()
    });
    if (w !== null && this.system?.weight) this.system.weight.value = w;
    return wynik;
  };
}
