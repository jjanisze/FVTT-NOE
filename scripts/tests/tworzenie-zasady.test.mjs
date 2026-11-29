/**
 * Neuroshima 5e — tworzenie postaci: czyste zasady i dane RAW (PLAN_tworzenie_postaci.md E0).
 *
 * Warstwa 1 (tabele): zestawy i gotowe wartości (s. 48–49), Podsumowanie klas, Pochodzenia z k12, ich zdolności z k6
 * i zachowania z k4 (s. 60–65), sylwetka (s. 56), choroby i fobie k8 (s. 109, 112), leki w paczce, Kolory jak w
 * ustawieniu świata, każde `req` Sztuczki rozebrane na znane klucze, tabele tworzenia w paczce `tabele`.
 * Warstwa 4 (predykaty): ocena Cech z D2, wymaganie klasy i nowej klasy (s. 59), limit 18/20 i księga (D1, D16),
 * obowiązki z wieku i Koloru (D3, D4), nagroda i kara, budżet sprzętu, reszta → amunicja (D5, D6), PW i Fuks z
 * Koloru (D12, D19). Regresja kreatora towarzysza: zakup za 24 pkt dalej przez tę samą funkcję. Sprzęt początkowy (D17):
 * zestawy domknięte, wagi plecaków z podręcznika, każde odwołanie w paczce albo builderze, waga z Kobaltem (zasada 49),
 * książki naukowca.
 *
 * Bez dokumentów — paczka nie dotyka świata (paczki kompendiów tylko czyta).
 */

import {
  rozkladCech, kupowanieCech, ktoryZestaw, gotoweCechy, wymaganieKlasy, spelniaWymaganieKlasy, ocenBaze,
  ZRODLA_KSIEGI, limitWpisu, zastosujDelte, wpisyBazy, przeliczKsiege, zmienBaze, pozaKsiega, ostrzezeniaLimitu,
  utraconeZAsi, klasaZRzutu, mozeAwansowacW, wZakresie, pochodzenieZRzutu, zdolnoscPochodzeniaZRzutu,
  zachowanieZRzutu, SZTUCZKA_SZYBKA, mnoznikCeny, pwKoloruZaPoziom, korektaPwKoloru, pwZaPoziom, fuksyStartowe,
  sylwetkaZRzutu, wzorySylwetki, wzrostIWaga, WZOR_WIEKU, wiekZRzutu, obowiazki, chorobaZRzutu, fobiaZRzutu,
  lekiChoroby, cechyDoNagrody, rozstrzygnijChorobeFobie, budzetSprzetu, korektaBudzetu, nowkaSztuka, kalibryNaReszte,
  resztaNaAmunicje, najtanszyNaboj, KROKI, WERSJA_STANU, nowyStan, normalizujStan, stanKrokow, oznaczZrobiony, cofnijKrok,
  dozwoloneSposoby, kolejnoscPodKlase, domyslnyRozklad, zamienWartosc, zamienCechy, pustyZakup, zmienZakup, zamienWpisy,
  wpisyPochodzenia, premieKsiegi, zamienRozstrzygniecie, stanChorobyFobii, ocenWyglad
} from "../config/tworzenie-rules.mjs";
import {
  CECHY, ZESTAWY_CECH, KOSZT_CECHY, BUDZET_ZAKUPU, LIMIT_CECHY, PODSUMOWANIE_KLAS, GOTOWE_CECHY, SYLWETKI,
  KOLORY_TWORZENIA
} from "../config/tworzenie-data.mjs";
import {
  parsujWymagania, ocenWymagania, opisWarunku, stanPostaci, wymaganiaSztuczek, wymaganiaSztuczki, wymaganiaKlasy
} from "../config/wymagania.mjs";
import { kupowanieCech as kupowanieTowarzysza, KOSZT_CECHY as KOSZT_TOWARZYSZA, ZESTAW_CECH } from "../config/towarzysze-rules.mjs";
import { CLASSES, CLASS_IDS } from "../config/classes-data.mjs";
import { POCHODZENIA, ORIGIN_ABILITIES, ZACHOWANIA } from "../config/pochodzenia-data.mjs";
import { CHRONIC_DISEASES } from "../config/diseases-data.mjs";
import { PHOBIAS } from "../config/phobias-data.mjs";
import { SZTUCZKI } from "../config/sztuczki-data.mjs";
import { AMMO_CALIBERS } from "../config/ammo-data.mjs";
import { ZRODLA_FUKSOW, jestTrwaly, nowyFuks } from "../config/fuksy-rules.mjs";
import { KOLORY_NEUROSHIMY, SPOSOBY_CECH_SWIATA } from "../config/settings.mjs";
import { ZESTAWY_KLAS, bledyZestawow, wagaPlecaka, wpisPozycji } from "../config/zestawy-data.mjs";
import { PRZEDMIOTY_PLECAKOW } from "../wkk/config/zawartosc-plecakow.mjs";
import { wagaPrzygotowana } from "../wkk/items/waga-plecakow.mjs";
import { KSIAZKI, ksiazkaZRzutu } from "../config/ksiazki-data.mjs";
import { uuidWKompendium, daneWyniku } from "../production/wynik.mjs";
import { MODULE_ID, stub } from "./helpers.mjs";
import {
  katalogSklepu, wpisSklepu, cenaStartowa, kategoriaKoloru, rachunek, zmienKoszyk, wyboryKlasy, opcjeWyboru,
  liczbaKsiazek, pozycjeSprzetu, wagaPozycji, ocenSprzet
} from "../config/sklep-startowy.mjs";
import { KATALOG } from "../config/recipes-data.mjs";

/** Stan z czystych danych w kształcie `actor.system`. */
const stan = ({ cechy = {}, skills = {}, tools = {}, bron = [], pancerze = [], noszone = {} } = {}) => stanPostaci({
  abilities: Object.fromEntries(CECHY.map(c => [c, { value: cechy[c] ?? 10 }])),
  skills: Object.fromEntries(Object.entries(skills).map(([k, v]) => [k, { value: v }])),
  tools: Object.fromEntries(Object.entries(tools).map(([k, v]) => [k, { value: v }])),
  traits: { weaponProf: { value: new Set(bron) }, armorProf: { value: pancerze } }
}, noszone);

export function registerTworzenieZasadyTests(quench) {
  quench.registerBatch(`${MODULE_ID}.tworzenie-zasady`, context => {
    const { describe, it, expect } = context;

    describe("Dane RAW (warstwa 1)", function () {
      it("każdy zestaw A/B/C to legalny zakup za dokładnie 27 pkt (s. 48)", function () {
        for (const [k, z] of Object.entries(ZESTAWY_CECH)) {
          expect(kupowanieCech(z, 27), k).to.deep.equal({ poprawny: true, wydane: 27, budzet: 27, bledy: [] });
          expect(ktoryZestaw([...z].reverse()), k).to.equal(k);
        }
      });

      it("Gotowe wartości według klas (s. 49): każda klasa, zestaw A, wymaganie klasy spełnione", function () {
        expect(Object.keys(GOTOWE_CECHY)).to.have.members(CLASS_IDS);
        for (const id of CLASS_IDS) {
          const g = gotoweCechy(id);
          expect(ktoryZestaw(g), id).to.equal("A");
          expect(spelniaWymaganieKlasy(id, g).spelnia, id).to.equal(true);
          expect(ocenBaze({ baza: g, klasa: id })).to.include({ poprawny: true, gotowe: true });
        }
      });

      it("Podsumowanie klas (s. 48): k6 1–6 bez powtórzeń, kolejność klas, wymagana Cecha 15", function () {
        expect(Object.keys(PODSUMOWANIE_KLAS)).to.have.members(CLASS_IDS);
        expect(CLASS_IDS.map(id => PODSUMOWANIE_KLAS[id].k6)).to.deep.equal([1, 2, 3, 4, 5, 6]);
        for (const k6 of [1, 2, 3, 4, 5, 6]) expect(klasaZRzutu(k6)).to.equal(CLASS_IDS[k6 - 1]);
        for (const id of CLASS_IDS) {
          expect(wymaganieKlasy(id), id).to.deep.equal({ cecha: CLASSES[id].requirement.ability, min: 15 });
          expect(PODSUMOWANIE_KLAS[id].lubi, id).to.be.a("string").and.not.be.empty;
        }
        expect(klasaZRzutu(7)).to.equal(null);
      });

      it("Pochodzenia: k12 domknięte; zdolności k6 1–6 w każdym; zachowania k4 dosłownie po 4 (s. 60–65)", function () {
        const wyniki = Array.from({ length: 12 }, (_, i) => pochodzenieZRzutu(i + 1));
        expect(new Set(wyniki).size).to.equal(12);
        expect(wyniki).to.have.members(Object.keys(POCHODZENIA));
        expect(Object.keys(ZACHOWANIA)).to.have.members(Object.keys(POCHODZENIA));
        for (const id of Object.keys(POCHODZENIA)) {
          const z = [1, 2, 3, 4, 5, 6].map(k6 => zdolnoscPochodzeniaZRzutu(id, k6));
          expect(z.every(Boolean), id).to.equal(true);
          expect([...new Set(z)], id).to.have.members(
            Object.entries(ORIGIN_ABILITIES).filter(([, a]) => a.origin === id).map(([k]) => k));
          expect(new Set(z).size, `${id}: trzy zdolności`).to.equal(3);
          expect(ZACHOWANIA[id], id).to.have.length(4);
          for (const k4 of [1, 2, 3, 4]) expect(zachowanieZRzutu(id, k4), `${id} k4=${k4}`).to.match(/\.$/);
        }
        expect(zachowanieZRzutu("vegas", 5)).to.equal(null);
      });

      it("Sylwetka (s. 56): każda ściana k6 dokładnie raz; wzory i wynik", function () {
        const sciany = Object.values(SYLWETKI).flatMap(s => s.k6).sort();
        expect(sciany).to.deep.equal([1, 2, 3, 4, 5, 6]);
        expect(sylwetkaZRzutu(1)).to.equal("atletyczna");
        expect(sylwetkaZRzutu(4)).to.equal("krepa");
        expect(sylwetkaZRzutu(6)).to.equal("szczupla");
        expect(wzorySylwetki("atletyczna")).to.deep.equal({ wzrost: "170 + 5d10", waga: "80 + 5d10" });
        expect(wzrostIWaga("krepa", 22, 18)).to.deep.equal({ wzrost: 172, waga: 88 });
        expect(WZOR_WIEKU).to.equal("10 + 5d10");
        expect(wiekZRzutu(5)).to.equal(15);
        expect(wiekZRzutu(50)).to.equal(60);
      });

      it("choroby przewlekłe i fobie: k8 1–8 (s. 109, 112); każdy lek jest w paczce `lekarstwa`", async function () {
        const choroby = [1, 2, 3, 4, 5, 6, 7, 8].map(chorobaZRzutu);
        const fobie = [1, 2, 3, 4, 5, 6, 7, 8].map(fobiaZRzutu);
        expect(choroby).to.have.members(Object.keys(CHRONIC_DISEASES));
        expect(fobie).to.have.members(Object.keys(PHOBIAS));
        expect(lekiChoroby("hemofilia"), "Hemofilia ma dwa leki (D21)").to.have.length(2);
        const pack = game.packs.get(`${MODULE_ID}.lekarstwa`);
        expect(pack, "paczka lekarstwa").to.exist;
        const nazwy = new Set((await pack.getIndex()).map(e => e.name));
        for (const ch of choroby) for (const lek of lekiChoroby(ch)) expect(nazwy.has(lek), `${ch} → ${lek}`).to.equal(true);
      });

      it("Kolory tworzenia mają te same klucze, co ustawienie świata", function () {
        expect(Object.keys(KOLORY_TWORZENIA)).to.have.members(Object.keys(KOLORY_NEUROSHIMY));
      });

      it("Fuks startowy (s. 51) to źródło trwałe", function () {
        expect(ZRODLA_FUKSOW.start, "źródło start").to.exist;
        expect(jestTrwaly(nowyFuks("start", 0))).to.equal(true);
      });

      it("tabele tworzenia są w paczce `tabele`: 5 głównych i po 2 na każde Pochodzenie", async function () {
        const pack = game.packs.get(`${MODULE_ID}.tabele`);
        expect(pack, "paczka tabele").to.exist;
        const idx = await pack.getIndex({ fields: ["formula", `flags.${MODULE_ID}.tabela`] });
        const klucze = new Map(idx.map(e => [foundry.utils.getProperty(e, `flags.${MODULE_ID}.tabela`), e.formula]));
        const oczekiwane = { "tw-klasy": "1d6", "tw-pochodzenia": "1d12", "tw-sylwetka": "1d6", "tw-choroby": "1d8", "tw-fobie": "1d8", "tw-ksiazki": "1d100" };
        for (const id of Object.keys(POCHODZENIA)) {
          oczekiwane[`tw-zdolnosci-${id}`] = "1d6";
          oczekiwane[`tw-zachowania-${id}`] = "1d4";
        }
        for (const [k, f] of Object.entries(oczekiwane)) expect(klucze.get(k), k).to.equal(f);
      });
    });

    describe("Wymagania Sztuczek jako struktura (warstwa 1)", function () {
      it("każde `req` z 53 Sztuczek jest rozebrane; „Brak” tylko tam, gdzie tekst to „Brak”", function () {
        const wszystkie = wymaganiaSztuczek();
        expect(Object.keys(wszystkie)).to.have.length(Object.keys(SZTUCZKI).length);
        for (const [id, w] of Object.entries(wszystkie)) {
          expect(w.brak, id).to.equal(SZTUCZKI[id].req === "Brak");
          if (!w.brak) expect(w.warunki.length, id).to.be.above(0);
        }
      });

      it("klucze w rozebranych wymaganiach istnieją w konfiguracji (umiejętności polskie)", function () {
        const sprawdz = (w, id) => {
          if (w.typ === "lub") return w.warunki.forEach(x => sprawdz(x, id));
          if (w.typ === "cecha") for (const c of w.cechy) expect(CONFIG.DND5E.abilities[c], `${id}: ${c}`).to.exist;
          if (w.typ === "umiejetnosc") expect(CONFIG.DND5E.skills[w.klucz], `${id}: ${w.klucz}`).to.exist;
          if (w.typ === "narzedzie") expect(CONFIG.DND5E.tools[w.klucz], `${id}: ${w.klucz}`).to.exist;
          if (w.typ === "bron") for (const k of w.kategorie) expect(CONFIG.DND5E.weaponProficiencies[k], `${id}: ${k}`).to.exist;
          if (w.typ === "pancerz") expect(CONFIG.DND5E.armorProficiencies[w.klucz], `${id}: ${w.klucz}`).to.exist;
        };
        for (const [id, w] of Object.entries(wymaganiaSztuczek())) w.warunki.forEach(x => sprawdz(x, id));
      });

      it("struktury: lub, kilka Cech, kategorie broni, zestawy narzędzi, brak pancerza, hełmu i tarczy", function () {
        expect(wymaganiaSztuczki("aramis").warunki).to.deep.equal([{ typ: "lub", warunki: [
          { typ: "cecha", cechy: ["dex"], min: 15 }, { typ: "cecha", cechy: ["str"], min: 15 }] }]);
        expect(wymaganiaSztuczki("pakowanie").warunki).to.deep.equal([{ typ: "cecha", cechy: ["int", "wis"], min: 13 }]);
        expect(wymaganiaSztuczki("ruchomeGniazdoCkm").warunki).to.deep.include({ typ: "bron", kategorie: ["palnaPosr", "palnaCiezka"] });
        expect(wymaganiaSztuczki("fabrykator").warunki).to.deep.include({ typ: "zestawyNarzedzi", ile: 3 });
        expect(wymaganiaSztuczki("plugAndPlay").warunki).to.deep.equal([
          { typ: "umiejetnosc", klucz: "tch" }, { typ: "narzedzie", klucz: "hakera" }]);
        expect(wymaganiaSztuczki("kuloodpornosc").warunki).to.deep.equal([
          { typ: "cecha", cechy: ["dex"], min: 15 }, { typ: "cecha", cechy: ["cha", "wis", "int"], min: 15 },
          { typ: "bezPancerza", helm: true, tarcza: true, dzialanie: true }]);
        expect(wymaganiaSztuczki("pancerny").warunki).to.deep.include({ typ: "pancerz", klucz: "hvy" });
        expect(opisWarunku(wymaganiaSztuczki("kuloodpornosc").warunki[2])).to.equal("brak pancerza, hełmu i tarczy");
      });

      it("fraza spoza słownika rzuca — nowa Sztuczka z nieznanym `req` nie przejdzie", function () {
        expect(() => parsujWymagania("SIŁ 15+, umie latać")).to.throw(/nieznana fraza/);
        expect(() => parsujWymagania("Biegłość: Gotowanie")).to.throw(/nieznana biegłość/);
        expect(() => parsujWymagania("biegłość broń laserowa")).to.throw(/kategoria broni/);
        expect(() => parsujWymagania("XYZ 15+")).to.throw();
        expect(() => parsujWymagania("")).to.throw();
      });
    });

    describe("Ocena wymagań (warstwa 4)", function () {
      it("biegłość to value ≥ 1; ½ się nie liczy; zbiór i tablica", function () {
        const s = stan({ skills: { med: 1, osz: 0.5, his: 2 }, bron: ["biala"], pancerze: ["lgt"] });
        expect([...s.umiejetnosci]).to.have.members(["med", "his"]);
        expect(ocenWymagania(wymaganiaSztuczki("aspirynaIMietusy"), s).braki).to.deep.equal(["biegłość: Oszustwo"]);
        expect(ocenWymagania(wymaganiaSztuczki("szkolenieWSrednimPancerzu"), stan({ cechy: { str: 10 }, pancerze: ["lgt"] })).spelnia).to.equal(true);
      });

      it("„ZRC 15+ lub SIŁ 15+”: wystarczy jedna; 14 i 14 nie", function () {
        const w = wymaganiaSztuczki("aramis");
        expect(ocenWymagania(w, stan({ cechy: { str: 15, dex: 8 } })).spelnia).to.equal(true);
        expect(ocenWymagania(w, stan({ cechy: { str: 8, dex: 15 } })).spelnia).to.equal(true);
        const nie = ocenWymagania(w, stan({ cechy: { str: 14, dex: 14 } }));
        expect(nie.spelnia).to.equal(false);
        expect(nie.braki[0]).to.include("ZRC 14").and.include("SIŁ 14");
      });

      it("Fabrykator: instrumenty nie są zestawami narzędzi", function () {
        const w = wymaganiaSztuczki("fabrykator");
        const z2i1 = stan({ cechy: { int: 18 }, tools: { kowala: 1, hakera: 1, akordeon: 1 } });
        expect(ocenWymagania(w, z2i1).spelnia).to.equal(false);
        expect(ocenWymagania(w, stan({ cechy: { int: 18 }, tools: { kowala: 1, hakera: 1, medyka: 1 } })).spelnia).to.equal(true);
      });

      it("Kuloodporność: „brak pancerza” to warunek działania — wybrać można w pancerzu, nie zadziała (MG 2026-11-27)", function () {
        const w = wymaganiaSztuczki("kuloodpornosc");
        const cechy = { dex: 15, int: 15 };
        expect(ocenWymagania(w, stan({ cechy }))).to.include({ spelnia: true }).and.have.property("nieDziala").that.is.empty;
        for (const noszone of [{ helm: true }, { tarcza: true }, { pancerz: true }, { ochraniacze: true }]) {
          const o = ocenWymagania(w, stan({ cechy, noszone }));
          expect(o.spelnia, JSON.stringify(noszone)).to.equal(true);
          expect(o.braki, JSON.stringify(noszone)).to.be.empty;
          expect(o.nieDziala, JSON.stringify(noszone)).to.have.length(1);
        }
        // Ochraniacze to pancerz (autor systemu, 2026-10-03; D4).
        expect(ocenWymagania(w, stan({ cechy, noszone: { ochraniacze: true } })).nieDziala[0])
          .to.equal("działa tylko bez pancerza, hełmu i tarczy — teraz noszone: ochraniacze (to też pancerz)");
        // Wymagania wyboru dalej obowiązują.
        expect(ocenWymagania(w, stan({ cechy: { dex: 14, int: 15 } })).spelnia).to.equal(false);
      });

      it("wymaganie klasy idzie przez tę samą ocenę (E3b)", function () {
        expect(ocenWymagania(wymaganiaKlasy("spec"), stan({ cechy: { int: 14 } })).spelnia).to.equal(false);
        expect(ocenWymagania(wymaganiaKlasy("spec"), stan({ cechy: { int: 15 } })).spelnia).to.equal(true);
        expect(ocenWymagania(wymaganiaKlasy("nieistniejaca"), stan()).spelnia).to.equal(true);
      });
    });

    describe("Cechy Bazowe (warstwa 4)", function () {
      it("legalność nie zależy od zakładki; D2 zawęża sposoby", function () {
        const b = [15, 15, 15, 8, 8, 8];
        expect(ocenBaze({ baza: b, klasa: "brutal" }).poprawny).to.equal(true);
        expect(ocenBaze({ baza: b, klasa: "brutal", dozwolone: ["zestaw"] }).poprawny).to.equal(true);
        expect(ocenBaze({ baza: b, klasa: "brutal", dozwolone: ["zakup"] }).poprawny).to.equal(true);
        const zakup = [15, 15, 14, 9, 8, 8];
        expect(ocenBaze({ baza: zakup, klasa: "brutal", dozwolone: ["zakup"] }).poprawny).to.equal(true);
        expect(ocenBaze({ baza: zakup, klasa: "brutal", dozwolone: ["zestaw"] }).bledy).to.deep.equal(["to nie jest żaden z zestawów A, B, C"]);
      });

      it("zakup: 28 pkt i 16 odpadają; wymaganie klasy z powodem", function () {
        expect(ocenBaze({ baza: [15, 15, 15, 9, 8, 8], klasa: "brutal" }).poprawny, "28 pkt").to.equal(false);
        expect(ocenBaze({ baza: [16, 8, 8, 8, 8, 8], klasa: "brutal" }).poprawny, "16").to.equal(false);
        const r = ocenBaze({ baza: rozkladCech([15, 15, 15, 8, 8, 8]), klasa: "spec" });
        expect(r.poprawny).to.equal(false);
        expect(r.bledy).to.deep.equal(["Spec wymaga INT 15 (jest 8)"]);
      });

      it("regresja kreatora towarzysza: 24 pkt, ta sama tabela", function () {
        expect(KOSZT_TOWARZYSZA).to.equal(KOSZT_CECHY);
        expect(kupowanieTowarzysza(ZESTAW_CECH).wydane).to.equal(24);
        expect(kupowanieTowarzysza([15, 15, 15, 8, 8, 8]).poprawny, "27 > 24").to.equal(false);
        expect(kupowanieCech([15, 15, 15, 8, 8, 8], BUDZET_ZAKUPU.bg).poprawny).to.equal(true);
        expect(kupowanieCech([15, 15, 15, 8, 8, 8], BUDZET_ZAKUPU.towarzysz).poprawny).to.equal(false);
      });

      it("D2: ustawienie świata → sposoby; nieznane = oba", function () {
        expect(dozwoloneSposoby("oba")).to.deep.equal(["zestaw", "zakup"]);
        expect(dozwoloneSposoby("zestaw")).to.deep.equal(["zestaw"]);
        expect(dozwoloneSposoby("zakup")).to.deep.equal(["zakup"]);
        expect(dozwoloneSposoby(undefined)).to.deep.equal(["zestaw", "zakup"]);
        expect(Object.keys(SPOSOBY_CECH_SWIATA)).to.deep.equal(["oba", "zestaw", "zakup"]);
      });

      it("zestaw rozdany pod klasę: A = gotowe wartości; B i C spełniają wymaganie każdej klasy", function () {
        for (const k of CLASS_IDS) {
          expect(domyslnyRozklad("A", k), k).to.deep.equal({ ...GOTOWE_CECHY[k] });
          for (const z of ["B", "C"]) {
            const r = domyslnyRozklad(z, k);
            expect(ktoryZestaw(r), `${k} ${z}`).to.equal(z);
            expect(spelniaWymaganieKlasy(k, r).spelnia, `${k} ${z}`).to.equal(true);
          }
        }
        expect(kolejnoscPodKlase(null)).to.deep.equal(CECHY);
        expect(domyslnyRozklad("X", "brutal")).to.equal(null);
      });

      it("wybór wartości zestawu zamienia się z Cechą, która ją miała — rozkład zostaje zestawem", function () {
        const a = domyslnyRozklad("A", "brutal"); // str 15, con 14, dex 13, cha 12, wis 10, int 8
        const r = zamienWartosc(a, "int", 15);
        expect(r.int).to.equal(15);
        expect(r.str).to.equal(8);
        expect(ktoryZestaw(r)).to.equal("A");
        expect(zamienWartosc(a, "int", 16), "spoza zestawu").to.deep.equal(a);
        const b = zamienWartosc(domyslnyRozklad("B", "brutal"), "int", 15); // B: dwa razy 15 i 8 — zamiana z pierwszą
        expect(ktoryZestaw(b)).to.equal("B");
        expect(b.int).to.equal(15);
      });

      it("szablon: zamiana dwóch Cech dokładnie tych dwóch, także przy powtórzonych wartościach (B)", function () {
        const b = domyslnyRozklad("B", "brutal"); // str, con, dex 15; cha, wis, int 8
        const r = zamienCechy(b, "dex", "int");
        expect([r.dex, r.int, r.str, r.con]).to.deep.equal([8, 15, 15, 15]);
        expect(ktoryZestaw(r)).to.equal("B");
        expect(zamienCechy(b, "str", "str"), "ta sama").to.deep.equal(b);
        expect(zamienCechy(b, "str", "xyz"), "nieznana").to.deep.equal(b);
      });

      it("zakup: ±1 w granicach 8–15 i budżetu, z powodem", function () {
        let r = zmienZakup(pustyZakup(), "str", 1);
        expect(r).to.include({ zmieniono: true, wydane: 1, zostalo: 26 });
        expect(zmienZakup(pustyZakup(), "str", -1)).to.include({ zmieniono: false, powod: "najmniej 8 przy zakupie" });
        expect(zmienZakup({ ...pustyZakup(), str: 15 }, "str", 1)).to.include({ zmieniono: false, powod: "najwyżej 15 przy zakupie" });
        // 15, 15, 15 = 27 pkt: kolejny punkt się nie mieści.
        const pelny = { ...pustyZakup(), str: 15, dex: 15, con: 15 };
        r = zmienZakup(pelny, "int", 1);
        expect(r.zmieniono).to.equal(false);
        expect(r.powod).to.equal("brak punktów: INT 9 kosztuje 1, zostało 0");
        expect(zmienZakup(pelny, "str", -1)).to.include({ zmieniono: true, wydane: 25 });
      });
    });

    describe("Księga z Pochodzeniem (warstwa 4, §3.1)", function () {
      it("wpisy Pochodzenia z premii tła; podmiana źródła trzyma kolejność RAW", function () {
        const wp = wpisyPochodzenia("asgard", { con: 1, int: 1, str: 0 });
        expect(wp).to.deep.equal([
          { cecha: "con", delta: 1, zrodlo: "pochodzenie", opis: "asgard" },
          { cecha: "int", delta: 1, zrodlo: "pochodzenie", opis: "asgard" }]);
        const baza = wpisyBazy([15, 14, 13, 12, 10, 8]);
        const ksiega = [...baza, { cecha: "dex", delta: 2, zrodlo: "sztuczka" }];
        const z = zamienWpisy(ksiega, "pochodzenie", wp);
        expect(z.map(w => w.zrodlo)).to.deep.equal([...baza.map(() => "baza"), "pochodzenie", "pochodzenie", "sztuczka"]);
        expect(zamienWpisy(z, "pochodzenie", []).some(w => w.zrodlo === "pochodzenie")).to.equal(false);
        // Ponowienie bazy po Pochodzeniu: premia zostaje i liczy się od nowej bazy.
        const r = przeliczKsiege(zmienBaze(z, [8, 14, 13, 12, 10, 15]));
        expect(r.wartosci).to.include({ str: 8, con: 14, int: 13, cha: 15 });
        const p = premieKsiegi(z);
        expect(p.con.suma).to.equal(1);
        expect(p.dex.suma).to.equal(2);
        expect(p.str.zrodla).to.deep.equal([]);
      });

      it("Pochodzenie: wpis z tłem na karcie; samo tło kroku nie robi, zdjęte — cofa", function () {
        const s = { ...nowyStan(), zrobione: ["cechy", "pochodzenie"] };
        expect(stanKrokow(s, { klasa: true, pochodzenie: true })[2].zrobiony).to.equal(true);
        expect(stanKrokow(s, { klasa: true, pochodzenie: false })[2].zrobiony, "tło zdjęte").to.equal(false);
        expect(stanKrokow({ ...s, zrobione: ["cechy"] }, { klasa: true, pochodzenie: true })[2].zrobiony, "tylko tło").to.equal(false);
        expect(stanKrokow(s, { klasa: true })[2].zrobiony, "bez faktu — wpis").to.equal(true);
      });

      it("Sztuczka: wpis i fakt (Sztuczka na karcie albo gamble); zdjęta Sztuczka cofa krok", function () {
        const s = { ...nowyStan(), zrobione: ["cechy", "pochodzenie", "sztuczka"] };
        const f = { klasa: true, pochodzenie: true };
        expect(stanKrokow(s, { ...f, sztuczka: true })[3].zrobiony).to.equal(true);
        expect(stanKrokow(s, { ...f, sztuczka: true })[4].biezacy, "Sprzęt bieżący").to.equal(true);
        expect(stanKrokow(s, { ...f, sztuczka: false })[3].zrobiony).to.equal(false);
        expect(stanKrokow({ ...s, zrobione: ["cechy", "pochodzenie"] }, { ...f, sztuczka: true })[3].zrobiony).to.equal(false);
      });

      it("Cechy: wpis i fakt (zapisane pod obecną klasę) — zmiana klasy otwiera krok od nowa, późniejsze czekają", function () {
        const s = { ...nowyStan(), zrobione: ["cechy", "pochodzenie", "sztuczka"] };
        const f = { klasa: true, pochodzenie: true, sztuczka: true };
        expect(stanKrokow(s, { ...f, cechy: true })[1].zrobiony).to.equal(true);
        const k = stanKrokow(s, { ...f, cechy: false });
        expect(k[1].zrobiony, "Cechy pod inną klasę").to.equal(false);
        expect(k[1].biezacy, "Cechy bieżące").to.equal(true);
        expect(k[2].zrobiony, "Pochodzenie zostaje").to.equal(true);
        expect(k[2].dostepny, "…ale czeka na Cechy").to.equal(false);
        expect(k[2].powod).to.equal("Najpierw: 2. Cechy");
      });
    });

    describe("Limit 18/20 i księga (warstwa 4, D1, D16)", function () {
      it("dodatnia premia ponad limit przepada; ujemna nie zna limitu; nad limitem nie spada", function () {
        expect(zastosujDelte(17, 2, 18)).to.deep.equal({ wartosc: 18, zastosowano: 1, utracone: 1 });
        expect(zastosujDelte(18, 1, 18)).to.deep.equal({ wartosc: 18, zastosowano: 0, utracone: 1 });
        expect(zastosujDelte(19, 1, 18)).to.deep.equal({ wartosc: 19, zastosowano: 0, utracone: 1 });
        expect(zastosujDelte(8, -1, 18)).to.deep.equal({ wartosc: 7, zastosowano: -1, utracone: 0 });
        expect(zastosujDelte(18, 2, 20)).to.deep.equal({ wartosc: 20, zastosowano: 2, utracone: 0 });
      });

      it("limit wpisu: 18 przy tworzeniu, 20 dla awansu i MG, jawny wygrywa", function () {
        expect(limitWpisu({ zrodlo: "pochodzenie" })).to.equal(LIMIT_CECHY.tworzenie);
        expect(limitWpisu({ zrodlo: "awans" })).to.equal(LIMIT_CECHY.bg);
        expect(limitWpisu({ zrodlo: "mg" })).to.equal(20);
        expect(limitWpisu({ zrodlo: "sztuczka", limit: 20 })).to.equal(20);
        expect(Object.keys(ZRODLA_KSIEGI)).to.include.members(["baza", "pochodzenie", "sztuczka", "choroba", "fobia", "odmowa", "awans"]);
      });

      it("Pochodzenie +1 na 18 przepada, Rozwój Cechy z awansu idzie do 20; ponowienie bazy przelicza", function () {
        const baza = { str: 15, dex: 17, con: 13, int: 12, wis: 10, cha: 8 };
        const ksiega = [...wpisyBazy(baza),
          { cecha: "dex", delta: 1, zrodlo: "pochodzenie" },
          { cecha: "dex", delta: 2, zrodlo: "sztuczka" },
          { cecha: "dex", delta: 2, zrodlo: "awans" }];
        const r = przeliczKsiege(ksiega);
        expect(r.wartosci.dex).to.equal(20);
        expect(r.utracone.map(w => [w.zrodlo, w.utracone])).to.deep.equal([["sztuczka", 2]]);
        // Krok Cech ponowiony z niższą ZRC: wcześniej utracone +2 wchodzi, bo liczymy od żądanych delt.
        const r2 = przeliczKsiege(zmienBaze(ksiega, { ...baza, dex: 15 }));
        expect(r2.wartosci.dex).to.equal(20);
        expect(r2.utracone).to.deep.equal([]);
        expect(r2.wpisy.filter(w => w.zrodlo === "baza")).to.have.length(6);
        expect(() => przeliczKsiege([{ cecha: "sila", delta: 1, zrodlo: "mg" }])).to.throw(/nieznana Cecha/);
      });

      it("„poza księgą” pokazuje różnicę karty i księgi (D16)", function () {
        const w = przeliczKsiege(wpisyBazy([15, 14, 13, 12, 10, 8])).wartosci;
        expect(pozaKsiega(w, { ...w })).to.deep.equal([]);
        expect(pozaKsiega(w, { ...w, str: 16 })).to.deep.equal([{ cecha: "str", karta: 16, ksiega: 15, opis: "SIŁ 16 (księga 15)" }]);
      });

      it("ostrzeżenie przed zatwierdzeniem ASI i strata odczytana z advancementu", function () {
        expect(ostrzezeniaLimitu({ dex: 18, wis: 15 }, { dex: 1, wis: 1 })).to.deep.equal([
          { cecha: "dex", utracone: 1, opis: "+1 ZRC przepada — limit 18 przy tworzeniu" }]);
        expect(utraconeZAsi({ dex: 1, wis: 1 }, { dex: 0, wis: 1 })).to.deep.equal({ dex: 1 });
        expect(utraconeZAsi({ dex: 1 }, { dex: 1 })).to.deep.equal({});
      });
    });

    describe("Klasa i wieloklasowość (warstwa 4, s. 58–59)", function () {
      it("kolejny poziom posiadanej klasy bez warunku; nowa klasa — jej wymaganie", function () {
        expect(mozeAwansowacW({ klasa: "brutal", klasyPostaci: ["brutal"], cechy: { str: 8 } })).to.include({ spelnia: true, nowa: false });
        const spec = mozeAwansowacW({ klasa: "spec", klasyPostaci: ["brutal"], cechy: { str: 15, int: 14 } });
        expect(spec).to.include({ spelnia: false, nowa: true });
        expect(spec.wymaganie.opis).to.equal("Spec wymaga INT 15 (jest 14)");
        expect(mozeAwansowacW({ klasa: "spec", klasyPostaci: ["brutal"], cechy: { int: 15 } }).spelnia).to.equal(true);
      });
    });

    describe("Obowiązki, choroba i fobia (warstwa 4, D3, D4)", function () {
      it("wiek: < 30 nic, 30–49 jedna z dwóch, ≥ 50 obie", function () {
        const o = w => obowiazki({ wiek: w });
        for (const w of [null, 15, 29]) {
          expect(o(w).jednaZDwoch, String(w)).to.equal(false);
          expect(o(w).choroba.obowiazkowa || o(w).fobia.obowiazkowa, String(w)).to.equal(false);
        }
        for (const w of [30, 35, 49]) expect(o(w).jednaZDwoch, String(w)).to.equal(true);
        for (const w of [50, 60]) {
          expect(o(w).choroba.obowiazkowa && o(w).fobia.obowiazkowa, String(w)).to.equal(true);
          expect(o(w).jednaZDwoch).to.equal(false);
        }
      });

      it("Kolory: Rdza choroba, Rtęć fobia; obowiązek z Koloru spełnia wymóg wieku 30–49; wybór gracza (D4)", function () {
        expect(obowiazki({ kolor: "rdza" }).choroba).to.deep.equal({ obowiazkowa: true, zrodla: ["rdza"] });
        expect(obowiazki({ kolor: "rtec" }).fobia).to.deep.equal({ obowiazkowa: true, zrodla: ["rtec"] });
        const rdza35 = obowiazki({ kolor: "rdza", wiek: 35 });
        expect(rdza35.jednaZDwoch).to.equal(false);
        expect(rdza35.fobia.obowiazkowa).to.equal(false);
        expect(obowiazki({ wiek: 35, wybor: "fobia" }).fobia).to.deep.equal({ obowiazkowa: true, zrodla: ["wiek"] });
        expect(obowiazki({ kolor: "stal", wiek: 20 }).choroba.obowiazkowa).to.equal(false);
      });

      it("przyjęcie +1 (≤ 18, Cechy na limicie wyłączone), choroba z 3 dawkami; odmowa −1 tylko dobrowolnie", function () {
        const cechy = { str: 18, dex: 15 };
        expect(cechyDoNagrody(cechy).find(c => c.cecha === "str")).to.deep.include({ dostepna: false });
        expect(rozstrzygnijChorobeFobie({ rodzaj: "choroba", wybor: "paranoja", cecha: "str", cechy }).ok).to.equal(false);
        expect(rozstrzygnijChorobeFobie({ rodzaj: "choroba", wybor: "paranoja", cecha: "dex", cechy }))
          .to.deep.equal({ ok: true, blad: null, wpis: { cecha: "dex", delta: 1, zrodlo: "choroba", opis: "paranoja" }, dawki: 3 });
        expect(rozstrzygnijChorobeFobie({ rodzaj: "fobia", wybor: "akrofobia", cecha: "dex", cechy }).dawki).to.equal(0);
        expect(rozstrzygnijChorobeFobie({ rodzaj: "fobia", wybor: null, cecha: "str", cechy }).wpis)
          .to.deep.equal({ cecha: "str", delta: -1, zrodlo: "odmowa", opis: "fobia" });
        expect(rozstrzygnijChorobeFobie({ rodzaj: "choroba", wybor: null, obowiazkowa: true, cecha: "str", cechy }).ok).to.equal(false);
        expect(rozstrzygnijChorobeFobie({ rodzaj: "choroba", wybor: "grypa", cecha: "dex", cechy }).ok).to.equal(false);
      });
    });

    describe("Stan okna: kroki, wznowienie, wycofanie (warstwa 4, §3.1, D9)", function () {
      it("osiem kroków w kolejności RAW; nowy stan zaczyna od Klasy", function () {
        expect(KROKI.map(k => k.id)).to.deep.equal(["klasa", "cechy", "pochodzenie", "sztuczka", "sprzet", "wyglad", "choroba", "podsumowanie"]);
        const s = nowyStan({ poziomDocelowy: 4, teraz: "t" });
        expect(s).to.include({ wersja: WERSJA_STANU, krok: "klasa", poziomDocelowy: 4, zakonczono: false, rozpoczeto: "t" });
        expect(nowyStan({ poziomDocelowy: 99 }).poziomDocelowy).to.equal(12);
        expect(nowyStan({ poziomDocelowy: 0 }).poziomDocelowy).to.equal(1);
      });

      it("normalizacja flagi: brak → null, śmieci odpadają, brakujące pola z domyślnych", function () {
        expect(normalizujStan(null)).to.equal(null);
        const s = normalizujStan({ zrobione: ["cechy", "xyz", "cechy"], krok: "nie-ma", poziomDocelowy: "3" });
        expect(s.zrobione).to.deep.equal(["cechy"]);
        expect(s.krok).to.equal("klasa");
        expect(s.poziomDocelowy).to.equal(3);
        expect(s.ksiega).to.deep.equal([]);
      });

      it("Klasa idzie za kartą; kolejne kroki odblokowują się po kolei, z powodem", function () {
        const bez = stanKrokow(nowyStan(), { klasa: false });
        expect(bez.map(k => k.dostepny)).to.deep.equal([true, false, false, false, false, false, false, false]);
        expect(bez[0].biezacy).to.equal(true);
        expect(bez[2].powod).to.equal("Najpierw: 1. Klasa");
        // Flaga mówi „klasa zrobiona”, karta nie ma klasy — wygrywa karta.
        expect(stanKrokow({ ...nowyStan(), zrobione: ["klasa"] }, { klasa: false })[0].zrobiony).to.equal(false);
        const z = stanKrokow(nowyStan(), { klasa: true });
        expect(z[0].zrobiony && z[1].dostepny && z[1].biezacy).to.equal(true);
        expect(z[2].powod).to.equal("Najpierw: 2. Cechy");
      });

      it("oznaczenie przesuwa bieżący krok, wycofanie go przywraca; zatwierdzone blokuje wszystko", function () {
        let s = oznaczZrobiony(nowyStan(), "cechy", { klasa: true });
        expect(s.zrobione).to.deep.equal(["cechy"]);
        expect(s.krok).to.equal("pochodzenie");
        s = cofnijKrok(s, "cechy");
        expect(s.zrobione).to.deep.equal([]);
        expect(s.krok).to.equal("cechy");
        expect(() => oznaczZrobiony(nowyStan(), "nieznany")).to.throw(/nieznany krok/);
        const zatw = stanKrokow({ ...nowyStan(), zakonczono: true }, { klasa: true });
        expect(zatw.every(k => !k.dostepny && !k.biezacy)).to.equal(true);
        expect(zatw[1].powod).to.equal("Tworzenie zatwierdzone");
      });
    });

    describe("Sprzęt, budżet i Kolory (warstwa 4, D5, D6, D12, D19)", function () {
      it("budżet: (A) klasy, 50 za Sztuczkę, 100 gb × poziom tylko przy starcie wyżej", function () {
        const a = { brutal: 150, cwaniak: 150, spec: 170, twardziel: 200, zlodziej: 150, zwiadowca: 150 };
        for (const [id, gb] of Object.entries(a)) expect(budzetSprzetu({ klasa: id }).gb, id).to.equal(gb);
        expect(budzetSprzetu({ klasa: "brutal", opcja: "B" }).gb).to.equal(0);
        expect(budzetSprzetu({ klasa: "brutal", opcja: "B", gamble: true }).gb).to.equal(50);
        expect(budzetSprzetu({ klasa: "spec", gamble: true, poziom: 4 }).gb).to.equal(170 + 50 + 400);
        expect(budzetSprzetu({ klasa: "spec", poziom: 1 }).skladniki.map(s => s.zrodlo)).to.deep.equal(["klasa"]);
      });

      it("korekta budżetu (D36): ± gb jako osobny składnik, budżet nie spada poniżej 0, śmieci — 0", function () {
        const b = budzetSprzetu({ klasa: "brutal", korekta: 100 });
        expect(b.gb).to.equal(250);
        expect(b.korekta).to.equal(100);
        expect(b.skladniki.find(s => s.zrodlo === "korekta")?.gb).to.equal(100);
        expect(budzetSprzetu({ klasa: "brutal", korekta: -50 }).gb).to.equal(100);
        expect(budzetSprzetu({ klasa: "brutal", korekta: -500 }).gb, "nie poniżej 0").to.equal(0);
        expect(budzetSprzetu({ klasa: "brutal", opcja: "B", korekta: 30 }).gb, "także przy (B)").to.equal(30);
        expect(budzetSprzetu({ klasa: "brutal" }).skladniki.some(s => s.zrodlo === "korekta"), "0 — bez składnika").to.equal(false);
        expect(korektaBudzetu("abc")).to.equal(0);
        expect(korektaBudzetu(12.7)).to.equal(12);
        expect(korektaBudzetu(1e9)).to.equal(9999);
        expect(korektaBudzetu(-1e9)).to.equal(-9999);
      });

      it("Kolor a ceny: Rdza ×2 wszystko, Stal ½ amunicja i broń, Chrom ½ leczenie", function () {
        expect(mnoznikCeny("brak", "amunicja")).to.equal(1);
        expect(mnoznikCeny("rdza")).to.equal(2);
        expect(mnoznikCeny("rdza", "amunicja")).to.equal(2);
        expect(mnoznikCeny("stal", "amunicja")).to.equal(0.5);
        expect(mnoznikCeny("stal", "bron")).to.equal(0.5);
        expect(mnoznikCeny("stal", null)).to.equal(1);
        expect(mnoznikCeny("chrom", "leczenie")).to.equal(0.5);
        expect(mnoznikCeny("rtec", "amunicja")).to.equal(1);
      });

      it("reszta → amunicja: 15 gb = 7× 9 mm (D5), Rdza 3×, Stal ½ ceny; reszta z dzielenia przepada", function () {
        const k9 = AMMO_CALIBERS.find(c => c.id === "9mm");
        expect(resztaNaAmunicje(15, k9)).to.deep.equal({ sztuk: 7, cena: 2, koszt: 14, przepada: 1 });
        expect(resztaNaAmunicje(15, k9, { kolor: "rdza" })).to.deep.equal({ sztuk: 3, cena: 4, koszt: 12, przepada: 3 });
        expect(resztaNaAmunicje(15, k9, { kolor: "stal" })).to.deep.equal({ sztuk: 15, cena: 1, koszt: 15, przepada: 0 });
        expect(resztaNaAmunicje(1, { price: 0 }).sztuk).to.equal(0);
      });

      it("kalibry do reszty: cena i dostępność > 0, Kobalt tylko z Kobaltem; najtańszy .22 LR", function () {
        const noe = kalibryNaReszte(AMMO_CALIBERS);
        expect(noe.every(c => c.price > 0 && c.avail > 0)).to.equal(true);
        expect(noe.map(c => c.id)).to.not.include.members(["pogromca-ogien", "44mag_dd", "race"]);
        expect(kalibryNaReszte(AMMO_CALIBERS, { kobalt: true }).map(c => c.id)).to.include("44mag_dd");
        expect(najtanszyNaboj(noe)).to.deep.include({ cena: 1 });
        expect(najtanszyNaboj(noe, { kolor: "stal" }).cena).to.equal(0.5);
      });

      it("Nówka sztuka: do 100 gb z mnożnikiem Koloru", function () {
        expect(nowkaSztuka(100).dozwolona).to.equal(true);
        expect(nowkaSztuka(101).dozwolona).to.equal(false);
        expect(nowkaSztuka(60, { kolor: "rdza" }).dozwolona).to.equal(false);
      });

      it("PW za poziom: klasa + mod. KON + Kolor; korekta liczy tylko awanse", function () {
        expect(pwKoloruZaPoziom("rdza")).to.equal(-2);
        expect(pwKoloruZaPoziom("rtec")).to.equal(-3);
        expect(pwKoloruZaPoziom("stal")).to.equal(1);
        expect(pwKoloruZaPoziom("chrom")).to.equal(2);
        expect(pwKoloruZaPoziom("brak")).to.equal(0);
        expect(pwZaPoziom({ klasa: "zwiadowca", modKon: 3 })).to.equal(7);
        expect(pwZaPoziom({ klasa: "cwaniak", modKon: 2, kolor: "rdza" })).to.equal(3);
        expect(korektaPwKoloru("chrom", 1)).to.equal(0);
        expect(korektaPwKoloru("chrom", 4)).to.equal(6);
        expect(korektaPwKoloru("rtec", 3)).to.equal(-6);
      });

      it("Fuks startowy: 1, w Rtęci 0; Sztuczka szybka to Ćwiczenie czyni mistrza", function () {
        expect(fuksyStartowe("brak")).to.equal(1);
        expect(fuksyStartowe("stal")).to.equal(1);
        expect(fuksyStartowe("rtec")).to.equal(0);
        expect(SZTUCZKI[SZTUCZKA_SZYBKA]?.label).to.equal("Ćwiczenie czyni mistrza");
      });

      it("D17: każdy zestaw klasy domknięty — bez Kobaltu plecak waży tyle, co w podręczniku", function () {
        expect(bledyZestawow()).to.deep.equal([]);
        const ksiazkowe = { brutal: 22, cwaniak: 10, spec: 10, twardziel: 15, zlodziej: 15, zwiadowca: 21 };
        for (const [k, kg] of Object.entries(ksiazkowe)) {
          expect(ZESTAWY_KLAS[k].waga, k).to.equal(kg);
          expect(wagaPlecaka(k), k).to.equal(kg);
        }
        expect(wagaPlecaka("twardziel", { kobalt: true }), "Kobalt: realistyczne wagi (zasada 49)").to.be.above(15);
        expect(ZESTAWY_KLAS.spec.plecak.find(p => p.ref === "raw:ksiazka")).to.deep.include({ ilosc: 2, losuj: "tw-ksiazki" });
        expect(ZESTAWY_KLAS.twardziel.B.map(p => p.ref), "rura stalowa = Bejsbol/Rurka").to.include("weapon:bejsbol-rurka");
      });

      it("D17: każde odwołanie zestawu trafia w dokument paczki albo w builder modułu", async function () {
        const refy = new Set(Object.values(ZESTAWY_KLAS).flatMap(z => [...z.plecak, ...z.B, ...z.zawsze.filter(x => x.ref)].map(p => p.ref)));
        for (const ref of refy) {
          const uuid = await uuidWKompendium(ref);
          if (!uuid) { expect(await daneWyniku(ref), `${ref}: ani paczka, ani builder`).to.exist; continue; }
          const doc = await fromUuid(uuid);
          expect(doc, `${ref} → ${uuid}`).to.exist;
          expect(Number(doc._source.system.weight.value), `${ref}: waga w paczce`).to.equal(wpisPozycji(ref).waga);
        }
      });

      it("zasada 49: z Kobaltem przedmiot z plecaka waży realistycznie, ręczna waga wygrywa", async function () {
        const flagi = { zawartoscPlecaka: "saperka", wagaNoe: 0.25, wagaKobalt: 1 };
        expect(wagaPrzygotowana({ flagi, wagaZrodla: 0.25, kobalt: true })).to.equal(1);
        expect(wagaPrzygotowana({ flagi, wagaZrodla: 0.25, kobalt: false })).to.equal(null);
        expect(wagaPrzygotowana({ flagi, wagaZrodla: 3, kobalt: true }), "zmieniona na karcie").to.equal(null);
        expect(wagaPrzygotowana({ flagi: {}, wagaZrodla: 0.25, kobalt: true })).to.equal(null);
        const doc = await fromUuid(await uuidWKompendium("zestaw:saperka"));
        const get = game.settings.get.bind(game.settings);
        const zKobaltem = wartosc => stub(game.settings, "get", (ns, key) => (ns === MODULE_ID && key === "kobaltEnabled") ? wartosc : get(ns, key));
        let cofnij = zKobaltem(true);
        try {
          const it = new Item.implementation(doc.toObject());
          expect(it.system.weight.value, "z Kobaltem").to.equal(PRZEDMIOTY_PLECAKOW.saperka.wagaKobalt);
          expect(it._source.system.weight.value, "źródło bez zmian").to.equal(PRZEDMIOTY_PLECAKOW.saperka.waga);
        } finally { cofnij(); }
        cofnij = zKobaltem(false);
        try {
          expect(new Item.implementation(doc.toObject()).system.weight.value, "bez Kobaltu").to.equal(PRZEDMIOTY_PLECAKOW.saperka.waga);
        } finally { cofnij(); }
      });

      it("książki naukowca: 100 pozycji, k100 domknięte", function () {
        expect(KSIAZKI).to.have.length(100);
        expect(ksiazkaZRzutu(1)?.tytul).to.be.a("string").and.not.be.empty;
        expect(ksiazkaZRzutu(100)?.tytul).to.be.a("string").and.not.be.empty;
        expect(ksiazkaZRzutu(101)).to.equal(null);
        for (const k of KSIAZKI) expect(["PL", "ENG", "PL/ENG"], k.tytul).to.include(k.jezyk);
      });

      it("zapis zakresu kości: „3–4”, „7”, śmieci", function () {
        expect(wZakresie("3–4", 4)).to.equal(true);
        expect(wZakresie("3-4", 5)).to.equal(false);
        expect(wZakresie("7", 7)).to.equal(true);
        expect(wZakresie("abc", 1)).to.equal(false);
      });
    });

    describe("Sklep startowy i zestaw klasy (warstwa 4, E4, D5, D6, D17)", function () {
      it("sklep: towar handlu z ceną, bez zaślepek i usług; każda pozycja ma grupę", function () {
        const k = katalogSklepu();
        expect(k.length).to.be.greaterThan(250);
        for (const w of k) {
          expect(w.cena, w.ref).to.be.greaterThan(0);
          expect(w.grupa, w.ref).to.be.a("string");
          expect(KATALOG.get(w.ref)?.zaslepka, w.ref).to.not.equal(true);
        }
        expect(k.some(w => w.ref === "weapon:kafar")).to.equal(true);
        expect(k.some(w => w.kategoria === "uslugi" || w.kategoria === "pojazdy")).to.equal(false);
      });

      it("Kolor (D6): Rdza ×2 wszystko; Stal ×½ broń, amunicja i granaty — pancerz nie; Chrom ×½ leki", function () {
        const k = ref => KATALOG.get(ref);
        expect(kategoriaKoloru(k("weapon:kafar"))).to.equal("bron");
        expect(kategoriaKoloru(k("ammo:9mm"))).to.equal("amunicja");
        expect(kategoriaKoloru(k("armor:kurtka-cwiekowana"))).to.equal(null);
        expect(kategoriaKoloru(k("chemia:medpak"))).to.equal("leczenie");
        const kafar = k("weapon:kafar").cena;
        expect(cenaStartowa(k("weapon:kafar"), { kolor: "rdza" })).to.equal(kafar * 2);
        expect(cenaStartowa(k("weapon:kafar"), { kolor: "stal" })).to.equal(kafar / 2);
        expect(cenaStartowa(k("armor:kurtka-cwiekowana"), { kolor: "stal" })).to.equal(k("armor:kurtka-cwiekowana").cena);
        expect(cenaStartowa(k("chemia:medpak"), { kolor: "chrom" })).to.equal(k("chemia:medpak").cena / 2);
        expect(wpisSklepu("weapon:kafar", { kolor: "rdza" }).cena).to.equal(kafar * 2);
        expect(wpisSklepu("weapon:kafar", { kolor: "rdza" }).cenaPodr).to.equal(kafar);
      });

      it("rachunek i koszyk: wydane, zostaje, przekroczenie; ilości bez zera", function () {
        let kosz = zmienKoszyk([], "chemia:medpak", 2);
        kosz = zmienKoszyk(kosz, "weapon:kafar", 1);
        const medpak = KATALOG.get("chemia:medpak").cena;
        const kafar = KATALOG.get("weapon:kafar").cena;
        expect(rachunek(150, kosz)).to.include({ wydane: 2 * medpak + kafar, zostalo: 150 - 2 * medpak - kafar, przekroczono: false });
        expect(rachunek(10, kosz).przekroczono).to.equal(true);
        expect(zmienKoszyk(kosz, "weapon:kafar", -1).map(p => p.ref)).to.deep.equal(["chemia:medpak"]);
        expect(rachunek(150, [{ ref: "nie:ma", ilosc: 1 }]).nieznane).to.deep.equal(["nie:ma"]);
      });

      it("pozycje zestawu: plecak z Zasobami, stały sprzęt, wybory, (B) tylko przy (B), książki po jednej z tytułem", function () {
        const a = pozycjeSprzetu("zlodziej");
        expect(a.some(p => p.ref === "toolkit:slusarza" && p.zrodlo === "zawsze")).to.equal(true);
        expect(a.find(p => p.ref === "prowiant:prowiant").ilosc).to.equal(ZESTAWY_KLAS.zlodziej.zasoby.prowiant);
        expect(a.some(p => p.zrodlo === "B")).to.equal(false);
        const b = pozycjeSprzetu("zlodziej", { opcja: "B" });
        expect(b.filter(p => p.zrodlo === "B").map(p => p.ref)).to.deep.equal(ZESTAWY_KLAS.zlodziej.B.map(p => p.ref));
        const spec = pozycjeSprzetu("spec", { wybory: { zestawNarzedzi: "toolkit:mechanika" }, ksiazki: ["A", " B "] });
        expect(spec.filter(p => p.ksiazka != null).map(p => [p.ilosc, p.tytul])).to.deep.equal([[1, "A"], [1, "B"]]);
        expect(spec.find(p => p.zrodlo === "wybor").ref).to.equal("toolkit:mechanika");
        expect(liczbaKsiazek("spec")).to.equal(2);
        expect(liczbaKsiazek("brutal")).to.equal(0);
        // Waga plecaka z pozycji = waga z podręcznika (D27, bez Kobaltu).
        expect(wagaPozycji(pozycjeSprzetu("brutal"))).to.equal(ZESTAWY_KLAS.brutal.waga);
      });

      it("wybory: instrument do 50 gb z Kolorem, dowolny zestaw narzędzi (bez instrumentów)", function () {
        const instr = opcjeWyboru(wyboryKlasy("cwaniak")[0]);
        expect(instr.length).to.be.greaterThan(1);
        expect(instr.every(o => o.cena <= 50)).to.equal(true);
        expect(opcjeWyboru(wyboryKlasy("cwaniak")[0], { kolor: "rdza" }).every(o => o.cena <= 50)).to.equal(true);
        expect(opcjeWyboru(wyboryKlasy("cwaniak")[0], { kolor: "rdza" }).length).to.be.lessThan(instr.length);
        const zest = opcjeWyboru(wyboryKlasy("spec")[0]);
        expect(zest.map(o => o.ref)).to.include("toolkit:mechanika");
        expect(zest.every(o => KATALOG.get(o.ref).kategoria === "zestawy")).to.equal(true);
      });

      it("ocena: braki wyborów i tytułów, budżet, Nówka sztuka tylko ze zdolnością i do 100 gb", function () {
        const ok = { klasa: "spec", opcja: "A", wybory: { zestawNarzedzi: "toolkit:mechanika" }, ksiazki: ["A", "B"], budzet: 170 };
        expect(ocenSprzet(ok).bledy).to.deep.equal([]);
        expect(ocenSprzet({ ...ok, wybory: {} }).bledy[0]).to.contain("zestaw narzędzi");
        expect(ocenSprzet({ ...ok, ksiazki: ["A", ""] }).bledy[0]).to.contain("Książka 2");
        expect(ocenSprzet({ ...ok, koszyk: [{ ref: "weapon:kafar", ilosc: 100 }] }).bledy[0]).to.contain("przekraczają budżet");
        const tani = katalogSklepu().find(w => w.cena <= 100);
        const drogi = katalogSklepu().find(w => w.cena > 100);
        expect(ocenSprzet({ ...ok, nowka: tani.ref }).bledy[0]).to.contain("nie ma tej zdolności");
        expect(ocenSprzet({ ...ok, nowka: tani.ref, maNowke: true }).bledy).to.deep.equal([]);
        expect(ocenSprzet({ ...ok, nowka: drogi.ref, maNowke: true }).bledy[0]).to.contain("najwyżej 100");
        expect(ocenSprzet({ ...ok, opcja: "C" }).bledy[0]).to.contain("(A)");
      });

      it("choroba i fobia na stanie: obowiązki z wieku i Koloru, czekająca para, odmowa obowiązkowej się nie liczy", function () {
        const st = (o, kolor = "brak") => stanChorobyFobii({ ...nowyStan(), ...o }, { kolor });
        expect(st({ wyglad: { wiek: 20 } })).to.include({ gotowe: true, jednaZDwoch: false });
        expect(st({ wyglad: { wiek: 20 } }, "rdza").choroba.obowiazkowa).to.equal(true);
        expect(st({ wyglad: { wiek: 20 } }, "rdza").gotowe).to.equal(false);
        expect(st({ wyglad: { wiek: 35 } }).gotowe, "30–49 bez wyboru").to.equal(false);
        expect(st({ wyglad: { wiek: 35, wybor: "fobia" } }).fobia.obowiazkowa).to.equal(true);
        expect(st({ wyglad: { wiek: 55 }, choroba: { wybor: "hemofilia" }, fobia: { wybor: "akrofobia" } }).gotowe).to.equal(true);
        expect(st({ wyglad: { wiek: 20 }, fobia: { rzuty: [1, 2] } }).fobia.czeka).to.equal(true);
        expect(st({ wyglad: { wiek: 20 }, fobia: { rzuty: [1, 2] } }).gotowe, "wylosowana czeka").to.equal(false);
        expect(st({ wyglad: { wiek: 20 }, fobia: { rzuty: [1, 2], odmowa: true } }).gotowe).to.equal(true);
        expect(st({ wyglad: { wiek: 55 }, choroba: { wybor: "hemofilia" }, fobia: { rzuty: [1, 2], odmowa: true } }).gotowe, "odmowa obowiązkowej").to.equal(false);
      });

      it("księga choroby i fobii: przyjęcie i odmowa jednego rodzaju wymieniają się, odmowa drugiego zostaje", function () {
        const baza = wpisyBazy({ str: 10, dex: 10, con: 10, int: 15, wis: 10, cha: 10 });
        let k = zamienRozstrzygniecie(baza, "fobia", { cecha: "str", delta: -1, zrodlo: "odmowa", opis: "fobia" });
        k = zamienRozstrzygniecie(k, "choroba", { cecha: "con", delta: 1, zrodlo: "choroba", opis: "hemofilia" });
        expect(przeliczKsiege(k).wartosci).to.include({ str: 9, con: 11 });
        k = zamienRozstrzygniecie(k, "choroba", { cecha: "dex", delta: -1, zrodlo: "odmowa", opis: "choroba" });
        expect(przeliczKsiege(k).wartosci).to.include({ str: 9, con: 10, dex: 9 });
        k = zamienRozstrzygniecie(k, "fobia", null);
        expect(przeliczKsiege(k).wartosci).to.include({ str: 10, dex: 9 });
        expect(k.filter(w => w.zrodlo === "odmowa").map(w => w.opis)).to.deep.equal(["choroba"]);
      });

      it("wygląd: wzrost, waga i wiek dodatnie; 30–49 bez Koloru wymaga wyboru (D4)", function () {
        expect(ocenWyglad({ wzrost: 180, waga: 80, wiek: 25 })).to.deep.equal([]);
        expect(ocenWyglad({ wzrost: "", waga: 80, wiek: 25 })[0]).to.contain("Wzrost");
        expect(ocenWyglad({ wzrost: 180, waga: 80, wiek: 35 })[0]).to.contain("30–49");
        expect(ocenWyglad({ wzrost: 180, waga: 80, wiek: 35, wybor: "choroba" })).to.deep.equal([]);
        expect(ocenWyglad({ wzrost: 180, waga: 80, wiek: 35, kolor: "rdza" }), "Rdza już daje chorobę").to.deep.equal([]);
      });

      it("fakt sprzętu: wydany dla innej klasy albo budżetu cofa krok, Wygląd czeka", function () {
        const s = { ...nowyStan(), zrobione: ["cechy", "pochodzenie", "sztuczka", "sprzet"] };
        const f = { klasa: true, cechy: true, pochodzenie: true, sztuczka: true };
        expect(stanKrokow(s, { ...f, sprzet: true })[4].zrobiony).to.equal(true);
        const k = stanKrokow(s, { ...f, sprzet: false });
        expect(k[4].zrobiony).to.equal(false);
        expect(k[4].biezacy).to.equal(true);
        expect(k[5].dostepny).to.equal(false);
      });
    });
  });
}
