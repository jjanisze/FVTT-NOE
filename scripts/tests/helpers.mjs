/**
 * Neuroshima 5e — narzędzia wspólne dla testów Quench.
 *
 * Dwie rzeczy, o które rozbija się pisanie testów w żywym świecie:
 *
 * 1. **Nie da się użyć dokumentów tymczasowych.** `new Actor({...})` konstruuje się bez
 *    wyjątku, ale `prepareData()` dnd5e 5.3 wywraca się na `HitDice` (`actor.classes`
 *    jest `undefined`, bo pole klasy `_lazy` inicjalizuje się dopiero po `_initialize()`).
 *    Skutek: `system.abilities.*.mod` i `attributes.prof` nie istnieją. Każdy test,
 *    który dotyka danych pochodnych, musi dostać prawdziwy dokument świata — i posprzątać po sobie.
 *
 * 2. **Nie wolno ruszać stanu świata.** Testy nie tworzą walk, nie aktywują scen i nie
 *    przestawiają zaznaczenia MG. Tam, gdzie kod pyta o `game.combat` albo `actor.inCombat`,
 *    podstawiamy atrapę przez `stub()` i cofamy ją w `afterEach`.
 */

export const MODULE_ID = "neuroshima-2026-overrides";

/** Prefiks nazw dokumentów testowych — gdyby sprzątanie kiedyś zawiodło, widać co usunąć. */
export const SCRATCH_PREFIX = "[Quench]";

/** @type {Set<Document>} */
const trash = new Set();

/**
 * Prawdziwy aktor świata, skasowany przez `scratchCleanup()`.
 * @param {object} [data]  Nadpisania danych aktora.
 * @returns {Promise<Actor>}
 */
export async function scratchActor(data = {}) {
  const base = {
    name: `${SCRATCH_PREFIX} postać testowa`,
    type: "character",
    system: {
      abilities: {
        str: { value: 10 }, dex: { value: 10 }, con: { value: 10 },
        int: { value: 10 }, wis: { value: 10 }, cha: { value: 10 }
      }
    }
  };
  const actor = await Actor.implementation.create(foundry.utils.mergeObject(base, data, { inplace: false }),
    { render: false });
  trash.add(actor);
  return actor;
}

/** Prawdziwa walka na scenie testowej: żetony aktorów, walka rozpoczęta, `kto` w turze. Zwraca `sprzatnij()`. */
export async function walkaTestowa(aktorzy, { kto = aktorzy[0], nazwa = "walka" } = {}) {
  const levelId = foundry.documents.BaseScene.metadata.defaultLevelId;
  const scena = await Scene.implementation.create({
    name: `${SCRATCH_PREFIX} ${nazwa}`, width: 1500, height: 1500, padding: 0, navigation: false,
    grid: { type: CONST.GRID_TYPES.SQUARE, size: 100, distance: 1.5, units: "m" },
    initialLevel: levelId, levels: [{ _id: levelId, name: "Podłoga", elevation: { bottom: 0, top: null } }]
  });
  const tokeny = [];
  for (const [i, a] of aktorzy.entries()) tokeny.push((await a.getTokenDocument({ x: 100 + i * 200, y: 100, actorLink: !a.isToken })).toObject());
  const docs = await scena.createEmbeddedDocuments("Token", tokeny);
  // Kolejność zwróconych dokumentów bywa inna niż podanych — inicjatywa wg kolejności `aktorzy`, nie `docs`.
  const pozycja = t => {
    const i = aktorzy.findIndex(a => a.id === t.actorId);
    return i < 0 ? docs.indexOf(t) : i;
  };
  const combat = await Combat.implementation.create({ scene: scena.id, active: true });
  await combat.createEmbeddedDocuments("Combatant", docs.map(t => ({ tokenId: t.id, sceneId: scena.id, actorId: t.actorId, initiative: 20 - pozycja(t) })));
  await combat.startCombat();
  const idx = combat.turns.findIndex(c => c.actor === kto || c.actorId === kto.id);
  if (idx > 0) await combat.update({ turn: idx });
  return {
    combat, scena, zetony: docs,
    sprzatnij: async () => {
      if (game.combats.get(combat.id)) await combat.delete();
      if (game.scenes.get(scena.id)) await scena.delete();
    }
  };
}

/** Kasuje wszystko, co utworzyły helpery. Wołane w `after()` każdej paczki. */
export async function scratchCleanup() {
  for (const doc of Array.from(trash).reverse()) {
    try { await doc.delete(); }
    catch (err) { console.warn(`${MODULE_ID} | Quench: nie udało się usunąć ${doc?.uuid}`, err); }
  }
  trash.clear();
}

/**
 * Prawdziwy aktor-grupa (karta drużyny), skasowany przez `scratchCleanup()`. Zero członków —
 * `slowestWalker`/`terrainWaivers` w `party-travel.mjs` liczą to bezpiecznie jako "brak wpływu".
 * @param {object} [data]  Nadpisania danych aktora.
 * @returns {Promise<Actor>}
 */
export async function scratchGroupActor(data = {}) {
  const base = { name: `${SCRATCH_PREFIX} drużyna testowa`, type: "group" };
  const actor = await Actor.implementation.create(foundry.utils.mergeObject(base, data, { inplace: false }),
    { render: false });
  trash.add(actor);
  return actor;
}

/**
 * Sztuczka jako przedmiot `feat` z flagą z compendium.
 * @param {string} key    Klucz z `SZTUCZKI`.
 * @param {string} label  Nazwa przedmiotu.
 */
export function sztuczkaItem(key, label) {
  return { name: label, type: "feat", flags: { [MODULE_ID]: { sztuczka: key } } };
}

/** Sztuczka wpisana ręcznie: sama nazwa, bez flagi (postacie migrowane z Roll20). */
export function namedFeat(label) {
  return { name: label, type: "feat" };
}

/**
 * Podmienia własność (także getter z prototypu) na czas testu.
 * @returns {() => void} Funkcja przywracająca stan pierwotny.
 */
export function stub(target, key, value) {
  const own = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, writable: true, value });
  return () => {
    if (own) Object.defineProperty(target, key, own);
    else delete target[key];
  };
}

/**
 * Zastępuje cały ekwipunek aktora jednym przedmiotem o podanej wadze — najprostszy
 * sposób na przesunięcie realnego (`scratchActor`) aktora między strefami Udźwigu bez
 * ręcznego liczenia progów w każdym teście z osobna.
 * @param {Actor} actor
 * @param {number} kg  0 usuwa cały ekwipunek bez dodawania nowego.
 */
export async function setCarriedWeight(actor, kg) {
  const existing = actor.items.map(i => i.id);
  if (existing.length) await actor.deleteEmbeddedDocuments("Item", existing, { render: false });
  if (kg > 0) {
    await actor.createEmbeddedDocuments("Item", [{
      name: `${SCRATCH_PREFIX} testowy ciężar`, type: "loot",
      system: { weight: { value: kg, units: "kg" }, quantity: 1 }
    }], { render: false });
  }
}

/**
 * Przechwytuje `ui.notifications.warn` — moduł komunikuje przez nie odmowy reguł.
 * @returns {{messages: string[], restore: () => void}}
 */
export function captureWarnings() {
  const messages = [];
  const restore = stub(ui.notifications, "warn", msg => { messages.push(String(msg)); return null; });
  return { messages, restore };
}

/**
 * Czeka na skutek uboczny haka (`createItem` -> `syncWeaponFireModes` leci `void`).
 * @param {() => any} probe  Zwraca wartość prawdziwą, gdy warunek jest spełniony.
 */
export async function waitFor(probe, { timeout = 4000, interval = 50, label = "warunek" } = {}) {
  const deadline = Date.now() + timeout;
  for (;;) {
    const value = probe();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`waitFor: ${label} nie zaszedł w ${timeout} ms`);
    await new Promise(resolve => setTimeout(resolve, interval));
  }
}

/**
 * „Gracz” dla menedżerów awansu otwieranych przez kod pod testem ([Losowa postać], awanse): każdy narysowany krok
 * dostaje pierwsze możliwe wybory (umiejętności, przedmiot, punkty Cech, średnie PW) i [Dalej]/[Zakończ]. Ten sam
 * przebieg co `dev/poligon/lib/advancement.mjs`, skrócony — testy nie importują z `dev/` (nie ma go w wydaniu).
 * @returns {{kroki: string[], stop: () => Promise<void>}}
 */
export function prowadzMenedzery() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const otwarte = () => [...foundry.applications.instances.values()].filter(x => x.constructor.name === "AdvancementManager" && x.rendered);
  const kroki = [];
  let dziala = true;
  const petla = (async () => {
    while (dziala) {
      const mgr = otwarte()[0];
      const flow = mgr?.step?.flow;
      if (!flow || !(flow.element?.isConnected || flow.form?.isConnected)) { await sleep(100); continue; }
      await sleep(200);
      const typ = flow.advancement?.constructor?.name ?? "?";
      const el = mgr.element;
      kroki.push(`${typ.replace("Advancement", "")}:${flow.title ?? ""}`);
      if (typ === "TraitAdvancement") {
        for (let k = 0; k < 12; k++) {
          const sel = mgr.element.querySelector('select[name="added"]');
          const opcje = sel ? [...sel.options].filter(o => o.value && !o.disabled) : [];
          if (!opcje.length) break;
          sel.value = opcje[0].value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          await sleep(200);
        }
      } else if (typ === "ItemChoiceAdvancement") {
        const ile = flow.advancement.configuration.choices?.[flow.level]?.count ?? 1;
        let n = [...el.querySelectorAll("[data-uuid] dnd5e-checkbox")].filter(b => b.checked).length;
        for (const box of el.querySelectorAll("[data-uuid] dnd5e-checkbox")) {
          if (n >= ile) break;
          if (box.checked || box.disabled) continue;
          box.checked = true;
          box.dispatchEvent(new Event("change", { bubbles: true }));
          n++;
          await sleep(150);
        }
      } else if (typ === "AbilityScoreImprovementAdvancement") {
        let punkty = flow.advancement.configuration.points ?? 0;
        for (const li of el.querySelectorAll("li[data-score]")) {
          if (punkty <= 0) break;
          const plus = li.querySelector('button[data-action="increase"]');
          if (plus && !plus.disabled) { plus.click(); punkty--; await sleep(200); }
        }
      } else if (typ === "HitPointsAdvancement") {
        const sr = el.querySelector('dnd5e-checkbox[name="useAverage"]');
        if (sr && !sr.checked) { sr.checked = true; sr.dispatchEvent(new Event("change", { bubbles: true })); await sleep(200); }
      }
      (el.querySelector('button[data-action="complete"]') ?? el.querySelector('button[data-action="next"]'))?.click();
      for (let i = 0; i < 80 && mgr.rendered && mgr.step?.flow === flow; i++) await sleep(100);
    }
  })();
  return { kroki, stop: async () => { dziala = false; await petla; } };
}

/** Aktywności danego typu na przedmiocie (świeżo odczytanym z aktora). */
export function activitiesOfType(item, type) {
  const live = item?.actor?.items?.get(item.id) ?? item;
  return Array.from(live?.system?.activities ?? []).filter(activity => activity.type === type);
}
