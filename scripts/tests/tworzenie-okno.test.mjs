/**
 * Neuroshima 5e — okno „Tworzenie postaci” (actors/tworzenie-postaci.mjs, PLAN_tworzenie_postaci E1).
 *
 * Warstwa 5 (Foundry, bez kliknięć gracza): okno otwiera się na czystej postaci i zakłada stan, szyna ma osiem kroków
 * z powodem blokady, krok Klasa — sześć kart z Podsumowania klas; menedżer awansu klasy otwiera się z okna, a jego
 * zamknięcie bez zakończenia nie zostawia klasy ani zrobionego kroku; klasa dodana na karcie robi krok i pokazuje
 * pigułki w nagłówku; „Zrobione na karcie” przesuwa krok; MG widzi stopkę z poziomem startowym.
 * E2: krok Cechy (limit 18 w danych, zestaw pod klasę z zamianą, zakup, wymaganie klasy blokuje zapis, ponowienie po
 * Pochodzeniu przelicza z księgi) i krok Pochodzenie (12 kart, tło z karty czeka na [Dalej], zachowanie do Cech
 * charakteru, menedżer tła z ostrzeżeniem o przepadającym +1 i [Losuj k6], cofnięcie zdejmuje premię i wpisy księgi).
 * E3: krok Sztuczka albo gamble (lista z wymaganiami i filtrem, 50 gambli, Sztuczka bez awansu, D7 — MG mimo braków,
 * Ćwiczenie czyni mistrza przez okno awansu z limitem 18) i E3b (noszone z Oporządzenia, wyszarzanie w kroku wyboru
 * Sztuczki w awansie — gracz/MG, wymaganie drugiej klasy).
 * E8 (D31): menedżer awansu w treści kroku (bez ramki, przeżywa przerysowanie okna), stopka [Wstecz]/[Dalej] z
 * przyciskami kroku, pytania kartą w oknie ([Przerwij], krok z szyny, [X], „Niedokończony wybór”, [Zatwierdź]).
 *
 * Sprząta: postacie testowe (`scratchCleanup`), okna i menedżery.
 */

import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor, stub, prowadzMenedzery } from "./helpers.mjs";
import {
  otworzTworzenie, stanTworzenia, krokiPostaci, pigulkiPotrzebne, FLAG_TWORZENIE, __testing as T
} from "../actors/tworzenie-postaci.mjs";
import { CLASS_IDS } from "../config/classes-data.mjs";
import { CECHY, GOTOWE_CECHY, ZESTAWY_CECH } from "../config/tworzenie-data.mjs";
import { rozpocznijTworzenie } from "../actors/tworzenie-stan.mjs";
import { POCHODZENIA, ZACHOWANIA, abilitiesOf } from "../config/pochodzenia-data.mjs";
import * as TC from "../actors/tworzenie-cechy.mjs";
import * as TP from "../actors/tworzenie-pochodzenie.mjs";
import * as TS from "../actors/tworzenie-sztuczka.mjs";
import * as WP from "../actors/wymagania-postaci.mjs";
import * as TE from "../actors/tworzenie-sprzet.mjs";
import * as TW from "../actors/tworzenie-wyglad.mjs";
import * as TH from "../actors/tworzenie-choroba.mjs";
import * as TPS from "../actors/tworzenie-podsumowanie.mjs";
import * as PY from "../actors/tworzenie-pytanie.mjs";
import * as FU from "../actors/fuksy.mjs";
import * as PW from "../actors/pw.mjs";
import { getChoroby, getFobie } from "../actors/health-panel.mjs";
import { SZTUCZKI } from "../config/sztuczki-data.mjs";
import { CLASSES } from "../config/classes-data.mjs";
import { AMMO_CALIBERS } from "../config/ammo-data.mjs";
import { KSIAZKI } from "../config/ksiazki-data.mjs";
import { katalogSklepu, wpisSklepu } from "../config/sklep-startowy.mjs";
import { ADDON_DEFS } from "../config/addons-data.mjs";
import { ZESTAWY_KLAS } from "../config/zestawy-data.mjs";
import { resztaNaAmunicje, fuksyStartowe } from "../config/tworzenie-rules.mjs";
import { kolorNeuroshimy, isKobaltEnabled } from "../config/settings.mjs";
import { wornBackpack } from "../actors/doll.mjs";
import * as TL from "../actors/tworzenie-losowa.mjs";
import { POCHODZENIA as POCH } from "../config/pochodzenia-data.mjs";

const okno = actor => foundry.applications.instances.get(`neuro-tworzenie-${actor.id}`);
const ZESTAWY_KLAS_BRUTAL_PROWIANT = 3; // Plecak turysty Brutala: 3 kg prowiantu (s. 67)

export function registerTworzenieOknoTests(quench) {
  quench.registerBatch(`${MODULE_ID}.tworzenie-okno`, context => {
    const { describe, it, after, afterEach, expect } = context;
    const otwarte = [];
    afterEach(async function () {
      // Rdzeń czeka na koniec animacji zamknięcia do 1 s na okno (bez animacji — pełną sekundę).
      this.timeout(10000);
      while (otwarte.length) await otwarte.pop()?.close?.();
    });
    after(scratchCleanup);

    /** Pytanie w oknie tworzenia (D31) i odpowiedź na nie przyciskiem `odp`. */
    const pytanie = app => app.element?.querySelector("[data-neuro-tw-pytanie]") ?? null;
    async function odpowiedz(app, odp, tytul = null) {
      await waitFor(() => pytanie(app) && (!tytul || pytanie(app).dataset.neuroTwPytanie.startsWith(tytul)), { label: `pytanie w oknie ${tytul ?? ""}` });
      pytanie(app).querySelector(`[data-neuro-tw-odpowiedz="${odp}"]`).click();
      await waitFor(() => !pytanie(app), { label: "pytanie zamknięte" });
    }
    /** Okno dialogu o tym tytule (inne partie potrafią zostawić swoje — liczy się tylko to pytanie). */
    const dialogV2Otwarty = tytul => [...foundry.applications.instances.values()].some(a => a.rendered && a.constructor.name === "DialogV2" && String(a.title).startsWith(tytul));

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
          // + „Na 1. poziomie” (zdolności z podglądem, Uwaga MG 2026-11-29).
          expect(k.querySelectorAll("dt")).to.have.length(T.wierszeKlasy(k.dataset.klasa).length + 1);
        }
        expect(el.querySelector("[data-action=losujKlase]")?.disabled).to.equal(false);
        if (game.user.isGM) expect(el.querySelector(".neuro-tw__mg"), "stopka MG").to.exist;
      });

      it("zablokowany krok da się obejrzeć: powód w nagłówku, [Zatwierdź] wyłączony", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie podgląd` });
        await otworzTworzenie(pc, { krok: "podsumowanie" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        expect(app.element.querySelector(".neuro-tw__powod")?.textContent).to.contain("Najpierw: 1. Klasa");
        expect(app.element.querySelector("[data-action=zatwierdzTworzenie]")?.disabled).to.equal(true);
        expect(app.element.querySelectorAll("[data-neuro-tw-brakujace] [data-action=krok]")).to.have.length(7);
      });
    });

    describe("Krok Klasa", function () {
      // Uwaga MG 2026-11-29: Sztuczki, zdolności klas i Pochodzeń bez opisu — gracz nie wiedział, co wybiera.
      it("opis zdolności: klasy (na 1. poziomie), Pochodzenia i Sztuczki — karta w dymku, klik otwiera okno przedmiotu", async function () {
        this.timeout(30000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie opisy` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector("[data-neuro-tw-zdolnosci-klasy]"), { label: "karty klas" });
        const bezOpisu = sel => [...app.element.querySelectorAll(sel)].filter(b => !b.dataset.neuroPodgladUuid?.startsWith("Compendium.")).map(b => b.textContent.trim());
        for (const id of CLASS_IDS) {
          const przyciski = app.element.querySelectorAll(`[data-klasa="${id}"] [data-neuro-tw-zdolnosci-klasy] button.neuro-podglad`);
          expect(przyciski.length, `${id}: zdolności 1. poziomu`).to.equal(CLASSES[id].levels[1].filter(f => !f.startsWith("@")).length);
        }
        expect(bezOpisu("[data-neuro-tw-zdolnosci-klasy] button.neuro-podglad"), "każda zdolność z kompendium").to.have.length(0);
        const berserk = [...app.element.querySelectorAll("[data-klasa=brutal] button.neuro-podglad")].find(b => b.textContent.includes("Berserk"));
        berserk.dispatchEvent(new PointerEvent("pointerenter"));
        await waitFor(() => berserk.dataset.tooltipHtml, { label: "dymek Berserka" });
        expect(berserk.dataset.tooltipHtml, "pełny opis z podręcznika").to.contain("W Akcji Bonusowej możesz wpaść w Berserk");
        const okna = () => [...foundry.applications.instances.values()].filter(a => a.rendered && a.document?.uuid === berserk.dataset.neuroPodgladUuid);
        berserk.click();
        await waitFor(() => okna().length === 1, { label: "okno Berserka" });
        await okna()[0].close();
        // Pochodzenie: trzy zdolności każdego z 12; Sztuczki: wszystkie 53.
        app.widok = "pochodzenie";
        await app.render();
        await waitFor(() => app.element.querySelector(".neuro-tw-poch__zdolnosci button.neuro-podglad"), { label: "karty Pochodzeń" });
        expect(app.element.querySelectorAll(".neuro-tw-poch__zdolnosci button.neuro-podglad")).to.have.length(36);
        expect(bezOpisu(".neuro-tw-poch__zdolnosci button.neuro-podglad")).to.have.length(0);
        app.widok = "sztuczka";
        await app.render();
        await waitFor(() => app.element.querySelector(".neuro-tw-szt__nazwa button.neuro-podglad"), { label: "lista Sztuczek" });
        expect(app.element.querySelectorAll(".neuro-tw-szt__nazwa button.neuro-podglad")).to.have.length(Object.keys(SZTUCZKI).length);
        expect(bezOpisu(".neuro-tw-szt__nazwa button.neuro-podglad")).to.have.length(0);
      });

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
        // D31: w trakcie wyborów krok pokazuje menedżera zamiast kart — żadnej drogi do drugiej klasy.
        expect(app.element.querySelector("[data-action=wybierzKlase]"), "karty klas schowane w trakcie").to.not.exist;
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

      // Uwaga MG 2026-11-29: cofnięcie klasy zdejmowało PW klasy i postać „umierała” — Zranienie, Nieprzytomność,
      // Powalenie, Krwawienie i krew pod żetonem. Zapis okna awansu w trakcie tworzenia to nie obrażenia.
      const pw = (actor, value, options = {}) => actor.update({ "system.attributes.hp.value": value }, options);
      const nieprzytomny = actor => actor.statuses.has("unconscious");
      const stopien = actor => actor.getFlag(MODULE_ID, "zranienie")?.level ?? 0;
      const chwila = () => new Promise(r => setTimeout(r, 600)); // `updateActor` u MG jest asynchroniczny

      it("PW do 0 z okna awansu (isAdvancement) w trakcie tworzenia: bez umierania i krwi; obrażenia i postać spoza tworzenia — jak zawsze", async function () {
        this.timeout(20000);
        const hp = { system: { attributes: { hp: { value: 10, max: 10 } } } };
        const tworzona = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie pw awans`, ...hp });
        await rozpocznijTworzenie(tworzona);
        const gotowa = await scratchActor({ name: `${SCRATCH_PREFIX} pw awans poza tworzeniem`, ...hp });

        await pw(tworzona, 0, { isAdvancement: true });
        await chwila();
        expect(nieprzytomny(tworzona), "awans w tworzeniu — bez Nieprzytomności").to.equal(false);
        expect(stopien(tworzona), "awans w tworzeniu — bez Stopnia Zranienia").to.equal(0);
        // Krew: Splatter liczy ją z `oldHpVal` — znika tylko z zapisu awansu w trakcie tworzenia.
        const zAwansu = { isAdvancement: true, oldHpVal: 10 };
        T.bezKrwiPrzyAwansie(tworzona, {}, zAwansu);
        expect(zAwansu, "awans w tworzeniu").to.not.have.property("oldHpVal");
        for (const [actor, opcje, opis] of [[tworzona, { oldHpVal: 10 }, "obrażenia"], [gotowa, { isAdvancement: true, oldHpVal: 10 }, "poza tworzeniem"]]) {
          T.bezKrwiPrzyAwansie(actor, {}, opcje);
          expect(opcje.oldHpVal, opis).to.equal(10);
        }

        await pw(tworzona, 10);
        await pw(tworzona, 0);
        await waitFor(() => nieprzytomny(tworzona), { label: "obrażenia w trakcie tworzenia — umiera" });
        await pw(gotowa, 0, { isAdvancement: true });
        await waitFor(() => nieprzytomny(gotowa), { label: "awans poza tworzeniem — umiera jak dotąd" });
      });

      it("[Zmień klasę] po klasie z PW: dnd5e zdejmuje PW do 0, a postać nie umiera", async function () {
        this.timeout(40000);
        const gracz = prowadzMenedzery();
        try {
          const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tworzenie cofniecie pw` });
          await otworzTworzenie(pc);
          const app = okno(pc);
          otwarte.push(app);
          await waitFor(() => app?.rendered, { label: "okno narysowane" });
          void app._uruchomKlase("brutal");
          await waitFor(() => app.menedzer === null && krokiPostaci(pc)[0].zrobiony, { label: "Brutal z PW", timeout: 20000 });
          expect(pc.system.attributes.hp.value, "PW klasy").to.be.above(0);
          await app._cofnijKlase();
          await waitFor(() => pc.itemTypes.class.length === 0 && app.menedzer === null, { label: "klasa cofnięta", timeout: 20000 });
          expect(pc.system._source.attributes.hp.value, "PW klasy zdjęte").to.equal(0);
          await chwila();
          expect(nieprzytomny(pc), "bez Nieprzytomności").to.equal(false);
          expect(pc.statuses.has("prone"), "bez Powalenia").to.equal(false);
          expect(stopien(pc), "bez Stopnia Zranienia").to.equal(0);
          expect(pc.getFlag(MODULE_ID, "umieranie")?.karta ?? null, "bez karty „Umiera”").to.equal(null);
        } finally {
          await gracz.stop();
        }
      });

    });

    describe("Jedno okno: wybory dnd5e w treści kroku, stopka, pytania w oknie (D31)", function () {
      /** Okno z menedżerem klasy w toku (narysowany pierwszy krok). */
      async function zMenedzerem(nazwa, klasa = "twardziel") {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        void app._uruchomKlase(klasa);
        await waitFor(() => app.menedzer?.rendered && app.menedzer.step?.flow?.element?.isConnected, { label: "menedżer narysowany", timeout: 8000 });
        return { pc, app, m: app.menedzer };
      }
      const widok = app => app.element.querySelector(".neuro-tw__tresc")?.dataset.widok;

      it("menedżer klasy w treści kroku: bez ramki, nie w <body>, opis, przyciski M9 i [Przerwij]; przerysowanie go nie gubi", async function () {
        this.timeout(20000);
        const { app, m } = await zMenedzerem("d31 w oknie");
        expect(m.hasFrame, "bez ramki").to.equal(false);
        expect(app.element.querySelector(".neuro-tw__awans")?.contains(m.element), "w treści kroku").to.equal(true);
        expect(m.element.parentElement, "nie w <body>").to.not.equal(document.body);
        expect(widok(app)).to.equal("awans:klasa");
        // Bez „Wybory klasy” (MG 2026-11-29: czytało się jak wybór spośród klas) — sam podtytuł dnd5e.
        expect(app.element.querySelector("[data-neuro-tw-awans-opis]").textContent).to.match(/^Twardziel • Poziom 1 • Krok 1 z \d+$/);
        expect(m.element.querySelector("[data-neuro-tw-przerwij-awans]"), "[Przerwij]").to.exist;
        expect(m.element.querySelector("nav [data-action=next]").classList.contains("noe-btn--primary"), "[Dalej] jak w oknie").to.equal(true);
        expect(app.element.querySelector(".neuro-tw__stopka"), "stopka okna to nawigacja menedżera").to.not.exist;
        const flow = m.step.flow;
        await app.render();
        expect(app.element.contains(m.element), "po przerysowaniu okna").to.equal(true);
        expect(flow.element.isConnected, "krok dnd5e żywy").to.equal(true);
        expect(app.opcjeMenedzera().window).to.deep.equal({ frame: false, positioned: false });
      });

      it("krok „Zdolności klasowe” (ItemGrant): tytuł kroku i lista, bez drugiego paska „Items”", async function () {
        this.timeout(30000);
        const { app, m } = await zMenedzerem("d31 itemgrant", "brutal");
        for (let i = 0; i < 6 && m.step?.flow?.constructor?.name !== "ItemGrantFlow"; i++) {
          const avg = m.step.flow.element?.querySelector("dnd5e-checkbox[name=useAverage]");
          if (avg && !avg.checked) {
            avg.checked = true;
            avg.dispatchEvent(new Event("change", { bubbles: true }));
          }
          const krok = m.step;
          m.element.querySelector("nav [data-action=next]").click();
          await waitFor(() => m.step !== krok || pytanie(app), { label: `krok ${i + 2}` });
          if (pytanie(app)) await odpowiedz(app, "tak", "Niedokończony wybór");
          await waitFor(() => m.step?.flow?.element?.isConnected, { label: "krok narysowany" });
        }
        const flow = m.step.flow.element;
        expect(m.step.flow.constructor.name).to.equal("ItemGrantFlow");
        expect(flow.querySelector("h3")?.textContent.trim(), "tytuł kroku nazywa grupę").to.not.equal("");
        const naglowek = flow.querySelector(".items-section > .items-header");
        expect(naglowek, "nagłówek dnd5e w szablonie").to.exist;
        expect(getComputedStyle(naglowek).display, "schowany").to.equal("none");
        expect(flow.querySelectorAll(".items-section .item").length, "lista zdolności").to.be.at.least(1);
        expect(game.i18n.localize("DND5E.ADVANCEMENT.ItemGrant.FIELDS.items.label"), "po polsku").to.equal("Przedmioty");
      });

      it("„Niedokończony wybór”, [Przerwij] i inny krok pytają w oknie; „Przerwij” — bez klasy, okno na wybranym kroku", async function () {
        this.timeout(30000);
        const { pc, app, m } = await zMenedzerem("d31 przerwij");
        m.element.querySelector("nav [data-action=next]").click();
        await waitFor(() => m.step?.flow?.constructor?.name === "TraitFlow" && m.step.flow.element?.isConnected, { label: "krok biegłości" });
        m.element.querySelector("nav [data-action=next]").click();
        await odpowiedz(app, "nie", "Niedokończony wybór");
        expect(m.step.flow.constructor.name, "„Wróć i wybierz” zostaje na kroku").to.equal("TraitFlow");
        expect(dialogV2Otwarty("Niedokończony wybór"), "bez okna dialogu").to.equal(false);
        m.element.querySelector("[data-neuro-tw-przerwij-awans]").click();
        await odpowiedz(app, "nie", "Przerwać wybory?");
        expect(app.menedzer, "„Wróć do wyborów”").to.equal(m);
        app.element.querySelector(".neuro-tw__krok[data-krok=cechy]").click();
        await odpowiedz(app, "tak", "Przerwać wybory?");
        await waitFor(() => app.menedzer === null && widok(app) === "krok:cechy", { label: "przerwane, widok Cechy" });
        expect(pc.itemTypes.class).to.have.length(0);
        expect(m.rendered).to.equal(false);
      });

      it("zamknięcie okna w trakcie: [X] pyta w oknie; `close()` z kodu przerywa bez pytania — menedżer nie zostaje bez okna", async function () {
        this.timeout(20000);
        const { pc, app, m } = await zMenedzerem("d31 zamkniecie");
        app.window.close.click();
        await odpowiedz(app, "nie", "Przerwać wybory?");
        expect(app.rendered, "okno zostaje").to.equal(true);
        expect(app.menedzer).to.equal(m);
        await app.close();
        expect(app.rendered).to.equal(false);
        expect(m.rendered, "menedżer zamknięty z oknem").to.equal(false);
        expect([...foundry.applications.instances.values()].some(a => a.constructor.name === "AdvancementManager" && a.actor === pc)).to.equal(false);
        expect(pc.itemTypes.class).to.have.length(0);
      });

      it("Zakończ w oknie: klasa na karcie, okno samo na kroku Cechy", async function () {
        this.timeout(30000);
        const gracz = prowadzMenedzery();
        try {
          const { pc, app } = await zMenedzerem("d31 zakoncz", "brutal");
          await waitFor(() => app.menedzer === null && krokiPostaci(pc)[0].zrobiony, { label: "klasa zrobiona", timeout: 20000 });
          await waitFor(() => widok(app) === "krok:cechy", { label: "okno na Cechach" });
          expect(pc.itemTypes.class[0]?.system.identifier).to.equal("brutal");
        } finally {
          await gracz.stop();
        }
      });

      it("stopka: [Wstecz] i [Dalej] po kolei, przyciski kroku w stopce; [Dalej] czeka na zrobiony krok", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} d31 stopka` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        const stopka = () => app.element.querySelector(".neuro-tw__stopka");
        expect(stopka().querySelector("[data-neuro-tw-wstecz]"), "krok 1 bez [Wstecz]").to.not.exist;
        expect(stopka().querySelector("[data-neuro-tw-dalej]").disabled, "[Dalej] czeka na klasę").to.equal(true);
        expect(stopka().textContent).to.contain("Krok 1 z 8");
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "brutal", levels: 1 } }]);
        await waitFor(() => krokiPostaci(pc)[0].zrobiony, { label: "klasa zrobiona" });
        app.widok = "klasa";
        await app.render();
        const dalej = stopka().querySelector("[data-neuro-tw-dalej]");
        expect(dalej.disabled).to.equal(false);
        expect(dalej.dataset.krok).to.equal("cechy");
        dalej.click();
        await waitFor(() => widok(app) === "krok:cechy", { label: "[Dalej] → Cechy" });
        expect(stopka().querySelector("[data-action=zapiszCechy]"), "[Zapisz Cechy] w stopce").to.exist;
        expect(app.element.querySelector(".neuro-tw__cialo [data-action=zapiszCechy]"), "nie w treści").to.not.exist;
        expect(stopka().querySelector("[data-neuro-tw-dalej]"), "niezrobiony krok — dalej prowadzi [Zapisz]").to.not.exist;
        stopka().querySelector("[data-neuro-tw-wstecz]").click();
        await waitFor(() => widok(app) === "krok:klasa", { label: "[Wstecz] → Klasa" });
      });

      it("pytanie w oknie: przerysowanie go nie gubi, Esc to brak odpowiedzi; bez okna — zwykły dialog", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} d31 pytanie` });
        await otworzTworzenie(pc);
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        const p = PY.pytajWOknie(app, { tytul: "Test D31", tresc: "<p>?</p>", przyciski: [{ id: "a", label: "A", domyslny: true }, { id: "b", label: "B" }] });
        await waitFor(() => pytanie(app), { label: "pytanie" });
        await app.render();
        expect(pytanie(app), "po przerysowaniu").to.exist;
        expect(PY.pytanieOkna(app)).to.equal(pytanie(app));
        pytanie(app).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(await p).to.equal(null);
        const q = PY.potwierdzWOknie(null, { tytul: "Test D31 bez okna", tresc: "<p>?</p>" });
        const dlg = await waitFor(() => [...foundry.applications.instances.values()].find(a => a.rendered && a.constructor.name === "DialogV2" && a.title === "Test D31 bez okna"), { label: "DialogV2" });
        dlg.element.querySelector("[data-action=yes]").click();
        expect(await q).to.equal(true);
      });
    });

    describe("Podsumowanie, [Zatwierdź], start na wyższym poziomie (E6)", function () {
      /** Postać po krokach 1–7 (bez advancementu), okno na Podsumowaniu. */
      async function naPodsumowaniu(nazwa, { klasa = "twardziel", poziom = 1, items = [] } = {}) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [
          { name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: klasa, levels: 1 } },
          { name: `${SCRATCH_PREFIX} tło`, type: "background" }, ...items
        ]);
        await TC.zapiszCechy(pc, { baza: GOTOWE_CECHY[klasa], metoda: "gotowe" });
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { zrobione: ["cechy", "pochodzenie", "sztuczka", "sprzet", "wyglad", "choroba"], krok: "podsumowanie", sztuczkaWybor: { rodzaj: "gamble" }, poziomDocelowy: poziom });
        await otworzTworzenie(pc, { krok: "podsumowanie" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector("[data-action=zatwierdzTworzenie]"), { label: "Podsumowanie narysowane" });
        return { pc, app };
      }

      it("[Zatwierdź]: Fuks na start, limit 20, kroki zamknięte, pigułki znikają; MG cofa — limit 18 wraca", async function () {
        this.timeout(30000);
        const ulubiona = { name: `${SCRATCH_PREFIX} Ulubiona broń`, type: "feat", flags: { [MODULE_ID]: { abilityId: "ulubiona-bron-twardziel" } } };
        const { pc, app } = await naPodsumowaniu("podsumowanie", { items: [ulubiona] });
        expect(app.element.querySelector("[data-neuro-tw-kroki-ok]"), "kroki 1–7 zrobione").to.exist;
        expect(app.element.querySelector("[data-neuro-tw-wybor-pozniej=ulubiona]"), "Ulubiona broń — nie ustawiono").to.exist;
        expect(app.element.querySelector("[data-action=zatwierdzTworzenie]").disabled).to.equal(false);
        const przed = FU.liczbaFuksow(pc);
        const r = await TPS.zatwierdzTworzenie(pc, { bezPytania: true });
        expect(r.ok, r.blad).to.equal(true);
        expect(FU.liczbaFuksow(pc) - przed, "Fuks na start").to.equal(fuksyStartowe(kolorNeuroshimy()));
        for (const c of CECHY) expect(pc.system._source.abilities[c].max ?? null, `${c}.max`).to.equal(null);
        expect(stanTworzenia(pc)).to.include({ zakonczono: true });
        expect(krokiPostaci(pc).every(k => !k.dostepny), "kroki zamknięte").to.equal(true);
        expect(pigulkiPotrzebne(pc)).to.equal(false);
        await app.render();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-zatwierdzone]"), { label: "widok zatwierdzony" });
        if (!game.user.isGM) return;
        expect(await TPS.cofnijZatwierdzenie(pc)).to.equal(true);
        expect(stanTworzenia(pc).zakonczono).to.equal(false);
        for (const c of CECHY) expect(pc.system._source.abilities[c].max, `${c}.max`).to.equal(18);
      });

      it("[Zatwierdź] w stopce pyta w oknie (D31): „Jeszcze nie” nic nie zmienia, „Zatwierdź” kończy tworzenie — okno się zamyka, karta na wierzchu", async function () {
        this.timeout(30000);
        const { pc, app } = await naPodsumowaniu("d31 zatwierdz");
        otwarte.push(pc.sheet);
        const b = () => app.element.querySelector(".neuro-tw__stopka [data-action=zatwierdzTworzenie]");
        expect(b(), "[Zatwierdź] w stopce").to.exist;
        b().click();
        await odpowiedz(app, "nie", "Zatwierdź tworzenie");
        expect(stanTworzenia(pc).zakonczono).to.equal(false);
        b().click();
        await odpowiedz(app, "tak", "Zatwierdź tworzenie");
        await waitFor(() => stanTworzenia(pc)?.zakonczono === true, { label: "zatwierdzone" });
        expect(dialogV2Otwarty("Zatwierdź tworzenie"), "bez okna dialogu").to.equal(false);
        // MG 2026-11-29: w oknie nic już nie czeka (1. poziom, bez wyborów na później) — okno samo się zamyka.
        expect(TPS.tworzenieGotowe(pc)).to.equal(true);
        await waitFor(() => !app.rendered && pc.sheet.rendered, { label: "okno zamknięte, karta otwarta" });
        expect(ui.activeWindow, "karta na wierzchu (`bringToFront`)").to.equal(pc.sheet);
        // [Cofnij zatwierdzenie (MG)] na szepcie — okno jest zamknięte, MG cofa stamtąd.
        const szept = game.messages.contents.findLast(m => m.flags?.[MODULE_ID]?.[TPS.__testing.KARTA_ZATWIERDZENIA]?.actorUuid === pc.uuid);
        expect(szept, "szept z flagą").to.exist;
        const html = await szept.renderHTML();
        const cofnij = html.querySelector(`[${TPS.__testing.ATR_COFNIJ}]`);
        if (!game.user.isGM) return expect(cofnij, "gracz nie widzi").to.not.exist;
        expect(cofnij, "MG widzi").to.exist;
        cofnij.click();
        await waitFor(() => dialogV2Otwarty("Cofnij zatwierdzenie"), { label: "pytanie bez okna — dialog" });
        const dlg = [...foundry.applications.instances.values()].find(a => a.rendered && a.constructor.name === "DialogV2" && String(a.title).startsWith("Cofnij zatwierdzenie"));
        dlg.element.querySelector("[data-action=yes]").click();
        await waitFor(() => stanTworzenia(pc)?.zakonczono === false && okno(pc)?.rendered, { label: "cofnięte, okno na Podsumowaniu" });
        otwarte.push(okno(pc));
        for (const c of CECHY) expect(pc.system._source.abilities[c].max, `${c}.max`).to.equal(18);
      });

      it("[Zatwierdź] z wyborem na później: okno zostaje na Podsumowaniu (wybór jest tylko tu)", async function () {
        this.timeout(30000);
        const ulubiona = { name: `${SCRATCH_PREFIX} Ulubiona broń`, type: "feat", flags: { [MODULE_ID]: { abilityId: "ulubiona-bron-twardziel" } } };
        const { pc, app } = await naPodsumowaniu("zatwierdz z wyborem", { items: [ulubiona] });
        app.element.querySelector(".neuro-tw__stopka [data-action=zatwierdzTworzenie]").click();
        await odpowiedz(app, "tak", "Zatwierdź tworzenie");
        await waitFor(() => app.element?.querySelector("[data-neuro-tw-zatwierdzone]"), { label: "widok zatwierdzony" });
        expect(TPS.tworzenieGotowe(pc)).to.equal(false);
        expect(app.rendered, "okno zostaje").to.equal(true);
        expect(app.element.querySelector("[data-neuro-tw-wybor-pozniej=ulubiona]"), "wybór do ustawienia").to.exist;
      });

      it("start na 2. poziomie: po zatwierdzeniu okno zostaje z [Awansuj na poziom 2]; po awansie zamyka się samo", async function () {
        this.timeout(30000);
        const { pc, app } = await naPodsumowaniu("start na 2", { poziom: 2 });
        expect((await TPS.zatwierdzTworzenie(pc, { bezPytania: true })).ok).to.equal(true);
        await app.render();
        await waitFor(() => app.element.querySelector("[data-action=awansujStart]"), { label: "[Awansuj na poziom 2]" });
        app.element.querySelector("[data-action=awansujStart]").click();
        // Okno awansu: krok PW (każda klasa dnd5e ma HitPoints) — średnia, potem dalej do końca.
        await waitFor(() => app.menedzer?.rendered, { label: "okno awansu" });
        const m = app.menedzer;
        await waitFor(() => m.element?.querySelector("dnd5e-checkbox[name=useAverage]"), { label: "krok PW" });
        // D31: awans w treści Podsumowania, nie w osobnym oknie.
        expect(app.element.contains(m.element), "awans w oknie tworzenia").to.equal(true);
        expect(app.element.querySelector(".neuro-tw__tresc").dataset.widok).to.equal("awans:podsumowanie");
        expect(app.element.querySelector("[data-neuro-tw-awans-opis]").textContent).to.match(/^Awans — .+ • Poziom 2 • Krok 1 z \d+$/);
        const avg = m.element.querySelector("dnd5e-checkbox[name=useAverage]");
        avg.checked = true;
        avg.dispatchEvent(new Event("change", { bubbles: true }));
        for (let i = 0; i < 6 && app.menedzer; i++) {
          m.element?.querySelector("[data-action=complete], [data-action=next]")?.click();
          await new Promise(r => setTimeout(r, 400));
        }
        await waitFor(() => app.menedzer === null, { label: "okno awansu zamknięte", timeout: 8000 });
        await waitFor(() => Number(pc.itemTypes.class[0].system.levels) === 2, { label: "poziom 2" });
        // Ostatni awans startowy i nic na później — okno się zamyka, karta na wierzch (MG 2026-11-29).
        otwarte.push(pc.sheet);
        await waitFor(() => !app.rendered && pc.sheet.rendered, { label: "poziom osiągnięty — okno zamknięte, karta otwarta" });
      });

      it("„nie ustawiono” przy zdolności na karcie (Uwaga qy1geur4) — znika, gdy wybór jest", async function () {
        this.timeout(20000);
        const ulubiona = { name: `${SCRATCH_PREFIX} Ulubiona broń`, type: "feat", flags: { [MODULE_ID]: { abilityId: "ulubiona-bron-twardziel" } } };
        const { pc } = await naPodsumowaniu("nie ustawiono", { items: [ulubiona] });
        const item = pc.items.find(i => i.name === ulubiona.name);
        await pc.sheet.render(true);
        try {
          await waitFor(() => pc.sheet.element?.querySelector(`[data-item-id="${item.id}"] [data-neuro-nie-ustawiono=ulubiona]`), { label: "znacznik w wierszu", timeout: 8000 });
          await item.setFlag(MODULE_ID, "ulubione", ["b92"]);
          await pc.sheet.render();
          await waitFor(() => !pc.sheet.element?.querySelector("[data-neuro-nie-ustawiono]"), { label: "znacznik znika", timeout: 8000 });
        } finally {
          await pc.sheet.close();
        }
      });

      it("księga po zatwierdzeniu: zmiana Cech z awansu jako wpis „awans” w zapisie menedżera", async function () {
        expect(TPS.__testing.wpisyAwansu({ str: { value: 15 }, dex: { value: 12 } }, { str: { value: 17 }, dex: { value: 12 } }, 4))
          .to.deep.equal([{ cecha: "str", delta: 2, zrodlo: "awans", opis: "poziom 4" }]);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} księga awans` });
        await TC.zapiszCechy(pc, { baza: GOTOWE_CECHY.twardziel, metoda: "gotowe" });
        const stan = { ...stanTworzenia(pc), zakonczono: true };
        const po = foundry.utils.deepClone(pc.system._source.abilities);
        po.con.value += 1;
        const updates = { system: { abilities: po }, flags: { [MODULE_ID]: { [FLAG_TWORZENIE]: stan } } };
        TPS.__testing.onPreAdvancementComplete({ actor: pc, clone: { classes: { twardziel: { system: { levels: 4 } } } } }, updates);
        const ks = updates.flags[MODULE_ID][FLAG_TWORZENIE].ksiega;
        expect(ks.at(-1)).to.deep.equal({ cecha: "con", delta: 1, zrodlo: "awans", opis: "poziom 4" });
        // Przed zatwierdzeniem — nic (wpisy tworzenia mają swoje kroki).
        const przed = { system: { abilities: po }, flags: { [MODULE_ID]: { [FLAG_TWORZENIE]: { ...stan, zakonczono: false } } } };
        TPS.__testing.onPreAdvancementComplete({ actor: pc, clone: { classes: {} } }, przed);
        expect(przed.flags[MODULE_ID][FLAG_TWORZENIE].ksiega).to.equal(stan.ksiega);
      });

      it("PW z Kolorem (D19): korekta za każdy awans ponad 1. poziom, bez Koloru — bez zmian", async function () {
        const stubPW = levels => ({
          classes: { twardziel: { system: { levels } } }, system: { details: { originalClass: null }, abilities: { con: { mod: 0 } }, attributes: { hp: { bonuses: {} } } }
        });
        const brak = PW.computeNeuroshimaPW(stubPW(3), { kolor: "brak" });
        expect(brak).to.equal(16 + 4 * 2);
        expect(PW.computeNeuroshimaPW(stubPW(3), { kolor: "rdza" })).to.equal(brak - 4);
        expect(PW.computeNeuroshimaPW(stubPW(3), { kolor: "chrom" })).to.equal(brak + 4);
        expect(PW.computeNeuroshimaPW(stubPW(1), { kolor: "rtec" }), "1. poziom bez korekty").to.equal(16);
      });

      // MG 2026-11-29: Losowa na 4. poziomie kończyła z 34/36 PW. Klasę (i jej PW) wybiera się przy KON 10, Cechy — potem.
      it("PW w tworzeniu idą za KON zapisaną prosto na aktora (Cechy, choroba); poza tworzeniem KON nie leczy (dnd5e)", async function () {
        this.timeout(20000);
        const zKlasa = async nazwa => {
          const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
          await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "brutal", levels: 1 } }]);
          await pc.update({ "system.attributes.hp.value": pc.system.attributes.hp.max });
          return pc;
        };
        const pw = pc => [pc.system.attributes.hp.value, pc.system.attributes.hp.max];
        const tworzona = await zKlasa("pw kon tworzenie");
        await rozpocznijTworzenie(tworzona);
        expect(pw(tworzona), "Brutal przy KON 10").to.deep.equal([16, 16]);
        await TC.zapiszCechy(tworzona, { baza: GOTOWE_CECHY.brutal, metoda: "gotowe" });
        expect(tworzona.system.abilities.con.mod, "KON z s. 49").to.equal(2);
        expect(pw(tworzona), "krok Cechy — pełne PW").to.deep.equal([18, 18]);
        await tworzona.update({ "system.abilities.con.value": 16 });
        expect(pw(tworzona), "+1 do KON (choroba) — dalej pełne").to.deep.equal([19, 19]);
        const gotowa = await zKlasa("pw kon poza tworzeniem");
        await gotowa.update({ "system.abilities.con.value": 14 });
        expect(pw(gotowa), "poza tworzeniem — maksimum rośnie, bieżące nie").to.deep.equal([16, 18]);
      });
    });

    describe("[Losowa postać] (D18)", function () {
      /** Kości stałe: `u` = `CONFIG.Dice.randomUniform` (ścianka = ⌈(1 − u) × ścianki⌉). */
      async function losowo(nazwa, u) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        const kosci = stub(CONFIG.Dice, "randomUniform", () => u);
        const gracz = prowadzMenedzery();
        try {
          await otworzTworzenie(pc);
          otwarte.push(okno(pc));
          const wynik = await TL.losowaPostac(okno(pc));
          return { pc, wynik, kroki: gracz.kroki };
        } finally {
          await gracz.stop();
          kosci();
        }
      }

      it("same jedynki: Brutal, pierwsze Pochodzenie, Ćwiczenie, zestaw (B), wiek 15 — do Podsumowania bez przerwy", async function () {
        this.timeout(90000);
        if (kolorNeuroshimy() !== "brak") this.skip(); // Kolor dokłada obowiązkową chorobę albo fobię — przerwa w kroku 7
        const { pc, wynik, kroki } = await losowo("losowa jedynki", 0.99);
        expect(wynik, kroki.join(" → ")).to.deep.include({ doKonca: true, krok: "podsumowanie" });
        expect(pc.itemTypes.class[0]?.system?.identifier).to.equal("brutal");
        const pierwsze = Object.keys(POCH).find(k => String(POCH[k].roll).split(/[–-]/)[0].trim() === "1") ?? Object.keys(POCH)[0];
        expect(pc.itemTypes.background[0]?.getFlag(MODULE_ID, "originId")).to.equal(pierwsze);
        expect(String(pc.system.details.trait ?? "")).to.not.equal("");
        const stan = stanTworzenia(pc);
        expect(stan.metodaCech).to.equal("gotowe");
        expect(stan.sztuczkaWybor).to.deep.include({ rodzaj: "sztuczka", id: "cwiczenieCzyniMistrza" });
        expect(stan.sprzet?.opcja).to.equal("B");
        expect(wornBackpack(pc), "plecak na Plecach").to.exist;
        expect(stan.wyglad).to.include({ wiek: 15 });
        expect(krokiPostaci(pc).filter(k => k.id !== "podsumowanie").every(k => k.zrobiony), "kroki 1–7").to.equal(true);
        expect(kroki.some(k => k.startsWith("ItemChoice")), "zdolność Pochodzenia w oknie awansu").to.equal(true);
      });

      it("przerwa na wyborze gracza: Spec — przedmiot z wyboru klasy w kroku Sprzęt; [Dalej losowo] w nagłówku", async function () {
        this.timeout(90000);
        const { pc, wynik } = await losowo("losowa spec", 0.55);
        expect(pc.itemTypes.class[0]?.system?.identifier).to.equal("spec");
        expect(wynik).to.include({ doKonca: false, krok: "sprzet" });
        expect(wynik.powod).to.be.a("string").and.not.equal("");
        const zrobione = krokiPostaci(pc).filter(k => k.zrobiony).map(k => k.id);
        expect(zrobione).to.deep.equal(["klasa", "cechy", "pochodzenie", "sztuczka"]);
        const app = okno(pc);
        await waitFor(() => app.element?.querySelector("[data-neuro-tw-losowa-stop]"), { label: "powód przerwy w nagłówku" });
        expect(app.element.querySelector("[data-neuro-tw-losowa]")?.textContent).to.match(/Dalej losowo/i);
      });
    });

    describe("Krok Cechy", function () {
      /** Postać z klasą (bez advancementu) i oknem na kroku Cechy. */
      async function naCechach(klasa, nazwa) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: klasa, levels: 1 } }]);
        await otworzTworzenie(pc, { krok: "cechy" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector(".neuro-tw-cechy"), { label: "krok Cechy narysowany" });
        return { pc, app };
      }
      const wynik = (app, c) => Number(app.element.querySelector(`tr[data-cecha=${c}] .neuro-tw-cechy__wynik`)?.textContent);

      it("start: limit 18 w danych od otwarcia; zestaw A pod klasę; zapis — karta, księga, krok", async function () {
        this.timeout(20000);
        const { pc, app } = await naCechach("spec", "tworzenie cechy zapis");
        for (const c of CECHY) expect(pc.system._source.abilities[c].max, `${c}.max`).to.equal(18);
        expect(app.element.querySelectorAll(".neuro-tw-cechy__sposoby .noe-tab").length, "zakładki wg D2").to.be.at.least(2);
        for (const c of CECHY) expect(wynik(app, c), c).to.equal(GOTOWE_CECHY.spec[c]);
        app.element.querySelector("[data-action=zapiszCechy]").click();
        await waitFor(() => stanTworzenia(pc)?.zrobione.includes("cechy"), { label: "krok Cechy zrobiony" });
        const stan = stanTworzenia(pc);
        expect(stan.metodaCech).to.equal("zestaw:A");
        expect(stan.baza).to.deep.equal({ ...GOTOWE_CECHY.spec });
        expect(stan.ksiega.filter(w => w.zrodlo === "baza")).to.have.length(6);
        expect(stan.krok).to.equal("pochodzenie");
        for (const c of CECHY) expect(pc.system._source.abilities[c].value, c).to.equal(GOTOWE_CECHY.spec[c]);
      });

      it("zakładki Szablon | Przydział ręczny (D2): szablony C · A · B od wyrównanego do skrajnego (D33); przy „tylko zakup” sam A (s. 49)", function () {
        expect(TC.zakladkiCech("oba")).to.deep.equal(["zestaw", "zakup"]);
        expect(TC.zakladkiCech("zestaw")).to.deep.equal(["zestaw"]);
        expect(TC.zakladkiCech("zakup")).to.deep.equal(["zestaw", "zakup"]);
        expect(TC.szablonyCech("oba").map(z => z.id)).to.deep.equal(["C", "A", "B"]);
        expect(TC.szablonyCech("zestaw").map(z => z.id)).to.deep.equal(["C", "A", "B"]);
        expect(TC.szablonyCech("zakup").map(z => z.id)).to.deep.equal(["A"]);
        // Nazwy idą za rozrzutem: Wszechstronny ma najbardziej wyrównane wartości, Skrajny — najmniej.
        const rozrzut = id => { const v = ZESTAWY_CECH[id]; const sr = v.reduce((a, b) => a + b, 0) / v.length; return v.reduce((a, b) => a + (b - sr) ** 2, 0); };
        const ids = TC.SZABLONY.map(z => z.id);
        expect([...ids].sort((a, b) => rozrzut(a) - rozrzut(b)), "kolejność okna = rosnący rozrzut").to.deep.equal(ids);
        expect(TC.SZABLONY.map(z => z.label)).to.deep.equal(["Wszechstronny", "Wyspecjalizowany", "Skrajny"]);
        expect(TC.__testing._opisMetody("gotowe"), "Losowa postać i zapisy sprzed D32").to.equal("szablon A (Wyspecjalizowany)");
        expect(TC.__testing._opisMetody("zestaw:C")).to.equal("szablon C (Wszechstronny)");
        expect(TC.__testing._opisMetody("zestaw:B")).to.equal("szablon B (Skrajny)");
      });

      it("szablon: przeciągnięcie i klik-klik zamieniają wartości, C i B rozdane wg s. 49; zakup: wymaganie blokuje zapis, kolumny stoją", async function () {
        this.timeout(20000);
        const { pc, app } = await naCechach("brutal", "tworzenie cechy wymaganie");
        expect([...app.element.querySelectorAll(".neuro-tw-cechy__sposoby .noe-tab")].map(b => b.textContent.trim()))
          .to.deep.equal(["Szablon", "Przydział ręczny"]);
        expect([...app.element.querySelectorAll("[data-action=zestawCech]")].map(b => b.dataset.zestaw)).to.deep.equal(["C", "A", "B"]);
        expect(app.element.querySelector("[data-action=zestawCech].is-active")?.dataset.zestaw, "na start A — tabela z s. 49").to.equal("A");
        expect(app.element.querySelector("select"), "bez list wyboru").to.not.exist;
        const zeton = c => app.element.querySelector(`[data-neuro-tw-zeton=${c}]`);
        const uloz = () => app.element.querySelector("[data-action=ulozPodKlase]");
        expect(uloz().disabled, "A już pod klasę").to.equal(true);
        // Przeciągnięcie INT (8) na wiersz SIŁ (15): zamiana. Dane przeciągania mają własny typ.
        const dt = new DataTransfer();
        zeton("int").dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
        expect([...dt.types]).to.deep.equal([TC.__testing.TYP_ZETONU]);
        const cel = app.element.querySelector("tr[data-cecha=str] > td:last-child");
        const over = new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt });
        cel.dispatchEvent(over);
        expect(over.defaultPrevented, "wiersz przyjmuje upuszczenie").to.equal(true);
        expect(cel.closest("tr").classList.contains("is-cel"), "cel podświetlony").to.equal(true);
        cel.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
        await waitFor(() => wynik(app, "int") === 15, { label: "INT 15 po przeciągnięciu" });
        expect(wynik(app, "str"), "SIŁ dostała 8").to.equal(8);
        expect(uloz().disabled, "[Ułóż pod klasę] po zamianie").to.equal(false);
        const zapisz = () => app.element.querySelector("[data-action=zapiszCechy]");
        expect(zapisz().disabled, "Brutal bez SIŁ 15").to.equal(true);
        const wymaganie = () => app.element.querySelector("tr[data-cecha=str] [data-neuro-wymaganie]");
        expect(wymaganie()?.textContent.trim(), "ten sam tekst co spełnione").to.equal("Brutal wymaga 15");
        expect(wymaganie()?.dataset.tooltip, "pełny powód w podpowiedzi").to.equal("Brutal wymaga SIŁ 15 (jest 8)");
        expect(app.element.querySelector("[data-neuro-tw-bledy]")?.textContent).to.contain("Brutal wymaga SIŁ 15 (jest 8)");
        // Klik-klik (klawiatura, dotyk): SIŁ, potem INT — z powrotem.
        zeton("str").click();
        expect(zeton("str").getAttribute("aria-pressed"), "pierwsza wybrana").to.equal("true");
        zeton("int").click();
        await waitFor(() => wynik(app, "str") === 15, { label: "SIŁ 15 po klik-klik" });
        expect(wynik(app, "int")).to.equal(8);
        expect(uloz().disabled, "z powrotem pod klasę").to.equal(true);
        expect(document.activeElement?.dataset?.neuroTwZeton, "fokus na Cesze docelowej").to.equal("int");
        // C i B: najwyższe wartości do Cech, które Brutal ceni najbardziej (s. 49: SIŁ, KON, ZRC, CHA, MDR, INT).
        app.element.querySelector("[data-action=zestawCech][data-zestaw=C]").click();
        await waitFor(() => wynik(app, "int") === 10, { label: "szablon C" });
        expect(CECHY.map(c => wynik(app, c))).to.deep.equal([15, 12, 12, 10, 12, 12]);
        app.element.querySelector("[data-action=zestawCech][data-zestaw=B]").click();
        await waitFor(() => wynik(app, "cha") === 8, { label: "szablon B" });
        expect(CECHY.map(c => wynik(app, c))).to.deep.equal([15, 15, 15, 8, 8, 8]);
        // Zakup od zera: wszystko po 8, wymaganie niespełnione; +1 do SIŁ siedem razy → 15. Przejście przez próg
        // nie przesuwa przycisków (MG 2026-11-29: [+] uciekał spod kursora).
        app.element.querySelector("[data-action=sposobCech][data-sposob=zakup]")?.click();
        await waitFor(() => app.element.querySelector("[data-action=zakupCechy]"), { label: "zakładka Przydział ręczny" });
        const plus = () => app.element.querySelector("[data-action=zakupCechy][data-cecha=str][data-krok='1']");
        let przed = null;
        for (let i = 0; i < 7; i++) {
          if (i === 6) przed = plus().getBoundingClientRect();
          plus().click();
          await waitFor(() => wynik(app, "str") === 9 + i, { label: `SIŁ ${9 + i}` });
        }
        const po = plus().getBoundingClientRect();
        expect([po.x, po.y], "[+] w tym samym miejscu po spełnieniu wymagania").to.deep.equal([przed.x, przed.y]);
        expect(app.element.querySelector("tr[data-cecha=str] .neuro-tw-cechy__uwagi")?.textContent.trim()).to.equal("Brutal wymaga 15");
        expect(zapisz().disabled, "SIŁ 15 z zakupu").to.equal(false);
        zapisz().click();
        await waitFor(() => stanTworzenia(pc)?.metodaCech === "zakup", { label: "zakup zapisany" });
        expect(pc.system._source.abilities.str.value).to.equal(15);
        expect(pc.system._source.abilities.dex.value).to.equal(8);
      });

      it("ponowienie po Pochodzeniu przelicza: premia zostaje, liczy się od nowej bazy", async function () {
        this.timeout(20000);
        const { pc, app } = await naCechach("spec", "tworzenie cechy ponowienie");
        await TC.zapiszCechy(pc, { baza: GOTOWE_CECHY.spec, metoda: "gotowe" });
        const stan = stanTworzenia(pc);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { ...stan, ksiega: [...stan.ksiega, { cecha: "int", delta: 1, zrodlo: "pochodzenie", opis: "asgard" }] });
        const nowa = { ...GOTOWE_CECHY.spec, int: 14, dex: 15 };
        const r = await TC.zapiszCechy(pc, { baza: nowa, metoda: "zakup" });
        expect(r.ok, r.bledy.join("; ")).to.equal(false); // Spec wymaga INT 15 — baza 14 odpada, nawet z +1 Pochodzenia
        const ok = await TC.zapiszCechy(pc, { baza: { ...GOTOWE_CECHY.spec, int: 15, dex: 13, con: 14 }, metoda: "zakup" });
        expect(ok.ok).to.equal(true);
        expect(pc.system._source.abilities.int.value, "15 + 1 z Pochodzenia").to.equal(16);
        expect(stanTworzenia(pc).ksiega.filter(w => w.zrodlo === "pochodzenie")).to.have.length(1);
        await waitFor(() => app.element.querySelector("[data-neuro-tw-ksiega]") || !game.user.isGM, { label: "księga w stopce MG" });
      });

      it("zmiana klasy po Cechach: krok od nowa — ten sam zestaw pod nową klasę, uwaga, karta bez zmian do zapisu", async function () {
        this.timeout(20000);
        const { pc, app } = await naCechach("brutal", "tworzenie cechy zmiana klasy");
        app.element.querySelector("[data-action=zapiszCechy]").click();
        await waitFor(() => stanTworzenia(pc)?.klasaCech === "brutal", { label: "Cechy zapisane pod Brutala" });
        expect(krokiPostaci(pc)[1].zrobiony).to.equal(true);
        // Jak po [Zmień klasę] i nowym wyborze: inna klasa na karcie.
        await pc.itemTypes.class[0].delete();
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa 2`, type: "class", system: { identifier: "spec", levels: 1 } }]);
        const kroki = krokiPostaci(pc);
        expect(kroki[1].zrobiony, "Cechy od nowa").to.equal(false);
        expect(kroki[1].biezacy).to.equal(true);
        await waitFor(() => app.element.querySelector("[data-neuro-tw-cechy-od-nowa]"), { label: "uwaga o zmianie klasy" });
        expect(app.element.querySelector("[data-neuro-tw-cechy-od-nowa]").textContent).to.contain("Brutal").and.contain("Spec");
        for (const c of CECHY) expect(wynik(app, c), `zestaw A pod Speca: ${c}`).to.equal(GOTOWE_CECHY.spec[c]);
        expect(pc.system._source.abilities.str.value, "karta — stare wartości do zapisu").to.equal(GOTOWE_CECHY.brutal.str);
        app.element.querySelector("[data-action=zapiszCechy]").click();
        await waitFor(() => stanTworzenia(pc)?.klasaCech === "spec", { label: "Cechy zapisane pod Speca" });
        expect(krokiPostaci(pc)[1].zrobiony).to.equal(true);
        expect(pc.system._source.abilities.int.value).to.equal(GOTOWE_CECHY.spec.int);
        await waitFor(() => !app.element.querySelector("[data-neuro-tw-cechy-od-nowa]"), { label: "uwaga znika po zapisie" });
      });
    });

    describe("Krok Pochodzenie", function () {
      async function poCechach(nazwa, { baza = GOTOWE_CECHY.spec } = {}) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "spec", levels: 1 } }]);
        await TC.zapiszCechy(pc, { baza, metoda: "gotowe" });
        await otworzTworzenie(pc, { krok: "pochodzenie" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector(".neuro-tw-poch"), { label: "krok Pochodzenie narysowany" });
        return { pc, app };
      }
      const tloZPaczki = async klucz => {
        const pack = game.packs.get(`${MODULE_ID}.pochodzenia`);
        const wpis = (await pack.getIndex({ fields: [`flags.${MODULE_ID}.originId`] })).find(e => e.flags?.[MODULE_ID]?.originId === klucz);
        return game.items.fromCompendium(await pack.getDocument(wpis._id));
      };

      it("12 kart z k12, premią i trzema zdolnościami; [Losuj k12] i [Wybierz] aktywne", async function () {
        this.timeout(20000);
        const { app } = await poCechach("tworzenie poch karty");
        const karty = app.element.querySelectorAll(".neuro-tw-poch");
        expect([...karty].map(k => k.dataset.pochodzenie)).to.deep.equal(Object.keys(POCHODZENIA));
        for (const k of karty) {
          expect(k.querySelectorAll(".neuro-tw-poch__zdolnosci dd"), k.dataset.pochodzenie).to.have.length(4); // nagłówek + 3
          expect(k.querySelector("[data-action=wybierzPochodzenie]")?.disabled, k.dataset.pochodzenie).to.equal(false);
        }
        expect(app.element.querySelector("[data-action=losujPochodzenie]")?.disabled).to.equal(false);
      });

      it("tło przeciągnięte na kartę: krok czeka na [Dalej]; zachowanie → Cechy charakteru; [Dalej] dopisuje księgę", async function () {
        this.timeout(20000);
        const { pc, app } = await poCechach("tworzenie poch przeciagniete");
        await pc.createEmbeddedDocuments("Item", [await tloZPaczki("asgard")]);
        await waitFor(() => app.element.querySelector(".neuro-tw-poch.is-wybrana[data-pochodzenie=asgard]"), { label: "karta wybranego" });
        expect(krokiPostaci(pc)[2].zrobiony, "samo tło kroku nie robi").to.equal(false);
        const r = app.element.querySelector("input[data-zachowanie-nr='1']");
        r.checked = true;
        r.dispatchEvent(new Event("change", { bubbles: true }));
        await waitFor(() => pc.system.details.trait === ZACHOWANIA.asgard[1], { label: "zachowanie zapisane" });
        app.element.querySelector("[data-action=dalejPochodzenie]").click();
        await waitFor(() => stanTworzenia(pc)?.zrobione.includes("pochodzenie"), { label: "krok zrobiony" });
        const wp = stanTworzenia(pc).ksiega.filter(w => w.zrodlo === "pochodzenie");
        expect(wp.map(w => w.cecha).sort()).to.deep.equal(["con", "int"]);
        expect(stanTworzenia(pc).krok).to.equal("sztuczka");
      });

      it("menedżer tła: ostrzeżenie o przepadającym +1, [Losuj k6] zaznacza zdolność, koniec → księga; cofnięcie zdejmuje", async function () {
        this.timeout(40000);
        const { pc, app } = await poCechach("tworzenie poch menedzer");
        await pc.update({ "system.abilities.int.value": 18 }); // poza księgą (D16) — Asgard daje +1 INT
        await TP.uruchomPochodzenie(app, "asgard");
        await waitFor(() => app.menedzer?.rendered, { label: "menedżer tła otwarty" });
        const manager = app.menedzer;
        const typKroku = () => manager.step?.flow?.constructor?.name;
        await waitFor(() => typKroku() === "AbilityScoreImprovementFlow" || typKroku() === "ItemChoiceFlow", { label: "pierwszy krok" });
        const dalej = async () => {
          const b = manager.element.querySelector("[data-action=next], [data-action=complete]");
          b.click();
          await waitFor(() => !b.isConnected || !b.disabled, { label: "krok przetworzony", timeout: 8000 });
        };
        let widzialOstrzezenie = false;
        let wylosowana = null;
        for (let i = 0; i < 6 && app.menedzer; i++) {
          if (typKroku() === "AbilityScoreImprovementFlow") {
            await waitFor(() => manager.element.querySelector("[data-neuro-tw-limit]"), { label: "ostrzeżenie limitu" });
            expect(manager.element.querySelector("[data-neuro-tw-limit]").textContent).to.contain("+1 INT przepada — limit 18 przy tworzeniu");
            widzialOstrzezenie = true;
          } else if (typKroku() === "ItemChoiceFlow" && !wylosowana) {
            await waitFor(() => manager.element.querySelector("[data-neuro-tw-k6] button"), { label: "[Losuj k6]" });
            const flow = manager.step.flow;
            wylosowana = await TP.losujZdolnosc(flow, "asgard");
            expect(flow.selected.size, "jedna zaznaczona").to.equal(1);
            // Do końca testu — zdolność bez własnych wyborów, żeby nie zależeć od rzutu.
            const nowka = flow.pool.find(it => it.getFlag(MODULE_ID, "originAbilityId") === "nowka-sztuka");
            for (const u of [...flow.selected.keys()]) await flow.advancement.reverse(flow.level, { uuid: u });
            await flow.advancement.apply(flow.level, { selected: [nowka.uuid] });
            await flow.render();
          }
          await dalej();
          await waitFor(() => !app.menedzer || manager.step?.flow?.rendered, { label: "następny krok albo koniec", timeout: 8000 });
        }
        await waitFor(() => app.menedzer === null, { label: "menedżer zamknięty", timeout: 8000 });
        expect(widzialOstrzezenie, "krok ASI z ostrzeżeniem").to.equal(true);
        expect(abilitiesOf("asgard").map(a => a.id), "k6 wylosował zdolność Asgardu").to.include(wylosowana);
        expect(pc.itemTypes.background).to.have.length(1);
        expect(pc.system._source.abilities.int.value, "INT na 18 — +1 przepadł").to.equal(18);
        expect(pc.system._source.abilities.con.value).to.equal(GOTOWE_CECHY.spec.con + 1);
        // Okno zapisuje księgę po zamknięciu menedżera (asynchronicznie, po `menedzer = null`).
        await waitFor(() => stanTworzenia(pc).ksiega.some(w => w.zrodlo === "pochodzenie"), { label: "księga z Pochodzeniem" });
        const stan = stanTworzenia(pc);
        expect(stan.ksiega.filter(w => w.zrodlo === "pochodzenie").map(w => w.cecha).sort()).to.deep.equal(["con", "int"]);
        // Cofnięcie: automatyczny menedżer zdejmuje premię i zdolność, księga bez Pochodzenia.
        await TP.__testing.cofnijPochodzenie(app);
        await waitFor(() => pc.itemTypes.background.length === 0 && app.menedzer === null, { label: "tło cofnięte" });
        await waitFor(() => !stanTworzenia(pc).ksiega.some(w => w.zrodlo === "pochodzenie"), { label: "księga bez Pochodzenia" });
        expect(pc.system._source.abilities.con.value).to.equal(GOTOWE_CECHY.spec.con);
      });
    });
    describe("Krok Sztuczka albo gamble", function () {
      /** Postać po Cechach (Spec, gotowe) i Pochodzeniu (tło bez advancementu), okno na kroku 4. */
      async function naSztuczce(nazwa, { baza = GOTOWE_CECHY.spec } = {}) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [
          { name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "spec", levels: 1 } },
          { name: `${SCRATCH_PREFIX} tło`, type: "background" }
        ]);
        await TC.zapiszCechy(pc, { baza, metoda: "gotowe" });
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { zrobione: ["cechy", "pochodzenie"], krok: "sztuczka" });
        await otworzTworzenie(pc, { krok: "sztuczka" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector(".neuro-tw-szt__grupy"), { label: "krok Sztuczka narysowany" });
        return { pc, app };
      }
      const widoczne = app => [...app.element.querySelectorAll(".neuro-tw-szt[data-sztuczka]")].filter(li => !li.hidden).map(li => li.dataset.sztuczka);

      it("lista: 53 Sztuczki z wymaganiami; „tylko dostępne” ukrywa niespełnione; szukanie po nazwie", async function () {
        this.timeout(20000);
        const { pc, app } = await naSztuczce("tworzenie szt lista");
        const wszystkie = app.element.querySelectorAll(".neuro-tw-szt[data-sztuczka]");
        expect(wszystkie).to.have.length(Object.keys(SZTUCZKI).length);
        const stanW = WP.stanWymagan(pc);
        const dostepne = Object.keys(SZTUCZKI).filter(id => WP.ocenSztuczke(pc, id, stanW).spelnia);
        expect(widoczne(app).sort()).to.deep.equal([...dostepne].sort());
        expect(widoczne(app), "Spec INT 15: Szachista").to.include("szachista");
        expect(widoczne(app), "ZRC 14: Nożownik (ZRC 17+) ukryty").to.not.include("nozownik");
        const nozownik = app.element.querySelector(".neuro-tw-szt[data-sztuczka=nozownik]");
        expect(nozownik.querySelector("[data-neuro-tw-braki]")?.textContent).to.contain("ZRC 17+");
        if (game.user.isGM) expect(nozownik.querySelector("[data-action=wybierzSztuczke]").disabled, "MG może (D7)").to.equal(false);
        const filtr = app.element.querySelector("[data-neuro-tw-filtr]");
        filtr.checked = false;
        filtr.dispatchEvent(new Event("change", { bubbles: true }));
        expect(widoczne(app)).to.have.length(Object.keys(SZTUCZKI).length);
        const q = app.element.querySelector("[data-neuro-tw-szukaj]");
        q.value = "nożow";
        q.dispatchEvent(new Event("input", { bubbles: true }));
        expect(widoczne(app)).to.deep.equal(["nozownik"]);
      });

      it("[Biorę 50 gambli]: krok zrobiony, Sprzęt bieżący; [Zmień] wraca do wyboru", async function () {
        this.timeout(20000);
        const { pc, app } = await naSztuczce("tworzenie szt gamble");
        app.element.querySelector("[data-action=bioreGamble]").click();
        await waitFor(() => stanTworzenia(pc)?.zrobione.includes("sztuczka"), { label: "krok zrobiony" });
        expect(stanTworzenia(pc).sztuczkaWybor).to.deep.equal({ rodzaj: "gamble" });
        expect(stanTworzenia(pc).krok).to.equal("sprzet");
        expect(krokiPostaci(pc)[3].zrobiony).to.equal(true);
        app.widok = "sztuczka";
        await app.render();
        app.element.querySelector("[data-action=zmienSztuczke]").click();
        await waitFor(() => !stanTworzenia(pc)?.zrobione.includes("sztuczka"), { label: "krok cofnięty" });
        expect(stanTworzenia(pc).sztuczkaWybor).to.equal(null);
      });

      it("Sztuczka bez awansu: wybór z okna robi krok; zdjęta z karty — krok wraca", async function () {
        this.timeout(20000);
        const { pc, app } = await naSztuczce("tworzenie szt szachista");
        app.element.querySelector(".neuro-tw-szt[data-sztuczka=szachista] [data-action=wybierzSztuczke]").click();
        await waitFor(() => krokiPostaci(pc)[3].zrobiony, { label: "krok zrobiony" });
        const item = TS.sztuczkaZKroku(pc, "szachista");
        expect(item, "Szachista na karcie").to.exist;
        expect(stanTworzenia(pc).sztuczkaWybor).to.include({ rodzaj: "sztuczka", id: "szachista" });
        await item.delete();
        expect(krokiPostaci(pc)[3].zrobiony, "fakt z karty cofa krok").to.equal(false);
      });

      it("wybrana Sztuczka, której wymagania przestały być spełnione — uwaga przy wybranej", async function () {
        this.timeout(20000);
        const { pc, app } = await naSztuczce("tworzenie szt juz nie");
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} Nożownik`, type: "feat", flags: { [MODULE_ID]: { sztuczka: "nozownik" } } }]);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { sztuczkaWybor: { rodzaj: "sztuczka", id: "nozownik" }, zrobione: ["cechy", "pochodzenie", "sztuczka"] });
        app.widok = "sztuczka";
        await app.render();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-juz-nie]"), { label: "uwaga o wymaganiach" });
        expect(app.element.querySelector("[data-neuro-tw-juz-nie]").textContent).to.contain("ZRC 17+");
      });

      it("D7: MG daje Sztuczkę mimo braków — wybór oznaczony brakami", async function () {
        this.timeout(20000);
        if (!game.user.isGM) this.skip();
        const { pc, app } = await naSztuczce("tworzenie szt mg");
        expect(await TS.uruchomSztuczke(app, "nozownik", { bezPytania: true })).to.equal(true);
        await waitFor(() => krokiPostaci(pc)[3].zrobiony, { label: "krok zrobiony" });
        expect(stanTworzenia(pc).sztuczkaWybor.mg?.[0]).to.contain("ZRC 17+");
        await waitFor(() => app.element.querySelector("[data-neuro-tw-mg]"), { label: "oznaczenie MG w oknie" });
      });

      it("Szybko: Ćwiczenie czyni mistrza przez okno awansu — SIŁ na 18 zablokowana z uwagą, +1/+1 w księdze", async function () {
        this.timeout(40000);
        const { pc, app } = await naSztuczce("tworzenie szt cwiczenie");
        await pc.update({ "system.abilities.str.value": 18 }); // poza księgą (D16)
        app.element.querySelector(".neuro-tw__pasek [data-action=wybierzSztuczke][data-sztuczka=cwiczenieCzyniMistrza]").click();
        await waitFor(() => app.menedzer?.rendered && app.menedzer.step?.flow?.constructor?.name === "AbilityScoreImprovementFlow", { label: "krok ASI" });
        const manager = app.menedzer;
        await waitFor(() => manager.element.querySelector("[data-neuro-tw-limit]"), { label: "uwaga limitu" });
        expect(manager.element.querySelector("[data-neuro-tw-limit]").textContent).to.contain("SIŁ ma już 18 — limit 18 przy tworzeniu");
        expect(manager.element.querySelector("li[data-score=str] [data-action=increase]"), "SIŁ bez [+]").to.not.exist;
        for (const c of ["dex", "int"]) {
          manager.element.querySelector(`li[data-score=${c}] [data-action=increase]`).click();
          await waitFor(() => (manager.step.flow.advancement.value.assignments?.[c] ?? 0) === 1, { label: `+1 ${c}` });
        }
        manager.element.querySelector("[data-action=complete], [data-action=next]").click();
        await waitFor(() => app.menedzer === null, { label: "menedżer zamknięty", timeout: 8000 });
        await waitFor(() => stanTworzenia(pc).ksiega.some(w => w.zrodlo === "sztuczka"), { label: "księga ze Sztuczką" });
        expect(stanTworzenia(pc).ksiega.filter(w => w.zrodlo === "sztuczka").map(w => w.cecha).sort()).to.deep.equal(["dex", "int"]);
        expect(pc.system._source.abilities.dex.value).to.equal(GOTOWE_CECHY.spec.dex + 1);
        expect(krokiPostaci(pc)[3].zrobiony).to.equal(true);
      });
    });

    describe("Krok Sprzęt (E4)", function () {
      const znak = i => i.flags?.[MODULE_ID]?.tworzenieSprzet?.ref;
      const li0 = (app, ref) => app.element.querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"]`);
      /** Postać po krokach 1–4 (klasa bez advancementu, gotowe Cechy, tło, Sztuczka albo gamble), okno na kroku 5. */
      async function naSprzecie(klasa, nazwa, { gamble = false, items = [] } = {}) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [
          { name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: klasa, levels: 1 } },
          { name: `${SCRATCH_PREFIX} tło`, type: "background" },
          ...(gamble ? [] : [{ name: `${SCRATCH_PREFIX} Szachista`, type: "feat", flags: { [MODULE_ID]: { sztuczka: "szachista" } } }]),
          ...items
        ]);
        await TC.zapiszCechy(pc, { baza: GOTOWE_CECHY[klasa], metoda: "gotowe" });
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, {
          zrobione: ["cechy", "pochodzenie", "sztuczka"], krok: "sprzet",
          sztuczkaWybor: gamble ? { rodzaj: "gamble" } : { rodzaj: "sztuczka", id: "szachista" }
        });
        await otworzTworzenie(pc, { krok: "sprzet" });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered && app.element.querySelector("[data-neuro-tw-plecak]"), { label: "krok Sprzęt narysowany" });
        return { pc, app };
      }
      const zmien = (el, value) => { el.value = value; el.dispatchEvent(new Event("change", { bubbles: true })); };

      it("(B) i plecak: przedmioty ze znacznikiem, Zasoby, krok zrobiony; [Zmień sprzęt] zabiera dokładnie je", async function () {
        this.timeout(40000);
        const { pc, app } = await naSprzecie("brutal", "sprzet B");
        const przed = pc.items.size;
        app.element.querySelector("[data-action=opcjaSprzetu][data-opcja=B]").click();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-opcja-b]"), { label: "lista (B)" });
        expect(app.element.querySelector(".neuro-tw-sklep"), "bez budżetu — bez sklepu").to.not.exist;
        expect(await TE.wezSprzet(app, { bezPytania: true })).to.equal(true);
        expect(krokiPostaci(pc)[4].zrobiony).to.equal(true);
        const dane = stanTworzenia(pc).sprzet.dane;
        const zestaw = pc.items.filter(i => znak(i));
        expect(pc.items.size - przed).to.equal(dane.length);
        expect(zestaw.map(i => i.id).sort()).to.deep.equal([...dane].sort());
        const refs = zestaw.map(znak);
        for (const r of ["weapon:kafar", "weapon:obrzyn", "raw:kompas", "zestaw:plecak", "zestaw:manierka", "prowiant:prowiant"]) expect(refs, r).to.include(r);
        expect(refs.filter(r => r === "weapon:oszczep"), "broń osobno").to.have.length(3);
        const naboje = zestaw.find(i => znak(i) === "ammo:12ga_b");
        expect(naboje.type).to.equal("consumable");
        expect(naboje.system.type?.value, "amunicja w Zasobach").to.equal("ammo");
        expect(naboje.system.quantity).to.equal(10);
        // D14: broń bez naboi — Obrzyn z paczki ma 2 w lufach, ze sprzętu początkowego 0 (naboje klasy w Zasobach).
        const obrzyn = zestaw.find(i => znak(i) === "weapon:obrzyn");
        expect(obrzyn.flags[MODULE_ID].rounds, "Obrzyn pusty").to.deep.equal([]);
        expect(obrzyn.flags[MODULE_ID].chamber?.caliberId ?? null).to.equal(null);
        expect(zestaw.find(i => znak(i) === "prowiant:prowiant").system.quantity).to.equal(ZESTAWY_KLAS_BRUTAL_PROWIANT);
        // E4b (D22): plecak klasy od razu na Plecach.
        await waitFor(() => wornBackpack(pc)?.id === zestaw.find(i => znak(i) === "zestaw:plecak").id, { label: "plecak na Plecach" });
        await waitFor(() => app.element.querySelector("[data-neuro-tw-sprzet-wydany]"), { label: "widok wydanego" });
        expect(await TE.zmienSprzet(app, { bezPytania: true })).to.equal(true);
        expect(pc.items.filter(i => znak(i))).to.have.length(0);
        expect(pc.items.size).to.equal(przed);
        expect(krokiPostaci(pc)[4].zrobiony).to.equal(false);
        expect(stanTworzenia(pc).sprzetSzkic.opcja, "wybory zostają do ponowienia").to.equal("B");
      });

      it("(A): sklep w budżecie z gamble — [+] gaśnie ponad budżet, wybór i tytuły wymagane, reszta → amunicja", async function () {
        this.timeout(40000);
        const { pc, app } = await naSprzecie("spec", "sprzet A", { gamble: true });
        const o = { kolor: kolorNeuroshimy(), kobalt: isKobaltEnabled() };
        const budzet = CLASSES.spec.startingEquipment.choice.A.gb + 50;
        expect(app.element.querySelector(".neuro-tw-sklep .noe-subtitle").textContent).to.contain(`Budżet ${budzet}`);
        const wez = () => app.element.querySelector("[data-action=wezSprzet]");
        expect(wez().disabled, "bez zestawu narzędzi i tytułów").to.equal(true);
        zmien(app.element.querySelector("select[data-neuro-tw-wybor=zestawNarzedzi]"), "toolkit:mechanika");
        await waitFor(() => app.szkicSprzetu?.wybory?.zestawNarzedzi === "toolkit:mechanika", { label: "zestaw narzędzi" });
        app.szkicSprzetu.ksiazki = ["Własny tytuł", KSIAZKI[0].tytul];
        await app.render();
        const plus = ref => app.element.querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"] [data-action=kupSprzet]`);
        plus("chemia:medpak").click();
        await waitFor(() => app.szkicSprzetu.koszyk.some(p => p.ref === "chemia:medpak"), { label: "medpak w koszyku" });
        const medpak = wpisSklepu("chemia:medpak", o).cena;
        const drogi = katalogSklepu(o).find(w => w.cena > budzet - medpak);
        await waitFor(() => plus(drogi.ref)?.disabled === true, { label: `[+] ${drogi.nazwa} gaśnie` });
        zmien(app.element.querySelector("select[data-neuro-tw-kaliber]"), "9mm");
        await waitFor(() => app.szkicSprzetu.kaliber === "9mm" && wez()?.disabled === false, { label: "kaliber i [Weź sprzęt]" });
        expect(await TE.wezSprzet(app, { bezPytania: true })).to.equal(true);
        const sp = stanTworzenia(pc).sprzet;
        const k9 = AMMO_CALIBERS.find(c => c.id === "9mm");
        expect(sp.wydane).to.equal(medpak);
        expect(sp.reszta.sztuk).to.equal(resztaNaAmunicje(budzet - medpak, k9, { kolor: o.kolor }).sztuk);
        expect(pc.items.find(i => znak(i) === "ammo:9mm").system.quantity).to.equal(sp.reszta.sztuk);
        expect(pc.items.some(i => znak(i) === "toolkit:mechanika")).to.equal(true);
        const ksiazki = pc.items.filter(i => znak(i) === "raw:ksiazka").map(i => i.name).sort();
        expect(ksiazki).to.have.length(2);
        expect(ksiazki.join("|")).to.contain("Własny tytuł").and.contain(KSIAZKI[0].tytul);
      });

      // Uwagi MG 2026-11-29 (5.1–5.4): podgląd przedmiotu, przedmioty poza budżetem, korekta budżetu.
      it("sklep wg budżetu startowego (D37): pod kreską zwinięte „Poza budżetem”, zakupy nie zmieniają kolejności, lista nie wraca na górę", async function () {
        this.timeout(40000);
        const { app } = await naSprzecie("brutal", "sprzet D37");
        const o = { kolor: kolorNeuroshimy(), kobalt: isKobaltEnabled() };
        const budzet = CLASSES.brutal.startingEquipment.choice.A.gb;
        const lista = () => app.element.querySelector(".neuro-tw-sklep__lista");
        const kolejnosc = () => [...lista().children].map(li => li.dataset.ref ?? "|");
        const li = ref => lista().querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"]`);
        const poza = katalogSklepu(o).filter(w => w.cena > budzet);
        expect(poza.length, "jest co schować").to.be.above(0);
        // Sklep otwiera się na grupie Broń; licznik pod kreską liczy to, co pasuje do filtra — tu wszystkie grupy.
        expect(app.grupaSklepu).to.equal("bron");
        expect(app.element.querySelector("[data-neuro-tw-granica-liczba]").textContent, "licznik wg filtra grupy")
          .to.equal(String(poza.filter(w => w.grupa === "bron").length));
        zmien(app.element.querySelector("[data-neuro-tw-sklep-grupa]"), "");
        const przed = kolejnosc();
        expect(przed.slice(przed.indexOf("|") + 1).sort(), "pod kreską dokładnie to, na co budżet nie starcza").to.deep.equal(poza.map(w => w.ref).sort());
        expect(li(poza[0].ref).hidden, "zwinięte").to.equal(true);
        expect(li(poza[0].ref).classList.contains("is-poza-budzetem")).to.equal(true);
        expect(app.element.querySelector("[data-neuro-tw-granica-liczba]").textContent).to.equal(String(poza.length));
        const granica = () => app.element.querySelector("[data-neuro-tw-poza-budzetem]");
        granica().click();
        expect(li(poza[0].ref).hidden, "rozwinięte").to.equal(false);
        expect(granica().getAttribute("aria-expanded")).to.equal("true");
        granica().click();
        expect(li(poza[0].ref).hidden, "zwinięte znowu").to.equal(true);
        const szukaj = app.element.querySelector("[data-neuro-tw-sklep-szukaj]");
        szukaj.value = poza[0].nazwa.toLowerCase();
        szukaj.dispatchEvent(new Event("input"));
        expect(li(poza[0].ref).hidden, "szukanie sięga pod kreskę").to.equal(false);
        szukaj.value = "";
        szukaj.dispatchEvent(new Event("input"));
        // Zakup najdroższego, na co starcza: kolejność ta sama, reszta budżetu przygasza to, na co nie starcza.
        const kup = katalogSklepu(o).filter(w => w.cena <= budzet).sort((a, b) => Math.abs(a.cena - budzet / 2) - Math.abs(b.cena - budzet / 2))[0];
        lista().scrollTop = 600;
        const top = lista().scrollTop;
        expect(top, "lista się przewija").to.be.above(0);
        li(kup.ref).querySelector("[data-action=kupSprzet]").click();
        await waitFor(() => app.szkicSprzetu.koszyk.some(p => p.ref === kup.ref) && lista()?.querySelector(".is-za-drogi"), { label: "zakup i przygaszone" });
        expect(kolejnosc(), "kolejność bez zmian").to.deep.equal(przed);
        expect(Math.abs(lista().scrollTop - top), "przewinięcie zostaje po przerysowaniu").to.be.below(2);
        const zostalo = budzet - kup.cena;
        const zaDrogi = katalogSklepu(o).find(w => w.cena <= budzet && w.cena > zostalo && w.ref !== kup.ref);
        expect(li(zaDrogi.ref).classList.contains("is-za-drogi"), zaDrogi.nazwa).to.equal(true);
        expect(li(zaDrogi.ref).querySelector(".neuro-tw-sklep__cena").dataset.tooltip).to.contain("brakuje");
        expect(getComputedStyle(li(zaDrogi.ref).querySelector(".neuro-tw-sklep__cena")).color, "cena w kolorze ostrzeżenia")
          .to.not.equal(getComputedStyle(li(katalogSklepu(o).find(w => w.cena > 0 && w.cena <= zostalo).ref).querySelector(".neuro-tw-sklep__cena")).color);
      });

      it("podgląd przedmiotu (D38): dymek z kartą dnd5e nad nazwą, klik rozwija ją w wierszu; ulepszenie bez wpisu — karta z danych", async function () {
        this.timeout(40000);
        const { app } = await naSprzecie("brutal", "sprzet D38");
        const o = { kolor: kolorNeuroshimy(), kobalt: isKobaltEnabled() };
        const bron = katalogSklepu(o).find(w => w.ref === "weapon:maczuga") ?? katalogSklepu(o).find(w => w.ref.startsWith("weapon:"));
        const nazwa = ref => app.element.querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"] .neuro-tw-sklep__nazwa`);
        const karta = ref => app.element.querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"] [data-neuro-tw-karta]`);
        // Dymek liczy się przy pierwszym najechaniu (karta z kompendium, bez „Niewyposażone”/„Brak biegłości”).
        nazwa(bron.ref).dispatchEvent(new PointerEvent("pointerenter"));
        await waitFor(() => nazwa(bron.ref)?.dataset.tooltipHtml, { label: "dymek z kartą" });
        expect(nazwa(bron.ref).dataset.tooltipClass).to.equal(TE.__testing.KLASY_DYMKA);
        const tpl = document.createElement("template");
        tpl.innerHTML = nazwa(bron.ref).dataset.tooltipHtml;
        expect(tpl.content.querySelector(".title")?.textContent.trim(), "nazwa na karcie").to.not.equal("");
        expect(tpl.content.textContent, "bez stanu „na postaci”").to.not.contain(game.i18n.localize("DND5E.Unequipped"));
        expect(tpl.content.querySelector(".lock-hint"), "bez podpowiedzi przypinania").to.not.exist;
        nazwa(bron.ref).click();
        await waitFor(() => karta(bron.ref)?.querySelector(".title"), { label: "karta w wierszu", timeout: 8000 });
        expect(nazwa(bron.ref).getAttribute("aria-expanded")).to.equal("true");
        expect(nazwa(bron.ref).dataset.tooltipHtml, "rozwinięta — bez dymka").to.equal(undefined);
        expect(getComputedStyle(karta(bron.ref)).position, "karta w wierszu, nie pływająca").to.equal("static");
        nazwa(bron.ref).click();
        await waitFor(() => !karta(bron.ref), { label: "drugi klik zwija" });
        await waitFor(() => nazwa(bron.ref)?.dataset.tooltipHtml, { label: "po zwinięciu dymek od razu (z pamięci)" });
        // Bagnet nie ma wpisu w kompendium: karta z danych sklepu, opis z definicji ulepszenia.
        expect(TE.__testing._opisUlepszenia(ADDON_DEFS.kolimator)).to.contain("Nasadka").and.contain("(SM)").and.contain("palna krótka").and.contain("+2 TA (normalny zasięg)");
        const bagnet = "addon:bagnet";
        if (!li0(app, bagnet)) return; // poza katalogiem tej konfiguracji (Kobalt) — wystarczy opis z definicji
        nazwa(bagnet).click();
        await waitFor(() => karta(bagnet)?.textContent.includes("uchwyt bagnetu"), { label: "karta bagnetu w wierszu", timeout: 8000 });
      });

      // Uwaga MG 2026-11-29: plecak i zestaw (B) były „anonimowe” — ile TT daje Kurtka ćwiekowana?
      it("podgląd plecaka, (B) i wydanego sprzętu: chip z kartą w dymku, klik rozwija ją pod listą; każda pozycja zestawów ma kartę i ikonę modułu", async function () {
        this.timeout(60000);
        const { pc, app } = await naSprzecie("twardziel", "sprzet podgląd zestawu"); // bez wyborów w plecaku — [Weź sprzęt] od razu
        const chip = (gdzie, ref) => app.element.querySelector(`${gdzie} .neuro-tw-sprzet__chip[data-neuro-tw-podglad="${ref}"]`);
        const karta = gdzie => app.element.querySelector(`${gdzie} [data-neuro-tw-karta]`);
        // Plecak: dymek przy pierwszym najechaniu, klik — karta pod chipami, drugi klik — zwija.
        chip("[data-neuro-tw-plecak]", "zestaw:palatka").dispatchEvent(new PointerEvent("pointerenter"));
        await waitFor(() => chip("[data-neuro-tw-plecak]", "zestaw:palatka")?.dataset.tooltipHtml, { label: "dymek pałatki" });
        chip("[data-neuro-tw-plecak]", "zestaw:palatka").click();
        await waitFor(() => karta("[data-neuro-tw-plecak]")?.querySelector(".title")?.textContent.includes("Pałatka"), { label: "karta pałatki", timeout: 8000 });
        expect(chip("[data-neuro-tw-plecak]", "zestaw:palatka").getAttribute("aria-expanded")).to.equal("true");
        expect(getComputedStyle(karta("[data-neuro-tw-plecak]")).position, "pod listą, nie pływająca").to.equal("static");
        expect(karta("[data-neuro-tw-plecak]").querySelector("img")?.getAttribute("src"), "ikona Codexa").to.match(/icons\/items\/loot\/palatka\.svg$/);
        chip("[data-neuro-tw-plecak]", "zestaw:palatka").click();
        await waitFor(() => !karta("[data-neuro-tw-plecak]"), { label: "drugi klik zwija" });
        // (B): pancerz mówi, ile daje TT (Uwaga MG: Kurtka ćwiekowana Cwaniaka — ten sam mechanizm).
        app.element.querySelector("[data-action=opcjaSprzetu][data-opcja=B]").click();
        await waitFor(() => chip("[data-neuro-tw-opcja-b]", "armor:plate-carrier-i"), { label: "lista (B)" });
        chip("[data-neuro-tw-opcja-b]", "armor:plate-carrier-i").click();
        await waitFor(() => /Trudność Trafienia/.test(app.element.querySelector("[data-neuro-tw-opcja-b] ~ [data-neuro-tw-karta]")?.textContent ?? ""), { label: "karta pancerza z TT", timeout: 8000 });
        // Wydany sprzęt: chip prowadzi do przedmiotu na postaci.
        expect(await TE.wezSprzet(app, { bezPytania: true })).to.equal(true);
        app.widok = "sprzet"; // [Weź sprzęt] prowadzi dalej; gracz wraca do kroku 5
        await app.render();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-sprzet-wydany]"), { label: "sprzęt wydany" });
        const bron = pc.items.find(i => znak(i) === "weapon:empepiatka");
        // Zapis stanu przerysowuje okno jeszcze po [Weź sprzęt] — klik w odłączony chip ginie; klikamy, aż akcja go przyjmie.
        const klucz = `wydany|${bron.uuid}`;
        await waitFor(() => {
          if (app.podgladZestawu !== klucz) chip("", bron.uuid)?.click();
          return karta("")?.querySelector(".title")?.textContent.includes(bron.name);
        }, { label: "karta przedmiotu z postaci", timeout: 8000 });
        // Każda pozycja plecaków, „zawsze”, (B) i Zasobów wszystkich klas: karta i ikona modułu (nie rdzenia).
        const refs = new Set(Object.values(ZESTAWY_KLAS).flatMap(z => [...z.plecak, ...z.zawsze.filter(x => x.ref), ...z.B].map(p => p.ref)));
        const braki = [];
        for (const ref of refs) {
          const html = await TE.kartaPodgladu(ref);
          const src = html?.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? "";
          if (!html || !src.startsWith(`modules/${MODULE_ID}/`)) braki.push(`${ref}: ${html ? src || "bez ikony" : "bez karty"}`);
        }
        expect(braki, braki.join("; ")).to.have.length(0);
      });

      it("korekta budżetu (D36): ± gb w kroku, zapisana ze sprzętem, w Podsumowaniu i na szepcie po zatwierdzeniu; krok nie wraca", async function () {
        this.timeout(40000);
        const { pc, app } = await naSprzecie("brutal", "sprzet D36");
        const budzet = CLASSES.brutal.startingEquipment.choice.A.gb;
        const pole = () => app.element.querySelector("input[data-neuro-tw-korekta]");
        const naglowek = () => app.element.querySelector(".neuro-tw-sklep .noe-subtitle")?.textContent ?? "";
        expect(pole(), "pole korekty").to.exist;
        zmien(pole(), "100");
        await waitFor(() => naglowek().includes(`Budżet ${budzet + 100}`), { label: "budżet z korektą" });
        expect(naglowek()).to.contain("korekta +100");
        zmien(pole(), "-9999");
        await waitFor(() => !app.element.querySelector(".neuro-tw-sklep"), { label: "budżet 0 — bez sklepu" });
        expect(TE.kontekstSprzetu(pc, "A", -9999).budzet.gb).to.equal(0);
        zmien(pole(), "100");
        await waitFor(() => naglowek().includes(`Budżet ${budzet + 100}`), { label: "korekta z powrotem" });
        expect(await TE.wezSprzet(app, { bezPytania: true })).to.equal(true);
        expect(stanTworzenia(pc).sprzet).to.include({ korekta: 100, budzet: budzet + 100 });
        expect(krokiPostaci(pc)[4].zrobiony, "korekta to część wydanego sprzętu — krok zostaje").to.equal(true);
        await waitFor(() => app.element.querySelector("[data-neuro-tw-sprzet-wydany]")?.textContent.includes("korekta +100"), { label: "korekta przy wydanym" });
        const st = stanTworzenia(pc);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { ...st, zrobione: [...new Set([...st.zrobione, "wyglad", "choroba"])], krok: "podsumowanie" });
        app.widok = "podsumowanie";
        await app.render();
        await waitFor(() => app.element.textContent.includes("Korekta budżetu"), { label: "korekta w Podsumowaniu" });
        const r = await TPS.zatwierdzTworzenie(pc, { bezPytania: true });
        expect(r.ok, r.blad).to.equal(true);
        const szept = game.messages.contents.findLast(m => m.flags?.[MODULE_ID]?.[TPS.__testing.KARTA_ZATWIERDZENIA]?.actorUuid === pc.uuid);
        expect(szept?.content, "szept do MG").to.contain("Korekta budżetu sprzętu: +100");
      });

      it("Nówka sztuka (Asgard): osobne miejsce do 100 gb poza budżetem — sklep także przy (B) bez gambli", async function () {
        this.timeout(40000);
        const nowka = { name: `${SCRATCH_PREFIX} Nówka sztuka`, type: "feat", flags: { [MODULE_ID]: { originAbilityId: "nowka-sztuka" } } };
        const { pc, app } = await naSprzecie("twardziel", "sprzet nowka", { items: [nowka] });
        app.element.querySelector("[data-action=opcjaSprzetu][data-opcja=B]").click();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-opcja-b]") && app.element.querySelector("[data-neuro-tw-nowka]"), { label: "(B) i miejsce na Nówkę" });
        const o = { kolor: kolorNeuroshimy(), kobalt: isKobaltEnabled() };
        const tani = katalogSklepu(o).find(w => w.cena <= 100 && w.cena > 20);
        const drogi = katalogSklepu(o).find(w => w.cena > 100);
        const btn = ref => app.element.querySelector(`.neuro-tw-sklep__poz[data-ref="${ref}"] [data-action=nowkaSprzet]`);
        expect(btn(drogi.ref), "ponad 100 gb — bez przycisku").to.not.exist;
        expect(app.element.querySelector("[data-action=kupSprzet]"), "bez budżetu — bez [+]").to.not.exist;
        btn(tani.ref).click();
        await waitFor(() => app.szkicSprzetu.nowka === tani.ref, { label: "Nówka wybrana" });
        expect(await TE.wezSprzet(app, { bezPytania: true })).to.equal(true);
        expect(pc.items.some(i => znak(i) === tani.ref)).to.equal(true);
        expect(stanTworzenia(pc).sprzet).to.include({ nowka: tani.ref, wydane: 0, budzet: 0 });
      });

      it("zmiana budżetu po wydaniu (gamble zamiast Sztuczki) cofa krok z powodem; Szybko: (B) bierze od razu", async function () {
        this.timeout(40000);
        const { pc, app } = await naSprzecie("twardziel", "sprzet szybko");
        app.element.querySelector("[data-action=szybkiSprzet]").click();
        await waitFor(() => krokiPostaci(pc)[4].zrobiony, { label: "Szybko: wzięte od razu" });
        expect(stanTworzenia(pc).sprzet.opcja).to.equal("B");
        const stan = stanTworzenia(pc);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { ...stan, sztuczkaWybor: { rodzaj: "gamble" } });
        expect(krokiPostaci(pc)[4].zrobiony, "budżet +50 — krok do zmiany").to.equal(false);
        app.widok = "sprzet";
        await app.render();
        await waitFor(() => app.element.querySelector("[data-neuro-tw-sprzet-wydany]")?.textContent.includes("Budżet zmienił się"), { label: "powód w kroku" });
        expect(app.element.querySelector("[data-action=zmienSprzet]")).to.exist;
      });
    });

    describe("Krok Wygląd i wiek, krok Choroba i fobia (E5)", function () {
      /** Postać po krokach 1–5 (gotowe Cechy Speca, tło, gamble, sprzęt na karcie), okno na `krok`. */
      async function poSprzecie(nazwa, krok, flaga = {}) {
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} ${nazwa}` });
        await pc.createEmbeddedDocuments("Item", [
          { name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "spec", levels: 1 } },
          { name: `${SCRATCH_PREFIX} tło`, type: "background" }
        ]);
        await TC.zapiszCechy(pc, { baza: GOTOWE_CECHY.spec, metoda: "gotowe" });
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { zrobione: ["cechy", "pochodzenie", "sztuczka", "sprzet"], krok, sztuczkaWybor: { rodzaj: "gamble" }, ...flaga });
        await otworzTworzenie(pc, { krok });
        const app = okno(pc);
        otwarte.push(app);
        await waitFor(() => app?.rendered, { label: "okno narysowane" });
        return { pc, app };
      }

      it("Wygląd: zapis na kartę (imię, wzrost, waga, wiek) i do stanu; wiek 30–49 wymaga wyboru D4", async function () {
        this.timeout(20000);
        if (kolorNeuroshimy() !== "brak") this.skip(); // obowiązki z Koloru zmieniają oczekiwania
        const { pc, app } = await poSprzecie("wyglad", "wyglad");
        await waitFor(() => app.element.querySelector("[data-neuro-tw-wyglad=wiek]"), { label: "krok Wygląd" });
        Object.assign(TW.szkicWygladu(app), { imie: `${SCRATCH_PREFIX} Rocky`, sylwetka: "atletyczna", wzrost: 182, waga: 84, wiek: 35 });
        await app.render();
        expect(app.element.querySelector("[data-action=zapiszWyglad]").disabled, "30–49 bez wyboru").to.equal(true);
        expect(app.element.querySelectorAll("input[data-neuro-tw-wyglad=wybor]")).to.have.length(2);
        const r0 = await TW.zapiszWyglad(pc, TW.szkicWygladu(app));
        expect(r0.ok).to.equal(false);
        TW.szkicWygladu(app).wybor = "fobia";
        const r = await TW.zapiszWyglad(pc, TW.szkicWygladu(app));
        expect(r.ok, r.bledy.join("; ")).to.equal(true);
        expect(pc.name).to.equal(`${SCRATCH_PREFIX} Rocky`);
        expect(pc.system.details).to.include({ height: "182 cm", weight: "84 kg", age: "35" });
        expect(stanTworzenia(pc).wyglad).to.include({ wiek: 35, wybor: "fobia", sylwetka: "atletyczna" });
        expect(krokiPostaci(pc)[5].zrobiony).to.equal(true);
        expect(krokiPostaci(pc)[6].biezacy).to.equal(true);
      });

      it("Choroba: przyjęcie (+1, wpis zdrowia, 3 dawki drugiego leku Hemofilii — D21); fobia dobrowolna — odmowa −1; [Zmień] cofa", async function () {
        this.timeout(30000);
        if (kolorNeuroshimy() !== "brak") this.skip();
        const { pc, app } = await poSprzecie("choroba", "choroba", {
          zrobione: ["cechy", "pochodzenie", "sztuczka", "sprzet", "wyglad"],
          wyglad: { sylwetka: "krepa", wzrost: 160, waga: 75, wiek: 35, plec: "", wybor: "choroba" },
          choroba: { rzuty: [1, 6] }, fobia: { rzuty: [1, 2] }
        });
        await waitFor(() => app.element.querySelector("[data-neuro-tw-rodzaj=choroba] [data-neuro-tw-obowiazkowa]"), { label: "choroba obowiązkowa (wiek, D4)" });
        const sekcja = r => app.element.querySelector(`[data-neuro-tw-rodzaj=${r}]`);
        expect(sekcja("choroba").querySelector("[data-neuro-tw-odmowa-opcja]"), "obowiązkowa — bez odmowy (D3)").to.not.exist;
        expect(sekcja("fobia").querySelector("[data-neuro-tw-odmowa-opcja]"), "fobia dobrowolna — z odmową").to.exist;
        // Uwaga MG 2026-11-29: jedno pole Cechy na rodzaj — premia albo kara zależnie od wyboru; lek z podpisem.
        for (const r of ["choroba", "fobia"]) expect(sekcja(r).querySelectorAll("select[data-pole=cecha]"), `${r}: jedno pole Cechy`).to.have.length(1);
        expect(sekcja("choroba").querySelector("[data-neuro-tw-decyzja]").textContent).to.contain("Premia: +1 do Cechy").and.to.contain("Lek na start (3 dawki)");
        const odm = sekcja("fobia").querySelector("[data-neuro-tw-odmowa-opcja] input[type=radio]");
        odm.checked = true;
        odm.dispatchEvent(new Event("change", { bubbles: true }));
        await waitFor(() => sekcja("fobia")?.querySelector("[data-neuro-tw-decyzja].is-odmowa"), { label: "odmowa wybrana" });
        const dec = sekcja("fobia").querySelector("[data-neuro-tw-decyzja]");
        expect(dec.textContent).to.contain("Kara za odmowę: −1 do Cechy");
        const [, przed, po] = dec.querySelector("select[data-pole=cecha] option[value=str]").textContent.match(/(\d+) → (\d+)/);
        expect(Number(po), "opcja mówi, co się stanie: −1").to.equal(Number(przed) - 1);
        expect(dec.querySelector("[data-action=odmowChoroby]")?.disabled, "bez Cechy — nieaktywny").to.equal(true);
        expect(dec.querySelector("[data-action=przyjmijChorobe]"), "przy odmowie nie ma [Przyjmij]").to.not.exist;
        const pole = dec.querySelector("select[data-pole=cecha]");
        pole.value = "str";
        pole.dispatchEvent(new Event("change", { bubbles: true }));
        await waitFor(() => sekcja("fobia")?.querySelector("[data-action=odmowChoroby]:not([disabled])")?.textContent.includes("−1 SIŁ"), { label: "[Odmów obu: −1 SIŁ]" });
        const kon = pc.system._source.abilities.con.value;
        const sil = pc.system._source.abilities.str.value;
        expect((await TH.odmowChoroby(pc, "choroba", { cecha: "str" })).ok, "odmowa obowiązkowej").to.equal(false);
        const r = await TH.przyjmijChorobe(pc, "choroba", { nr: 0, cecha: "con", lek: 1 });
        expect(r.ok, r.blad).to.equal(true);
        const wpis = getChoroby(pc).find(e => e.key === "hemofilia");
        expect(wpis, "wpis Stan zdrowia").to.exist;
        const lek = pc.items.get(wpis.itemId);
        expect(lek?.name).to.contain("Preparaty krwiopochodne");
        expect(lek.system.quantity).to.equal(3);
        expect(pc.system._source.abilities.con.value).to.equal(kon + 1);
        expect(stanTworzenia(pc).ksiega.some(w => w.zrodlo === "choroba" && w.cecha === "con")).to.equal(true);
        expect((await TH.odmowChoroby(pc, "fobia", { cecha: "str" })).ok).to.equal(true);
        expect(pc.system._source.abilities.str.value).to.equal(sil - 1);
        expect(getFobie(pc)).to.have.length(0);
        await app.render();
        await waitFor(() => app.element.querySelector("[data-action=dalejChoroba]")?.disabled === false, { label: "[Dalej] gotowe" });
        app.element.querySelector("[data-action=dalejChoroba]").click();
        await waitFor(() => krokiPostaci(pc)[6].zrobiony, { label: "krok 7 zrobiony" });
        // Wiek 55 po fakcie: fobia obowiązkowa, odmowa się nie liczy — krok wraca.
        const stan = stanTworzenia(pc);
        await pc.setFlag(MODULE_ID, FLAG_TWORZENIE, { ...stan, wyglad: { ...stan.wyglad, wiek: 55, wybor: null } });
        expect(krokiPostaci(pc)[6].zrobiony, "wiek 55 — fobia obowiązkowa").to.equal(false);
        expect(await TH.zmienChorobe(pc, "choroba")).to.equal(true);
        expect(getChoroby(pc).some(e => e.key === "hemofilia"), "wpis zdjęty").to.equal(false);
        expect(pc.items.has(wpis.itemId), "lek zdjęty").to.equal(false);
        expect(pc.system._source.abilities.con.value).to.equal(kon);
        expect(stanTworzenia(pc).choroba.rzuty, "para k8 zostaje").to.deep.equal([1, 6]);
      });
    });

    describe("Wymagania w awansie i wieloklasowość (E3b)", function () {
      it("noszone z Oporządzenia: pancerz na tułowiu, ochraniacze, hełm, tarcza", function () {
        const it = (typ, extra = {}) => ({ system: { equipped: true, type: { value: typ } }, flags: {}, ...extra });
        const nic = { pancerz: false, ochraniacze: false, helm: false, tarcza: false };
        expect(WP.noszonePostaci({ itemTypes: { equipment: [] } })).to.deep.equal(nic);
        const n = WP.noszonePostaci({ itemTypes: { equipment: [
          it("medium"), it("shield"), it("trinket", { flags: { [MODULE_ID]: { armorId: "helm" } } })] } });
        expect(n).to.deep.equal({ ...nic, pancerz: true, helm: true, tarcza: true });
        const nog = WP.noszonePostaci({ itemTypes: { equipment: [it("trinket", { flags: { [MODULE_ID]: { armorId: "ochraniacze-nog" } } })] } });
        expect(nog).to.deep.equal({ ...nic, ochraniacze: true });
        const zdjete = WP.noszonePostaci({ itemTypes: { equipment: [{ ...it("heavy"), system: { equipped: false, type: { value: "heavy" } } }] } });
        expect(zdjete.pancerz).to.equal(false);
      });

      it("krok wyboru Sztuczki w oknie awansu: niespełnione z powodem; gracz — wyszarzone, MG — do wyboru", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} szt awans`, system: { abilities: { dex: { value: 14 }, int: { value: 15 } } } });
        const pack = game.packs.get(`${MODULE_ID}.sztuczki`);
        const idx = await pack.getIndex({ fields: [`flags.${MODULE_ID}.sztuczka`] });
        const uuid = k => `Compendium.${MODULE_ID}.sztuczki.Item.${idx.find(e => e.flags?.[MODULE_ID]?.sztuczka === k)._id}`;
        await pack.getDocuments(); // fromUuidSync potrzebuje dokumentów w pamięci
        const html = () => {
          const el = document.createElement("div");
          el.innerHTML = ["nozownik", "szachista"].map(k => `<li data-uuid="${uuid(k)}"><div class="name-stacked"></div><dnd5e-checkbox name="${uuid(k)}"></dnd5e-checkbox></li>`).join("");
          return el;
        };
        const flow = { advancement: { actor: pc } };
        let el = html();
        WP.__testing._onRenderItemChoiceFlow(flow, el);
        const [noz, sza] = el.querySelectorAll("li");
        expect(noz.querySelector(`[${WP.__testing.MARK}]`)?.textContent).to.contain("ZRC 17+");
        expect(sza.querySelector(`[${WP.__testing.MARK}]`), "Szachista spełniony").to.not.exist;
        expect(noz.querySelector("dnd5e-checkbox").disabled, "MG — do wyboru").to.not.equal(true);
        const cofnij = stub(game.user, "isGM", false);
        try {
          el = html();
          WP.__testing._onRenderItemChoiceFlow(flow, el);
          expect(el.querySelector("li").querySelector("dnd5e-checkbox").disabled, "gracz — wyszarzone").to.equal(true);
        } finally { cofnij(); }
      });

      it("druga klasa: wymaganie wstępne (s. 59) — gracz dostaje odmowę z powodem, kolejny poziom posiadanej bez warunku", async function () {
        this.timeout(15000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} wieloklasowosc`, system: { abilities: { str: { value: 15 }, int: { value: 12 } } } });
        await pc.createEmbeddedDocuments("Item", [{ name: `${SCRATCH_PREFIX} klasa`, type: "class", system: { identifier: "brutal", levels: 1 } }]);
        expect(WP.ocenNowaKlase(pc, "spec")).to.include({ spelnia: false, nowa: true });
        expect(WP.ocenNowaKlase(pc, "brutal")).to.include({ spelnia: true, nowa: false });
        const cofnij = stub(game.user, "isGM", false);
        try {
          expect(await WP.pozwolNaKlase(pc, { type: "class", system: { identifier: "spec" } })).to.equal(false);
          expect(await WP.pozwolNaKlase(pc, { type: "class", system: { identifier: "brutal" } })).to.equal(true);
        } finally { cofnij(); }
        await pc.update({ "system.abilities.int.value": 15 });
        expect(await WP.pozwolNaKlase(pc, { type: "class", system: { identifier: "spec" } })).to.equal(true);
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
