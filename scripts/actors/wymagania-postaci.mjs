/**
 * Neuroshima 5e — wymagania Sztuczek i nowej klasy na żywej postaci (PLAN_tworzenie_postaci.md E3, E3b, D7, D20).
 *
 * Warstwa Foundry nad czystym `config/wymagania.mjs`: stan postaci z karty i z Oporządzenia (co jest noszone — pancerz,
 * ochraniacze, hełm, tarcza — warunek działania Kuloodporności, s. 104: wybrać można, nie zadziała) i jedna ocena dla trzech miejsc: krok Sztuczki w oknie Tworzenie postaci, krok
 * wyboru Sztuczki w oknie awansu (poziomy 4/8/12 i „Zdolność z profesji / Sztuczka”) oraz upuszczenie drugiej klasy na
 * kartę (s. 59: „musisz spełniać wymaganie wstępne dla danej klasy”).
 *
 * D7: niespełnione wymaganie blokuje gracza; MG może nadpisać (wybór zostaje oznaczony). Działa na kopii aktora w
 * menedżerze awansu tak samo jak na aktorze — kopia ma Cechy po wcześniejszych krokach tego samego awansu.
 */

import { stanPostaci, ocenWymagania, wymaganiaSztuczki } from "../config/wymagania.mjs";
import { mozeAwansowacW } from "../config/tworzenie-rules.mjs";
import { CLASSES } from "../config/classes-data.mjs";
import { armorIdOf } from "./doll-model.mjs";

const MODULE_ID = "neuroshima-2026-overrides";
const PANCERZ_NA_TULOWIU = new Set(["light", "medium", "heavy"]);
const OCHRANIACZE = new Set(["ochraniacze-rak", "ochraniacze-nog"]);

/**
 * Co postać ma na sobie (Oporządzenie wyprowadza `system.equipped` pancerzom, hełmom i tarczy w ręce). Ochraniacze rąk
 * i nóg osobno, ale w warunku „brak pancerza” liczą się jak pancerz — autor systemu, 2026-10-03: „Nałokietniki
 * i nagolenniki są pancerzem, ponieważ dają premie do TT i są w tabeli Pancerze” (D4, ta sama reguła co TT).
 */
export function noszonePostaci(actor) {
  const eq = actor?.itemTypes?.equipment ?? [];
  const on = i => !!i.system?.equipped;
  return {
    pancerz: eq.some(i => on(i) && PANCERZ_NA_TULOWIU.has(i.system?.type?.value)),
    ochraniacze: eq.some(i => on(i) && OCHRANIACZE.has(armorIdOf(i))),
    helm: eq.some(i => on(i) && armorIdOf(i) === "helm"),
    tarcza: eq.some(i => on(i) && i.system?.type?.value === "shield")
  };
}

/** Stan do oceny wymagań: Cechy, biegłości, noszone. */
export function stanWymagan(actor) {
  return stanPostaci(actor?.system ?? {}, noszonePostaci(actor));
}

/** Klucz Sztuczki przedmiotu (flaga z paczki) albo `null`. */
export function kluczSztuczki(item) {
  return item?.getFlag?.(MODULE_ID, "sztuczka") ?? item?.flags?.[MODULE_ID]?.sztuczka ?? null;
}

/**
 * Ocena wymagań Sztuczki na postaci.
 * @returns {{spelnia: boolean, warunki: object[], braki: string[], nieDziala: string[]}|null}  `null` — nieznana Sztuczka
 */
export function ocenSztuczke(actor, id, stan = null) {
  const w = wymaganiaSztuczki(id);
  return w ? ocenWymagania(w, stan ?? stanWymagan(actor)) : null;
}

/**
 * Czy postać może dostać poziom w tej klasie (s. 58–59). Kolejny poziom posiadanej klasy — zawsze.
 * @returns {ReturnType<typeof mozeAwansowacW>}
 */
export function ocenNowaKlase(actor, klasa) {
  const klasyPostaci = (actor?.itemTypes?.class ?? []).map(c => c.system?.identifier).filter(Boolean);
  return mozeAwansowacW({ klasa, klasyPostaci, cechy: stanWymagan(actor).cechy });
}

/* -------------------------------------------- */
/*  Krok wyboru Sztuczki w oknie awansu (E3b)    */
/* -------------------------------------------- */

const MARK = "data-neuro-wymaganie-sztuczki";

/**
 * Wiersze Sztuczek, których wymagań postać nie spełnia: gracz — wyszarzone, bez zaznaczenia; MG — z powodem, ale do
 * wyboru (D7: MG nadpisuje). Zaznaczone zostają, jak są (cofnięcie wyboru to decyzja gracza).
 */
function _onRenderItemChoiceFlow(flow, element) {
  const actor = flow.advancement?.actor;
  if (!actor || !element || actor.type !== "character") return;
  let stan = null;
  for (const row of element.querySelectorAll("[data-uuid]")) {
    const doc = fromUuidSync(row.dataset.uuid);
    const id = kluczSztuczki(doc);
    if (!id) continue;
    stan ??= stanWymagan(actor);
    const ocena = ocenSztuczke(actor, id, stan);
    row.querySelector(`[${MARK}]`)?.remove();
    if (!ocena || ocena.spelnia) continue;
    const box = row.querySelector("dnd5e-checkbox");
    const powod = `Wymagania: ${ocena.braki.join("; ")}`;
    row.dataset.tooltip = game.user.isGM ? `${powod} — MG może mimo to wybrać (D7)` : powod;
    row.classList.add("neuro-wymaganie-brak");
    const znak = document.createElement("span");
    znak.setAttribute(MARK, "");
    znak.className = "noe-badge noe-badge--cond";
    znak.innerHTML = `<i class="fa-solid fa-lock" inert></i> ${foundry.utils.escapeHTML(ocena.braki.join("; "))}`;
    row.querySelector(".name-stacked")?.append(znak);
    if (box && !box.checked && !game.user.isGM) box.disabled = true;
  }
}

/* -------------------------------------------- */
/*  Druga klasa na karcie (D20)                  */
/* -------------------------------------------- */

/**
 * Upuszczenie klasy, której postać jeszcze nie ma, gdy ma już inną: wymaganie wstępne nowej klasy. Gracz — odmowa z
 * powodem; MG — pytanie „mimo to?”.
 * @returns {Promise<boolean>} `true` — można dodać
 */
export async function pozwolNaKlase(actor, itemData) {
  const klasa = itemData?.system?.identifier;
  if (itemData?.type !== "class" || !klasa || !CLASSES[klasa] || !(actor?.itemTypes?.class?.length)) return true;
  const ocena = ocenNowaKlase(actor, klasa);
  if (ocena.spelnia) return true;
  const opis = ocena.wymaganie?.opis ?? "wymaganie klasy niespełnione";
  if (!game.user.isGM) {
    ui.notifications.warn(`Wieloklasowość (s. 59): ${opis}.`);
    return false;
  }
  return !!(await foundry.applications.api.DialogV2.confirm({
    classes: ["noe"],
    window: { title: "Wieloklasowość — wymaganie wstępne" },
    content: `<p>${foundry.utils.escapeHTML(opis)} (s. 59: „musisz spełniać wymaganie wstępne dla danej klasy”).</p>
      <p>Jako MG możesz mimo to dodać klasę.</p>`,
    yes: { label: "Dodaj mimo to (MG)" },
    no: { label: "Anuluj", default: true },
    rejectClose: false
  }));
}

function _patchUpuszczenieKlasy() {
  const Sheet = globalThis.dnd5e?.applications?.actor?.CharacterActorSheet;
  const proto = Sheet?.prototype;
  if (!proto?._onDropSingleItem) {
    console.warn(`${MODULE_ID} | CharacterActorSheet#_onDropSingleItem not found — wymaganie wieloklasowości nie jest sprawdzane przy upuszczeniu`);
    return;
  }
  const oryginal = proto._onDropSingleItem;
  proto._onDropSingleItem = async function (event, itemData, options = {}) {
    if (itemData?.type === "class" && !(await pozwolNaKlase(this.actor, itemData))) return false;
    return oryginal.call(this, event, itemData, options);
  };
}

export function registerWymaganiaPostaci() {
  Hooks.on("renderItemChoiceFlow", _onRenderItemChoiceFlow);
  _patchUpuszczenieKlasy();
}

export const __testing = Object.freeze({ _onRenderItemChoiceFlow, MARK });
