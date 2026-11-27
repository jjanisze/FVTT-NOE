/**
 * Neuroshima 5e — okno „Tworzenie postaci” (actors/tworzenie-postaci.mjs, PLAN_tworzenie_postaci E1).
 *
 * Warstwa 5 (Foundry, bez kliknięć gracza): okno otwiera się na czystej postaci i zakłada stan, szyna ma osiem kroków
 * z powodem blokady, krok Klasa — sześć kart z Podsumowania klas; menedżer awansu klasy otwiera się z okna, a jego
 * zamknięcie bez zakończenia nie zostawia klasy ani zrobionego kroku; klasa dodana na karcie robi krok i pokazuje
 * pigułki w nagłówku; „Zrobione na karcie” przesuwa krok; MG widzi stopkę z poziomem startowym.
 *
 * Sprząta: postacie testowe (`scratchCleanup`), okna i menedżery.
 */

import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor } from "./helpers.mjs";
import {
  otworzTworzenie, stanTworzenia, krokiPostaci, pigulkiPotrzebne, FLAG_TWORZENIE, __testing as T
} from "../actors/tworzenie-postaci.mjs";
import { CLASS_IDS } from "../config/classes-data.mjs";

const okno = actor => foundry.applications.instances.get(`neuro-tworzenie-${actor.id}`);

export function registerTworzenieOknoTests(quench) {
  quench.registerBatch(`${MODULE_ID}.tworzenie-okno`, context => {
    const { describe, it, after, afterEach, expect } = context;
    const otwarte = [];
    afterEach(async () => {
      while (otwarte.length) await otwarte.pop()?.close?.();
    });
    after(scratchCleanup);

    describe("Okno i stan", function () {
      it("czysta postać: okno zakłada stan, osiem kroków, Klasa bieżąca, reszta z powodem", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie okno` });
        expect(stanTworzenia(pc), "przed otwarciem").to.equal(null);
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        expect(stanTworzenia(pc)).to.include({ krok: "klasa", zakonczono: false });
        const el = app.element;
        expect(el.classList.contains("noe"), "zakres M9").to.equal(true);
        const kroki = el.querySelectorAll(".neuro-tw__krok");
        expect(kroki).to.have.length(8);
        expect(kroki[0].classList.contains("is-active")).to.equal(true);
        expect(kroki[1].classList.contains("is-zablokowany")).to.equal(true);
        expect(kroki[1].dataset.tooltip).to.equal("Najpierw: 1. Klasa");
        const karty = el.querySelectorAll(".neuro-tw-klasa");
        expect([...karty].map(k => k.dataset.klasa)).to.deep.equal(CLASS_IDS);
        for (const k of karty) {
          const b = k.querySelector("[data-action=wybierzKlase]");
          expect(b, k.dataset.klasa).to.exist;
          expect(b.disabled, k.dataset.klasa).to.equal(false);
          expect(k.querySelectorAll("dt")).to.have.length(T.wierszeKlasy(k.dataset.klasa).length);
        }
        expect(el.querySelector("[data-action=losujKlase]")?.disabled).to.equal(false);
        if (game.user.isGM) expect(el.querySelector(".neuro-tw__mg"), "stopka MG").to.exist;
      });

      it("zablokowany krok da się obejrzeć: powód w nagłówku, bez [Zrobione]", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie podgląd` });
        await otworzTworzenie(pc, { krok: "sprzet" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        expect(app.element.querySelector(".neuro-tw__powod")?.textContent).to.contain("Najpierw: 1. Klasa");
        expect(app.element.querySelector("[data-action=zrobioneNaKarcie]")?.disabled).to.equal(true);
      });
    });

    describe("Krok Klasa", function () {
      it("menedżer awansu z okna; zamknięty bez zakończenia — bez klasy i bez zrobionego kroku", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie menedżer` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        await app._uruchomKlase("brutal");
        await waitFor(() => app.menedzer?.rendered, { label: "menedżer awansu otwarty" });
        const manager = app.menedzer;
        await waitFor(() => app.element.querySelector("[data-action=wybierzKlase]")?.disabled === true, { label: "przyciski zablokowane w trakcie" });
        await manager.close({ skipConfirmation: true }); // dnd5e pyta „na pewno?” bez tej opcji
        await waitFor(() => app.menedzer === null, { label: "okno wie o zamknięciu" });
        expect(pc.itemTypes.class).to.have.length(0);
        expect(krokiPostaci(pc)[0].zrobiony).to.equal(false);
        await waitFor(() => app.element.querySelector("[data-action=wybierzKlase]")?.disabled === false, { label: "przyciski odblokowane" });
      });

      it("klasa dodana na karcie: krok zrobiony, Cechy bieżące, pigułki w nagłówku karty", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie klasa` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "brutal", levels: 1 } }]);
        await waitFor(() => app.element.querySelector(".neuro-tw-klasa.is-wybrana"), { label: "karta wybranej klasy" });
        const kroki = krokiPostaci(pc);
        expect(kroki[0].zrobiony).to.equal(true);
        expect(kroki[1].biezacy).to.equal(true);
        expect(app.element.querySelector(".neuro-tw-klasa.is-wybrana [data-action=zmienKlase]"), "[Zmień klasę] na 1. poziomie").to.exist;
        expect(pigulkiPotrzebne(pc)).to.equal(true);
        await pc.sheet.render(true);
        otwarte.push(pc.sheet);
        await waitFor(() => pc.sheet.element?.querySelector("[data-neuro-tworzenie-pigulki]"), { label: "pigułki w nagłówku" });
        expect(pc.sheet.element.querySelectorAll(".neuro-tw-pigulki__krok")).to.have.length(8);
      });

      it("[Zmień klasę]: menedżer z samymi krokami automatycznymi zamyka się bez okna — krok i tak wraca", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie zmiana klasy` });
        const pack = game.packs.get(`${MODULE_ID}.klasy`);
        const wpis = (await pack.getIndex({ fields: ["system.identifier"] })).find(e => e.system?.identifier === "zwiadowca");
        await pc.createEmbeddedDocuments("Item", [game.items.fromCompendium(await pack.getDocument(wpis._id))]);
        await otworzTworzenie(pc, { krok: "klasa" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && krokiPostaci(pc)[0].zrobiony, { label: "klasa zrobiona" });
        await app._cofnijKlase();
        await waitFor(() => pc.itemTypes.class.length === 0, { label: "klasa cofnięta" });
        await waitFor(() => app.menedzer === null, { label: "okno wie o końcu menedżera" });
        expect(krokiPostaci(pc)[0].zrobiony).to.equal(false);
        expect(stanTworzenia(pc).zrobione).to.not.include("klasa");
        await waitFor(() => app.element.querySelector("[data-action=wybierzKlase]")?.disabled === false, { label: "wybór klasy znów dostępny" });
      });

      it("„Zrobione na karcie” przesuwa krok; [Ponów] go cofa", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie ręcznie` });
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "spec", levels: 1 } }]);
        await otworzTworzenie(pc, { krok: "cechy" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        app.element.querySelector("[data-action=zrobioneNaKarcie][data-krok=cechy]").click();
        await waitFor(() => stanTworzenia(pc)?.zrobione.includes("cechy"), { label: "krok Cechy zrobiony" });
        expect(stanTworzenia(pc).krok).to.equal("pochodzenie");
        app.widok = "cechy";
        await app.render();
        app.element.querySelector("[data-action=ponow][data-krok=cechy]").click();
        await waitFor(() => !stanTworzenia(pc)?.zrobione.includes("cechy"), { label: "krok Cechy cofnięty" });
      });
    });

    describe("Kto widzi", function () {
      it("pigułki tylko w trakcie tworzenia, z klasą; zatwierdzone albo bez flagi — nie", async function () {
        this.timeout(10000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie pigułki` });
        expect(pigulkiPotrzebne(pc), "bez flagi").to.equal(false);
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "zwiadowca", levels: 1 } }]);
        expect(pigulkiPotrzebne(pc), "z klasą, bez flagi (postać spoza okna)").to.equal(false);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { zrobione: [], krok: "cechy" });
        expect(pigulkiPotrzebne(pc), "w trakcie").to.equal(true);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { zakonczono: true });
        expect(pigulkiPotrzebne(pc), "zatwierdzone").to.equal(false);
      });
    });
  });
}
