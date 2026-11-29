/**
 * Neuroshima 5e — zawartość plecaków klas bez wiersza w rozdziale Sprzęt (WKK „zawsze”; docs/Kobalt.md, zasady 48–49;
 * PLAN_tworzenie_postaci D17).
 *
 * Plecaki klas (NOE s. 66–101, *Sprzęt początkowy*) wymieniają rzeczy, których tabele Sprzętu nie znają: manierkę,
 * saperkę, grzebień, suwak logarytmiczny… Każda z nich jest tu przedmiotem z ceną i wagą domową, bo podręcznik nie ma
 * wersji, do której dałoby się wrócić (zasada 48, „zawsze”). Rzeczy z wierszem w Sprzęcie (kompas, lina, śpiwór,
 * zapałki…) są przedmiotami NOE (`config/recipes-data.mjs`, `items/production-gear.mjs`); sam zestaw —
 * `config/zestawy-data.mjs`.
 *
 * Dwie wagi (zasada 49, decyzja MG 2026-11-27):
 *
 *   `waga`        — bez Kobaltu. Dobrana tak, żeby każdy plecak klasy ważył dokładnie tyle, co w podręczniku
 *                   (turysty 22/21, oszusta 10, naukowca 10, żołnierza 15, włamywacza 15 kg; `validate-packs`).
 *                   Rozkład: najmniejsze kwadraty względnych odchyleń od `wagaKobalt`, przy sumie każdego plecaka
 *                   równej podręcznikowej i wadze nie mniejszej niż ¼ realistycznej, zaokrąglone do 0,05 kg (drobne
 *                   do 0,01), resztę z zaokrągleń bierze jedna pozycja, która jest tylko w danym plecaku. Plecak
 *                   żołnierza wymusza lekkie rzeczy wspólne (pozycje z wierszem ważą tam 13,45 z 15 kg), a plecak
 *                   turysty, który ma te same rzeczy, oddaje nadmiar swoim własnym (linka, smar, oliwa).
 *   `wagaKobalt`  — z Kolorem Kobaltu: waga realistyczna. Plecak klasy przestaje ważyć tyle, co w podręczniku.
 *
 * Paczka `sprzet` trzyma `waga`; z Kobaltem `wkk/items/waga-plecakow.mjs` podmienia ją w danych przygotowanych —
 * tylko gdy waga na przedmiocie wciąż jest tą z paczki (ręczna zmiana na karcie wygrywa).
 */

const MODULE_ID = "neuroshima-2026-overrides";
const IKONY = `modules/${MODULE_ID}/icons/items/loot`;
const IKONA_ZASTEPCZA = "icons/svg/item-bag.svg";

/**
 * @typedef {object} PrzedmiotPlecaka
 * @property {string} nazwa
 * @property {number} cena        gb (domowa)
 * @property {number} waga        kg bez Kobaltu (kalibracja do wagi plecaka z podręcznika)
 * @property {number} wagaKobalt  kg z Kolorem Kobaltu (realistyczna)
 * @property {string|null} ikona  plik w `icons/items/loot/` albo `null` (zamówienie w `dev/icons/MISSING.md`)
 * @property {string} opis
 */

/** @type {Readonly<Record<string, PrzedmiotPlecaka>>} */
export const PRZEDMIOTY_PLECAKOW = Object.freeze({
  plecak: { nazwa: "Plecak", cena: 10, waga: 0.4, wagaKobalt: 1.5, ikona: "plecak_turysty.svg",
    opis: "Pojemny plecak z regulowanymi szelkami. Wyciągnięcie z niego przedmiotu zabiera zazwyczaj jedną akcję (s. 54)." },
  manierka: { nazwa: "Manierka", cena: 3, waga: 0.2, wagaKobalt: 0.3, ikona: "manierka.svg",
    opis: "Metalowa manierka na litr wody, w pokrowcu z paskiem." },
  menazka: { nazwa: "Menażka", cena: 3, waga: 0.25, wagaKobalt: 0.4, ikona: "menazka.svg",
    opis: "Wojskowa menażka z pokrywką — garnek, talerz i kubek w jednym." },
  saperka: { nazwa: "Saperka", cena: 5, waga: 0.25, wagaKobalt: 1, ikona: "saperka.svg",
    opis: "Składana łopatka saperska w pokrowcu." },
  scyzoryk: { nazwa: "Scyzoryk", cena: 5, waga: 0.08, wagaKobalt: 0.1, ikona: "scyzoryk.svg",
    opis: "Składany nożyk z otwieraczem, śrubokrętem i szydłem. Do roboty, nie do walki." },
  zestawOgien: { nazwa: "Zestaw do rozpalania ognia", cena: 5, waga: 0.15, wagaKobalt: 0.2, ikona: "zestaw_do_rozpalania_ognia.svg",
    opis: "Krzesiwo, hubka i garść podpałek w szczelnym pudełku." },
  palatka: { nazwa: "Pałatka", cena: 10, waga: 0.22, wagaKobalt: 1.2, ikona: "palatka.svg",
    opis: "Wojskowa płachta: peleryna przeciwdeszczowa, daszek nad głową albo połowa namiotu." },
  linkaStalowa: { nazwa: "Stalowa linka (3 m)", cena: 5, waga: 1.4, wagaKobalt: 0.3, ikona: "stalowa_linka.svg",
    opis: "Cienka linka ze skręconych drutów, z pętlami na końcach." },
  smar: { nazwa: "Butelka smaru", cena: 5, waga: 1.4, wagaKobalt: 0.3, ikona: "butelka_smaru.svg",
    opis: "Gęsty smar do zawiasów, zamków i mechanizmów." },
  oliwa: { nazwa: "Flaszka oliwy", cena: 5, waga: 2.34, wagaKobalt: 0.4, ikona: "flaszka_oliwy.svg",
    opis: "Oliwa do broni i narzędzi." },
  zylka: { nazwa: "Żyłka (20 m)", cena: 2, waga: 0.08, wagaKobalt: 0.05, ikona: "zylka.svg",
    opis: "Szpula mocnej żyłki wędkarskiej." },
  przebranie: { nazwa: "Przebranie", cena: 5, waga: 0.9, wagaKobalt: 0.5, ikona: "przebranie.svg",
    opis: "Peruka, okulary, czapka i parę rzeczy, które zmieniają wygląd. Mniej niż Kostium (s. 139), ale mieści się w plecaku." },
  dzwoneczek: { nazwa: "Dzwoneczek", cena: 1, waga: 0.05, wagaKobalt: 0.05, ikona: "dzwoneczek.svg",
    opis: "Mały mosiężny dzwonek." },
  olej: { nazwa: "Flaszka oleju", cena: 5, waga: 0.5, wagaKobalt: 0.4, ikona: "flaszka_oleju.svg",
    opis: "Olej do lampy, do smażenia albo do wszystkiego, co skrzypi." },
  grzebien: { nazwa: "Grzebień", cena: 1, waga: 0.02, wagaKobalt: 0.02, ikona: "grzebien.svg",
    opis: "Grzebień do włosów." },
  notatnik: { nazwa: "Notatnik", cena: 2, waga: 0.2, wagaKobalt: 0.2, ikona: "notatka.svg",
    opis: "Zeszyt w twardej oprawie." },
  olowek: { nazwa: "Ołówek", cena: 1, waga: 0.01, wagaKobalt: 0.01, ikona: "dlugopis.svg",
    opis: "Ołówek z gumką." },
  piersiowka: { nazwa: "Piersiówka", cena: 5, waga: 0.12, wagaKobalt: 0.2, ikona: "piersiowka.svg",
    opis: "Płaska metalowa piersiówka na dwieście mililitrów czegoś mocniejszego." },
  taliaKart: { nazwa: "Talia kart", cena: 2, waga: 0.1, wagaKobalt: 0.1, ikona: "talia_kart.svg",
    opis: "Zwykła talia do pokera." },
  linijka: { nazwa: "Linijka", cena: 1, waga: 0.05, wagaKobalt: 0.05, ikona: "linijka.svg",
    opis: "Stalowa linijka, 30 cm." },
  miarka: { nazwa: "Miarka", cena: 3, waga: 0.2, wagaKobalt: 0.2, ikona: "miarka.svg",
    opis: "Zwijana stalowa taśma miernicza, 5 m." },
  nozyczki: { nazwa: "Nożyczki", cena: 2, waga: 0.1, wagaKobalt: 0.1, ikona: "nozyczki.svg",
    opis: "Nożyczki." },
  piornik: { nazwa: "Piórnik", cena: 3, waga: 0.2, wagaKobalt: 0.2, ikona: "piornik.svg",
    opis: "Piórnik z długopisami, cyrklem i ekierką." },
  suwak: { nazwa: "Suwak logarytmiczny", cena: 15, waga: 0.15, wagaKobalt: 0.15, ikona: "suwak_logarytmiczny.svg",
    opis: "Przedwojenny suwak logarytmiczny — kalkulator, który nie potrzebuje baterii." },
  termometr: { nazwa: "Termometr", cena: 5, waga: 0.05, wagaKobalt: 0.05, ikona: "termometr.svg",
    opis: "Szklany termometr w metalowym etui." },
  wagaStolowa: { nazwa: "Waga stołowa", cena: 15, waga: 0.9, wagaKobalt: 2, ikona: "waga_stolowa.svg",
    opis: "Niewielka waga elektroniczna z wyświetlaczem i płaską platformą do ważenia." },
  lina5: { nazwa: "Lina (5 m)", cena: 4, waga: 2.4, wagaKobalt: 2.35, ikona: "lina_5m.svg",
    opis: "Krótsza lina: węzły, zerwanie i wiązanie jak przy Linie (15 m) z podręcznika (s. 140)." },
  denaturat: { nazwa: "Denaturat (1 l)", cena: 5, waga: 1, wagaKobalt: 1, ikona: "denaturat.svg",
    opis: "Litr denaturatu w plastikowej butelce — rozpuszczalnik i paliwo do maszynki." },
  odrdzewiacz: { nazwa: "Odrdzewiacz (1 l)", cena: 5, waga: 1, wagaKobalt: 1, ikona: "odrdzewiacz.svg",
    opis: "Litr preparatu na rdzę — puszcza zapieczone zamki, zawiasy i śruby." },
  hak: { nazwa: "Hak", cena: 5, waga: 0.8, wagaKobalt: 0.8, ikona: "sprzet_wspinaczkowy.svg",
    opis: "Stalowy hak z kółkiem na linę." },
  lom: { nazwa: "Łom", cena: 10, waga: 2.55, wagaKobalt: 2.5, ikona: "lom.svg",
    opis: "Kiedy używasz łomu, otrzymujesz Ułatwienie do Testów Siły (Atletyka), podczas prób wyważania drzwi lub "
      + "podważenia czegoś (s. 141). Podręcznik nie ma go w tabeli Sprzętu — cena i waga domowe." }
});

/** Prefiks odwołania zestawu do przedmiotu z tego pliku (`zestaw:manierka`). */
export const PREFIKS_PLECAKA = "zestaw";

/**
 * Dane przedmiotu paczki `sprzet`. Waga w danych to `waga` (bez Kobaltu); flagi niosą obie, żeby Kobalt mógł ją
 * podmienić w danych przygotowanych.
 * @param {string} id
 * @param {{_id?: string}} [o]
 */
export function przedmiotPlecakaItemData(id, { _id } = {}) {
  const p = PRZEDMIOTY_PLECAKOW[id];
  if (!p) throw new Error(`zawartość plecaków: nieznany przedmiot „${id}”`);
  const data = {
    name: p.nazwa,
    type: "loot",
    img: p.ikona ? `${IKONY}/${p.ikona}` : IKONA_ZASTEPCZA,
    system: {
      quantity: 1,
      weight: { value: p.waga, units: "kg" },
      price: { value: p.cena, denomination: "gb" },
      description: {
        value: `<p>${p.opis}</p><p><em>Zawartość plecaka klasy (WKK, zasada 48): cena i waga domowe. `
          + `Z Kolorem Kobaltu waży ${String(p.wagaKobalt).replace(".", ",")} kg (zasada 49).</em></p>`,
        chat: ""
      }
    },
    flags: { [MODULE_ID]: { zawartoscPlecaka: id, wagaNoe: p.waga, wagaKobalt: p.wagaKobalt } }
  };
  if (_id) data._id = _id;
  return data;
}
