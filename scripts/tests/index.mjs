/**
 * Neuroshima 5e — rejestracja paczek testowych Quench.
 *
 * Quench (`quench`, moduł opcjonalny) odpala mocha + chai wewnątrz Foundry. Paczki
 * rejestrujemy w haku `quenchReady`, więc bez zainstalowanego Quencha ten plik nic nie robi.
 *
 * Klucz paczki MUSI zaczynać się od identyfikatora modułu — inaczej Quench odmawia
 * rejestracji i wypisuje błąd do konsoli.
 *
 * Zasady, których trzymają się tutejsze testy (pełny opis: `TESTING.md`):
 *   • żadnych zmian w stanie świata, które przetrwają test — wszystko sprząta `scratchCleanup()`,
 *   • żadnego tworzenia walk ani przełączania scen — stan globalny podstawiamy przez `stub()`,
 *   • żadnego `activity.use()` — dialogi i karty czatu to nie jest miejsce na asercje.
 *
 * Dodając nową paczkę: plik `<obszar>.test.mjs` z funkcją `register*Tests(quench)`,
 * import poniżej, wpis w `registerQuenchTests()`. `npm test` pilnuje, żeby nic się nie zgubiło.
 */

import { registerSztuczkiDataTests } from "./sztuczki-data.test.mjs";
import { registerSztuczkiBridgeTests } from "./sztuczki-bridge.test.mjs";
import { registerSztuczkiCombatTests } from "./sztuczki-combat.test.mjs";
import { registerZdolnosciDataTests } from "./zdolnosci-dane.test.mjs";
import { registerPrzebicieTests } from "./przebicie.test.mjs";
import { registerTTTests } from "./tt.test.mjs";
import { registerTTKartaTests } from "./tt-karta.test.mjs";
import { registerStylM9Tests } from "./styl-m9.test.mjs";
import { registerObronaTests } from "./obrona.test.mjs";
import { registerUmieranieTests } from "./umieranie.test.mjs";
import { registerRekonwalescencjaTests } from "./rekonwalescencja.test.mjs";
import { registerOkolicznosciTests } from "./okolicznosci.test.mjs";
import { registerWyczerpanieTests } from "./wyczerpanie.test.mjs";
import { registerRekonwalescencjaDzienTests } from "./rekonwalescencja-dzien.test.mjs";
import { registerZagrozeniaTests } from "./zagrozenia.test.mjs";
import { registerTowarzyszeZasadyTests } from "./towarzysze-zasady.test.mjs";
import { registerTowarzyszeTests } from "./towarzysze.test.mjs";
import { registerDronyTests } from "./drony.test.mjs";
import { registerEmiterEmpTests } from "./emiter-emp.test.mjs";
import { registerHandelZasadyTests } from "./handel-zasady.test.mjs";
import { registerPostojZasadyTests } from "./postoj-zasady.test.mjs";
import { registerFuksyZasadyTests } from "./fuksy-zasady.test.mjs";
import { registerSzabrowanieZasadyTests } from "./szabrowanie-zasady.test.mjs";
import { registerBebeszenieZasadyTests } from "./bebeszenie-zasady.test.mjs";
import { registerHandelTests } from "./handel.test.mjs";
import { registerZajeciaPostojuTests } from "./zajecia-postoju.test.mjs";
import { registerPrzeskokTests } from "./przeskok.test.mjs";
import { registerSzabrowanieTests } from "./szabrowanie.test.mjs";
import { registerAutodestrukcjaTests } from "./autodestrukcja.test.mjs";
import { registerBebeszenieTests } from "./bebeszenie.test.mjs";
import { registerKartyCzatuTests } from "./karty-czatu.test.mjs";
import { registerFuksyTests } from "./fuksy.test.mjs";
import { registerConfigTests } from "./config.test.mjs";
import { registerBieglosciTests } from "./bieglosci.test.mjs";
import { registerImprowizacjaTests } from "./improwizacja.test.mjs";
import { registerObiektyTests } from "./obiekty.test.mjs";
import { registerLatanieTests } from "./latanie.test.mjs";
import { registerWodaTests } from "./woda.test.mjs";
import { registerEquipmentDataTests } from "./ekwipunek-dane.test.mjs";
import { registerDiseaseTests } from "./choroby.test.mjs";
import { registerEffectChangesTests } from "./efekty-zmiany.test.mjs";
import { registerAmmoTests } from "./amunicja.test.mjs";
import { registerKrwawieniaTests } from "./krwawienia.test.mjs";
import { registerZdolnosciKartyTests } from "./zdolnosci-karty.test.mjs";
import { registerDogrywkaM7Tests } from "./dogrywka-m7.test.mjs";
import { registerMagazynkiTests } from "./magazynki.test.mjs";
import { registerWeaponStateTests } from "./stany-broni.test.mjs";
import { registerPartyTests } from "./party.test.mjs";
import { registerPoscigTests } from "./poscig.test.mjs";
import { registerPojazdyTests } from "./pojazdy.test.mjs";
import { registerUdzwigTests } from "./udzwig.test.mjs";
import { registerUdzwigAttackDisadvantageTests } from "./udzwig-attack-disadvantage.test.mjs";
import { registerTokenScaleTests } from "./skala-zetonow.test.mjs";
import { registerProdukcjaTests } from "./produkcja.test.mjs";
import { registerLalkaTests } from "./lalka.test.mjs";
import { registerPoziomyTests } from "./poziomy.test.mjs";
import { registerAkcjeTests } from "./akcje.test.mjs";
import { registerEkonomiaTests } from "./ekonomia.test.mjs";
import { registerSkokTests } from "./skok.test.mjs";
import { registerWyczekanieTests } from "./wyczekanie.test.mjs";
import { registerAtakowanieTests } from "./atakowanie.test.mjs";
import { registerGotowoscTests } from "./gotowosc.test.mjs";
import { registerPasekM8Tests } from "./pasek-m8.test.mjs";
import { registerTerenM8Tests } from "./teren-m8.test.mjs";
import { registerMigracjaM8Tests } from "./migracja-m8.test.mjs";
import { registerPoRzucieTests } from "./po-rzucie.test.mjs";
import { registerUlatwieniaTestowTests } from "./ulatwienia-testow.test.mjs";
import { registerZdolnosciPoRzucieTests } from "./zdolnosci-po-rzucie.test.mjs";
import { registerZdolnosciWsparcieTests } from "./zdolnosci-wsparcie.test.mjs";
import { registerZdolnosciWalkaTests } from "./zdolnosci-walka.test.mjs";
import { registerZdolnosciEfektyTests } from "./zdolnosci-efekty.test.mjs";
import { registerBanerStartowyTests } from "./baner-startowy.test.mjs";
import { registerAwansOknoTests } from "./awans-okno.test.mjs";
import { registerTworzenieZasadyTests } from "./tworzenie-zasady.test.mjs";
import { registerTworzenieOknoTests } from "./tworzenie-okno.test.mjs";
import { registerPlecakTests } from "./plecak.test.mjs";
import { runTests, listBatches } from "./runner.mjs";

export function registerQuenchTests() {
  Hooks.on("quenchReady", quench => {
    registerConfigTests(quench);
    registerBieglosciTests(quench);
    registerImprowizacjaTests(quench);
    registerObiektyTests(quench);
    registerLatanieTests(quench);
    registerWodaTests(quench);
    registerEquipmentDataTests(quench);
    registerDiseaseTests(quench);
    registerEffectChangesTests(quench);
    registerAmmoTests(quench);
    registerKrwawieniaTests(quench);
    registerZdolnosciKartyTests(quench);
    registerDogrywkaM7Tests(quench);
    registerMagazynkiTests(quench);
    registerWeaponStateTests(quench);
    registerPartyTests(quench);
    registerPoscigTests(quench);
    registerPojazdyTests(quench);
    registerUdzwigTests(quench);
    registerUdzwigAttackDisadvantageTests(quench);
    registerTokenScaleTests(quench);
    registerProdukcjaTests(quench);
    registerLalkaTests(quench);
    registerPoziomyTests(quench);
    registerSztuczkiDataTests(quench);
    registerSztuczkiBridgeTests(quench);
    registerSztuczkiCombatTests(quench);
    registerZdolnosciDataTests(quench);
    registerPrzebicieTests(quench);
    registerTTTests(quench);
    registerTTKartaTests(quench);
    registerStylM9Tests(quench);
    registerObronaTests(quench);
    registerUmieranieTests(quench);
    registerRekonwalescencjaTests(quench);
    registerOkolicznosciTests(quench);
    registerWyczerpanieTests(quench);
    registerRekonwalescencjaDzienTests(quench);
    registerZagrozeniaTests(quench);
    registerTowarzyszeZasadyTests(quench);
    registerTowarzyszeTests(quench);
    registerDronyTests(quench);
    registerEmiterEmpTests(quench);
    registerHandelZasadyTests(quench);
    registerPostojZasadyTests(quench);
    registerFuksyZasadyTests(quench);
    registerSzabrowanieZasadyTests(quench);
    registerBebeszenieZasadyTests(quench);
    registerHandelTests(quench);
    registerFuksyTests(quench);
    registerZajeciaPostojuTests(quench);
    registerPrzeskokTests(quench);
    registerSzabrowanieTests(quench);
    registerAutodestrukcjaTests(quench);
    registerBebeszenieTests(quench);
    registerKartyCzatuTests(quench);
    // PLAN_m7 E0: warstwa akcji i bramki, rejestr „po rzucie”, Ułatwienia w testach i RO.
    registerAkcjeTests(quench);
    registerEkonomiaTests(quench);
    registerSkokTests(quench);
    registerWyczekanieTests(quench);
    registerAtakowanieTests(quench);
    registerGotowoscTests(quench);
    registerPasekM8Tests(quench);
    registerTerenM8Tests(quench);
    registerMigracjaM8Tests(quench);
    registerPoRzucieTests(quench);
    registerUlatwieniaTestowTests(quench);
    // PLAN_m7 E1: zdolności po rzucie (R3).
    registerZdolnosciPoRzucieTests(quench);
    // PLAN_m7 E2: wsparcie sojusznika (R7).
    registerZdolnosciWsparcieTests(quench);
    registerZdolnosciWalkaTests(quench);
    // PLAN_m7 E3: zdolności jako dane (R1, R2).
    registerZdolnosciEfektyTests(quench);
    registerBanerStartowyTests(quench);
    registerAwansOknoTests(quench);
    // PLAN_tworzenie_postaci E0: zasady i dane tworzenia postaci, wymagania Sztuczek jako struktura.
    registerTworzenieZasadyTests(quench);
    // PLAN_tworzenie_postaci E1: okno, stan, krok Klasa, pigułki.
    registerTworzenieOknoTests(quench);
    registerPlecakTests(quench);
    console.log("Neuroshima 5e | Quench batches registered");
  });
}

/** Wystawiane w `ready` jako `game.neuroshima.tests`. */
export const testsApi = { run: runTests, list: listBatches };
