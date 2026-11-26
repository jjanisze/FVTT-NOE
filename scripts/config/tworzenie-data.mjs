/**
 * Neuroshima 5e — tworzenie postaci: dane RAW (PLAN_tworzenie_postaci.md E0).
 *
 * Czysty: bez `game`, bez `CONFIG`. Zasady, które te liczby czytają — `config/tworzenie-rules.mjs`; RollTables z nich
 * — `dev/packs/tabele.mjs`. Tabela zachowań siedzi przy Pochodzeniach (`pochodzenia-data.mjs`, pole `zachowania`).
 *
 * Źródła (NOE): s. 48 (zestawy, Kupowanie cech, Podsumowanie klas), s. 49 (limit 18, Gotowe wartości według klas),
 * s. 50 (Sztuczka albo 50 gambli), s. 51 (jeden Fuks), s. 56 (sylwetka, wzrost, waga, wiek), s. 59 (sprzęt na
 * wyższym poziomie), s. 109 i 112 (choroba i fobia przy tworzeniu), s. 18 (20 to najwyższa wartość Cechy BG),
 * s. 201–203 (Kolory Neuroshimy).
 */

/** Klucze Cech (dnd5e) w kolejności karty. */
export const CECHY = Object.freeze(["str", "dex", "con", "int", "wis", "cha"]);

/** Skróty z karty postaci. */
export const SKROTY_CECH = Object.freeze({ str: "SIŁ", dex: "ZRC", con: "KON", int: "INT", wis: "MDR", cha: "CHA" });

/** Pełne nazwy Cech Bazowych. */
export const NAZWY_CECH = Object.freeze({
  str: "Siła", dex: "Zręczność", con: "Kondycja", int: "Inteligencja", wis: "Mądrość", cha: "Charyzma"
});

/** Sposób pierwszy (s. 48): gotowe szablony wartości. */
export const ZESTAWY_CECH = Object.freeze({
  A: Object.freeze([15, 14, 13, 12, 10, 8]),
  B: Object.freeze([15, 15, 15, 8, 8, 8]),
  C: Object.freeze([15, 12, 12, 12, 12, 10])
});

/** Tabela Kupowania cech (s. 48): koszt wartości 8–15. */
export const KOSZT_CECHY = Object.freeze({ 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 });

/** Sposób drugi (s. 48): 27 punktów dla BG; ludzki towarzysz 24 (s. 76, 101, RAI U5 z PLAN_m3). */
export const BUDZET_ZAKUPU = Object.freeze({ bg: 27, towarzysz: 24 });

/** Sposoby ustalania Cech (s. 48). MG może zostawić jeden (D2). */
export const SPOSOBY_CECH = Object.freeze({
  zestaw: "Gotowy zestaw wartości",
  zakup: "Zakup za 27 punktów"
});

/**
 * Limity Cech: przy tworzeniu żadna nie przekracza 18 (s. 49, 50, 109, 112); BG nigdy nie przekracza 20 (s. 18).
 * D1: kreator zatrzymuje próbę przekroczenia, punkt ponad limit przepada.
 */
export const LIMIT_CECHY = Object.freeze({ tworzenie: 18, bg: 20 });

/**
 * Podsumowanie klas (s. 48): k6, „lubi”, złożoność, liczba umiejętności. Wymagana Cecha jest w
 * `CLASSES[*].requirement` (`classes-data.mjs`).
 */
export const PODSUMOWANIE_KLAS = Object.freeze({
  brutal:    Object.freeze({ k6: 1, lubi: "Broń białą",    zlozonosc: "Średnia", umiejetnosci: "Mało" }),
  cwaniak:   Object.freeze({ k6: 2, lubi: "Rozmawianie",   zlozonosc: "Średnia", umiejetnosci: "Dużo" }),
  spec:      Object.freeze({ k6: 3, lubi: "Produkowanie",  zlozonosc: "Wysoka",  umiejetnosci: "Dużo" }),
  twardziel: Object.freeze({ k6: 4, lubi: "Broń palną",    zlozonosc: "Niska",   umiejetnosci: "Mało" }),
  zlodziej:  Object.freeze({ k6: 5, lubi: "Skradanie się", zlozonosc: "Średnia", umiejetnosci: "Dużo" }),
  zwiadowca: Object.freeze({ k6: 6, lubi: "Polowanie",     zlozonosc: "Średnia", umiejetnosci: "Średnio" })
});

/** Gotowe wartości według klas (s. 49) — „jeśli chcesz to szybko mieć za sobą”. Każdy wiersz to zestaw A. */
export const GOTOWE_CECHY = Object.freeze({
  brutal:    Object.freeze({ str: 15, dex: 13, con: 14, int: 8,  wis: 10, cha: 12 }),
  cwaniak:   Object.freeze({ str: 8,  dex: 14, con: 12, int: 13, wis: 10, cha: 15 }),
  spec:      Object.freeze({ str: 10, dex: 14, con: 13, int: 15, wis: 12, cha: 8 }),
  twardziel: Object.freeze({ str: 13, dex: 14, con: 15, int: 10, wis: 12, cha: 8 }),
  zlodziej:  Object.freeze({ str: 8,  dex: 15, con: 12, int: 13, wis: 14, cha: 10 }),
  zwiadowca: Object.freeze({ str: 12, dex: 14, con: 13, int: 8,  wis: 15, cha: 10 })
});

/**
 * Tabela wzrostu i wagi według sylwetki (s. 56): k6, a potem baza + N×k10 (cm, kg).
 * `k6` — ściany kości, które dają tę sylwetkę.
 */
export const SYLWETKI = Object.freeze({
  atletyczna: Object.freeze({
    label: "Atletyczna", k6: Object.freeze([1, 2]),
    wzrost: Object.freeze({ baza: 170, k10: 5 }), waga: Object.freeze({ baza: 80, k10: 5 })
  }),
  krepa: Object.freeze({
    label: "Krępa", k6: Object.freeze([3, 4]),
    wzrost: Object.freeze({ baza: 150, k10: 4 }), waga: Object.freeze({ baza: 70, k10: 4 })
  }),
  szczupla: Object.freeze({
    label: "Szczupła", k6: Object.freeze([5, 6]),
    wzrost: Object.freeze({ baza: 160, k10: 3 }), waga: Object.freeze({ baza: 50, k10: 3 })
  })
});

/**
 * Wiek (s. 56): wybrany albo 10 + 5k10. Poniżej 30 — nic; 30–50 — choroba przewlekła albo fobia; „skończyła 50
 * lat” — choroba i fobia. Przy dokładnie 50 obowiązuje drugi próg (oba).
 */
export const WIEK = Object.freeze({
  baza: 10, k10: 5,
  jednoZDwoch: 30,
  oba: 50
});

/**
 * Kolory Neuroshimy przy tworzeniu i awansie (s. 201–203). Klucze jak `KOLORY_NEUROSHIMY` (`settings.mjs`).
 *
 *   `choroba` / `fobia`  — bohaterowie ją otrzymują (obowiązkowa, D3: bez odmowy);
 *   `pwZaPoziom`         — korekta PW „przy awansie na kolejny poziom” (Śmiertelność, Wytrwałość, Nieśmiertelność);
 *   `fuksy`              — Fuksy startowe zamiast jednego (Rtęć: „Brak Fuksów”);
 *   `ceny`               — mnożnik ceny wg kategorii; `wszystko` — każda pozycja (Rdza: „wszystko dwukrotnie droższe”,
 *                          Stal: „amunicja i broń dwa razy tańsza”, Chrom: „środki leczące dwukrotnie tańsze”).
 */
export const KOLORY_TWORZENIA = Object.freeze({
  brak: Object.freeze({}),
  rdza: Object.freeze({ choroba: true, pwZaPoziom: -2, ceny: Object.freeze({ wszystko: 2 }) }),
  rtec: Object.freeze({ fobia: true, pwZaPoziom: -3, fuksy: 0 }),
  stal: Object.freeze({ pwZaPoziom: 1, ceny: Object.freeze({ amunicja: 0.5, bron: 0.5 }) }),
  chrom: Object.freeze({ pwZaPoziom: 2, ceny: Object.freeze({ leczenie: 0.5 }) })
});

/** Kategorie cenowe, które Kolory rozróżniają. */
export const KATEGORIE_CEN_KOLORU = Object.freeze(["amunicja", "bron", "leczenie"]);

/** Krok 4 (s. 50): zamiast Sztuczki 50 gambli na wyposażenie. */
export const GAMBLE_ZAMIAST_SZTUCZKI = 50;

/** Sprzęt początkowy na wyższym poziomie (s. 59): +100 gb za każdy poziom postaci. */
export const GAMBLE_ZA_POZIOM = 100;

/** „Nówka sztuka” (Asgard, s. 60): jeden przedmiot wart najwyżej 100 gb. */
export const NOWKA_SZTUKA_MAKS = 100;

/** „Zaczynasz grę z jednym Fuksem” (s. 51). */
export const FUKSY_STARTOWE = 1;

/** „Podczas tworzenia postaci otrzymujesz 3 dawki lekarstwa na swoją chorobę” (s. 109). */
export const DAWKI_LEKU_STARTOWE = 3;
