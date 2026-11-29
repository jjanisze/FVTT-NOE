/**
 * Neuroshima 5e — okno awansu po neuroshimowemu (actors/awans-okno.mjs).
 *
 * Uwagi MG z przejścia „Zwiadowca od zera” (2026-11-25, stanowisko Kreator): angielskie „Advancement / Step / Next”,
 * „MAX 8 = FINAL 16” pod nagłówkiem Kość Wytrzymałości, zlana w jeden akapit podpowiedź z „or”, wszystkie narzędzia
 * z tą samą ikoną, brak ostrzeżenia o niewybranej biegłości, Mój biom bez możliwości wyboru. Przechodzimy prawdziwym
 * menedżerem (jak gracz upuszczający klasę) po zasobniku, który sprząta `scratchCleanup`.
 */

import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor } from "./helpers.mjs";
import { niewybrane } from "../actors/awans-okno.mjs";
import { listaPl, liczbyPW, opisPW, podpowiedzBieglosci, rzutObronnyNa } from "../config/awans-teksty.mjs";

const dialogi = () => [...foundry.applications.instances.values()].filter(a => a.constructor.name === "DialogV2" && a.rendered);

async function otworzAwans(actor) {
  const pack = game.packs.get(`${MODULE_ID}.klasy`);
  const doc = await pack.getDocument(pack.index.find(i => i.name === "Zwiadowca")._id);
  const mgr = dnd5e.applications.advancement.AdvancementManager.forNewItem(actor, doc.toObject());
  await mgr.render(true);
  await waitFor(() => mgr.rendered && mgr.step?.flow?.element?.isConnected, { label: "pierwszy krok awansu" });
  return mgr;
}

/** Przycisk menedżera i czekanie, aż pojawi się następny przepływ. */
async function krok(mgr, akcja) {
  const przed = mgr.step.flow;
  mgr.element.querySelector(`[data-action=${akcja}]`).click();
  await waitFor(() => !mgr.rendered || (mgr.step?.flow !== przed && mgr.step?.flow?.element?.isConnected), { label: `krok po „${akcja}”` });
}

/** Wybiera z listy biegłości pozycję, której klucz pasuje do wzorca. */
async function wybierzBieglosc(mgr, wzor) {
  const select = mgr.element.querySelector("select[name=added]");
  const opt = [...select.options].find(o => o.value && wzor.test(o.value));
  select.value = opt.value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  await waitFor(() => !mgr.element.querySelector(`select[name=added] option[value="${opt.value}"]`), { label: `wybrane ${opt.value}` });
}

async function doBiegloscis(mgr) {
  await krok(mgr, "next");
  await waitFor(() => mgr.element.querySelector("select[name=added]"), { label: "wybieraczka biegłości" });
}

async function wybierzWszystkieBieglosci(mgr) {
  for (const wzor of [/atl/, /tre/, /prz/, /kowala/]) await wybierzBieglosc(mgr, wzor);
}

export function registerAwansOknoTests(quench) {
  quench.registerBatch(`${MODULE_ID}.awans-okno`, context => {
    const { describe, it, after, expect } = context;
    after(scratchCleanup);

    describe("Teksty i liczby kroków", function () {
      it("PW: klasa i „Razem” z modułu; stare PW z odjęcia przyrostu poziomu", function () {
        const pw = { first: 16, perLevel: 4 };
        expect(liczbyPW({ pw, pierwszy: true, razem: 18, mod: 2 })).to.deep.equal({ max: 16, average: 4, poprzednio: null });
        expect(liczbyPW({ pw, pierwszy: false, razem: 22, mod: 2 })).to.deep.equal({ max: 16, average: 4, poprzednio: 16 });
        expect(liczbyPW({ pw, pierwszy: false, razem: NaN }).poprzednio, "bez „Razem” zostaje dnd5e").to.equal(null);
        expect(opisPW({ first: 12, perLevel: 3, hd: "d6" })).to.contain("12 PW").and.to.contain("(k6)");
      });

      it("podpowiedź biegłości: polskie spójniki i osobny akapit na wybór", function () {
        expect(listaPl(["A", "B", "C"], "disjunction")).to.equal("A, B lub C");
        const html = podpowiedzBieglosci({ grants: ["X", "Y"], choices: [{ count: 3, items: ["A", "B", "C", "D"] }, { count: 1, items: ["E", "F"] }, { count: 2, any: "Języki" }] });
        expect(html.match(/<p>/g).length).to.equal(4);
        expect(html).to.contain("Otrzymujesz:").and.to.contain("Wybierz 1 z:</strong> E lub F").and.to.contain("Wybierz 2:</strong> Języki");
        expect(html).to.not.match(/\b(or|from|and)\b/);
        expect(podpowiedzBieglosci({}), "nic do pokazania").to.equal("");
      });

      // Uwaga MG 2026-11-29: „Twoje biegłości: Inteligencja, Zręczność” czytało się jak biegłość w Cesze.
      it("Rzuty Obronne klasy: „Rzut Obronny na Inteligencję”, osobny akapit podpowiedzi", function () {
        expect(rzutObronnyNa("int")).to.equal("Rzut Obronny na Inteligencję");
        expect(rzutObronnyNa("con")).to.equal("Rzut Obronny na Kondycję");
        expect(rzutObronnyNa("xyz")).to.equal(null);
        const html = podpowiedzBieglosci({ rzutyObronne: ["int", "dex"], grants: ["Broń biała"] });
        expect(html).to.contain("Rzuty Obronne na:</strong> Inteligencję i Zręczność.");
        expect(html.indexOf("Rzuty Obronne"), "Rzuty Obronne przed resztą").to.be.below(html.indexOf("Otrzymujesz"));
        expect(podpowiedzBieglosci({ rzutyObronne: ["wis"] })).to.contain("Rzut Obronny na:</strong> Mądrość.");
      });
    });

    describe("Okno awansu: Zwiadowca od zera", function () {
      let mgr;
      const zamknij = async () => { if (mgr?.rendered) await mgr.close({ skipConfirmation: true }); mgr = null; };

      it("pierwszy krok to Punkty Wytrzymałości (16), nie ściany kości, i po polsku", async function () {
        this.timeout(20000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} awans PW` });
        try {
          mgr = await otworzAwans(actor);
          const el = mgr.element;
          expect(mgr.title, "tytuł okna").to.equal("Awans");
          expect(mgr.subtitle, "podtytuł").to.match(/Krok 1 z \d+/);
          expect(el.querySelector("h3").textContent.trim(), "nagłówek kroku").to.equal("Punkty Wytrzymałości");
          const liczby = [...el.querySelectorAll(".breakdown span:not(.separator)")].map(s => s.textContent.trim());
          expect(liczby, "KLASA = RAZEM").to.deep.equal(["16", "16"]);
          expect(el.querySelector("[data-action=next]").textContent.trim(), "przycisk").to.equal("Dalej");
          expect(el.textContent, "żadnej angielszczyzny dnd5e").to.not.match(/Advancement|\bStep\b|\bNext\b|\bFINAL\b|\bMAX\b/);
        } finally { await zamknij(); }
      });

      it("Biegłości: akapity po polsku, polska wybieraczka, każde narzędzie z własnym glifem", async function () {
        this.timeout(30000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} awans biegłości` });
        try {
          mgr = await otworzAwans(actor);
          await doBiegloscis(mgr);
          const el = mgr.element;
          const naglowek = el.querySelector("[data-application-part=header]");
          expect(naglowek.querySelectorAll("p").length, "osobny akapit na rodzaj wyboru").to.be.at.least(3);
          expect(naglowek.textContent).to.contain("Wybierz 3 z:");
          expect(el.textContent, "żadnego „or / from / and”").to.not.match(/\b(or|from|and)\b/);
          expect(el.querySelector("fieldset > legend").textContent.trim()).to.equal("Wybierz biegłość");
          expect(el.querySelector("select[name=added] option").textContent.trim()).to.match(/^Wybierz jeszcze \d \(Biegłości\)$/);
          expect(el.querySelector(".items-header .item-name").textContent.trim(), "nagłówek listy").to.equal("Twoje biegłości");
          // Zwiadowca: Rzuty Obronne na Kondycję i Mądrość — nie „Kondycja”, „Mądrość” jak biegłość w Cesze.
          const tytul = key => el.querySelector(`li[data-key="${key}"] .title`)?.textContent.trim();
          expect(tytul("saves:con")).to.equal("Rzut Obronny na Kondycję");
          expect(tytul("saves:wis")).to.equal("Rzut Obronny na Mądrość");
          expect(naglowek.textContent).to.contain("Rzuty Obronne na: Kondycję i Mądrość");
          expect(naglowek.textContent, "Rzuty Obronne nie wśród „Otrzymujesz”").to.not.match(/Otrzymujesz:[^.]*Kondycja/);

          await wybierzBieglosc(mgr, /kowala/);
          const ikona = key => el.querySelector(`li[data-key="${key}"] dnd5e-icon`)?.getAttribute("src") ?? "";
          expect(ikona("tool:tool:kowala"), "wybrany zestaw").to.match(/\/tools\/kowala\.svg$/);
          expect(ikona("tool:tool:klusownika"), "zestaw stały").to.match(/\/tools\/klusownika\.svg$/);
        } finally { await zamknij(); }
      });

      // Uwaga MG 2026-11-29: zdolności na listach okna awansu bez opisu — dymek z kartą, klik (dnd5e) otwiera okno.
      it("Zdolności klasowe: karta w dymku nad nazwą, klik otwiera okno przedmiotu", async function () {
        this.timeout(30000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} awans opisy` });
        try {
          mgr = await otworzAwans(actor);
          await doBiegloscis(mgr);
          await wybierzWszystkieBieglosci(mgr);
          await krok(mgr, "next");
          await waitFor(() => mgr.element.querySelector("li[data-uuid] .item-name.neuro-podglad-wiersz"), { label: "lista zdolności klasowych" });
          const wiersze = [...mgr.element.querySelectorAll("li[data-uuid] .item-name")];
          expect(wiersze.every(w => w.classList.contains("neuro-podglad-wiersz")), "każdy wiersz z podglądem").to.equal(true);
          const wrog = wiersze.find(w => w.textContent.includes("Mój wróg"));
          wrog.dispatchEvent(new PointerEvent("pointerenter"));
          await waitFor(() => wrog.dataset.tooltipHtml, { label: "dymek Mojego wroga" });
          expect(wrog.dataset.tooltipHtml).to.contain("Masz doświadczenie w zabijaniu");
          const uuid = wrog.closest("[data-uuid]").dataset.uuid;
          const okna = () => [...foundry.applications.instances.values()].filter(a => a.rendered && a.document?.uuid === uuid);
          wrog.click();
          await waitFor(() => okna().length === 1, { label: "okno zdolności" });
          await okna()[0].close();
        } finally { await zamknij(); }
      });

      it("niewybrana biegłość: „Dalej” pyta, a po wyborze przechodzi bez pytania", async function () {
        this.timeout(30000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} awans ostrzeżenie` });
        try {
          mgr = await otworzAwans(actor);
          await doBiegloscis(mgr);
          const flow = mgr.step.flow;
          expect((await niewybrane(mgr)).length, "cztery do wybrania, jedno zdanie").to.equal(1);

          mgr.element.querySelector("[data-action=next]").click();
          const pytanie = await waitFor(() => dialogi().find(d => d.title === "Niedokończony wybór"), { label: "pytanie o niedokończony wybór" });
          expect(mgr.step.flow, "krok się nie zmienił").to.equal(flow);
          expect(pytanie.element.textContent).to.contain("Wybierz jeszcze 4");
          pytanie.element.querySelector("button[data-action=no]").click();
          await waitFor(() => !pytanie.rendered, { label: "zamknięcie pytania" });

          await wybierzWszystkieBieglosci(mgr);
          expect(await niewybrane(mgr), "po wyborze nic nie zostaje").to.deep.equal([]);
          await krok(mgr, "next");
          expect(dialogi().filter(d => d.title === "Niedokończony wybór").length, "bez pytania").to.equal(0);
        } finally { await zamknij(); }
      });

      it("Mój biom: biomy wybiera się w kroku, a po zakończeniu awansu trafiają do flagi postaci", async function () {
        this.timeout(60000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} awans biom` });
        try {
          mgr = await otworzAwans(actor);
          await doBiegloscis(mgr);
          await wybierzWszystkieBieglosci(mgr);
          await krok(mgr, "next");                       // Zdolności klasowe
          await krok(mgr, "next");                       // Mój wróg — wybierz jedną
          mgr.element.querySelector("li.item dnd5e-checkbox, li.item input[type=checkbox]").click();
          await waitFor(() => /Wybrano: 1 z 1/.test(mgr.element.textContent), { label: "wybrany wróg" });
          await krok(mgr, "next");

          const pole = await waitFor(() => mgr.element.querySelector("[data-neuro-biom-wybor]"), { label: "pole wyboru biomów" });
          const pola = () => [...pole.querySelectorAll("input[type=checkbox]")];
          expect(pola().length, "wszystkie biomy z danych").to.be.at.least(10);
          expect((await niewybrane(mgr)).length, "przed wyborem").to.equal(1);
          pola()[0].click();
          pola()[3].click();
          expect(pola().filter(b => b.checked).length, "dwa wybrane").to.equal(2);
          expect(pola().filter(b => !b.checked).every(b => b.disabled), "limit miejsc").to.equal(true);
          expect(await niewybrane(mgr), "po wyborze").to.deep.equal([]);
          const wybrane = pola().filter(b => b.checked).map(b => b.value);

          // Reszta awansu: zwykłe „Dalej”, na końcu „Zakończ”.
          for (let i = 0; i < 6 && mgr.rendered; i++) {
            if (mgr.element.querySelector("[data-action=complete]")) { mgr.element.querySelector("[data-action=complete]").click(); break; }
            await krok(mgr, "next");
          }
          await waitFor(() => !mgr.rendered, { label: "koniec awansu" });
          await waitFor(() => actor.classes.zwiadowca, { label: "klasa na postaci" });
          await waitFor(() => (actor.getFlag(MODULE_ID, "biomy") ?? []).length === 2, { label: "biomy we fladze" });
          expect(actor.getFlag(MODULE_ID, "biomy")).to.have.members(wybrane);
        } finally { await zamknij(); }
      });
    });

    // Uwaga MG 2026-11-29: pola Premii z Pochodzenia dawały się edytować (wpis i tak wracał), Rozwój Cechy ze Sztuczki
    // miał pole tekstowe dla +1/+2, zablokowane Cechy różniły się tylko kłódką, a [−]/[+] siedziały pod środkiem liczby.
    describe("Cechy w awansie: odczyt, nie pole (awans-okno 5)", function () {
      let mgr = null;
      const zamknij = async () => { if (mgr?.rendered) await mgr.close({ skipConfirmation: true }); mgr = null; };
      async function zPaczki(paczka, nazwa) {
        const pack = game.packs.get(`${MODULE_ID}.${paczka}`);
        const idx = await pack.getIndex();
        return (await pack.getDocument(idx.find(i => i.name === nazwa)._id)).toObject();
      }
      async function asi(actor, item) {
        mgr = dnd5e.applications.advancement.AdvancementManager.forNewItem(actor, item);
        await mgr.render(true);
        await waitFor(() => mgr.step?.flow?.constructor?.name === "AbilityScoreImprovementFlow" && mgr.step.flow.element?.querySelector(".ability-scores li[data-score]"),
          { label: "krok Cech" });
        return mgr.step.flow.element.querySelector(".ability-scores");
      }
      const li = (lista, c) => lista.querySelector(`li[data-score=${c}]`);
      const odczyt = pole => pole.readOnly && pole.tabIndex === -1 && getComputedStyle(pole).pointerEvents === "none"
        && getComputedStyle(pole).userSelect === "none";

      it("Premia z Pochodzenia: bez przycisków i pól do wpisywania; Cechy z premią wyraźne, reszta przygaszona", async function () {
        this.timeout(20000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} asi pochodzenie` });
        try {
          const tlo = await zPaczki("pochodzenia", "Asgard");
          const lista = await asi(actor, tlo);
          expect(lista.classList.contains("neuro-asi--staly"), "stała premia").to.equal(true);
          expect(lista.querySelector("button.control-button"), "bez [−]/[+]").to.not.exist;
          for (const pole of lista.querySelectorAll("input[type=number]")) expect(odczyt(pole), pole.name).to.equal(true);
          const zPremia = [...lista.querySelectorAll("li.neuro-asi--zmieniona")].map(x => x.dataset.score).sort();
          expect(zPremia, "Asgard: +1 KON, +1 INT").to.deep.equal(["con", "int"]);
          const kolor = c => getComputedStyle(li(lista, c).querySelector("input")).color;
          expect(kolor("str"), "bez premii — przygaszona").to.not.equal(kolor("con"));
          expect(getComputedStyle(li(lista, "con").querySelector("input")).backgroundColor, "bez tła pola").to.equal("rgba(0, 0, 0, 0)");
        } finally { await zamknij(); }
      });

      it("Rozwój Cechy ze Sztuczki: wartość tylko przyciskami, zablokowane wyszarzone bez [−]/[+], przyciski na wysokości liczby", async function () {
        this.timeout(20000);
        const actor = await scratchActor({ name: `${SCRATCH_PREFIX} asi sztuczka` });
        try {
          const lista = await asi(actor, await zPaczki("sztuczki", "Samuraj")); // SIŁ albo ZRC, reszta zablokowana
          expect(lista.classList.contains("neuro-asi--staly")).to.equal(false);
          for (const pole of lista.querySelectorAll("input[type=number]")) expect(odczyt(pole), pole.name).to.equal(true);
          expect([...lista.querySelectorAll("li.neuro-asi--niedostepna")].map(x => x.dataset.score).sort()).to.deep.equal(["cha", "con", "int", "wis"]);
          for (const b of li(lista, "con").querySelectorAll("button.control-button")) expect(getComputedStyle(b).visibility, "zablokowana — bez przycisków").to.equal("hidden");
          expect(li(lista, "con").querySelector(".fa-lock"), "kłódka zostaje").to.exist;
          const srodek = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
          const plus = li(lista, "str").querySelector("button.plus");
          expect(Math.abs(srodek(plus) - srodek(li(lista, "str").querySelector("input"))), "[+] na wysokości liczby").to.be.below(1.5);
          const przed = Number(li(lista, "str").querySelector("input").value);
          plus.click();
          // dnd5e wpisuje wartość od razu, a przerysowuje po zapisie — czekamy na przerysowany wiersz.
          await waitFor(() => mgr.step.flow.element.querySelector("li[data-score=str].neuro-asi--zmieniona"), { label: "SIŁ +1 po przerysowaniu" });
          const po = mgr.step.flow.element.querySelector(".ability-scores");
          expect(Number(li(po, "str").querySelector("input").value), "[+] działa przy polu tylko do odczytu").to.equal(przed + 1);
          expect(odczyt(li(po, "str").querySelector("input")), "po przerysowaniu dalej odczyt").to.equal(true);
        } finally { await zamknij(); }
      });
    });
  });
}
