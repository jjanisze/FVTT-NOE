/**
 * Neuroshima 5e — plecak-paczka (PLAN_tworzenie_postaci E4b, §7.2, D22–D26).
 *
 * Warstwa 4 (czysty model): slot Plecy, rodzina `backpack` po fladze katalogu, koszt Akcji (D24), „co jest w plecaku”
 * (wszystko spoza lalki; magazynek dzieli los broni; wirtualne i naturalne — nie), drugi plecak zamienia pierwszy.
 * Warstwa 5 (Foundry, MG): zrzucenie jako jedna paczka na Kafelku (scena testowa, nieoglądana), podniesienie bez
 * noszonego plecaka (na Plecy, przepięty magazynek) i z noszonym (zawartość do niego), luzem (D25), odmowa bez żetonu,
 * koszt na linii czatu w walce, wymiana z zawartością i bez, migracja D23 (powtórka i cofnięcie).
 *
 * Sprząta: postacie (`scratchCleanup`), sceny testowe, wiadomości czatu z tej paczki.
 */

import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor, stub } from "./helpers.mjs";
import { __testing as model, SLOT_GROUPS, DOLL_FAMILIES } from "../actors/doll-model.mjs";
import {
  place, drop, takeOff, familyOf, wornBackpack, packContents, looseItems, migratePlecak, slotsOf, BACK_SLOT
} from "../actors/doll.mjs";
import { GROUND_FLAG, pickUp, __testing as ground } from "../actors/ground-items.mjs";
import { przedmiotPlecakaItemData } from "../wkk/config/zawartosc-plecakow.mjs";
import { WEAPON_MAP, buildWeaponItemData } from "../config/weapons-data.mjs";
import { otworzWymiane, dodajDaje, wymiana, zatwierdzWymiane, zamknijWymiane } from "../postoj/wymiana.mjs";

const I = (id, family, slots = [], extra = {}) => ({ id, family, quantity: 1, slots, blocks: [], capacity: {}, ...extra });
const flagi = (f = {}) => ({ [MODULE_ID]: f });

function plecakData(nazwa = "Plecak") {
  const d = przedmiotPlecakaItemData("plecak");
  return { ...d, name: `${SCRATCH_PREFIX} ${nazwa}` };
}

function bronData(id = "b92") {
  const d = buildWeaponItemData(WEAPON_MAP[id]);
  return { ...d, name: `${SCRATCH_PREFIX} ${d.name}` };
}

/** Scena testowa (nieoglądana) z żetonem postaci — ziemia działa na dokumentach, bez płótna. */
async function scenaZZetonem(actor) {
  const levelId = foundry.documents.BaseScene.metadata.defaultLevelId;
  const scena = await Scene.implementation.create({
    name: `${SCRATCH_PREFIX} plecak`, width: 1000, height: 1000, padding: 0, navigation: false,
    grid: { type: CONST.GRID_TYPES.SQUARE, size: 100, distance: 1.5, units: "m" },
    initialLevel: levelId, levels: [{ _id: levelId, name: "Podłoga", elevation: { bottom: 0, top: null } }]
  });
  const [zeton] = await scena.createEmbeddedDocuments("Token", [(await actor.getTokenDocument({ x: 400, y: 400, actorLink: true })).toObject()]);
  return { scena, zeton };
}

const kafelekPlecaka = scena => scena.tiles.find(t => t.getFlag(MODULE_ID, GROUND_FLAG)?.kind === "plecak") ?? null;

export function registerPlecakTests(quench) {
  quench.registerBatch(`${MODULE_ID}.plecak`, context => {
    const { describe, it, expect, after, afterEach } = context;
    const sceny = [];
    const wiadomosci = [];
    const hook = Hooks.on("createChatMessage", m => { if (m.content?.includes(SCRATCH_PREFIX)) wiadomosci.push(m.id); });
    afterEach(async () => {
      while (sceny.length) { const s = sceny.pop(); if (game.scenes.get(s.id)) await s.delete(); }
    });
    after(async () => {
      Hooks.off("createChatMessage", hook);
      const ids = wiadomosci.filter(id => game.messages.has(id));
      if (ids.length && game.user.isGM) await ChatMessage.implementation.deleteDocuments(ids);
      await scratchCleanup();
    });

    /* ================================================================== */
    /*  Warstwa 4 — czysty model                                           */
    /* ================================================================== */

    describe("Model: Plecy i rodzina plecaka", function () {
      it("Plecy: jeden slot noszony; plecak tylko tam — po fladze katalogu, nie po nazwie", function () {
        expect(SLOT_GROUPS.back).to.include({ base: 1, tier: "worn" });
        expect(DOLL_FAMILIES.backpack.groups).to.deep.equal(["back"]);
        expect(model.classifyItem(przedmiotPlecakaItemData("plecak"))).to.equal("backpack");
        expect(model.classifyItem({ name: "Plecak", type: "loot", system: {}, flags: {} }), "nazwa bez flagi").to.equal(null);
        expect(model.classifyItem({ name: "Torba", type: "loot", flags: flagi({ dollSlot: "backpack" }) })).to.equal("backpack");
        const r = model.resolve([I("noz", "meleeWeapon")], { itemId: "noz", to: "back" });
        expect(r.refusal).to.match(/nie pasuje/);
      });

      it("koszt (D24): założenie, zdjęcie, zrzucenie, podniesienie — Akcja; mimowolnie bez kosztu", function () {
        const k = (from, to, extra = {}) => model.moveCost({ from, to }, { family: "backpack", ...extra });
        expect(k("back.0", "ground")).to.include({ kind: "action", actions: 1 });
        expect(k("ground", "back.0")).to.include({ kind: "action", actions: 1 });
        expect(k("pack", "back.0")).to.include({ kind: "action", actions: 1 });
        expect(k("back.0", "ground", { involuntary: true }).kind).to.equal("none");
        expect(model.moveCost({ from: "hand.0", to: "ground" }, { family: "rangedWeapon" }).kind, "broń dalej [I]").to.equal("interaction");
      });

      it("drugi plecak zamienia pierwszy — stary jedzie do środka nowego", function () {
        const r = model.resolve([I("a", "backpack", ["back.0"]), I("b", "backpack")], { itemId: "b", to: "auto" });
        expect(r.moves.map(m => `${m.itemId}:${m.from}>${m.to}`)).to.deep.equal(["b:pack>back.0", "a:back.0>pack"]);
      });

      it("w plecaku: wszystko spoza lalki; magazynek dzieli los broni; wirtualne, naturalne i cechy — nie", function () {
        const it = (id, type, extra = {}) => ({ id, name: id, type, system: { quantity: 1, ...(extra.system ?? {}) }, flags: flagi(extra.f) });
        const items = [
          it("plecak", "loot", { f: { zawartoscPlecaka: "plecak" } }),
          it("wRece", "weapon", { system: { type: { value: "palnaKrotka" } }, f: { loadedMag: "magR" } }),
          it("magR", "consumable"),
          it("wPlecaku", "weapon", { system: { type: { value: "palnaKrotka" } }, f: { loadedMag: "magP" } }),
          it("magP", "consumable"),
          it("leki", "consumable", { system: { quantity: 5 } }),
          it("Bez broni", "weapon", { system: { type: { value: "biala" } } }),
          it("blizniak", "weapon", { f: { dollSlot: "none" } }),
          it("szpony", "weapon", { system: { type: { value: "natural" } } }),
          it("Twardziel", "feat")
        ];
        const doll = [I("plecak", "backpack", ["back.0"]), I("wRece", "rangedWeapon", ["hand.0"]), I("wPlecaku", "rangedWeapon"),
          I("leki", "belt", ["belt.0", "belt.1"], { quantity: 5 })];
        expect(model.wornBackpackOf(doll)).to.equal("plecak");
        expect(model.packContentsOf(items, doll)).to.deep.equal([
          { id: "wPlecaku", count: 1 }, { id: "magP", count: 1 }, { id: "leki", count: 3 }
        ]);
      });
    });

    /* ================================================================== */
    /*  Warstwa 5 — Foundry (MG)                                           */
    /* ================================================================== */

    describe("Ziemia: zrzucenie i podniesienie plecaka", function () {
      /** Postać: plecak na Plecach, B92 w ręce z magazynkiem, drugi B92 z magazynkiem w plecaku, 5 leków (2 na pasie), 20 naboi. */
      async function postac(nazwa) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        const [plecak] = await pc.createEmbeddedDocuments("Item", [plecakData()]);
        await place(pc, plecak, "back", { quiet: true, sound: false });
        const docs = await pc.createEmbeddedDocuments("Item", [
          { ...bronData(), name: `${SCRATCH_PREFIX} B92 ręka` },
          { ...bronData(), name: `${SCRATCH_PREFIX} B92 plecak` },
          { name: `${SCRATCH_PREFIX} mag ręka`, type: "consumable", system: { quantity: 1 } },
          { name: `${SCRATCH_PREFIX} mag plecak`, type: "consumable", system: { quantity: 1 } },
          { name: `${SCRATCH_PREFIX} leki`, type: "consumable", system: { quantity: 5, type: { value: "lekarstwo" } } },
          { name: `${SCRATCH_PREFIX} naboje`, type: "consumable", system: { quantity: 20, type: { value: "ammo" } } }
        ]);
        const po = n => docs.find(d => d.name === `${SCRATCH_PREFIX} ${n}`);
        await po("B92 ręka").setFlag(MODULE_ID, "loadedMag", po("mag ręka").id);
        await po("B92 plecak").setFlag(MODULE_ID, "loadedMag", po("mag plecak").id);
        await place(pc, po("B92 ręka"), "hand.0", { quiet: true, sound: false });
        await place(pc, po("leki"), "belt", { quiet: true, sound: false });
        await place(pc, pc.items.get(po("leki").id), "belt", { quiet: true, sound: false, from: "pack" });
        return { pc, plecak: pc.items.get(plecak.id), po: n => pc.items.get(po(n)?.id) ?? null };
      }

      it("zrzucenie: jedna paczka z całą zawartością; zostaje to, co na lalce", async function () {
        this.timeout(30000);
        const { pc, plecak, po } = await postac("zrzuca");
        expect(wornBackpack(pc)?.id).to.equal(plecak.id);
        expect(slotsOf(po("leki")), "2 leki na pasie").to.have.length(2);
        const wPlecaku = packContents(pc, { without: [plecak.id] }).map(e => `${e.item.name.replace(`${SCRATCH_PREFIX} `, "")}×${e.count}`).sort();
        expect(wPlecaku).to.deep.equal(["B92 plecak×1", "leki×3", "mag plecak×1", "naboje×20"]);
        const { scena, zeton } = await scenaZZetonem(pc);
        sceny.push(scena);
        expect(await drop(pc, plecak, { from: BACK_SLOT, at: zeton })).to.equal(true);
        await waitFor(() => kafelekPlecaka(scena), { label: "Kafelek z plecakiem" });
        const flag = kafelekPlecaka(scena).getFlag(MODULE_ID, GROUND_FLAG);
        expect(flag.items).to.have.length(5);
        expect(flag.items[0].data.flags[MODULE_ID].zawartoscPlecaka).to.equal("plecak");
        expect(flag.links, "magazynek przy broni z plecaka").to.have.length(1);
        await waitFor(() => !pc.items.has(plecak.id), { label: "plecak zszedł z postaci" });
        expect(po("B92 plecak")).to.equal(null);
        expect(po("naboje")).to.equal(null);
        expect(po("B92 ręka"), "broń w ręce zostaje").to.exist;
        expect(po("mag ręka"), "jej magazynek też").to.exist;
        expect(po("leki").system.quantity, "na pasie 2").to.equal(2);
        expect(slotsOf(po("leki"))).to.have.length(2);
        expect(looseItems(pc), "bez plecaka nic nie zostało luzem").to.have.length(0);
      });

      it("podniesienie bez noszonego plecaka: na Plecy, zawartość wraca, magazynek przepięty", async function () {
        this.timeout(30000);
        const { pc, plecak } = await postac("podnosi");
        const { scena, zeton } = await scenaZZetonem(pc);
        sceny.push(scena);
        await drop(pc, plecak, { from: BACK_SLOT, at: zeton });
        await waitFor(() => kafelekPlecaka(scena) && !pc.items.has(plecak.id), { label: "plecak na ziemi" });
        const tile = kafelekPlecaka(scena);
        expect(await pickUp(pc, tile.id, { scene: scena })).to.equal(true);
        await waitFor(() => !scena.tiles.has(tile.id) && wornBackpack(pc), { label: "plecak z powrotem na Plecach" });
        const bron = pc.items.find(i => i.name === `${SCRATCH_PREFIX} B92 plecak`);
        const mag = pc.items.find(i => i.name === `${SCRATCH_PREFIX} mag plecak`);
        expect(bron.getFlag(MODULE_ID, "loadedMag"), "nowy id magazynka").to.equal(mag.id);
        expect(pc.items.find(i => i.name === `${SCRATCH_PREFIX} naboje`).system.quantity).to.equal(20);
        const leki = pc.items.filter(i => i.name === `${SCRATCH_PREFIX} leki`).map(i => i.system.quantity).sort();
        expect(leki, "pas zostaje, z plecaka osobny stos").to.deep.equal([2, 3]);
      });

      it("podniesienie z noszonym plecakiem: zawartość do niego, podniesiony — zwykły przedmiot", async function () {
        this.timeout(30000);
        const { pc, plecak } = await postac("gubi");
        const kolega = await scratchActor({ name: `${SCRATCH_PREFIX} znalazca` });
        const [jego] = await kolega.createEmbeddedDocuments("Item", [plecakData("Plecak kolegi")]);
        await place(kolega, jego, "back", { quiet: true, sound: false });
        const { scena, zeton } = await scenaZZetonem(pc);
        sceny.push(scena);
        await drop(pc, plecak, { from: BACK_SLOT, at: zeton });
        await waitFor(() => kafelekPlecaka(scena), { label: "plecak na ziemi" });
        await pickUp(kolega, kafelekPlecaka(scena).id, { scene: scena });
        await waitFor(() => kolega.items.size >= 6, { label: "paczka u kolegi" });
        expect(wornBackpack(kolega)?.id, "jego plecak dalej na Plecach").to.equal(jego.id);
        const podniesiony = kolega.items.find(i => i.name === `${SCRATCH_PREFIX} Plecak`);
        expect(slotsOf(podniesiony), "podniesiony bez slotu").to.have.length(0);
        expect(packContents(kolega, { without: [jego.id] }).length).to.equal(5);
      });

      it("bez żetonu na oglądanej scenie zdjęcie plecaka odmawia — plecak zostaje", async function () {
        this.timeout(15000);
        const { pc, plecak } = await postac("bez zetonu");
        expect(await takeOff(pc, plecak, { quiet: true })).to.equal(false);
        expect(wornBackpack(pc)?.id).to.equal(plecak.id);
      });

      it("w walce: linia czatu z kosztem Akcji", async function () {
        this.timeout(30000);
        const { pc, plecak } = await postac("w walce");
        const { scena, zeton } = await scenaZZetonem(pc);
        sceny.push(scena);
        // `actor.inCombat` czyta walkę oglądanej sceny — scena testowa nie jest oglądana (helpers: atrapa, nie walka).
        const cofnij = stub(pc, "inCombat", true);
        try {
          const przed = new Set(game.messages.map(m => m.id));
          await drop(pc, plecak, { from: BACK_SLOT, at: zeton });
          await waitFor(() => kafelekPlecaka(scena), { label: "plecak na ziemi" });
          const nowe = game.messages.filter(m => !przed.has(m.id));
          wiadomosci.push(...nowe.map(m => m.id));
          const linia = nowe.flatMap(m => m.getFlag(MODULE_ID, "dollMoves") ?? []).find(l => l.item === plecak.name);
          expect(linia, "linia ruchu").to.exist;
          expect(linia).to.include({ from: "plecy", to: "ziemia", cost: "Akcja" });
          expect(nowe.some(m => /zrzuca plecak/.test(m.content)), "wiadomość o paczce").to.equal(true);
        } finally {
          cofnij();
        }
      });
    });

    describe("Luzem, wymiana, migracja", function () {
      it("luzem (D25): bez plecaka rzeczy zostają i liczą się; po założeniu — w plecaku", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} luzem` });
        await pc.createEmbeddedDocuments("Item", [plecakData(),
          { name: `${SCRATCH_PREFIX} lina`, type: "loot", system: { quantity: 1, weight: { value: 2, units: "kg" } } }]);
        const plecak = pc.items.find(i => i.name === `${SCRATCH_PREFIX} Plecak`);
        expect(looseItems(pc).map(e => e.item.name)).to.have.members([`${SCRATCH_PREFIX} Plecak`, `${SCRATCH_PREFIX} lina`]);
        await place(pc, pc.items.get(plecak.id), "back", { quiet: true, sound: false });
        expect(looseItems(pc)).to.have.length(0);
        expect(packContents(pc, { without: [plecak.id] }).map(e => e.item.name)).to.deep.equal([`${SCRATCH_PREFIX} lina`]);
      });

      it("wymiana: razem — każda rzecz osobną pozycją, pas zostaje; sam plecak — zawartość luzem", async function () {
        if (!game.user.isGM) this.skip();
        this.timeout(30000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} handel plecak` });
        await pc.createEmbeddedDocuments("Item", [plecakData(),
          { name: `${SCRATCH_PREFIX} leki`, type: "consumable", system: { quantity: 4, type: { value: "lekarstwo" } } },
          { name: `${SCRATCH_PREFIX} lina`, type: "loot", system: { quantity: 1 } }]);
        const po = n => pc.items.find(i => i.name === `${SCRATCH_PREFIX} ${n}`);
        await place(pc, po("Plecak"), "back", { quiet: true, sound: false });
        await place(pc, po("leki"), "belt", { quiet: true, sound: false });
        try {
          await otworzWymiane(pc, null);
          await dodajDaje(pc, po("Plecak"), null, { zPlecakiem: true });
          const daje = wymiana(pc).daje.map(d => `${fromUuidSync(d.uuid).name.replace(`${SCRATCH_PREFIX} `, "")}×${d.ilosc}`).sort();
          expect(daje).to.deep.equal(["Plecak×1", "leki×3", "lina×1"]);
          await zatwierdzWymiane(pc);
          expect(po("Plecak")).to.equal(undefined);
          expect(po("lina")).to.equal(undefined);
          expect(po("leki").system.quantity, "z pasa nic nie zeszło").to.equal(1);
          expect(slotsOf(po("leki"))).to.have.length(1);

          await pc.createEmbeddedDocuments("Item", [plecakData("Plecak 2"),
            { name: `${SCRATCH_PREFIX} koc`, type: "loot", system: { quantity: 1 } }]);
          const drugi = po("Plecak 2");
          await place(pc, pc.items.get(drugi.id), "back", { quiet: true, sound: false });
          await otworzWymiane(pc, null);
          await dodajDaje(pc, pc.items.get(drugi.id));
          expect(wymiana(pc).daje).to.have.length(1);
          await zatwierdzWymiane(pc);
          expect(po("koc"), "koc zostaje").to.exist;
          expect(looseItems(pc).map(e => e.item.name)).to.include(`${SCRATCH_PREFIX} koc`);
        } finally {
          if (wymiana(pc)) await zamknijWymiane(pc);
          const nowe = game.messages.filter(m => m.content?.includes(pc.name)).map(m => m.id);
          wiadomosci.push(...nowe);
        }
      });

      it("migracja (D23): plecak na Plecy bez ruszania rzeczy; drugi przebieg nic; cofnięcie", async function () {
        if (!game.user.isGM) this.skip();
        this.timeout(30000);
        const bez = await scratchActor({ name: `${SCRATCH_PREFIX} migracja bez` });
        await bez.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} lina`, type: "loot", system: { quantity: 1 } }]);
        const zZestawu = await scratchActor({ name: `${SCRATCH_PREFIX} migracja zestaw` });
        const [jego] = await zZestawu.createEmbeddedDocuments("Item", [plecakData()]);
        // Roll20: „Plecak turysty” jako jeden `loot` z wagą całego zestawu — przejęty, nie dublowany.
        const zRoll20 = await scratchActor({ name: `${SCRATCH_PREFIX} migracja roll20` });
        const [stary] = await zRoll20.createEmbeddedDocuments("Item", [{ name: "Plecak turysty", type: "loot", system: { quantity: 1, weight: { value: 5, units: "kg" } } }]);
        const grupa = [bez, zZestawu, zRoll20];
        const podglad = await migratePlecak({ actors: grupa });
        expect(podglad.map(r => r.zmiana)).to.deep.equal(["nowy Plecak → Plecy", `${jego.name} z ekwipunku → Plecy`, "Plecak turysty (Roll20) → Plecy"]);
        expect(wornBackpack(bez), "podgląd niczego nie zapisuje").to.equal(null);
        await migratePlecak({ actors: grupa, commit: true });
        expect(wornBackpack(bez)?.flags[MODULE_ID].zawartoscPlecaka).to.equal("plecak");
        expect(wornBackpack(zZestawu)?.id).to.equal(jego.id);
        expect(wornBackpack(zRoll20)?.id, "stary plecak na Plecach").to.equal(stary.id);
        expect(zRoll20.items.size, "bez drugiego plecaka").to.equal(1);
        expect(slotsOf(bez.items.find(i => i.name === `${SCRATCH_PREFIX} lina`))).to.have.length(0);
        expect(await migratePlecak({ actors: grupa }), "drugi przebieg").to.have.length(0);
        await migratePlecak({ actors: grupa, undo: true, commit: true });
        expect(wornBackpack(bez)).to.equal(null);
        expect(wornBackpack(zZestawu)?.id, "własny plecak zostaje").to.equal(jego.id);
        expect(bez.items.filter(i => familyOf(i) === "backpack"), "plecak z migracji usunięty").to.have.length(0);
        expect(bez.items.find(i => i.name === `${SCRATCH_PREFIX} lina`), "rzeczy nietknięte").to.exist;
        const poCofnieciu = zRoll20.items.get(stary.id);
        expect(poCofnieciu, "stary plecak został").to.exist;
        expect(familyOf(poCofnieciu), "znów zwykły przedmiot").to.not.equal("backpack");
        expect(slotsOf(poCofnieciu)).to.have.length(0);
      });
    });
  });
}
