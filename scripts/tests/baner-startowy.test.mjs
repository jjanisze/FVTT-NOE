/**
 * Neuroshima 5e — baner „Ta postać nie ma jeszcze klasy” (actors/baner-startowy.mjs).
 *
 * Uwaga MG z przeglądu (2026-11-25, `proba:kreator/awans`): nowa, pusta postać nie mówiła graczowi, że tworzenie
 * zaczyna się od klasy. Sprawdzamy to, co widzi właściciel karty: kiedy baner jest, kiedy go nie ma i że sam znika
 * po upuszczeniu klasy.
 */

import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor } from "./helpers.mjs";
import { banerStartowyPotrzebny } from "../actors/baner-startowy.mjs";
import { RODZAJE } from "../config/towarzysze-data.mjs";

const BANER = "[data-neuro-baner-startowy]";

export function registerBanerStartowyTests(quench) {
  quench.registerBatch(`${MODULE_ID}.baner-startowy`, context => {
    const { describe, it, after, expect } = context;
    after(scratchCleanup);

    describe("Kto dostaje baner", function () {
      it("czysta postać gracza tak; z klasą, towarzysz, inny typ aktora i ukryta przez MG — nie", async function () {
        this.timeout(10000);
        const pc = await scratchActor();
        expect(banerStartowyPotrzebny(pc), "czysta postać").to.equal(true);

        await pc.setFlag(MODULE_ID, "banerStartowyUkryty", true);
        expect(banerStartowyPotrzebny(pc), "ukryty przez MG").to.equal(false);
        await pc.unsetFlag(MODULE_ID, "banerStartowyUkryty");
        expect(banerStartowyPotrzebny(pc), "po cofnięciu ukrycia").to.equal(true);

        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "test-klasa" } }]);
        expect(banerStartowyPotrzebny(pc), "z klasą").to.equal(false);

        const npc = await scratchActor({ name: `${SCRATCH_PREFIX} potwór`, type: "npc" });
        expect(banerStartowyPotrzebny(npc), "NPC").to.equal(false);

        // Towarzysz bywa aktorem typu `character` (ludzki towarzysz kończy własny kreator) — baner mu nie podpowiada klasy.
        const [rodzaj] = Object.entries(RODZAJE).find(([, r]) => r.typAktora === "character") ?? [Object.keys(RODZAJE)[0]];
        const companion = await scratchActor({ name: `${SCRATCH_PREFIX} towarzysz`, flags: { [MODULE_ID]: { towarzysz: { rodzaj } } } });
        expect(companion.type, "towarzysz jako character").to.equal("character");
        expect(banerStartowyPotrzebny(companion), "towarzysz").to.equal(false);
        expect(banerStartowyPotrzebny(null), "brak aktora").to.equal(false);
      });
    });

    describe("Baner na karcie", function () {
      it("jest raz nad treścią karty, a po dodaniu klasy znika bez ponownego otwierania", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} Baner` });
        await pc.sheet.render({ force: true });
        try {
          await waitFor(() => pc.sheet.rendered && pc.sheet.element?.querySelector(BANER), { label: "baner na czystej karcie" });
          const el = pc.sheet.element;
          expect(el.querySelectorAll(BANER).length, "dokładnie jeden").to.equal(1);
          // Kolejne przerysowania karty (hooków jest kilka) nie mnożą banera.
          await pc.sheet.render({ force: true });
          await waitFor(() => pc.sheet.rendered, { label: "ponowne przerysowanie" });
          expect(el.querySelectorAll(BANER).length, "po przerysowaniu").to.equal(1);

          const banner = el.querySelector(BANER);
          // Grafika nagłówka karty (`.noe-banner::before`) bywa pozycjonowana — statyczny sąsiad wylądowałby pod nim i zblakł.
          expect(getComputedStyle(banner).position, "nad grafiką nagłówka").to.not.equal("static");
          expect(banner.querySelector("[data-baner-akcja=stworz]"), "przycisk okna Tworzenie postaci").to.exist;
          expect(banner.textContent).to.contain("nie ma jeszcze klasy");

          await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "test-klasa" } }]);
          await waitFor(() => !pc.sheet.element?.querySelector(BANER), { label: "znikniecie banera po dodaniu klasy" });
        } finally { await pc.sheet.close(); }
      });

      it("MG widzi przycisk „Ukryj”; ukrycie zdejmuje baner tej jednej postaci", async function () {
        this.timeout(15000);
        expect(game.user.isGM, "test wymaga MG").to.equal(true);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} Baner ukryty` });
        await pc.sheet.render({ force: true });
        try {
          const banner = await waitFor(() => pc.sheet.element?.querySelector(BANER), { label: "baner" });
          const hide = banner.querySelector("[data-baner-akcja=ukryj]");
          expect(hide, "przycisk Ukryj dla MG").to.exist;
          hide.click();
          await waitFor(() => !pc.sheet.element?.querySelector(BANER), { label: "baner zdjęty po Ukryj" });
          expect(pc.getFlag(MODULE_ID, "banerStartowyUkryty")).to.equal(true);
        } finally { await pc.sheet.close(); }
      });
    });
  });
}
