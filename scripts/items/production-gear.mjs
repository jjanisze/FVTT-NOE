/**
 * Reusable compendium prototypes for `raw:` catalog rows — former production outputs and, since PLAN_tworzenie_postaci
 * E0, the Różności rows the class backpacks contain (D17). Price and weight come from the catalog row.
 */
import { KATALOG } from "../config/recipes-data.mjs";

const MODULE_ID = "neuroshima-2026-overrides";
const ICON_ROOT = `modules/${MODULE_ID}/icons/items/loot`;

export const PRODUCTION_GEAR = Object.freeze({
  akumulator: Object.freeze({
    id: "akumulator",
    icon: "akumulator.svg",
    description: "Akumulator 24 V. Zasila urządzenia; zgodnie z podręcznikiem wystarcza dronowi średniemu na 1 godzinę pracy, a małemu na 4 godziny."
  }),
  agregat: Object.freeze({
    id: "agregat",
    icon: "agregat.svg",
    description: "Przenośny agregat prądotwórczy. Może zasilać urządzenia i maszyny; zużycie paliwa oraz podłączenie rozstrzyga MG."
  }),
  alternator: Object.freeze({
    id: "alternator",
    icon: "alternator.svg",
    description: "Samochodowy alternator — część układu ładowania i przydatny podzespół naprawczy."
  }),
  defibrylator: Object.freeze({
    id: "defibrylator",
    icon: "defibrylator.svg",
    description: "Przenośny defibrylator z elektrodami. Szczegółowe zastosowanie podczas gry rozstrzyga MG."
  }),
  "detektor-ruchu": Object.freeze({
    id: "detektor-ruchu", icon: "detektor_ruchu.svg",
    description: "Przenośny detektor ruchu do obserwacji najbliższego otoczenia."
  }),
  "komputer-osobisty": Object.freeze({
    id: "komputer-osobisty", icon: "komputer_osobisty.svg",
    description: "Stacjonarny komputer osobisty z monitorem."
  }),
  "komputer-gamingowy": Object.freeze({
    id: "komputer-gamingowy", icon: "komputer_gamingowy.svg",
    description: "Wydajny komputer stacjonarny z monitorem."
  }),
  "miernik-skazenia": Object.freeze({
    id: "miernik-skazenia", icon: "miernik_skazenia_chemicznego.svg",
    description: "Przenośny miernik skażenia chemicznego z sondą."
  }),
  "wykrywacz-metalu": Object.freeze({
    id: "wykrywacz-metalu", icon: "wykrywacz_metalu.svg",
    description: "Ręczny wykrywacz metalu z cewką poszukiwawczą."
  }),
  palnik: Object.freeze({
    id: "palnik", icon: "palnik_acetylenowo_tlenowy.svg",
    description: "Palnik acetylenowo-tlenowy z przewodami i butlami gazowymi."
  }),
  "srodek-usypiajacy": Object.freeze({
    id: "srodek-usypiajacy", icon: "srodek_usypiajacy.svg",
    description: "Fiolka środka usypiającego. Szczegółowe zastosowanie podczas gry rozstrzyga MG."
  }),
  "srodki-dezynfekujace": Object.freeze({
    id: "srodki-dezynfekujace", icon: "srodki_dezynfekujace.svg",
    description: "Jeden litr środków dezynfekujących."
  }),
  paralotnia: Object.freeze({
    id: "paralotnia", ref: "tabela:paralotnia", icon: "paralotnia.svg",
    description: "Lekka paralotnia wykonana z materiałów dostępnych na Pustkowiach."
  }),
  "adapter-wifi": Object.freeze({
    id: "adapter-wifi", ref: "tabela:adapter-wifi", icon: "adapter_wifi.svg",
    description: "Zewnętrzny adapter sieci bezprzewodowej ze złączem USB."
  }),
  monitorek: Object.freeze({
    id: "monitorek", ref: "tabela:monitorek", icon: "monitorek.svg",
    description: "Niewielki przenośny monitor w odpornej obudowie."
  }),
  router: Object.freeze({
    id: "router", ref: "tabela:router", icon: "router.svg",
    description: "Router sieci bezprzewodowej z dwiema antenami."
  }),
  "wytrychy-elektroniczne": Object.freeze({
    id: "wytrychy-elektroniczne", icon: "wytrychy_elektroniczne.svg",
    description: "Elektroniczny dekoder zamków z sondami i zestawem podstawowych elementów sterujących."
  }),
  kompas: Object.freeze({
    id: "kompas", icon: "kompas.svg",
    description: "Wytrzymały kompas polowy w zamykanej obudowie."
  }),
  trucizna: Object.freeze({
    id: "trucizna", icon: "trucizna.svg",
    description: "Fiolka prostej trucizny. Szczegółowe działanie i sposób podania rozstrzyga MG."
  }),
  turbina: Object.freeze({
    id: "turbina", icon: "turbina.svg",
    description: "Kompaktowa turbina przystosowana do napędu wiatrem albo przepływem wody."
  }),
  zegarek: Object.freeze({
    id: "zegarek", ref: "tabela:zegarek", icon: "zegarek.svg",
    description: "Wytrzymały zegarek naręczny."
  }),
  laptop: Object.freeze({
    id: "laptop", icon: "laptop.svg",
    description: "Przenośny komputer w odpornej obudowie."
  }),
  "odtwarzacz-cd": Object.freeze({
    id: "odtwarzacz-cd", icon: "odtwarzacz_cd.svg",
    description: "Przenośny odtwarzacz płyt kompaktowych ze słuchawkami."
  }),

  // Zawartość plecaków klas z wierszem w Różnościach (s. 139–141; PLAN_tworzenie_postaci D17). Opisy z podręcznika.
  // Zatwierdzone glify plecaków: `dev/icons/kit-pass/reviewed-installed.json`.
  "lina-15m": Object.freeze({
    id: "lina-15m", icon: "lina_15m.svg",
    description: "W akcji Używanie możesz zawiązać węzeł na linie, jeśli zdasz Test Zręczności (Zwinne Dłonie) o ST 10. "
      + "Lina może zostać zerwana po udanym Teście Siły (Atletyka) o ST 20. Możesz związać liną sąsiadującą z tobą średnią "
      + "lub dużą istotę, tylko jeśli jest Pochwycona, Nieprzytomna, Sparaliżowana lub Unieruchomiona. Jeśli istota ma "
      + "związane nogi, jest Unieruchomiona. Wyzwolenie się z liny wymaga wykonania w akcji udanego Testu Zręczności "
      + "(Akrobatyka) o ST 15."
  }),
  spiwor: Object.freeze({
    id: "spiwor", icon: "spiwor.svg",
    description: "Zapewnia wygodny sen jednej małej lub średniej istocie. Kiedy jesteś w śpiworze, automatycznie zdajesz "
      + "Rzut Obronny przeciwko przemarznięciu."
  }),
  ksiazka: Object.freeze({
    id: "ksiazka", icon: "ksiazka.svg",
    description: "Przedwojenna książka zawierająca fikcję, nuty lub wiedzę specjalistyczną. Jeśli używasz książki "
      + "specjalistycznej zgodnej tematycznie z czynnością, którą wykonujesz, otrzymujesz premię +5 do Testów Inteligencji "
      + "(Historia, Medycyna, Przyroda lub Technika) oraz do pasującego tematycznie Testu narzędzi. Jeśli używasz książki "
      + "zawierającej fikcję lub muzykę, zgodnie z czynnością, którą wykonujesz, otrzymujesz premię +5 do testów Charyzmy "
      + "(Występy)."
  }),
  "super-klej": Object.freeze({
    id: "super-klej", icon: "super_klej.svg",
    description: "Buteleczka lub tubka (100 g), która wystarczy na pokrycie powierzchni 30 cm x 30 cm. Klej schnie przez "
      + "1 minutę, a po tym czasie dwie sklejone powierzchnie są trwale złączone. Połączenie można rozerwać Testem Siły "
      + "(Atletyka) o ST 25, powodując uszkodzenia obu powierzchni (2k6 obrażeń ciętych) lub rozpuścić 1 litrem środków "
      + "czyszczących."
  }),
  "tasma-klejaca": Object.freeze({
    id: "tasma-klejaca", icon: "tasma_klejaca.svg",
    description: "Można nią skleić małe i duże przedmioty lub istoty."
  }),
  zapalki: Object.freeze({
    id: "zapalki", icon: "zapalki_sztormowe.svg",
    description: "Pudełko pięćdziesięciu zapałek."
  }),
  swieczka: Object.freeze({
    id: "swieczka", icon: "swieczka.svg",
    description: "Przez 1 godzinę rzuca jasne światło w promieniu 1,5 metra i dodatkowo słabe światło w promieniu kolejnego "
      + "1,5 metra."
  }),
  lusterko: Object.freeze({
    id: "lusterko", icon: "lusterko_z_klapka.svg",
    description: "Służy nie tylko do dbania o wygląd, ale pomoże sprawdzić, co znajduje się za rogiem lub posłuży do wysłania "
      + "sygnału za pomocą światła odbitego."
  }),
  "kulki-stalowe": Object.freeze({
    id: "kulki-stalowe", icon: "kulki_stalowe.svg",
    description: "W akcji Używanie możesz wysypać stalowe kulki. Pokrywają sąsiadujący z tobą płaski obszar o rozmiarze "
      + "3 m x 3 m lub 1,5 m x 6 m (jeśli to wąski korytarz). Istota, która wejdzie w ten obszar po raz pierwszy w turze, "
      + "musi zdać Rzut Obronny na Zręczność o ST 10, inaczej zostaje Powalona. Zebranie kulek trwa 10 minut. Kulki "
      + "stalowe nie działają na maszyny gąsienicowe i kroczące."
  }),
  "zapalniczka-plastikowa": Object.freeze({
    id: "zapalniczka-plastikowa", icon: "zapalniczka_plastikowa.svg",
    description: "Tańsze plastikowe wersje można uzupełnić gazem za kilka gambli. Za każdym razem, gdy jej używasz, rzuć k20. "
      + "Naturalna 1 oznacza, że skończyło się paliwo."
  })
});

/** Ikona z rdzenia, póki przedmiot nie ma własnej (`icon: null`). */
const IKONA_ZASTEPCZA = "icons/svg/item-bag.svg";

export function productionGearRef(id) {
  const def = PRODUCTION_GEAR[id];
  return def?.ref ?? (def ? `raw:${id}` : null);
}

export function productionGearIdForRef(ref) {
  return Object.keys(PRODUCTION_GEAR).find(id => productionGearRef(id) === ref) ?? null;
}

export function buildProductionGearItemData(id) {
  const def = PRODUCTION_GEAR[id];
  const ref = productionGearRef(id);
  const catalog = KATALOG.get(ref);
  if (!def || !catalog) throw new Error(`Unknown production gear: ${id}`);
  return {
    name: catalog.nazwa,
    type: "loot",
    img: def.icon ? `${ICON_ROOT}/${def.icon}` : IKONA_ZASTEPCZA,
    system: {
      quantity: 1,
      weight: { value: catalog.waga, units: "kg" },
      price: { value: catalog.cena, denomination: "gb" },
      description: { value: `<p>${def.description}</p><p><em>${catalog.s ? `NOE s. ${catalog.s}.` : "Tabela profesji; cena wyliczona z surowców."}</em></p>` }
    },
    flags: { [MODULE_ID]: { productionGearId: id, produktZastepczy: ref } }
  };
}
