/**
 * Neuroshima 5e — sprzęt początkowy klas jako przedmioty (PLAN_tworzenie_postaci.md §3.4, D17, E0).
 *
 * `CLASSES[*].startingEquipment` (`classes-data.mjs`) to tekst z podręcznika; tu każda pozycja jest odwołaniem do
 * przedmiotu, który krok „Sprzęt” (E4) da postaci:
 *
 *   `<źródło>:<id>`   wpis katalogu (`recipes-data.mjs`, `KATALOG`): przedmioty NOE z paczek modułu;
 *   `zestaw:<id>`     przedmiot WKK „zawsze” bez wiersza w Sprzęcie (`wkk/config/zawartosc-plecakow.mjs`).
 *
 * Prowiant i woda idą do Zasobów (kg, l), nie jako przedmioty. Plecak klasy (NOE s. 67, 72, 78, 86, 91, 96) ma wagę
 * z podręcznika: bez Kobaltu suma pozycji (z samym plecakiem) jest jej równa (`bledyZestawow`, `validate-packs`);
 * z Kobaltem przedmioty WKK ważą realistycznie i suma się rozjeżdża (docs/Kobalt.md, zasada 49).
 *
 *   `plecak`   pozycje plecaka; `zasoby` — `{ prowiant: kg, woda_pitna: l }`
 *   `zawsze`   reszta stałego sprzętu (narzędzia klasy) i wybory gracza (`wybor`: instrument do 50 gb, dowolny zestaw)
 *   `B`        opcja (B) zamiast gambli z (A) (`CLASSES[*].startingEquipment.choice`)
 *   `losuj`    pozycja, którą krok Sprzęt nazywa z tabeli (książki naukowca: `KSIAZKI`, tabela `tw-ksiazki`)
 */

import { KATALOG } from "./recipes-data.mjs";
import { CLASSES } from "./classes-data.mjs";
import { PRZEDMIOTY_PLECAKOW, PREFIKS_PLECAKA } from "../wkk/config/zawartosc-plecakow.mjs";

const P = (ref, ilosc = 1, extra = {}) => Object.freeze({ ref, ilosc, ...extra });
const Z = id => P(`${PREFIKS_PLECAKA}:${id}`);

/** Wspólna część plecaka turysty (Brutal, Zwiadowca); różnią się tylko prowiantem. */
const TURYSTA = Object.freeze([
  Z("linkaStalowa"), Z("smar"), Z("oliwa"), P("raw:kompas"), P("raw:lina-15m"), P("item:latarka-czolowa"),
  Z("manierka"), Z("menazka"), Z("saperka"), Z("scyzoryk"), P("raw:spiwor"), P("chemia:wdTabs"), Z("zestawOgien"),
  Z("zylka"), Z("plecak")
]);

export const ZESTAWY_KLAS = Object.freeze({
  brutal: Object.freeze({
    nazwa: "Plecak turysty", waga: 22, s: 67,
    plecak: TURYSTA,
    zasoby: Object.freeze({ prowiant: 3, woda_pitna: 4 }),
    zawsze: Object.freeze([]),
    B: Object.freeze([P("weapon:kafar"), P("weapon:noz-taktyczny"), P("chemia:medpak"), P("weapon:obrzyn"),
      P("ammo:12ga_b", 10), P("weapon:oszczep", 3)])
  }),
  cwaniak: Object.freeze({
    nazwa: "Plecak oszusta", waga: 10, s: 72,
    plecak: Object.freeze([
      Object.freeze({ ref: `${PREFIKS_PLECAKA}:przebranie`, ilosc: 3 }), Z("dzwoneczek"), Z("olej"), Z("grzebien"),
      P("item:latarka-czolowa"), P("raw:lusterko"), Z("manierka"), Z("menazka"), Z("notatnik"), Z("olowek"),
      Z("piersiowka"), P("raw:spiwor"), Z("taliaKart"), P("chemia:wdTabs"), Z("plecak")
    ]),
    zasoby: Object.freeze({ prowiant: 2, woda_pitna: 2 }),
    zawsze: Object.freeze([Object.freeze({ wybor: "instrument", maksCena: 50, opis: "instrument muzyczny (do 50 gb)" })]),
    B: Object.freeze([P("grenade:grenade-molotov", 2), P("armor:kurtka-cwiekowana"), P("chemia:medpak"),
      P("toolkit:szulera"), P("weapon:noz-taktyczny"), P("chemia:papieros", 10), P("weapon:trzydziestka-osemka"),
      P("ammo:38spl", 12), P("raw:zapalniczka-plastikowa")])
  }),
  spec: Object.freeze({
    nazwa: "Plecak naukowca", waga: 10, s: 78,
    plecak: Object.freeze([
      // „kilka książek” — dwie (MG 2026-11-27); tytuły z tabeli albo wpisane przez gracza (krok Sprzęt).
      P("raw:ksiazka", 2, { losuj: "tw-ksiazki" }), P("item:latarka-czolowa"), Z("linijka"), Z("manierka"),
      Z("miarka"), Z("notatnik"), Z("nozyczki"), Z("piornik"), P("raw:super-klej"), Z("suwak"), P("raw:tasma-klejaca"),
      Z("termometr"), Z("wagaStolowa"), P("chemia:wdTabs"), P("raw:zapalki"), Z("plecak")
    ]),
    zasoby: Object.freeze({ prowiant: 2, woda_pitna: 2 }),
    zawsze: Object.freeze([Object.freeze({ wybor: "zestawNarzedzi", opis: "jeden dowolny zestaw narzędzi" })]),
    B: Object.freeze([P("toolkit:medyka"), P("chemia:medpak"), P("weapon:b93r"), P("ammo:9mm", 15), P("weapon:szoker")])
  }),
  twardziel: Object.freeze({
    nazwa: "Plecak żołnierza", waga: 15, s: 86,
    plecak: Object.freeze([
      P("raw:kompas"), P("raw:lina-15m"), P("item:latarka-czolowa"), Z("manierka"), Z("menazka"), Z("palatka"),
      Z("saperka"), Z("scyzoryk"), P("chemia:wdTabs"), Z("zestawOgien"), Z("plecak")
    ]),
    zasoby: Object.freeze({ prowiant: 2, woda_pitna: 4 }),
    zawsze: Object.freeze([]),
    // „rura stalowa” — Bejsbol/Rurka z tabeli Broni białej (s. 116; ta sama broń co u Cywila w Bestiariuszu).
    B: Object.freeze([P("weapon:empepiatka"), P("ammo:9mm", 30), P("armor:plate-carrier-i"), P("weapon:bejsbol-rurka")])
  }),
  zlodziej: Object.freeze({
    nazwa: "Plecak włamywacza", waga: 15, s: 91,
    plecak: Object.freeze([
      P("raw:swieczka", 5), Z("odrdzewiacz"), Z("denaturat"), Z("smar"), Z("dzwoneczek"), Z("hak"),
      P("item:latarka-czolowa"), Z("lina5"), Z("lom"), Z("manierka"), Z("menazka"), P("chemia:wdTabs"), P("raw:zapalki"),
      Z("plecak")
    ]),
    zasoby: Object.freeze({ prowiant: 2, woda_pitna: 2 }),
    zawsze: Object.freeze([P("toolkit:slusarza")]),
    B: Object.freeze([P("item:kolczatka"), P("raw:kulki-stalowe"), P("armor:kurtka-cwiekowana"),
      P("weapon:luk-tradycyjny"), P("ammo:strzala", 20), P("chemia:medpak"), P("weapon:noz-taktyczny"),
      P("weapon:noz-do-rzucania", 2)])
  }),
  zwiadowca: Object.freeze({
    nazwa: "Plecak turysty", waga: 21, s: 96,
    plecak: TURYSTA,
    zasoby: Object.freeze({ prowiant: 2, woda_pitna: 4 }),
    zawsze: Object.freeze([P("toolkit:klusownika")]),
    B: Object.freeze([P("armor:kurtka-cwiekowana"), P("weapon:lewar-m95"), P("ammo:3006", 10),
      P("weapon:noz-taktyczny"), P("chemia:medpak")])
  })
});

/** Waga kilograma prowiantu i litra wody w Zasobach (katalog: `prowiant:prowiant`, `prowiant:woda_pitna`). */
export const ZASOBY_REF = Object.freeze({ prowiant: "prowiant:prowiant", woda_pitna: "prowiant:woda_pitna" });

/**
 * Wpis pozycji: przedmiot WKK albo katalogu, z nazwą, ceną i wagą sztuki; `null` — nieznane odwołanie.
 * @param {string} ref
 * @param {{kobalt?: boolean}} [o]
 */
export function wpisPozycji(ref, { kobalt = false } = {}) {
  const [src, id] = String(ref).split(/:(.*)/s);
  if (src === PREFIKS_PLECAKA) {
    const p = PRZEDMIOTY_PLECAKOW[id];
    return p ? { ref, nazwa: p.nazwa, cena: p.cena, waga: kobalt ? p.wagaKobalt : p.waga, wkk: true } : null;
  }
  const k = KATALOG.get(ref);
  return k ? { ref, nazwa: k.nazwa, cena: k.cena, waga: k.waga, wkk: false } : null;
}

/**
 * Waga plecaka klasy: pozycje razy ilość plus Zasoby.
 * @returns {number} kg, zaokrąglone do 1 g
 */
export function wagaPlecaka(klasa, { kobalt = false } = {}) {
  const z = ZESTAWY_KLAS[klasa];
  if (!z) throw new Error(`zestawy: nieznana klasa „${klasa}”`);
  let kg = 0;
  for (const p of z.plecak) kg += (wpisPozycji(p.ref, { kobalt })?.waga ?? 0) * p.ilosc;
  for (const [zasob, ile] of Object.entries(z.zasoby)) kg += (KATALOG.get(ZASOBY_REF[zasob])?.waga ?? 0) * ile;
  return Math.round(kg * 1000) / 1000;
}

/**
 * Niezmienniki zestawów (warstwa 1, `validate-packs`): każda klasa ma zestaw, każde odwołanie trafia w przedmiot,
 * bez Kobaltu plecak waży tyle, co w podręczniku, a każdy przedmiot WKK jest w którymś plecaku.
 * @returns {string[]} błędy
 */
export function bledyZestawow() {
  const out = [];
  for (const id of Object.keys(CLASSES)) if (!ZESTAWY_KLAS[id]) out.push(`${id}: brak zestawu`);
  const uzyte = new Set();
  for (const [klasa, z] of Object.entries(ZESTAWY_KLAS)) {
    for (const p of [...z.plecak, ...z.zawsze.filter(x => x.ref), ...z.B]) {
      if (!wpisPozycji(p.ref)) out.push(`${klasa}: „${p.ref}” nie trafia w żaden przedmiot`);
      if (!(Number.isInteger(p.ilosc) && p.ilosc > 0)) out.push(`${klasa}: „${p.ref}” — ilość ${p.ilosc}`);
      if (p.ref.startsWith(`${PREFIKS_PLECAKA}:`)) uzyte.add(p.ref.slice(PREFIKS_PLECAKA.length + 1));
    }
    for (const zasob of Object.keys(z.zasoby)) if (!ZASOBY_REF[zasob]) out.push(`${klasa}: nieznany zasób „${zasob}”`);
    const kg = wagaPlecaka(klasa);
    if (Math.abs(kg - z.waga) > 0.0005) out.push(`${klasa}: ${z.nazwa} waży ${kg} kg, podręcznik ${z.waga} kg`);
  }
  for (const id of Object.keys(PRZEDMIOTY_PLECAKOW)) if (!uzyte.has(id)) out.push(`zawartość plecaków: „${id}” nie jest w żadnym plecaku`);
  return out;
}
