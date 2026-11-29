# PLAN — Tworzenie postaci zgodne z NOE (RAW)

> Status: **ZATWIERDZONY; E0–E8 wykonane** (2026-11-28, §4 i §8), z przebudową pregenów (D15, D30) i jednym oknem od
> początku do końca (D31); przegląd MG w toku — poprawki 2026-11-29 (D32–D39, §8 „Po przeglądzie E8”, rundy 2–5). Decyzje MG rozstrzygnięte, także plecak (D22: wariant D,
> §7) i wagi zawartości plecaków (D27–D29).
> **Priorytet (MG 2026-11-26):** tworzenie postaci idzie **pierwsze**, przed K1–K5 z `PLAN_beta.md` §0, a termin
> kandydata przesuwa się o tyle, ile trzeba. Powód: tworzenie to pierwsza rzecz, z którą styka się każdy gracz.
> Postacie będą tworzone seriami na Arenę Poligonu i co najmniej raz na każdą postać w kampanii testowej
> „Za garść gambli”.
>
> Skąd: przejście Poligonu `kreator` (2026-11-25) pokazało, że „kreator” to dziś tylko okno awansu dnd5e po
> upuszczeniu klasy. Poprawki z tamtego przejścia (baner, okno awansu po polsku, podpowiedzi Stanów) są w `0029c937`;
> ten plan na nich buduje.
>
> RAW: NOE s. 18 (zakres Cech), 48–59 (*Tworzenie postaci*), 60–65 (*Pochodzenie*), 102–108 (*Sztuczki*),
> 109–112 (*Choroby i fobie*), 113–134 (*Ekwipunek*), 201–203 (*Kolory Neuroshimy*), rozdziały klas (*Sprzęt
> początkowy*, *Jako postać wieloklasowa*).

---

## 1. Stan dzisiaj, krok po kroku

Legenda: ✅ działa · 🟡 jest, ale poza przebiegiem albo niepełne · ❌ brak.

### Krok 1 — Klasa (s. 48)

| RAW | Dziś | Stan |
|---|---|---|
| Wybierz **albo wylosuj (k6)** klasę; tabela *Podsumowanie klas* (Lubi, wymagana Cecha, Złożoność, Umiejętności) | Przeciągnięcie z kompendium; baner prowadzi do paczki `klasy`. Brak losowania i tabeli porównawczej | 🟡 |
| PW na 1. poz. 16/12 + mod. KON, 1 KW | `actors/pw.mjs`, krok PW w `actors/awans-okno.mjs` | ✅ |
| RO, umiejętności, narzędzia, broń, pancerz, zdolności 1. poz. | Awans klasy dnd5e (`AdvancementManager`) | ✅ |
| Start na wyższym poziomie: tworzenie od 1. i awans poziom po poziomie; sprzęt +100 gb/poziom (s. 59) | Awans dnd5e działa, budżetu brak | 🟡 |
| Kolory a PW za poziom: Rdza −2, Rtęć −3, Stal +1, Chrom +2 (s. 201–203) | Z Kolorów działa tylko krwawienie (`combat/bleeding.mjs`) | ❌ |
| Wieloklasowość: wymaganie Cechy nowej klasy (s. 59) | Nic go nie sprawdza | ❌ |

### Krok 2 — Cechy Bazowe (s. 48–49)

| RAW | Dziś | Stan |
|---|---|---|
| Sposób 1: zestaw **A** 15,14,13,12,10,8 · **B** 15,15,15,8,8,8 · **C** 15,12,12,12,12,10 | Ręczne wpisywanie | ❌ |
| Sposób 2: zakup za **27 pkt** (8–15) | Brak dla BG; kreator towarzysza ma wariant 24 pkt (`config/towarzysze-rules.mjs`, `kupowanieCech`) | ❌ (wzorzec jest) |
| MG może dopuścić tylko jeden sposób | Brak ustawienia | ❌ |
| *Gotowe wartości według klas* | Brak | ❌ |
| **Minimalne wymaganie klasy** (Cecha główna 15) | `CLASSES[*].requirement` jest w danych, nic go nie sprawdza | ❌ |
| Przy tworzeniu żadna Cecha nie przekracza **18** (s. 49, 50); BG nigdy nie przekracza **20** (s. 18) | ASI dnd5e: limit 20 (`ability.max`, domyślnie `CONFIG.DND5E.maxAbilityScore`) | 🟡 (20 jest, 18 brak) |

### Krok 3 — Pochodzenie (s. 50, 60–65)

| RAW | Dziś | Stan |
|---|---|---|
| Wybierz **albo wylosuj (k12)** | 12 itemów `background` w paczce `pochodzenia`; przeciąga się ręcznie, nic o nie nie prosi | 🟡 |
| +1/+1 do dwóch Cech | ASI `fixed` w itemie | ✅ |
| Jedna zdolność z trzech, **albo wylosowana (k6)** | `ItemChoice` z pulą regionu; bez losowania | 🟡 |
| *Tabela zachowań* (k4, „możesz”) | Brak danych i brak pola | ❌ |

### Krok 4 — Sztuczka albo 50 gambli (s. 50)

| RAW | Dziś | Stan |
|---|---|---|
| Jedna Sztuczka, **której wymagania spełniasz** | Ręczne przeciągnięcie; `req` to wolny tekst (53 wpisy, `config/sztuczki-data.mjs`), nikt go nie sprawdza | 🟡 |
| **Albo 50 gambli** na wyposażenie | Portfel ukryty, gamble to towar, więc tej opcji nie da się wybrać | ❌ |
| Szybka ścieżka: Ćwiczenie czyni mistrza (maks. 18) | Sztuczka jest | 🟡 (limit) |

### Krok 5 — Detale (s. 50–56)

| RAW | Dziś | Stan |
|---|---|---|
| Modyfikatory, PB, Inicjatywa, Pasywna Percepcja, TT, Szybkość 9 m | dnd5e i moduł (`actors/character-defaults.mjs`) | ✅ |
| **Zaczynasz z jednym Fuksem** (s. 51); Rtęć: brak Fuksów (s. 202) | `ZRODLA_FUKSOW` nie ma źródła startowego; nowa postać ma 0 | ❌ |
| **Sprzęt początkowy klasy**: plecak + (A) N gb albo (B) zestaw; Cwaniak i Spec także przedmiot z wyboru | Dane w `CLASSES[*].startingEquipment`, do paczki trafiają tylko jako flaga, nikt ich nie przyznaje. Pozycje (B) rozwiązują się na katalog; **zawartość pięciu plecaków nie**: na ≈ 55 pozycji brakuje ≈ 40 (prowiant i woda to Zasoby; reszta to m.in. menażka, scyzoryk, śpiwór, notatnik, talia kart) | ❌ |
| **Choroba**: obowiązkowa w Rdzy albo z wyboru; 2×k8, wybierz jedną → +1 Cecha (≤ 18); odmowa obu → −1; **3 dawki leku** (s. 109) | `addDisease` ręcznie w panelu Zdrowia; reszty brak. Leki wszystkich 8 chorób są w paczce `lekarstwa` | 🟡 |
| **Fobia**: obowiązkowa w Rtęci albo z wyboru; 2×k8, ta sama nagroda i kara (s. 112) | `addPhobia` ręcznie; reszty brak | 🟡 |
| **Sylwetka** k6 → wzrost i waga; **wiek** albo 10+5k10; 30–50 → choroba lub fobia; 50+ → obie (s. 56) | Pola `details.height/weight/age` dnd5e (tekstowe) są; nic z nich nie wynika | ❌ |

**Dokumenty:** IMPLEMENTATION.md podaje „Tworzenie postaci ✅”. Do czasu E6 powinno tam być 🟡 z odsyłaczem do
tego planu (poprawka w E1).

---

## 2. Decyzje

### Rozstrzygnięte przez MG (2026-11-26)

| # | Decyzja |
|---|---|
| D0 | **Tworzenie postaci pierwsze**, przed K1–K5; termin kandydata się przesuwa (`PLAN_beta.md` §0, K11). |
| D1 | **Limit 18 przy tworzeniu, 20 potem**, bez sprzeczności z rozdziałem Sztuczek: s. 18 mówi, że 20 to najwyższa wartość dla BG, a s. 49/50 ograniczają tworzenie do 18. Kreator **zatrzymuje** próbę przekroczenia; punkt ponad limit **przepada**, a karta **ostrzega** (§3.2). Nie da się „wyklikać” 19 ani 20. |
| D3 | Gdy choroba lub fobia jest **obowiązkowa** (Rdza, Rtęć, wiek), opcji odmowy obu (−1 Cecha) nie ma. Przy losowaniu dobrowolnym jest. **Dobrowolny rzut wiąże** (autor systemu, 2026-11-29, o fobiach opcjonalnych: „jest wyraźnie napisane, czym ryzykujesz”): kto rzucił, przyjmuje jedną z dwóch albo odmawia obu za −1 do Cechy — nie wraca do „nie rzucałem”. Para k8 zostaje zapisana także po [Zmień]. To samo przy chorobie przewlekłej (ta sama zasada, s. 109). |
| D5 | **Niewydany budżet → amunicja.** Gracz wybiera kaliber i dostaje `⌊reszta ÷ cena naboju⌋` sztuk (np. 7× 9 mm); reszta z dzielenia przepada (§3.4). |
| D15 | **Pregeni Jazdy Próbnej** — przebudowa do RAW (§3.7). |
| D16 | **Bez blokady karty.** Kreator pilnuje zasad; ręczna edycja Cechy na karcie to świadoma decyzja gracza i nie jest blokowana. Kreator ma zapobiegać pomyłkom z nieuwagi lub niewiedzy (także udawanym), a nie oszustwu. Księga tworzenia pokazuje, co jest legalne (§3.1). |
| D17 | **Każda pozycja zestawu to przedmiot.** Pozycja z wierszem w rozdziale *Sprzęt* to przedmiot NOE (brakujące dopisujemy do katalogu). Pozycja bez wiersza to przedmiot **WKK „zawsze”** (działa bez Koloru Kobaltu, wpis w `docs/Kobalt.md`) z ceną i wagą domową (§3.4). |
| D22 | **Plecak: wariant D, plecak-paczka** (§7). Przejście na A zmieniłoby tylko E4b. |
| D23 | **Postacie kampanii dostają plecak migracją**, niezależnie od wariantu. |
| D24 | **Slot Plecy to RAI**: doprecyzowanie systemu, którego podręcznik nie opisuje (zasada „wypełniania luk” lalki), bez nowej mechaniki ani zmiany balansu. **Zdjęcie, upuszczenie i podniesienie plecaka kosztuje Akcję**, np. przeciążona postać zrzuca plecak, uciekając przed Megatorem. |
| D27 | (2026-11-27) **Wagi rzeczy bez wiersza w Sprzęcie, dwa tryby.** Bez Kobaltu: dobrane tak, żeby plecak klasy ważył dokładnie tyle, co w podręczniku, najlepiej jak się da (nawet gdy pojedyncza rzecz wychodzi za lekka albo za ciężka). Z Kolorem Kobaltu: wagi realistyczne, a suma plecaka przestaje się zgadzać z podręcznikiem — zasada WKK 49 (`docs/Kobalt.md`). |
| D28 | (2026-11-27) **„Kilka książek” naukowca to dwie Książki.** Tytuły z listy MG (100 przedwojennych podręczników, tabela „Książki naukowca (k100)”); gracz losuje, przelosowuje albo wpisuje własny. |
| D29 | (2026-11-27) **„Trzy przebrania” oszusta to WKK Przebranie**, lżejsze od Kostiumu z podręcznika (trzy Kostiumy ważyłyby cały plecak). |
| D30 | (2026-11-28) **Pregeni to wzorcowi przedstawiciele klas**, nie kopie alfy: Cechy reprezentatywne dla profesji, bez skrajnego min-maxu, legalne — wymaganie klasy i pełne 27 punktów. Stare statystyki tylko poglądowo (§8 E7). |
| D31 | (2026-11-28) **Jedno okno od początku do końca**, jak w kreatorach gier: wybory dnd5e (klasa, Pochodzenie, Sztuczka, awanse do poziomu startowego) w treści kroku zamiast osobnego okna awansu, stopka [Wstecz]/[Dalej] w każdym kroku, pytania i wybory na później kartą w oknie. Osobne okna zostają tylko tam, gdzie są rzadkie, a ich usunięcie kosztowne albo ryzykowne (§4 E8). |
| D32 | (2026-11-29) **Krok Cechy: dwie zakładki** — **Szablon** (zestawy z s. 48 — nazwy i kolejność: D33; rozdane pod klasę wg Gotowych wartości według klas, s. 49, od Cechy najwyżej cenionej; zamiana przeciągnięciem wartości na inną Cechę albo klik-klik) i **Przydział ręczny** (zakup za 27 pkt). „Gotowe wg klasy” to szablon A — bez osobnej zakładki. Przy „tylko zakup” (D2) w Szablonie zostaje sam A. |
| D33 | (2026-11-29) **Nazwy szablonów idą za rozrzutem wartości** (podręcznik ma tylko litery): C Wszechstronny (15/12/12/12/12/10 — najbardziej wyrównany), A Wyspecjalizowany (15/14/13/12/10/8 — pośrodku; to też Gotowe wartości według klas, s. 49), B Skrajny (15/15/15/8/8/8). W oknie w tej kolejności; na start wybrany A. |
| D34 | (2026-11-29) **Zapis okna awansu w trakcie tworzenia to nie obrażenia.** Cofnięcie klasy zdejmuje jej PW i postać spada do 0 — umieranie (Stopień Zranienia, Nieprzytomność z Powaleniem, Krwawienie, karta „Umiera”) i krew modułu Splatter tego nie widzą. Wyjątek obejmuje tylko zapis z opcją `isAdvancement` (stawia ją wyłącznie menedżer awansu dnd5e) na postaci w trakcie tworzenia; obrażenia w trakcie tworzenia i awans po zatwierdzeniu działają jak zawsze. |
| D35 | (2026-11-29) **Koniec tworzenia zamyka okno i pokazuje kartę**, gdy w oknie nic już nie czeka: poziom startowy osiągnięty i żaden wybór na później (Ulubiona broń, Mój biom, Wychuchana spluwa) nie jest pusty. Inaczej okno zostaje na Podsumowaniu. [Cofnij zatwierdzenie (MG)] jest też na szepcie po zatwierdzeniu, bo okna zwykle już nie ma (a zatwierdza najczęściej gracz u siebie). |
| D36 | (2026-11-29) **Korekta budżetu startowego** (poza RAW): jedno pole ± gb w kroku Sprzęt, które wpisuje gracz albo MG — bez zgody w systemie, bo korektę widać w Podsumowaniu (osobny wiersz) i na szepcie do MG po zatwierdzeniu. Budżet nie spada poniżej 0. Korekta jest częścią wydanego sprzętu (zmienia się tylko razem z nim). Bez ustawienia świata — dojdzie, jeśli MG zechce bogatszego startu całej kampanii. |
| D37 | (2026-11-29) **Sklep wg budżetu startowego**: na górze to, na co budżet w ogóle starcza; pod kreską, zwinięte, „Poza budżetem” (w zasięgu jest też to, co można wziąć jako Nówkę sztukę). Granica liczona od budżetu startowego, nie od reszty — kolejność nie zmienia się w trakcie zakupów. Na co nie starcza reszty: wiersz przygaszony, cena w kolorze ostrzeżenia, „brakuje n gb” w podpowiedzi. Bez przełącznika „tylko w budżecie” (chowałby wiersze w trakcie zakupów). |
| D39 | (2026-11-29) **Opis zdolności w oknie**: każda nazwa Sztuczki, zdolności klasy i zdolności Pochodzenia to przycisk podglądu — najechanie pokazuje kartę dnd5e (ta sama co w sklepie, D38), klik otwiera okno przedmiotu z kompendium (gracz: tylko do odczytu). Karty klas pokazują zdolności 1. poziomu. Listy okna awansu (ItemGrant, ItemChoice) dostają ten sam dymek; klik już otwierał okno w dnd5e. Bez rozwijania w wierszu: opisy zdolności są dłuższe niż karty sprzętu i łatwiej czytać je w oknie. |
| D38 | (2026-11-29) **Podgląd przedmiotu w sklepie**: karta dnd5e (ta sama co w dymku w Oporządzeniu) w dymku nad nazwą i rozwinięta w wierszu po kliknięciu nazwy — dotyk, klawiatura, długie opisy. Bez stanu „na postaci” (Niewyposażone, Brak biegłości). Przedmioty bez wpisu w kompendium (ulepszenia, prowiant, drobiazgi z produkcji) — karta z danych, z których krok je wyda; ulepszenia z opisem z definicji (na co pasują, co dają). |

### Domyślne agenta (MG może zmienić; `PLAN_przeglad.md` §7)

| # | Domyślnie |
|---|---|
| D2 | Ustawienie świata: oba sposoby ustalania Cech i tabela wg klas; MG może zostawić jeden (s. 48). |
| D4 | Wiek 30–50: czy choroba, czy fobia, wybiera gracz. |
| D6 | Kolor Rdzy: ceny ×2 także w sklepie startowym i przy zamianie reszty na amunicję; dostępności się przy tworzeniu nie losuje. |
| D7 | Niespełnione wymaganie Sztuczki blokuje gracza; MG może nadpisać, z adnotacją w księdze. |
| D8 | Wejście: przycisk banera i pigułki w nagłówku; bez wyskakującego okna. |
| D9 | Kolejność RAW (Klasa → Cechy → …) z wycofaniem do czasu [Zatwierdź]. |
| D11 | Zachowanie z Pochodzenia → `details.trait`. |
| D12 | Fuks startowy: 1 (Rtęć: 0). Fuksy sesyjne Stali i Chromu zostają przy MG (źródło `sesja`). |
| D14 | Broń ze sprzętu niezaładowana; amunicja w Zasobach. |
| D18 | **Arena:** szybka ścieżka i losowa postać, narzędzie MG „Nowa postać” z poziomem startowym (§3.6). |
| D19 | Kolory a PW za poziom wchodzą do zakresu, bo start na wyższym poziomie przechodzi przez awanse. |
| D20 | Wymaganie wieloklasowości i Sztuczek przy awansie sprawdza ta sama ocena wymagań (E3b). |
| D21 | Hemofilia ma dwa leki: 3 dawki tego, który wybierze gracz. |
| D25 | Bez noszonego plecaka nowe przedmioty spoza slotów są **„luzem”**: zostają na postaci, liczą się do udźwigu, a lalka pokazuje „Luzem — brak plecaka”. Bez blokady i bez samoczynnego zrzucania na ziemię (duch D16). Po założeniu plecaka trafiają do niego same. |
| D26 | Wariant D dotyczy postaci (`character`: BG i ludzcy towarzysze). BN z Bestiariusza, pojazdy i drony bez zmian. |

---

## 3. Kształt rozwiązania

Jedno okno **„Tworzenie postaci”** (tytuł jak rozdział podręcznika) w stylu M9, z krokami w kolejności RAW:

```
 1 Klasa ─ 2 Cechy ─ 3 Pochodzenie ─ 4 Sztuczka albo gamble ─ 5 Sprzęt ─ 6 Wygląd i wiek ─ 7 Choroba i fobia ─ 8 Podsumowanie
   k6, tabela  A/B/C,      k12, +1/+1,     wymagania sprawdzone,    plecak, A/B,    sylwetka k6,     2×k8, +1 / −1,       księga Cech,
   klas,       27 pkt,     zdolność k6,    Ćwiczenie = szybko,      sklep, reszta   wzrost, waga,    3 dawki leku         Fuks, wybory
   poziom N    wg klasy    zachowanie k4   albo +50 gb              → amunicja      wiek → obowiązki                      na później
```

Każdy krok ma **[Szybko]** (domyślny wybór RAW: „jeśli chcesz to mieć szybko za sobą”) i **[Losuj]** (rzut RAW).
Wzorce są już w repozytorium: kroki kreatora towarzysza w nagłówku karty (`actors/towarzysze-tworzenie.mjs`),
`AdvancementManager` dnd5e dla wszystkiego, co jest itemem z advancementem, i baner czystej karty jako wejście.

### 3.1. Stan i księga tworzenia

- `flags.<mod>.tworzenie = { wersja, krok, zrobione[], poziomDocelowy, metodaCech, baza{6}, ksiega[], budzet{…},
  obowiazki{…}, zakonczono }`. Okno da się zamknąć i wznowić, a postać pamięta, gdzie skończyła.
- **Księga** (`ksiega`) to lista `{ cecha, delta, zrodlo, utracone? }`: baza, Pochodzenie, Sztuczka, choroba, fobia,
  odmowa, a po zatwierdzeniu także Rozwój Cechy z awansu (hak zakończenia awansu dopisuje deltę). Wartość w
  `system.abilities` to wynik księgi, więc ponowienie kroku Cech po Pochodzeniu przelicza wynik zamiast go nadpisywać.
- **Legalność widać, ale nikt jej nie wymusza (D16):** gdy wartość na karcie różni się od sumy księgi, podsumowanie i
  widok MG pokazują „poza księgą: SIŁ 16 (księga 15)”. Gracz nie dostaje blokady ani ponaglenia.

### 3.2. Limit 18 (D1): jak dokładnie

1. Od otwarcia okna do [Zatwierdź] każda Cecha ma w danych `abilities.<k>.max = 18`. dnd5e sam z tego korzysta:
   flow ASI nie da wybrać ponad 18 (kontrolki), a stała premia, np. +1 z Pochodzenia, jest obcinana
   (`delta = min(delta, max − value)` w `AbilityScoreImprovementAdvancement#apply`). To jest „zatrzymanie”
   i „przepada”.
2. **Ostrzeżenie** jest nasze. Hak renderu flow ASI pisze „+1 ZRC przepada — limit 18 przy tworzeniu” *przed*
   zatwierdzeniem kroku. Po zamknięciu menedżera różnica między `configuration.fixed` a `value.assignments` trafia do
   księgi jako `utracone` i do podsumowania.
3. Nasze własne zapisy (nagroda i kara z choroby i fobii) idą przez tę samą funkcję zasad. W wyborze Cechy do
   nagrody Cechy z 18 są wyłączone, z powodem obok.
4. [Zatwierdź] przywraca `max` na `null`, czyli domyślne 20 dnd5e, zgodne z s. 18.
5. Start na wyższym poziomie: 18 dotyczy budowy 1. poziomu, a awanse po niej idą już do 20.
6. Przy budowie zgodnej z RAW strata punktu prawie się nie zdarza: baza ≤ 15, +1 z Pochodzenia, +2 z Ćwiczenia daje
   co najwyżej 18, a nagrody z wyborem wyłączają Cechy na limicie. Limit chroni przed danymi spoza RAW, czyli
   ręcznie wpisaną bazą, przypisanym przez MG albo starymi kartami.

### 3.3. Pisze to, co już istnieje

Klasa, Pochodzenie i Sztuczka idą przez `AdvancementManager` (z poprawkami `awans-okno.mjs`). Wycofanie to
`AdvancementManager.forDeletedItem` (cofa ASI i biegłości). Choroby i fobie idą przez `addDisease`/`addPhobia`,
Fuksy przez `przyznaj` z nowym źródłem `start`, a przedmioty z paczek przez kopiowanie z `keepId: false`. Rzuty
lądują na czacie, więc działa Dice So Nice, a MG widzi wyniki. Te same tabele idą jako RollTable do paczki `tabele`.

### 3.4. Sprzęt, budżet, reszta

- **Budżet** = (A) klasy + 50 za rezygnację ze Sztuczki + 100 gb/poziom przy starcie wyżej (s. 59). Nówka sztuka to
  osobne miejsce na jeden przedmiot ≤ 100 gb. Jego niewykorzystana część nie przechodzi do budżetu.
- **Sklep startowy**: katalog paczek, ceny z podręcznika (×2 w Rdzy), licznik budżetu i udźwig na żywo.
- **Reszta → amunicja (D5)**: do wyboru każdy kaliber z `AMMO_CALIBERS` z ceną > 0 i dostępnością > 0 (kalibry
  Kobaltu tylko przy włączonym Kobalcie); `sztuk = ⌊reszta ÷ (cena × mnożnik Koloru)⌋`. Okno pokazuje wynik i to, co
  przepada, a amunicja trafia do Zasobów tą samą drogą co [DODAJ amunicję]. Reszta mniejsza niż cena najtańszego
  naboju (dziś .22 LR, 1 gb) przepada z komunikatem.
- **Zestawy (D17)**: plecak klasy, (B) i przedmioty z wyboru (instrument do 50 gb, „jeden dowolny zestaw narzędzi”)
  rozwiązują się na przedmioty; prowiant i woda idą do Zasobów. Pozycja bez wiersza w *Sprzęcie* staje się przedmiotem
  WKK „zawsze”: jedna reguła w `docs/Kobalt.md` („Zawartość plecaków klas”) z tabelą nazw, żeby `kobalt-doc-check`
  je widział. **Niezmiennik w `validate-packs`:** suma wag pozycji (z samym plecakiem) równa się wadze zestawu z
  podręcznika (turysty 22 kg u Brutala, 21 kg u Zwiadowcy, bo 3 kg prowiantu zamiast 2; oszusta 10; naukowca 10;
  żołnierza 15; włamywacza 15).

### 3.5. Wejście, pigułki, istniejące postacie

Przycisk banera „Ta postać nie ma jeszcze klasy” zmienia się na **[Stwórz postać]**; postać w trakcie ma pigułki
kroków w nagłówku. Okno dotyczy postaci bez klasy albo otwartych przez MG. Postaci kampanii i person Poligonu nie
ruszamy: bez przeliczania Cech ani kroków tworzenia. Wyjątki: pregeni (§3.7) i plecak dla każdej postaci (D23, §7.2).

### 3.6. Arena i serie (D18)

- **Narzędzie MG „Nowa postać”** (katalog aktorów): imię, właściciel, poziom startowy N. Tworzy aktora z
  prawami gracza i otwiera mu okno, tak jak „Nowy towarzysz”.
- **Poziom N**: po kroku 7 okno prowadzi przez awanse 2…N tym samym menedżerem (PW z Kolorem, D19; Sztuczki na 4/8/12
  ze sprawdzanymi wymaganiami), a budżet sprzętu rośnie o 100 gb/poziom.
- **[Losowa postać]** przechodzi wszystkie kroki rzutami RAW i zostawia graczowi tylko wybory, których RAW nie
  losuje (np. umiejętności klasy). Każdy wynik jest legalny, bo idzie przez te same zasady.
- **Obsada Poligonu** (`poligon:obsada`, `dev/poligon/lib/advancement.mjs`) sprawdza persony tymi samymi zasadami.
  Persona spoza RAW musi to mieć jawnie zapisane w swoich danych.

### 3.7. Pregeni (D15)

Wszystkich sześciu ma dziś Cechy spoza RAW. Sprawdzone 2026-11-26 na aktorach kampanii (kopia bazy): Carson ZRC 17,
Iris INT 17 i Kluczyk ZRC 19 (bazy 16–17); Buźka, Dante i Góra po 29–30 z 27 punktów. W repozytorium, planach,
skarbcu ani na aktorach nie ma śladu wcześniejszego wyrównania do RAW; jedyna zapisana zmiana Cech to D16 z M7
(Iris INT 18 → 16 → 17). E7 przebudowuje ich kreatorem: agent proponuje najbliższe legalne Cechy (ta sama klasa,
Pochodzenie, Sztuczka, ekwipunek i grafika), **MG zatwierdza liczby przed przebudową**, potem kopia zapasowa świata,
budowa i stare karty do „alfa”. `pregeny.js` odrzuca nielegalne `cechy` tą samą funkcją zasad.
**D30 (MG, 2026-11-28) zmienia wzór:** nie „najbliższe alfie”, tylko wzorcowi przedstawiciele klas (Gotowe wartości wg
klas, pełne 27 pkt) — wykonanie w §8 E7.

---

## 4. Etapy

Rozmiar to przybliżona liczba sesji agenta. Każdy etap kończy się zielonym `npm test`, a od E1 także sondą Poligonu
i zrzutem w hand-offie.

### E0 — Zasady i dane, bez interfejsu (≈1,5) — ✅ 2026-11-27 (§8)

- `config/tworzenie-rules.mjs` (czyste): zestawy, zakup z budżetem jako parametrem (27 BG, 24 towarzysz; przenosi
  `kupowanieCech`), wymagania klas i wieloklasowości, limit 18/20 i księga, obowiązki z wieku i Koloru, sylwetka,
  nagroda i kara z choroby i fobii, budżet i reszta → amunicja, PW za poziom wg Koloru. Quench `tworzenie-zasady`
  (także regresja kreatora towarzysza).
- **Wymagania Sztuczek jako struktura**: 53 teksty `req` to zamknięty słownik („Cecha N+”, „lub”, biegłość:
  umiejętność, kategoria broni, pancerz, narzędzie, „3 zestawy narzędzi”, „brak pancerza”). Parser plus test, który
  nie przepuści żadnego niesparsowanego `req`. Klucze umiejętności polskie.
- **Dane RAW**: *Tabela zachowań* (12×k4), kolumny klas (Lubi, Złożoność, Umiejętności), *Gotowe wartości według
  klas*, sylwetka i wiek.
- **Zestawy (D17)**: każda pozycja pięciu plecaków jako przedmiot. Wiersz w *Sprzęcie* → NOE (dopisać brakujące:
  m.in. śpiwór, lina, zapałki, świece, książki); brak wiersza → WKK „zawsze” w `scripts/wkk/` plus reguła w
  `docs/Kobalt.md`. Niezmiennik wag w `validate-packs`; każde odwołanie zestawu musi trafić w przedmiot.
- RollTables w `dev/packs/tabele.mjs`: Klasy k6, Pochodzenia k12, zdolności Pochodzenia k6 ×12, Zachowania k4 ×12,
  Sylwetka k6, Choroby przewlekłe k8, Fobie k8.

### E1 — Okno, stan, Klasa, narzędzie MG (≈1) — ✅ 2026-11-27 (§8)

- `actors/tworzenie-postaci.mjs`: okno, flaga stanu, kroki (zrobione / bieżący / zablokowany), wznowienie, widok MG.
- Krok **Klasa**: sześć kart z tabelą *Podsumowanie klas*, [Losuj k6], wymaganie przy klasie; „Wybierz” uruchamia
  menedżera klasy. Okno czeka na **zamknięcie** menedżera, nie na „complete”.
- Baner [Stwórz postać], pigułki; narzędzie MG „Nowa postać” (imię, właściciel, poziom N).
- IMPLEMENTATION.md: wiersz „Tworzenie postaci” → 🟡 z odsyłaczem tutaj.

### E2 — Cechy i Pochodzenie (≈1,5) — ✅ 2026-11-27 (§8)

- **Cechy**: zakładki Zestaw A/B/C, Zakup 27 pkt, Gotowe wg klasy (wg D2). Wymaganie klasy blokuje [Dalej] z powodem
  przy Cesze. Zapis do księgi; limit 18 włączony (§3.2).
- **Pochodzenie**: 12 kart, [Losuj k12], menedżer tła (ASI i ItemChoice); [Losuj k6] zaznacza zdolność w kroku;
  zachowanie z listy albo k4. Ostrzeżenie o utraconym +1 w flow ASI.

### E3 — Sztuczka albo gamble (≈1) — ✅ 2026-11-27 (§8)

- Lista ze stanem wymagań (spełnione / czego brakuje), filtr „tylko dostępne”, Ćwiczenie czyni mistrza jako [Szybko].
  Wybór przez menedżera (Rozwój Cechy z limitem 18) albo [Biorę 50 gambli] (+50 do budżetu).
- **E3b**: ta sama ocena w awansie, czyli ItemChoice Sztuczki na poz. 4/8/12 i PROFESJA_LUB_SZTUCZKA, oraz wymaganie
  wieloklasowości przed upuszczeniem drugiej klasy (D20).

### E4 — Sprzęt początkowy (≈1,5) — ✅ 2026-11-27 (§8; E4b otwarte)

- Plecak klasy, przedmioty z wyboru, (A) albo (B); sklep z budżetem; Nówka sztuka; reszta → amunicja (§3.4).
- **E4b — plecak-paczka** (D22–D26, §7.2) i migracja postaci kampanii (≈ 2). — ✅ 2026-11-28 (§8)

### E5 — Wygląd, wiek, choroba, fobia (≈1) — ✅ 2026-11-27 (§8)

- Sylwetka, wzrost i waga (rzuty), imię, płeć i opis. Wiek wpisany albo 10+5k10, a z niego obowiązki (D4) i obowiązki
  z Koloru.
- Losowanie 2×k8 osobno dla choroby i fobii; przyjęcie daje +1 do wybranej Cechy (≤ 18), odmowa −1 (gdy dozwolona,
  D3). Ten sam wynik dwa razy to dwie karty tej samej choroby. 3 dawki leku przypięte do wpisu (`itemId`).

### E6 — Podsumowanie, [Zatwierdź], losowa postać, poziom N (≈1,5) — ✅ 2026-11-27; [Losowa postać] 2026-11-28 (§8 E7)

- Księga Cech (źródła, utracone punkty, „poza księgą”), wymaganie klasy, obowiązki, **wybory na później** (Ulubiona
  broń, Mój biom, Wychuchana spluwa, Mój wróg…) z przyciskami i znacznikiem „nie ustawiono” na zdolności, póki wybór
  jest pusty (Uwaga `qy1geur4`).
- [Zatwierdź]: Fuks startowy, `max` → `null`, `zakonczono`, szept do MG. Potem awanse 2…N, jeśli N > 1.
- [Losowa postać] składa kroki E1–E5.

### E7 — Testy, dokumentacja, Poligon, pregeni (≈1,5) — ✅ 2026-11-28 (§8), pregeni przebudowani (D30)

- Quench `tworzenie` (kolejność, ponowienie Cech, księga, limit, utracone +1, odmowa, budżet, reszta → amunicja,
  Fuks, wycofanie klasy, poziom N z Kolorem).
- e2e `tworzenie-postaci` w oknie gracza: Spec (zakup 27, Sztuczka z wymaganiem, wiek 35 → fobia); Brutal (zestaw B,
  50 gb, Rdza → choroba bez odmowy, reszta → amunicja); losowa postać na poziomie 4 z narzędzia MG. Regresja `postac`
  i `towarzysz-tworzenie`.
- Poligon `kreator`: `od-zera` na okno; nowe sondy `cechy`, `limit-18`, `pochodzenie`, `sztuczka-albo-gamble`,
  `sprzet`, `wiek-choroba-fobia`, `podsumowanie`, `losowa-postac`, `nowa-postac-mg`. Na Arenie sonda serii (pięć
  losowych postaci na poziomie 3). Ponowne zasianie stanowisk tylko na polecenie MG.
- `docs/Pierwsze-kroki.md` §4, `docs/Umieranie-i-zdrowie.md` (choroby, fobie), `docs/Kobalt.md` (zestawy WKK),
  IMPLEMENTATION.md, `npm run build:review`.
- Pregeni (§3.7): propozycja Cech → zatwierdzenie MG → kopia zapasowa → przebudowa.

### E8 — Jedno okno od początku do końca (≈1) — ✅ 2026-11-28 (§8, D31)

- Menedżer awansu dnd5e bez ramki i bez pozycji, narysowany w treści kroku (klasa, Pochodzenie, Sztuczka, cofnięcia,
  awanse 2…N); jego [Wstecz]/[Dalej]/[Zakończ] i dodane [Przerwij] to stopka okna. Po [Zakończ] okno idzie dalej.
- Stopka każdego kroku: [Wstecz], „Krok n z 8”, przyciski kroku, [Dalej] aktywny po zrobionym kroku.
- Pytania (Zatwierdź, Zmień…, Przerwij, „Niedokończony wybór”, wiek 30–49 w Losowej) i wybory na później (Ulubiona
  broń, Mój biom, Wychuchana spluwa) — kartą w oknie.
- Zostają osobne okna (rzadkie i kosztowne): okno odłączone do osobnego okna przeglądarki (menedżer w zwykłym oknie,
  to przygaszone), narzędzie MG „Nowa postać” (tworzy okno), awans i druga klasa z karty postaci po tworzeniu.

**Razem ≈ 13–15 sesji** (z E4b i E8). Rdzeń zgłoszony przez MG to E0–E2, E5 i E6. Przy D0 = „pierwsze” wszystko to idzie
przed K1.

---

## 5. Pułapki znane z wcześniejszych prac

- **„Complete” to jeszcze nie koniec**: Sztuczka z Rozwojem Cechy wewnątrz ItemChoice idzie dalej; czekać na
  zamknięcie menedżera. `flow.points` w ASI jest puste do pierwszego narysowania.
- **`importFromCompendium` nadpisuje po id**: kopie zawsze z `keepId: false`.
- **Kolejność wyniku `createEmbeddedDocuments` jest niestabilna**: dopasowywać po nazwie albo fladze, nie po pozycji.
- **Świat po angielsku z polską nakładką**: `Intl.ListFormat` mówi „or”; zdania budujemy sami.
- **Klucze umiejętności polskie**; **pusty opis to `<p></p>`**.
- **M9**: tylko tokeny i komponenty `noe-*`; zapadka stylu w `npm test`.
- **Nazwy dla gracza po polsku i w świecie gry**: „Tworzenie postaci”, „Sprzęt początkowy”, bez „kreator”.
- **Gracz pisze tylko do swojego aktora**: przedmioty, flagi, Fuks od właściciela i choroby działają bez przekaźnika
  MG. Tworzenie aktora przez „Nowa postać” robi MG.
- **Stos amunicji**: reszta → amunicja dokłada do istniejącego stosu (`dodajDoEkwipunku`), nie tworzy drugiego.

## 6. Poza planem

- Mechanika pozostałych zdolności Pochodzenia: ciąg dalszy PLAN_m7.
- Juki, Znajomi (karta s. 3): biografia i schowek pojazdu.
- Pełne pojemniki (juki, skrzynie, torby w plecaku): osobny plan, gdy będą potrzebne; wariant D przechodzi wtedy w A
  (§7.1).

---

## 7. Plecak — możliwe rozwiązania (D22: wybrany D)

**Co już mamy.** Oporządzenie (lalka, RAI) zna implicytny plecak: wszystko, co nie jest w ręce, na pasie, w
pochwie, w kaburze ani noszone, jest „w plecaku”, a wyjęcie stamtąd kosztuje akcję (s. 54; `actors/doll-model.mjs`).
Upuszczenie przedmiotu tworzy Kafelek z **paczką** (`actors/ground-items.mjs`: broń spada razem z magazynkiem,
podniesienie odtwarza oba i przepina identyfikatory). Lalka nie ma slotu „Plecy”.

**Co daje dnd5e 6** (`module/data/item/container.mjs`, `base-actor-sheet.mjs`): przedmiot w pojemniku zostaje
osadzony na aktorze z `system.container = id`, więc każde wyszukiwanie po `actor.items` dalej go widzi (przeładowanie,
dawki, surowce, narzędzia). Udźwig dolicza wagę pojemnika z zawartością. Okno pojemnika z przeciąganiem do środka i na
zewnątrz już jest, tak samo kopia z zawartością (`Item5e.createWithContents`) i usuwanie z zawartością
(`deleteContents`). **Czego nie daje:** zawartość nie pokazuje się w liście Ekwipunku, tylko w osobnym oknie pojemnika
(kafelek pod listą). Nie zna też naszych dróg przenoszenia: Kafelek na ziemi, wymiana, handlarz i `przenoszenie.mjs`
spłaszczają dziś `system.container`.

**Czemu to nie jest CDDA:** nie ma objętości, kieszeni, kosztu dostępu zależnego od zagnieżdżenia ani płynów. RAW zna
tylko udźwig i to, że wyjęcie z plecaka kosztuje akcję. Trudne części ogranicza to do (1) zasad dostępu w lalce,
(2) przenoszenia całego plecaka z zawartością i (3) tego, co się dzieje, gdy postać nie ma plecaka.

| Wariant | Jak działa | Co trzeba zrobić | Słabe strony | Koszt |
|---|---|---|---|---|
| **A. Prawdziwy pojemnik dnd5e** | Plecak to `container` w slocie Plecy; „w plecaku” = `system.container` noszonego plecaka | Slot Plecy (rozszerzenie RAI lalki); nowe przedmioty trafiają do plecaka (`preCreateItem`); własna lista „Plecak” w Ekwipunku, bo dnd5e chowa zawartość; paczka plecaka na ziemi z przepięciem `container`; wymiana i sprzedaż całego plecaka albo „najpierw opróżnij”; stosy w obrębie pojemnika; co z przedmiotami luzem bez plecaka; migracja postaci kampanii | Lista Ekwipunku się zmienia; każde nasze przenoszenie musi znać zagnieżdżenie. Na tym samym fundamencie da się potem zrobić juki i skrzynie | ≈ 3–5 sesji, osobny plan |
| **B. Ukrywanie (pomysł MG)** | Plecak to przedmiot w slocie Plecy, bez zawartości w danych; gdy nie jest noszony, wszystko spoza slotów jest **niewidoczne i niedostępne** | Filtr dostępu w każdym miejscu, które szuka przedmiotów: 62 pliki w `scripts/` przeszukują `actor.items`/`itemTypes` (amunicja, magazynki, dawki, surowce, narzędzia, granaty, Zasoby, drużyna, udźwig…) | Zawartość nie odchodzi z plecakiem: kto podniesie albo kupi plecak, dostaje pusty worek, a właściciel dalej ma rzeczy, tylko niewidoczne. Jedno przeoczone wyszukiwanie daje cichy błąd typu „mam, a mówi, że nie mam” | ≈ 3–4 sesji plus stałe ryzyko |
| **C. Bez przedmiotu plecaka** | Plecak „przyrośnięty”; zawartość luzem, lalka jak dziś | Nic. Waga samego worka wchodzi w pozycje zestawu | Nie da się sprzedać, zgubić ani ukraść plecaka | 0 |
| **D. Plecak-paczka** (polecam) | Plecak to przedmiot w slocie Plecy, który **niejawnie zawiera wszystko spoza Oporządzenia**. Zdjęcie, upuszczenie albo sprzedaż przenosi **całą paczkę**: plecak i wszystko „w plecaku”. Bez `system.container` | Slot Plecy; upuszczenie plecaka jako jedna paczka na Kafelku (rozszerzenie dzisiejszej paczki broń + magazynek) z komunikatem na czacie; podniesienie: zawartość trafia do plecaka podnoszącego; sprzedaż i wymiana z potwierdzeniem „Plecak z zawartością (34 przedmioty)” albo „najpierw wyjmij”; zasada „bez plecaka”: rzeczy spoza slotów lecą na ziemię razem z nim | Jeden noszony plecak naraz (drugi to zwykły przedmiot); zawartość nie ma struktury (nie ma „torby w plecaku”). Postacie bez plecaka (kampania) potrzebują decyzji: dostają plecak albo zostają przy C | ≈ 1,5–2 sesji |

**Dlaczego D.** Zachowanie, które MG opisał, wynika tu z fizyki, nie z ukrywania. Upuszczony plecak to paczka na
ziemi, więc jego zawartość naprawdę zniknęła z postaci: wyszukiwania i udźwig nie wymagają zmian, a z postacią
zostaje tylko to, co jest w slotach i na pasie. Sprzedaż plecaka zabiera to, co w nim jest. Lista Ekwipunku zostaje
płaska jak dziś. Paczka na Kafelku już istnieje. Jeśli juki albo skrzynie będą kiedyś potrzebować struktury,
D przechodzi w A bez wyrzucania pracy (slot Plecy, paczka, potwierdzenia zostają).

### 7.1. A a D: czym naprawdę się różnią

Różnica dotyczy tylko tego, **gdzie zapisane jest „ten przedmiot jest w plecaku”**.

- **A:** każdy przedmiot ma zapisane, w którym jest pojemniku (`system.container`). Pojemników może być wiele
  (plecak, torba medyczna, skrzynka, juki), mogą być jeden w drugim, a przedmiot może też leżeć poza wszystkimi.
- **D:** na przedmiotach nic nie jest zapisane. Obowiązuje jedna reguła: **co nie jest na lalce, jest w noszonym
  plecaku**. Jeden plecak naraz, bez toreb w środku i bez innej struktury.

| Sytuacja | A | D |
|---|---|---|
| Przeciążony, ucieka przed Megatorem: zrzuca plecak (Akcja), później go podnosi | ✅ | ✅ to samo |
| Ktoś podnosi albo kradnie zrzucony plecak i ma jego zawartość | ✅ | ✅ to samo |
| Sprzedaż plecaka | ✅ pusty albo z zawartością | ✅ z zawartością albo „najpierw wyjmij” |
| Zakładka Ekwipunek | plecak jako kafelek, zawartość w osobnym oknie (chyba że zbudujemy własną listę) | bez zmian, jak dziś |
| Trzy medpaki w torebce, torebka do Iris | ✅ | ❌ daje się trzy medpaki, jak dziś |
| Drugi plecak z łupem dla kolegi, bez twoich rzeczy | ✅ | ❌ drugi plecak to pusty przedmiot |
| Juki, skrzynie, schowki z zawartością | to fundament pod nie | wymaga przejścia na A |
| Migracja postaci kampanii | plecak plus przepięcie każdego przedmiotu spoza slotów | jeden przedmiot w slocie Plecy, nic się nie przesuwa |
| Ryzyko w istniejącym kodzie | każde nasze przenoszenie musi znać zagnieżdżenie | wyszukiwania i udźwig bez zmian |

D to więc A bez „toreb w torbach”. Wszystko, co przy stole robi się z plecakiem, działa tak samo; gracz nie może
tylko poukładać rzeczy w osobne pojemniki. Gdy przyjdą juki albo skrzynie, D przechodzi w A: slot Plecy, paczka na
ziemi i potwierdzenia sprzedaży zostają, a dochodzi zapis `system.container`.

### 7.2. Wariant D — specyfikacja (E4b)

- **Przedmiot „Plecak”**: sam worek nie ma wiersza w *Sprzęcie*, więc to WKK „zawsze” (D17) z wagą i ceną domową.
  Zestawy klas zostają nazwami zestawów (turysty, oszusta…), a plecak z zestawu trafia od razu na Plecy.
- **Slot Plecy** (`SLOT_GROUPS.back`, 1 miejsce, noszony) i rodzina przedmiotów `backpack`. Wpis RAI w
  `scripts/wkk/README.md`, w wierszu Lalki (D24), oraz komentarz w kodzie.
- **Koszt**: założenie, zdjęcie, upuszczenie i podniesienie plecaka to 1 Akcja (D24). Tabela kosztów lalki pokazuje
  koszt, ale go nie liczy ani nie blokuje (D7 lalki). Mimowolna utrata (np. Wytrącenie) — bez kosztu, jak dziś.
- **Zrzucenie** = jedna paczka na Kafelku (rozszerzenie dzisiejszej paczki broń + magazynek): plecak i wszystko
  „w plecaku”, z linią na czacie („Kluczyk zrzuca plecak”). Z postacią zostaje to, co na lalce; udźwig spada sam.
- **Podniesienie**: kto podnosi, dostaje plecak z zawartością. Jeśli już nosi plecak, zawartość idzie do jego
  plecaka, a podniesiony plecak staje się zwykłym przedmiotem w środku. Jeśli nie nosi, podniesiony plecak trafia na
  Plecy.
- **Sprzedaż, wymiana, oddanie** (`postoj/wymiana.mjs`, handlarz): noszony plecak pyta „Plecak z zawartością
  (N przedmiotów)” → [Razem] albo [Najpierw wyjmij: zawartość na ziemię]. Nienoszony plecak to zwykły przedmiot.
- **Bez plecaka**: przedmioty „luzem” (D25); po założeniu plecaka trafiają do niego same.
- **Migracja (D23)**: każda postać kampanii (BG i ludzcy towarzysze, `character`) dostaje „Plecak” na Plecy, bez
  przesuwania przedmiotów. Najpierw przebieg próbny z liczbami, potem kopia zapasowa świata i uruchomienie za zgodą
  MG. Pregeni dostają plecak przy przebudowie (§3.7), persony Poligonu przy ponownym zasianiu na polecenie MG.
- **Testy**: Quench (koszt, paczka, podniesienie przy noszonym i bez noszonego plecaka, luzem, migracja idempotentna);
  e2e: zrzucenie i podniesienie w walce, sprzedaż z zawartością; sonda Poligonu `plecak` na Arenie.

---

## 8. Wykonanie

### E0 — 2026-11-27

Kod (czysty, bez interfejsu): `config/tworzenie-data.mjs` (dane RAW), `config/tworzenie-rules.mjs` (zasady §3.1–§3.4),
`config/wymagania.mjs` (parser i ocena wymagań Sztuczek i klas), `config/zestawy-data.mjs` (sprzęt początkowy jako
odwołania, `bledyZestawow`, `wagaPlecaka`), `config/ksiazki-data.mjs` (D28), `wkk/config/zawartosc-plecakow.mjs` i
`wkk/items/waga-plecakow.mjs` (zasady WKK 48–49, D27). Tabela zachowań — `ZACHOWANIA` w `pochodzenia-data.mjs`. RollTables
`tw-*` w paczce `tabele`. Quench `tworzenie-zasady` (42). `validate-packs` sprawdza zestawy, `kobalt-doc-check` tabelę
zasady 48.

Otwarte, dla kolejnych etapów:

1. **PW za poziom wg Koloru** jest tylko zasadą (`pwZaPoziom`, `korektaPwKoloru`); `actors/pw.mjs` jeszcze jej nie liczy.
   Wpięcie zmienia PW istniejących postaci, jeśli świat ma ustawiony Kolor — przed tym sprawdzić ustawienie kampanii.
   Najpóźniej w E6 (poziom N).
2. **Mnożnik cen Koloru** (`mnoznikCeny`) czeka na sklep startowy (E4); reszta handlu go jeszcze nie zna (`profil` w
   `cenaTutaj`, po becie).
3. **Kolczatki** z opcji (B) Złodzieja nie mają dokumentu w paczce — E4 tworzy je przez `daneWyniku`, jak produkcja.
4. **Kuloodporność** wymaga stanu z lalki (`noszone`: pancerz, hełm, tarcza) — warstwa Foundry podaje go w E3.
5. Pięć nowych wierszy Różności (lina, śpiwór, świeczka, zapałki, super klej) RAW da się wyprodukować; do przepisu
   w PLAN_produkcja mają `produkcja: false`. Zaślepka kowala `gear:lom` zostaje — Łom z plecaka to WKK (zasada 48).
6. Taśma klejąca: wiersz mówi 10 m, opis 50 m — nazwa przedmiotu idzie za wierszem, zdanie o 50 m pominięte.
7. Plecak jest dziś zwykłym `loot`; slot Plecy i rodzina `backpack` — E4b (✅ 2026-11-28).
8. 31 ikon zawartości plecaków — `dev/icons/MISSING.md` (do tego czasu ikona z rdzenia).

### E1 — 2026-11-27

Kod: `actors/tworzenie-postaci.mjs` (okno ApplicationV2 w zakresie M9, flaga `tworzenie`, krok Klasa, pigułki w nagłówku
karty, narzędzie MG „Nowa postać” w katalogu aktorów, gniazdo `tworzenie.otworz`), `styles/tworzenie.css` (same tokeny),
stan kroków w `config/tworzenie-rules.mjs` (`KROKI`, `nowyStan`, `normalizujStan`, `stanKrokow`, `oznaczZrobiony`,
`cofnijKrok`). Baner czystej karty: [Stwórz postać] zamiast [Otwórz klasy]. API `game.neuroshima.tworzenie`
(`otworz`, `nowa`, `utworz`, `stan`, `kroki`). Testy: Quench `tworzenie-zasady` (46), `tworzenie-okno` (7), całość
1727/1727 w piaskownicy. Poligon `kreator`: sondy `od-zera`, `baner-startowy`, `awans` przepisane na okno, nowe
`okno-klasa` i `nowa-postac-mg` (stanowiska nie zasiane ponownie). Zrzuty: `logs/tworzenie/E1/` (lokalnie, poza repo).

Sprawdzone w piaskownicy: wybór klasy przez okno do końca (MG i gracz w osobnym kontekście — okno otwarte graczowi
przez gniazdo, flagę pisze właściciel, bez błędów w konsoli gracza); zamknięcie okna awansu w połowie nie zostawia klasy
ani zrobionego kroku; [Zmień klasę] cofa klasę z jej biegłościami i zdolnościami.

Ustalenia:

- **Koniec menedżera awansu ma trzy sygnały.** `forDeletedItem` klasy daje same kroki automatyczne: menedżer kończy i
  zamyka się, zanim narysuje okno, a `ApplicationV2#close` bez elementu nie wysyła `close`. Okno czeka więc na
  `close`, na hak `dnd5e.advancementManagerComplete` tego menedżera i na stan CLOSED po `render` — co pierwsze, raz.
- **Zamknięcie menedżera** pyta „na pewno?” (dnd5e) — testy wołają `close({ skipConfirmation: true })`.
- **Szyna kart** (`.noe-tabs--rail .noe-tab`, 36 px, same ikony) nie pasuje do listy kroków z nazwami; reguły okna mają
  tę samą specyficzność i wygrywają kolejnością arkuszy.
- **Nowy arkusz w `module.json`** trafia do piaskownicy dopiero po `fvtt sandbox:init` (kopia manifestu) i restarcie.

Otwarte dla E2+: kroki 2–8 to dziś „zrób na karcie” z [Zrobione na karcie]; widok MG pokazuje tylko poziom startowy i
[Przerwij tworzenie] — księga Cech dojdzie z E2. Postać z klasą dodaną spoza okna (przeciągnięcie) też ma krok 1
zrobiony, bo Klasa idzie za kartą.

### E2 — 2026-11-27

Kod: `actors/tworzenie-stan.mjs` (flaga, fakty z karty, limit 18 w danych, księga względem karty — wspólne dla okna i
kroków, bez cyklu importów), `actors/tworzenie-cechy.mjs` (krok 2), `actors/tworzenie-pochodzenie.mjs` (krok 3 i dwa haki
w oknie awansu: [Losuj k6] w `renderItemChoiceFlow` tła, ostrzeżenie limitu w `renderAbilityScoreImprovementFlow`).
Zasady (czyste): `dozwoloneSposoby`, `kolejnoscPodKlase`, `domyslnyRozklad`, `zamienWartosc`, `pustyZakup`,
`zmienZakup`, `zamienWpisy`, `wpisyPochodzenia`, `premieKsiegi`; `stanKrokow` zna fakt `pochodzenie`. Ustawienie świata
`tworzenieSposobyCech` (D2). Testy: Quench `tworzenie-zasady` 52, `tworzenie-okno` 13, całość 1739/1739 w piaskownicy.
Poligon `kreator`: sondy `cechy`, `limit-18`, `pochodzenie`, `od-zera` przepisana (stanowiska nie zasiane ponownie).
Zrzuty: `logs/tworzenie/E2/`.

Sprawdzone w piaskownicy jako MG i jako Gracz 1 (osobny kontekst): Cechy z gotowych wartości, Pochodzenie Detroit przez
okno awansu z [Losuj k6], k4 zachowania, [Dalej] — flaga, Cechy, tło i zdolność pisze właściciel, bez błędów w konsoli
gracza. Asgard przy KON 18 poza księgą: ostrzeżenie w kroku premii, KON zostaje 18, stopka MG „Poza księgą”.

Ustalenia:

- **Zakończenie menedżera nadpisuje aktora kopią** (`performBulkUpdate` z `recursive: false`): flagi i Cechy z chwili
  otwarcia menedżera. Okno nic nie pisze, dopóki menedżer jest otwarty ([Wybierz], [Zapisz Cechy], [Dalej] zablokowane;
  [Zrobione na karcie], [Ponów] i [Przerwij] odmawiają z komunikatem), a limit 18 zapisuje **przed** utworzeniem
  menedżera. Każdy przyszły krok z menedżerem (Sztuczka, E3) musi trzymać tę samą zasadę.
- **Kolejność:** hak `dnd5e.advancementManagerComplete` przychodzi po zapisie aktora, a księga okna — po nim,
  asynchronicznie; testy czekają na księgę, nie na `menedzer = null`.
- **Pochodzenie z karty nie robi kroku**, tylko je cofa: krok ma zachowanie i [Dalej], więc fakt `pochodzenie` w
  `stanKrokow` działa w jedną stronę (Klasa — w obie).
- **Ostrzeżenie limitu na karcie Pochodzenia w oknie** liczy się z księgi, nie z karty — przy legalnej bazie (≤ 15) nie
  pojawia się nigdy; widać je dopiero w oknie awansu, które czyta kartę.
- **`fvtt reload` zostawił stary skrypt w karcie piaskownicy** (znane: pamięć „stale imports”) — zrzuty po twardym
  przeładowaniu przez CDP.

Otwarte dla E3+: kroki 4–8 dalej „na karcie”. ~~Zmiana klasy po zapisanych Cechach nie cofa kroku Cech~~ — cofa od
przeglądu E0–E3 (niżej, „Po przeglądzie”). Ikony Cech
(zamiast zwierzęcych dnd5e) — `dev/icons/MISSING.md`.

### E3 — 2026-11-27

Kod: `actors/tworzenie-sztuczka.mjs` (krok 4), `actors/wymagania-postaci.mjs` (stan wymagań z karty i Oporządzenia,
ocena Sztuczki i nowej klasy; hak `renderItemChoiceFlow` dla każdej puli ze Sztuczkami; owinięcie
`CharacterActorSheet#_onDropSingleItem` dla drugiej klasy). Fakt z karty `sztuczka` w `faktyPostaci` i `stanKrokow`
(jak Pochodzenie: zdjęta Sztuczka cofa krok). Stan: `sztuczkaWybor = { rodzaj, id?, mg? }`. Testy: Quench
`tworzenie-zasady` 53, `tworzenie-okno` 21, całość 1748/1748 w piaskownicy. Poligon `kreator`: sondy
`sztuczka-albo-gamble`, `wymagania-awans`; `od-zera` poprawiona. Zrzuty: `logs/tworzenie/E3/`.

Sprawdzone w piaskownicy: lista (Spec z gotowymi Cechami: 11 z 53 dostępnych), widok MG z [Wybierz (MG)], prawdziwy
awans Brutala 3 → 4 (krok Sztuczka: 42 z 53 z powodem, MG może zaznaczyć), Gracz 1 w osobnym kontekście (niespełniona
wyłączona z powodem w podpowiedzi, 50 gambli zapisane przez właściciela, bez błędów w konsoli).

Ustalenia:

- **`update` scala obiekty flagi**: klucz pominięty w nowym stanie zostaje stary. Wyczyszczenie wyboru to
  `sztuczkaWybor: null`, nie destrukturyzacja bez klucza (tak samo w każdym przyszłym kroku).
- **Wybór Sztuczki zapisany przed menedżerem** (razem z limitem 18) — zakończenie menedżera odtwarza flagę z kopii,
  więc wybór musi w niej już być (§8 E2).
- **Wieloklasowość sprawdzana przy upuszczeniu**, nie przy zakończeniu awansu: odmowa po przejściu całego okna awansu
  byłaby gorsza. Awans w posiadanej klasie (przycisk na karcie) nie przechodzi tędy — i nie musi (s. 58).
- ~~Ochraniacze rąk i nóg nie są „pancerzem” dla Kuloodporności~~ — błąd, poprawiony po przeglądzie (niżej). Reguła
  była już w kodzie: D4 w `config/tt-rules.mjs`.

Otwarte dla E4+: budżet sprzętu czyta `sztuczkaWybor.rodzaj === "gamble"`. Kroki 5–8 dalej „na karcie”.

### Po przeglądzie E0–E3 — 2026-11-27

Dwie odpowiedzi MG:

- **Ochraniacze są pancerzem** także w warunku Kuloodporności („brak pancerza, hełmu i tarczy”). Autor systemu,
  2026-10-03: „Nałokietniki i nagolenniki są pancerzem, ponieważ dają premie do TT i są w tabeli Pancerze. Goła klata
  zaś bezpośrednio zakazuje Hełmu, bo ma go w opisie.” To ta sama reguła, którą silnik TT ma od M-TT jako D4
  (`config/tt-rules.mjs`) — w E3 jej nie sprawdziłem. Teraz `noszonePostaci` podaje osobno `ochraniacze`
  (`armorId` `ochraniacze-rak` / `ochraniacze-nog`), a warunek `bezPancerza` traktuje je jak pancerz, z powodem
  „ochraniacze (to też pancerz)”. **Lekcja:** przed własną interpretacją RAW szukaj w kodzie istniejących ustaleń
  autora (`autor systemu`, `D4`, „RAI”).
- **„Brak pancerza, hełmu i tarczy” to warunek działania, nie wyboru** (MG, ta sama runda przeglądu: „They should be
  able to pick it, it'll just not proc”). Parser znakuje go `dzialanie: true`; `ocenWymagania` zwraca go w `nieDziala`
  (informacja), nie w `braki` — Kuloodporność w pancerzu jest do wybrania w oknie Tworzenie i w oknie awansu, z uwagą
  „działa tylko bez pancerza, hełmu i tarczy — teraz noszone: …” na liście i przy wybranej. Działanie liczy silnik TT
  (powód w dymku TT). Wyraźniejszy wskaźnik „Kuloodporny” na karcie — parking w `PLAN_tt.md` §8b.
- **Zmiana klasy po Cechach otwiera krok Cech od nowa** (MG: „preferable it reset and reopen”). Zapis Cech pamięta
  klasę (`klasaCech`); fakt `cechy` w `faktyPostaci` (Cechy pod obecną klasę) dołącza do `KROKI_Z_FAKTEM`, więc inna
  klasa cofa krok bez zapisu — jakkolwiek klasa się zmieniła ([Zmień klasę] albo karta), a powrót do pierwszej klasy
  przywraca krok. Szkic rozdaje ten sam zestaw (albo gotowe) pod nową klasę, zakup — od zera; uwaga „Klasa zmieniona —
  Cechy od nowa”. Karta trzyma stare wartości, dopóki gracz nie zapisze nowych; premie Pochodzenia i Sztuczki zostają
  w księdze. Późniejsze kroki zostają zrobione, ale czekają na Cechy (kolejność D9). Wybrana Sztuczka, której wymagania
  przestały być spełnione (inne Cechy albo biegłości nowej klasy), ma w kroku 4 uwagę „Wymagania już niespełnione”;
  podsumowanie (E6) pokaże ją jako brak.

Testy: Quench `tworzenie-zasady` 54, `tworzenie-okno` 23.

### E4 — 2026-11-27

Kod: `config/sklep-startowy.mjs` (czyste: katalog sklepu z `towarHandlu`, ceny z Kolorem, rachunek i koszyk, pozycje
zestawu klasy, wybory, ocena kroku), `actors/tworzenie-sprzet.mjs` (krok 5: plecak, (A)/(B), sklep, Nówka sztuka,
reszta → amunicja, udźwig na żywo, [Weź sprzęt] / [Zmień sprzęt], [Szybko: zestaw (B)]). Fakt `sprzet` w
`faktyPostaci` i `KROKI_Z_FAKTEM`. Stan: `sprzetSzkic` (szkic zapisany przy zamknięciu okna) i `sprzet` (wydany, z
`dane` — ids przedmiotów). `ZASOBY_REF` z `zestawy-data.mjs` wyeksportowane. Testy: Quench `tworzenie-zasady` 61,
`tworzenie-okno` 27. Poligon `kreator`: sonda `sprzet`, `od-zera` poprawiona. Zrzuty: `logs/tworzenie/E4/`.

Sprawdzone w piaskownicy: Brutal (A) z koszykiem, Nówką sztuką i resztą na 12 Ga; Cwaniak jako Gracz 1 w osobnym
kontekście (instrument, sklep, reszta na .38 SPL, 20 przedmiotów, bez błędów w konsoli gracza); Złodziej (B) na 3.
poziomie z gamble (budżet 350 gb przy (B), Kolczatki z aktywnością, łuk pusty, 20 strzał w Zasobach).

Ustalenia:

- **Broń z paczki z wewnętrznym magazynkiem przychodzi pełna** (`buildWeaponItemData`: Obrzyn 2, Trzydziestka ósemka
  6, Lewar 5 + komora). W sprzęcie początkowym byłoby to ponad RAW („rewolwer, 12 naboi .38 SPL” = 18 naboi), więc
  krok rozładowuje broń (D14): naboje klasy leżą w Zasobach.
- **Każdy zapis flagi przerysowuje okno** (`updateActor`), więc szkic sklepu (koszyk, wybory, kaliber) żyje w oknie,
  a do flagi trafia przy zamknięciu (`sprzetSzkic`) albo przy wydaniu (`sprzet`). Pole szukania i grupa filtrują bez
  przerysowania (jak lista Sztuczek).
- **Cofnięcie jest dokładne, bo każda sztuka ma znacznik** `flags.<mod>.tworzenieSprzet = { ref }`, a ids są w stanie.
  Przedmioty z paczki idą przez `daneWyniku` produkcji (te same dane co Robota), zawartość plecaków WKK — z paczki
  `sprzet` albo `przedmiotPlecakaItemData`. Kolejność wyniku `createEmbeddedDocuments` nie jest pewna (pamięć), więc
  dopasowanie po utworzeniu (Kolczatki → aktywność) idzie po znaczniku, nie po pozycji.
- **Stal ×½ „broń i amunicja”** czytam jako rozdział Broń (broń biała i dystansowa, granaty, miny, ulepszenia,
  amunicja i magazynki) bez pancerzy (osobny rozdział). Domyślne agenta; MG (2026-11-28): Kolory po becie —
  pytanie w `PLAN_1_0.md` §3.
- **Rtęć: „Brak natychmiastowych środków leczących (medpak, AR-23)”** — sklep startowy dziś je sprzedaje, a (B) kilku
  klas zawiera medpak. Moduł nie ma znacznika „natychmiastowy środek leczący”. MG (2026-11-28): po becie,
  `PLAN_1_0.md` §3.
- **Nówka sztuka to zdolność Asgardu** (1–2 na k6), nie zasada ogólna: miejsce w sklepie pojawia się tylko u postaci z
  tą zdolnością (`originAbilityId`), także przy (B) bez budżetu.
- **Gęsta lista sklepu**: 318 pozycji; wiersz to przycisk i odstęp, nie 52 px wiersza karty (`--noe-row-min`).

Otwarte dla E4b+: plecak-paczka (slot Plecy, migracja kampanii za zgodą MG i po kopii zapasowej). Kroki 6–8 dalej
„na karcie”. Zakup po kilka sztuk: Shift+klik = ×10 (amunicja po 1 gb byłaby inaczej klikaniem).

**E4b odłożone za E5–E6** (agent, 2026-11-27): to wycinek lalki (nowy slot, paczka plecaka na Kafelku, podniesienie,
wymiana i handlarz, stan „luzem”, migracja kampanii za zgodą MG) — osobna sesja wg pamięci „flaguj duże wycinki”. Krok
Sprzęt działa bez niego: plecak z zestawu jest dziś zwykłym przedmiotem w ekwipunku.

### E5 — 2026-11-27

Kod: `actors/tworzenie-wyglad.mjs` (krok 6: imię, płeć, opis, sylwetka k6, wzrost i waga z wzorów, wiek 10 + 5k10 albo
wpisany, obowiązki i wybór D4, [Losuj wszystko]; zapis do `system.details` i `stan.wyglad` jednym `update`),
`actors/tworzenie-choroba.mjs` (krok 7: obowiązki, 2 × k8 zapisane w stanie, przyjęcie +1 z wpisem zdrowia i 3 dawkami
leku przypiętymi `itemId`, Hemofilia — lek do wyboru (D21), odmowa −1 tylko dobrowolnej (D3), [Zmień]). Zasady (czyste):
`stanChorobyFobii`, `zamienRozstrzygniecie`, `ocenWyglad`; fakt `choroba` w `faktyPostaci` i `KROKI_Z_FAKTEM` (zmiana
wieku albo Koloru po kroku 7 cofa krok). Testy: Quench `tworzenie-zasady` 64, `tworzenie-okno` 29. Poligon `kreator`:
sonda `wiek-choroba-fobia`, `od-zera` poprawiona. Zrzuty: `logs/tworzenie/E5/`.

Sprawdzone w piaskownicy jako MG i jako Gracz 1 (osobny kontekst): [Losuj wszystko], zapis kroku 6, oba rzuty k8, dwa
przyjęcia dobrowolne (wiek 21), [Dalej] — wpisy na zakładce Stan zdrowia, Cechy z księgi, bez błędów w konsoli gracza.

Ustalenia:

- **Odmowa ma `opis` = rodzaj**, więc księga trzyma dwie odmowy naraz (choroba i fobia), a przyjęcie jednego rodzaju
  zdejmuje tylko jego odmowę (`zamienRozstrzygniecie`).
- **Para k8 jest w stanie od rzutu**, a [Zmień] jej nie zdejmuje: zamknięcie okna ani cofnięcie nie daje nowego
  losowania (D16: nie przeciw oszustwu, tylko przeciw pomyłce — MG może przerwać tworzenie).
- **Lek z kroku to `daneWyniku("chemia:…")` z ilością 3** (jedna dawka na sztukę) i `itemId` we wpisie — panel Stan
  zdrowia bierze dawkę z tego przedmiotu, jak z każdego leku.
- `docs/Umieranie-i-zdrowie.md` (choroby i fobie przy tworzeniu) — w E7, razem z resztą dokumentacji.

### E6 — 2026-11-27

Kod: `actors/tworzenie-podsumowanie.mjs` (krok 8: braki z przejściem do kroku, tabela Cech z księgi ze źródłami i
„poza księgą”, klasa, choroba, fobia, sprzęt, wygląd, Fuks na start; wybory na później — Ulubiona broń i Mój biom z
[Ustaw] do ich własnych okien (`wybierzUlubiona`, `openBiomePicker`); [Zatwierdź] — Fuks `start` przez
`przyznajFuksa`, `max` → `null`, `zakonczono`, szept do MG i właściciela; [Cofnij zatwierdzenie (MG)]; start na N.
poziomie — [Awansuj na poziom k] przez `AdvancementManager.forLevelChange` w klasie startowej, poziom po poziomie).
`actors/pw.mjs`: korekta PW Koloru (`korektaPwKoloru`, D19) w `computeNeuroshimaPW` — parametr `kolor` dla testów.
Mechanizm „zrób na karcie” ([Zrobione na karcie], [Ponów krok], `NA_KARCIE`) usunięty: każdy krok ma własny widok.
Testy: Quench `tworzenie-zasady` 64, `tworzenie-okno` 31. Poligon `kreator`: sondy `podsumowanie`,
`nowa-postac-poziom`, `od-zera` poprawiona. Zrzut: `logs/tworzenie/E6/`.

Ustalenia:

- **Kolor kampanii nie jest ustawiony** (odczyt kopii bazy ustawień `output`, 2026-11-27: jest `kobaltEnabled`, nie ma
  `kolorNeuroshimy` → domyślne „brak”), więc korekta PW w `computeNeuroshimaPW` nie zmienia dziś żadnej postaci
  kampanii. Gdy MG ustawi Kolor, PW wszystkich postaci policzą się z nim wstecz (RAW mówi „przy każdym awansie” — dla
  kampanii zaczętej bez Koloru to pytanie do MG przy zmianie ustawienia). MG (2026-11-28): Kolory po becie —
  pytanie w `PLAN_1_0.md` §3.
- **Każda klasa dnd5e ma krok PW** (HitPoints), także klasa bez innych awansów — start na N. poziomie zawsze otwiera
  okno awansu; test bierze średnią i przechodzi do końca.
- **Fuks na start przez `przyznajFuksa`** z kartą na czacie (jak każdy Fuks); Rtęć — 0 (s. 202).
- **Księga po zatwierdzeniu** nie śledzi Rozwoju Cechy z awansów (źródło „awans” w `ZRODLA_KSIEGI` czeka) — po
  zatwierdzeniu „poza księgą” i tak nie ma już znaczenia dla tworzenia. Do zrobienia razem z [Losowa postać].

Otwarte: **[Losowa postać]** (§3.6, D18 — wszystkie kroki rzutami RAW, wybory z menedżerów zostają graczowi) — po
przeglądzie E0–E6; to łańcuch okien awansu, warto go zobaczyć razem z Areną. Znacznik „nie ustawiono” na samej
zdolności na karcie (Uwaga `qy1geur4`) — dziś tylko w Podsumowaniu.

### E4b — 2026-11-28

Kod: `actors/doll-model.mjs` (slot `back` — Plecy, rodzina `backpack` po fladze `zawartoscPlecaka: "plecak"` albo
`dollSlot`, koszt Akcji za zdjęcie, zrzucenie, podniesienie i założenie — D24, czyste `packContentsOf` / `isPackable` /
`wornBackpackOf`), `actors/doll.mjs` (`wornBackpack`, `packContents`, `looseItems`; zdjęcie albo zrzucenie noszonego
plecaka zawsze idzie na ziemię; migracja `migratePlecak` z podglądem, powtórką i cofnięciem), `actors/ground-items.mjs`
(paczka-plecak `kind: "plecak"` z zawartością i przepięciem magazynków, wiadomość „zrzuca plecak”, podniesienie na
Plecy albo do noszonego plecaka; paczka tworzona jedną partią z nadanymi z góry id — także ładownia pojazdu),
`actors/doll-panel.mjs` (rząd Plecy z licznikiem i wagą, „Luzem — brak plecaka”, upuszczenie czegokolwiek na Plecy =
do plecaka), `actors/doll-rows.mjs` (PPM w Ekwipunku: Załóż na plecy / Zrzuć plecak), `postoj/wymiana.mjs` i
`postoj/stol-wymiany.mjs` (noszony plecak na stole: Razem z zawartością / Najpierw wyjmij), `actors/tworzenie-sprzet.mjs`
(plecak klasy od razu na Plecach). Testy: Quench `plecak` 12, `lalka` i `tworzenie-okno` poprawione; całość 1781/1781 w
piaskownicy. Poligon: sonda `plecak` na Arenie (persony dostają plecak przy zasianiu), `sprzet` w `kreator`. Zrzuty:
`logs/tworzenie/E4b/`.

Ustalenia:

- **Co jest w plecaku**: każda sztuka rzeczy spoza lalki (typy fizyczne dnd5e), czyli także stos częściowo na pasie
  (reszta stosu). Nie są w plecaku: atak bez broni i broń naturalna, pancerz naturalny, wyposażenie pojazdu, przedmioty
  `dollSlot: "none"` (bliźniak broni improwizowanej, uchwyt drona), broń zamontowana i Robota (ma własną drogę
  przenoszenia). Wpięty magazynek dzieli los broni.
- **Zdjęcie = zrzucenie.** W wariancie D zdjęty plecak nie ma dokąd pójść poza ziemią; bez MG albo bez żetonu na
  oglądanej scenie odmowa z komunikatem (plecak zostaje). Mimowolna utrata — bez kosztu, jak dotąd.
- **Drugi plecak** założony na Plecy zamienia pierwszy, a stary jedzie do środka nowego (z zawartością, bo ta nie ma
  struktury). Podniesiony przy noszonym plecaku — zwykły przedmiot w środku, stosy osobno (bez scalania).
- **„Najpierw wyjmij” przy wymianie zostawia zawartość luzem**, nie na ziemi (§7.2 mówił „na ziemię”): handel w postoju
  nie ma żetonu ani MG przy ziemi, a luzem to stan D25, który i tak istnieje. „Razem” dokłada każdą rzecz osobną
  pozycją — MG ją wycenia; sztuki z plecaka schodzą bez ruszania pasa (`zdejmij` z `neuroDoll`).
- **Przeciągnięcie plecaka na kartę innej postaci** to natywna kopia dnd5e (sam plecak, jak każdy przedmiot) — nie
  „oddanie”. Oddanie z zawartością: zrzucić i dać podnieść albo wymiana.
- **Paczka tworzona jedną partią z nadanymi id** (`keepId`) zamiast przedmiot po przedmiocie: plecak to kilkadziesiąt
  przedmiotów, a kolejność wyniku `createEmbeddedDocuments` nie jest pewna. To samo naprawiło ładownię pojazdu, która
  wiązała magazynek po pozycji.
- Plecak to `loot` bez `equipped`: rodzina nie rządzi `system.equipped` (jak pas).
- **Plecak z Roll20 jest przejmowany, nie dublowany.** Postacie kampanii miały „Plecak turysty/oszusta/Naukowca” jako
  jeden `loot` z wagą całego zestawu i zawartością w opisie. Migracja kładzie go na Plecy (`dollSlot: "backpack"`,
  znacznik `przejety`) — bez drugiego plecaka i bez dodatkowej wagi; cofnięcie oddaje go jako zwykły przedmiot.

**Migracja kampanii (D23) — 2026-11-28**, za zgodą MG, po kopii zapasowej świata (`fvtt backup`, CRC OK; rejestr w
vaulcie): 8 postaci graczy (folder postaci graczy) — 5 plecaków z Roll20 przejętych na Plecy (waga bez zmian), 3 nowe
Plecaki (+1,5 kg z Kolorem Kobaltu). Przebieg próbny, zastosowanie, drugi przebieg: 0 zmian; bez błędów w konsoli.
Pregeni Jazdy Próbnej (i ich oryginały „alfa”) dostaną plecak przy przebudowie (§3.7), puste postacie testowe bez
zmian.

### E7 — 2026-11-28

Razem z resztą E6 ([Losowa postać], księga „awans”, „nie ustawiono” na karcie).

Kod: `actors/tworzenie-losowa.mjs` — **[Losowa postać]** jako autopilot po krokach 1–7 tymi samymi funkcjami, co
przyciski: klasa k6 (okno awansu — wybory gracza), Cechy gotowe wg klasy, Pochodzenie k12 (zdolność k6 zaznacza się sama
w oknie awansu — `autoZdolnoscK6`), zachowanie k4, Ćwiczenie czyni mistrza, zestaw (B) z tytułami książek k100,
sylwetka, wzrost, waga, wiek 10 + 5k10, 2 × k8 tylko obowiązkowych. Przerwa — z powodem w nagłówku i [Dalej losowo] —
tam, gdzie RAW zostawia wybór graczowi: okna awansu, przedmiot z wyboru klasy (Spec, Cwaniak), budżet do wydania
(start wyżej, gamble), „choroba czy fobia” przy wieku 30–49 (okno), wybór z pary. Przycisk w nagłówku kroku; pole w
narzędziu MG „Nowa postać” (okno gracza rusza samo, przez gniazdo); API `game.neuroshima.tworzenie.losowa(actor)`.
`actors/tworzenie-podsumowanie.mjs` — **księga po zatwierdzeniu**: każdy awans dopisuje wpis `awans` (zmiana Cech
liczona w `preAdvancementManagerComplete`, dopisana do zapisu menedżera — osobny zapis by przepadł); **„nie
ustawiono”** w wierszu zdolności na karcie (Ulubiona broń, Wychuchana spluwa — nowa w wyborach na później, z oknem
wyboru broni palnej). `_czekajNaMenedzera` daje obietnicę końca (`koniecMenedzera`), na którą czeka autopilot.

Testy: Quench `tworzenie-okno` 35 (losowa: same jedynki — do Podsumowania bez przerwy; Spec — przerwa na przedmiocie z
wyboru; „nie ustawiono”; księga „awans”), `prowadzMenedzery` w `tests/helpers.mjs` (gracz dla okien awansu). e2e
`tworzenie-postaci` w oknie gracza: Spec (zakup 27, Sztuczka z wymaganiem, wiek 35 → fobia), Brutal w Rdzy (50 gambli,
(B) + 50 gb → amunicja, choroba bez odmowy, 3 dawki), losowa postać na 4. poziomie z narzędzia MG (jedna przerwa:
400 gb do wydania → amunicja, [Dalej losowo], [Zatwierdź], awanse 2–4 z profesją). Regresja `postac` i
`towarzysz-tworzenie` zielona. Poligon: `kreator` — sondy `losowa-postac`, `nie-ustawiono`; Arena — sonda serii
`seria` (pięć losowych na 3. poziomie). Dokumentacja: `docs/Pierwsze-kroki.md` §4 (Losowa postać, „nie ustawiono”),
`docs/Umieranie-i-zdrowie.md` (choroba i fobia z tworzenia); `docs/Kobalt.md` miał zestawy WKK od E0 (zasady 48–49).
Zrzuty: `logs/tworzenie/E7/`.

Ustalenia:

- **Losowa postać przy starcie wyżej zawsze staje w kroku Sprzęt**: budżet +100 gb za poziom to zakupy albo kaliber na
  resztę — RAW niczego tu nie losuje. To samo przy 50 gamblach zamiast Sztuczki (autopilot ich nie wybiera).
- **Dobrowolnej choroby ani fobii autopilot nie losuje** — „jeśli chcesz” (s. 51) to decyzja gracza.
- **Cechy losowej postaci to „Gotowe wg klasy”** — RAW nie losuje Cech, a to jego szybka ścieżka (s. 49).
- **Testy z kośćmi stałymi**: `CONFIG.Dice.randomUniform` (ścianka = ⌈(1 − u) × ścianki⌉): u = 0,99 — same jedynki
  (Brutal, pierwsze Pochodzenie, wiek 15), u = 0,55 — Spec (przerwa w Sprzęcie).

**Pregeni (§3.7, D15, D30) — przebudowani 2026-11-28.** MG: wzorcowi przedstawiciele klas, Cechy reprezentatywne dla
profesji bez skrajnego min-maxu, legalne z pełnymi 27 punktami; alfa tylko poglądowo. Wzór to *Gotowe wartości według
klas* (s. 49 — zestaw A rozdany pod klasę, 27 pkt) — u pięciu pasuje wprost, łącznie z wymaganiem ich Sztuczki po
Pochodzeniu (krok 3 przed krokiem 4: Góra ZRC 14 + Vegas = 15 dla Szybkich palców). Wyjątek: **Carson** — Przycelowanie
wymaga ZRC 15, a Posterunek daje INT i MDR, więc zakup 27 pkt z ZRC 15 i MDR 15 (wymaganie Zwiadowcy).

| Pregen | Klasa | Pochodzenie | Sztuczka | Baza (sposób) | Wynik |
|---|---|---|---|---|---|
| Buźka | Cwaniak | Salt Lake City | Muzyk (CHA 13+) | 8 14 12 13 10 15 (gotowe) | 8 14 12 13 11 17 |
| Carson | Zwiadowca | Posterunek | Przycelowanie (ZRC 15+) | 10 15 13 8 15 10 (zakup 27) | 10 16 13 9 16 10 |
| Dante | Brutal | Hegemonia | Mistrz walki wręcz | 15 13 14 8 10 12 (gotowe) | 16 13 15 8 10 12 |
| Góra | Twardziel | Vegas | Szybkie palce (ZRC 15+) | 13 14 15 10 12 8 (gotowe) | 13 16 15 10 12 9 |
| Iris | Spec | Teksas | Pan Plaster (Medycyna) | 10 14 13 15 12 8 (gotowe) | 10 14 14 16 12 9 |
| Kluczyk | Złodziej | Detroit | Ciszej niż cień (ZRC 15+) | 8 15 12 13 14 10 (gotowe) | 8 17 12 13 15 10 |

Kolejność: SIŁ ZRC KON INT MDR CHA; wynik = baza + Pochodzenie + Rozwój Cechy ze Sztuczki. Sprawdzone `ocenBaze` i
wymaganiami Sztuczek przed budową. Budowa: kopia zapasowa świata (CRC OK, rejestr w vaulcie), `pregeny.js` `plan` (bez
braków — odrzuca dziś Cechy spoza RAW) → `buduj` z `przebuduj` w kampanii: sześć kart bez różnic względem oczekiwań,
plecak na Plecach (D23), bez błędów w konsoli. Karty w folderze PC (`pregeny.js` budował w folderze starej karty, a ta
od D17 leży w „alfa” — poprawione); tokeny na scenie szablonów przepięte na nowe karty (żadnego osieroconego); oryginały
z alfy zostają w „alfa”. Klasa, Pochodzenie, Sztuczka, umiejętności, ekwipunek i grafika — bez zmian względem D17.

### E8 — 2026-11-28

Uwaga MG po E7: wybór klasy otwierał okno awansu dnd5e nad oknem tworzenia — dwa kreatory naraz, każdy ze swoim
[Dalej], i nowy gracz nie wie, którym się zajmować. Kreatory gier (BG3) to jedna płaszczyzna od początku do końca.
D31: wszystko w jednym oknie z [Wstecz]/[Dalej] i kolejnością z podręcznika; osobne okna tylko tam, gdzie są rzadkie,
a ich usunięcie drogie albo ryzykowne.

Jak: **menedżer dnd5e w oknie, bez łatania dnd5e.** Fabryki menedżera (`forNewItem`, `forDeletedItem`,
`forLevelChange`) dostają opcje `window: { frame: false, positioned: false }` i klasę `neuro-tw-awans`
(`opcjeMenedzera`). Okno najpierw rysuje w kroku miejsce z id menedżera, a rdzeń przy pierwszym rysowaniu zastępuje je
elementem menedżera (`_insertElement` zastępuje element o tym samym id) — tak samo menedżer wstawia u siebie kroki
dnd5e (szablon z id kroku). Przy każdym przerysowaniu okna ten sam żywy element wraca na swoje miejsce
(`_replaceHTML`), więc słuchacze dnd5e zostają. Hak `renderAdvancementManager`: opis w nagłówku kroku („Wybory klasy —
Twardziel • Poziom 1 • Krok 2 z 5”), przyciski M9 i [Przerwij]. Nawigacja menedżera jest przyklejona na dole treści
jak stopka okna. Wybór innego kroku na szynie, [Przerwij], [X] i Esc w trakcie — pytanie „Przerwać wybory?” w oknie;
`close()` z kodu przerywa bez pytania (menedżer nie zostaje bez okna). Okno odłączone (osobne okno przeglądarki) albo
nienarysowane — zwykłe okno awansu, a to okno przygaszone z „Dokończ wybory w oknie awansu”.

Pytania w oknie (`actors/tworzenie-pytanie.mjs`): karta nad treścią (szyna i stopka pod spodem nieaktywne), Esc —
brak odpowiedzi, karta przeżywa przerysowanie okna; bez okna — zwykły `DialogV2`. Przez nią idą [Zatwierdź], Zmień
klasę/Pochodzenie/Sztuczkę/sprzęt/chorobę, Sztuczka MG mimo braków, „Reszta przepadnie”, Przerwij tworzenie i cofnięcie
zatwierdzenia (MG), wiek 30–49 w [Losowej postaci], „Niedokończony wybór” menedżera w oknie (`awans-okno.mjs` — z karty
dalej `DialogV2.confirm`) i wybory na później: Ulubiona broń (`wybierzUlubiona(…, { pytaj })`), Mój biom
(`openBiomePicker(…, { pytaj })`), Wychuchana spluwa. Z karty postaci te okna wyglądają jak przedtem.

Stopka kroku: [Wstecz], „Krok n z 8”, przyciski kroku przeniesione z treści (`data-neuro-tw-stopka`: [Zapisz Cechy],
[Dalej] Pochodzenia i Choroby, [Weź sprzęt], [Zapisz i dalej], [Zatwierdź tworzenie], [Awansuj na poziom …]) i
[Dalej: następny krok] — aktywny po zrobionym kroku; dopóki krok nie jest zrobiony, a ma swój przycisk, dalej prowadzi
on. Przewinięcie treści przeżywa przerysowanie tego samego kroku (sklep, lista Sztuczek).

Zostają osobne okna (rzadkie, a usunięcie drogie albo ryzykowne): okno odłączone do osobnego okna przeglądarki;
narzędzie MG „Nowa postać” (tworzy to okno); wieloklasowość i awanse z karty po tworzeniu (zwykły menedżer dnd5e);
karta postaci, gdy gracz sam ją otworzy ([Otwórz kartę]).

Testy: Quench `tworzenie-okno` 42 (nowe: menedżer w treści kroku bez ramki i bez `<body>`, przeżywa przerysowanie;
„Niedokończony wybór”, [Przerwij] i krok z szyny pytają w oknie; [X] pyta, `close()` z kodu przerywa; [Zakończ] → Cechy;
stopka [Wstecz]/[Dalej]; pytanie w oknie — Esc, przerysowanie, bez okna `DialogV2`; [Zatwierdź] w stopce z pytaniem w
oknie; awans na 2. poziom w treści Podsumowania); cały Quench 1792/1792; regresja e2e `postac` i `towarzysz-tworzenie` (awans z karty, `DialogV2` jak przedtem) zielona. e2e `tworzenie-postaci` zielony: 34 kroki
menedżerów, wszystkie w oknie tworzenia, [Zatwierdź] bez okna dialogu. Poligon `kreator`: nowa sonda `jedno-okno`,
opisy sond `pochodzenie`, `okno-klasa`, `sztuczka-albo-gamble`, `limit-18`, `podsumowanie`, `nowa-postac-poziom` i
`losowa-postac` bez „okna awansu”. `docs/Pierwsze-kroki.md` §4. Zrzuty: `logs/tworzenie/inline/`.

Ustalenia:

- **Zamknięcie okna w Foundry czeka na koniec animacji do 1 s** (`_awaitTransition(el, 1000)`); bez animacji — pełną
  sekundę na okno. Hak `afterEach` Quench z dwoma oknami przekraczał domyślne 2 s — ma teraz 10 s.
- **Esc zamyka wszystkie okna z ramką** (`ClientKeybindings._onDismiss`), menedżera bez ramki pomija — dlatego
  zamknięcie okna tworzenia samo przerywa menedżera, a Esc w trakcie wyborów pyta.

### Po przeglądzie E8 — 2026-11-29

Pierwsze uwagi MG z przeglądu całości:

1. **Krok „Zdolności klasowe” miał dwa paski** — tytuł kroku dnd5e i pod nim karta z własnym nagłówkiem „Items” (klucz
   `DND5E.ADVANCEMENT.ItemGrant.FIELDS.items.label` bez tłumaczenia). Krok ItemGrant ma zawsze jedną taką kartę, więc
   nagłówek tylko powtarza tytuł: schowany we wszystkich oknach awansu (`dnd5e-bridge.css`; sekcje kroku wyboru
   ItemChoice zostają — tam dzielą poziomy), klucz przetłumaczony („Przedmioty”) na potrzeby konfiguracji awansu.
2. **„Wybory klasy” czytało się jak wybór spośród klas** (wieloklasowość), choć to wybory jednej klasy na 1. poziomie.
   Opis nad menedżerem to teraz sam podtytuł dnd5e: „Brutal • Poziom 1 • Krok 3 z 5” (tytuł kroku mówi „Klasa”);
   przedrostek zostaje tylko tam, gdzie podtytuł nie mówi, co się dzieje: „Cofanie klasy/Pochodzenia/Sztuczki — …”,
   „Awans — …”. Pytanie „Przerwać wybory?” nie składa już zdania z opisu („Awans na poziom 2 nie są skończone”).
3. **Cechy — D32.** Zestawy A/B/C i „Gotowe: <klasa>” to były w praktyce te same szablony (każdy wiersz Gotowych
   wartości to zestaw A). Teraz zakładki **Szablon** i **Przydział ręczny**. Szablon: A Wszechstronny · C
   Wyspecjalizowany · B Skrajny (od zrównoważonego do skrajnego), rozdany pod klasę — najwyższa wartość do Cechy, którą
   klasa ceni najwyżej w tabeli z s. 49 (`kolejnoscPodKlase`; B i C spełniają tak wymaganie każdej klasy, test
   `tworzenie-zasady`). Zamiast list wyboru — żetony wartości: przeciągnięcie na inny wiersz zamienia dwie Cechy
   (`zamienCechy` — dokładnie te dwie, także przy powtórzonych wartościach B), klik-klik robi to samo z klawiatury
   (Enter/Spacja, Esc zdejmuje wybór) i na ekranach dotykowych, gdzie HTML5 drag & drop nie działa. Dane przeciągania
   mają własny typ — płótno, pasek makr i karty ich nie przyjmą. [Ułóż pod klasę] wraca do kolejności klasy. Zapisy
   z metodą „gotowe” ([Losowa postać], dawne zapisy) otwierają się jako szablon A.
4. **Przydział ręczny: [+] uciekał spod kursora** przy przejściu przez próg wymagania. Zmierzone: przyciski przesuwały
   się o 13–14 px, bo plakietka zmieniała tekst („Brutal wymaga SIŁ 15 (jest 14)” → „Brutal wymaga 15”), a wiersz tracił
   lewe obramowanie 2 px. Teraz: kolumny o stałej szerokości (`table-layout: fixed` + `<colgroup>`), plakietka z tym
   samym tekstem w obu stanach (zmienia się ikona i kolor; pełny powód w podpowiedzi i pod tabelą), obramowanie zawsze
   (przezroczyste, gdy wymaganie spełnione), liczby licznika punktów o stałej szerokości, `scrollbar-gutter: stable`.

Testy: Quench `tworzenie-okno` (nowe: krok ItemGrant bez nagłówka i po polsku; zakładki i szablony wg D2; przeciągnięcie
i klik-klik, C i B rozdane wg s. 49, [+] w tym samym miejscu po spełnieniu wymagania), `tworzenie-zasady` (`zamienCechy`).
Prawdziwe przeciągnięcie myszą (CDP) sprawdzone na żywo. e2e `tworzenie-postaci`: Brutal przez szablon A. Zrzuty:
`logs/tworzenie/rev/`.

### Po przeglądzie E8, runda 2 — 2026-11-29

1. **[Zmień klasę] po Cechach „zabijał” postać** — Zranienie, Nieprzytomność, Powalenie, Krwawienie i krew pod żetonem.
   Przyczyna: cofnięcie klasy przez menedżera dnd5e (`HitPointsAdvancement.reverse`) odejmuje PW klasy, a umieranie
   (`combat/umieranie.mjs`) widziało „PW > 0 → 0”; Splatter chlapie z `options.oldHpVal`. Wyjątek (D34):
   `awansWTworzeniu(actor, options)` — `isAdvancement` (tylko `AdvancementManager#complete` przez `performBulkUpdate`)
   i postać w trakcie tworzenia; umieranie pomija wtedy gałąź PW, a hak `preUpdateActor` (rejestrowany w `setup`, po
   Splatterze) zdejmuje `oldHpVal`. Nic więcej nie jest wyłączone: zwykły spadek PW w trakcie tworzenia i awans poza
   tworzeniem umierają jak dotąd (test). Poza tworzeniem cofnięcie poziomu do 0 PW nadal uruchamia umieranie — świadomie
   zostawione, tego samego sygnału można użyć, jeśli MG zechce.
2. **Nazwy szablonów były zamienione** — Wszechstronny (A) nie był najbardziej wyrównany. D33: C Wszechstronny,
   A Wyspecjalizowany, B Skrajny, w tej kolejności; na start A. Test sprawdza, że kolejność okna to rosnący rozrzut.
3. **Premia z Pochodzenia: pola do edycji, które nic nie zmieniały.** dnd5e rysuje wartość ASI jako `<input type=number>`;
   przy stałej premii (bez punktów) pole nie miało `readonly`, wpis wracał po zapisie. Teraz każda wartość ASI to odczyt
   (`readonly`, bez fokusu i zaznaczania — `actors/awans-okno.mjs` 5); stała premia bez ramek i tła: Cechy z premią
   wyraźne z „+1”, reszta przygaszona — bez dodatkowego tekstu.
4. **Rozwój Cechy ze Sztuczki**: wartość zmieniają tylko [−]/[+] (dnd5e piszą do pola sami — `readonly` im nie
   przeszkadza); Cecha zablokowana (poza listą Sztuczki) albo na limicie — wyszarzona i bez przycisków, kłódka zostaje.
   [−]/[+] siedziały pod środkiem liczby: siatka dnd5e daje im dwa rzędy (wartość i „+1”), a w oknie tworzenia były
   w nich wyśrodkowane — teraz stoją w rzędzie wartości. Klasy stanu dochodzą w haku po narysowaniu, więc bez przejść
   CSS (inaczej każdy [+] przygaszał Cechy na oczach).
5. **Sklep: długie nazwy wychodziły z wiersza** („Kusza automatyczna pistoletowa”). Lista to kolumna flex z
   przewijaniem, a `min-height` wiersza zastępowało minimum z treści — wiersz kurczył się do 32 px przy nazwie 33 px.
   `flex-shrink: 0`; zmierzone na żywo (38 px).
6. **Wzrost i waga na karcie** — już są: krok Wygląd zapisuje `details.height`/`weight` (oraz wiek, płeć, opis), karta
   pokazuje je w Biografii (Wzrost, Waga). Sylwetka zostaje tylko w stanie tworzenia (dnd5e nie ma takiego pola).
7. **Okno po zatwierdzeniu** — D35: gdy nic nie czeka, zamyka się samo i pokazuje kartę (także po ostatnim awansie
   startowym); [Cofnij zatwierdzenie (MG)] na szepcie.

Otwarte — do decyzji MG: podgląd przedmiotu w sklepie (5.1), przedmioty poza budżetem (5.3), inny budżet startowy (5.4)
— rozstrzygnięte w rundzie 3.

Testy: Quench `tworzenie-okno` (nowe: PW do 0 z awansu w trakcie tworzenia bez umierania i krwi, z kontrolami;
[Zmień klasę] po klasie z PW; szablony C · A · B wg rozrzutu; zatwierdzenie zamyka okno i pokazuje kartę, cofnięcie
z szeptu; zatwierdzenie z wyborem na później zostawia okno; start na 2. poziomie zamyka się po awansie), `awans-okno`
(Premia z Pochodzenia i Rozwój Cechy: odczyt, przygaszone/wyszarzone, [+] na wysokości liczby i działa). e2e
`tworzenie-postaci`: awanse do poziomu startowego kończą się zamknięciem okna.

### Po przeglądzie E8, runda 3 — sklep startowy, 2026-11-29

MG przyjął rekomendacje do 5.1, 5.3 i 5.4:

1. **Podgląd przedmiotu (D38).** Nazwa na liście to przycisk: najechanie — dymek z kartą dnd5e, klik — ta sama karta
   w wierszu (drugi klik zwija). Karta liczy się raz na przedmiot przy pierwszym najechaniu (`kartaPodgladu`: kompendium
   przez `uuidWKompendium`, a bez wpisu — tymczasowy przedmiot z `daneWyniku`), dymek idzie przez `data-tooltip-html`.
   274 z 318 pozycji ma wpis w kompendium; reszta to ulepszenia (13 — opis z `ADDON_DEFS` i `opisEfektowUlepszenia`),
   prowiant (16) i drobiazgi z produkcji (15). Z karty znika stan „na postaci” i podpowiedź przypinania. Karta w wierszu
   nosi klasy dymka dnd5e z `locked-tooltip` (dnd5e rysuje kartę tylko tam), postawioną w wierszu przez `tworzenie.css`.
   Przy okazji: gamble nie mają ikony monety dnd5e — na każdej karcie przedmiotu w module cena była gołą liczbą; teraz
   „50 gb” (`dnd5e-bridge.css`).
2. **Poza budżetem (D37).** Policzone: bez Koloru przy 150 gb ponad budżet jest 19 z 318 pozycji (Rdza: 58), a przy
   reszcie 50 gb — 87 (Rdza: 184); szare [+] mnożą się w trakcie zakupów. Sortowanie po reszcie przesuwałoby wiersze pod
   kursorem przy każdym zakupie, przełącznik „tylko w budżecie” — chował je. Granica od budżetu startowego (z korektą
   i Nówką sztuką), zwinięta lista pod kreską z licznikiem wg filtra grupy, szukanie sięga pod kreskę; reszta — stan
   wiersza. Przy okazji: każdy [+] przerysowuje okno, a lista sklepu wracała na górę — przewinięcie list oznaczonych
   `data-neuro-tw-przewijanie` przeżywa przerysowanie (`_replaceHTML`).
3. **Korekta budżetu (D36).** `budzetSprzetu({ …, korekta })` (składnik „korekta budżetu”, budżet ≥ 0,
   `korektaBudzetu` — całe gamble ±9999), pole w kroku, zapis w szkicu i w `stan.sprzet.korekta`; `faktyPostaci` liczy
   budżet z zapisaną korektą, więc wydany sprzęt nie wraca do zmiany. Podsumowanie: wiersz „Korekta budżetu”; szept:
   „Korekta budżetu sprzętu: +n gb”.
4. **Pełne PW na start** (zauważone w e2e: Losowa na 4. poziomie kończyła z 34/36). Klasę, a z nią PW, wybiera się w kroku
   1 przy KON 10; krok Cechy podnosi KON, a z nią maksimum PW (`computeNeuroshimaPW` liczy mod. KON × poziom), bieżące PW
   zostawały — tak działa dnd5e: wyższa KON nie leczy. Awans przesuwał już bieżące PW o zmianę maksimum
   (`pwGainOnAdvancement`), zapisy prosto na aktora (krok Cechy, ±1 za chorobę i fobię) — nie. Teraz w trakcie tworzenia
   (`wTrakcieTworzenia`) `preUpdateActor` w `actors/pw.mjs` robi to samo przy zmianie KON; poza tworzeniem bez zmian.
   Dotyczyło każdej postaci z KON ≥ 12 z okna tworzenia (np. Brutal z s. 49: 16/18 zamiast 18/18).

Testy: Quench `tworzenie-zasady` (korekta w budżecie), `tworzenie-okno` (sklep wg budżetu startowego: kreska, licznik
wg grupy, zwijanie, szukanie, kolejność po zakupie, przygaszone z „brakuje”, przewinięcie po [+]; podgląd: dymek bez stanu
„na postaci”, karta w wierszu, ulepszenie z opisu definicji; korekta: budżet, 0, zapis, krok zostaje, Podsumowanie, szept;
PW w tworzeniu za KON, poza tworzeniem — bez leczenia). e2e `tworzenie-postaci`: Losowa na 4. poziomie z pełnymi PW (36/36).

### Po przeglądzie E8, runda 4 — 2026-11-29

1. **Rzuty Obronne klasy.** Krok Biegłości (dnd5e `TraitFlow`) podpisywał `saves:int` samą nazwą Cechy: „Twoje biegłości:
   Inteligencja, Zręczność” czyta się jak biegłość we wszystkim, co robi się Inteligencją, a klasa daje biegłość tylko
   w Rzucie Obronnym. Teraz wiersz to „Rzut Obronny na Inteligencję”, a podpowiedź kroku ma osobny akapit „Rzuty Obronne
   na: Inteligencję i Zręczność” przed „Otrzymujesz:” (`rzutObronnyNa`, `CECHY_BIERNIK` w `config/awans-teksty.mjs`).
   Karta klasy w kroku 1 już mówiła „Rzuty Obronne KON, SIŁ”.
2. **Plecak i zestaw (B) z podglądem** (rozszerzenie D38). Przedmioty plecaków są pełnoprawnymi przedmiotami paczki
   `sprzet` (cena, waga, ikona — 31 glifów Codexa z 2026-11-28), ale w kroku były gołymi chipami: ile TT daje Kurtka
   ćwiekowana, było widać dopiero na karcie. Chipy plecaka, (B) i wydanego sprzętu są teraz przyciskami jak nazwy w
   sklepie: najechanie — dymek z kartą, klik — karta rozwinięta pod listą (wydany sprzęt — karta przedmiotu z postaci).
   Każda z 73 pozycji plecaków, „zawsze”, (B) i Zasobów sześciu klas ma kartę i ikonę modułu (test).
3. **Krok 7 czytelniej.** Były dwa pola Cechy naraz (+1 do przyjęcia, −1 do odmowy), oba bez podpisu, i lek bez
   podpisu. Teraz jedna grupa wyboru: dwie wylosowane i — przy dobrowolnej — „Żadna z dwóch: −1 do Cechy” z
   przypomnieniem, że rzut wiąże (D3). Pod nią jedno pole Cechy: „Premia: +1 do Cechy (najwyżej 18)” albo „Kara za
   odmowę: −1 do Cechy”, opcje mówią, co się stanie („Siła 13 → 14”), lek „Lek na start (3 dawki)”, a przycisk nazywa
   skutek („Przyjmij: Hemofilia, +1 KON”, „Odmów obu: −1 SIŁ”). Przycisk dobrowolnego rzutu ostrzega w podpowiedzi,
   że rzut wiąże.
4. **Rozstrzygnięcie autora: dobrowolny rzut wiąże** — dopisane do D3 i do listy rozstrzygnięć autora w `docs/Kobalt.md`.
   Okno działało już tak (para k8 zostaje po [Zmień], odmowa tylko za −1).

Testy: Quench `awans-okno` (Rzut Obronny na…: podpis wiersza i akapit podpowiedzi, Zwiadowca KON/MDR), `tworzenie-okno`
(podgląd plecaka, (B) i wydanego sprzętu; karta i ikona modułu dla każdej pozycji zestawów; krok 7: jedno pole Cechy,
odmowa przełącza premię na karę, opcje z „→”, przycisk ze skutkiem). e2e `tworzenie-postaci` (odmowa rozpoznana po
nowej opcji).

### Po przeglądzie E8, runda 5 — opis zdolności, 2026-11-29

Uwaga MG: Sztuczki, zdolności klas i zdolności Pochodzeń nie mówiły graczowi, co wybiera — najwyżej jednozdaniowy skrót
(Sztuczki) albo zwykła podpowiedź (Pochodzenia); karty klas nie pokazywały zdolności wcale. D39: wspólny podgląd
`ui/podglad-dokumentu.mjs` (wyniesiony ze sklepu — `KLASY_DYMKA`, `oczyscKarte`, `ustawDymek`, karta raz na uuid):

1. **Karty klas** — wiersz „Na 1. poziomie” z nazwami zdolności (`CLASSES[*].levels[1]` bez `@profesja`/`@sztuczka`,
   uuid z indeksu `zdolnosci-klasowe` po `abilityId`).
2. **Karty Pochodzeń** — trzy zdolności (indeks `zdolnosci-pochodzenia` po `originAbilityId`).
3. **Sztuczki** — nazwa w wierszu i przy wybranej (uuid z indeksu paczki `sztuczki`; przy wybranej — przedmiot postaci).
4. **Listy okna awansu** — „Zdolności klasowe”, „Mój wróg”, zdolność Pochodzenia, Sztuczka przy awansie: ten sam dymek nad
   nazwą (hooki `renderItemGrantFlow`/`renderItemChoiceFlow`, `awans-okno.mjs` §6), wiersz z kursorem i podkreśleniem.

Klik otwiera okno przedmiotu z kompendium — paczki modułu dają graczom OBSERVER, więc okno jest tylko do odczytu.
**Uwaga:** Sztuczki w paczce mają w opisie tylko skrót z `sztuczki-data.mjs` (36–228 znaków), a nie tekst z podręcznika
(zdolności klas i Pochodzeń — pełny); pełny tekst wymaga decyzji MG (treść podręcznika w publicznym repo).

Testy: Quench `tworzenie-okno` (zdolności 1. poziomu wszystkich klas, 36 zdolności Pochodzeń i 53 Sztuczki z uuid z
kompendium; dymek Berserka z pełnym opisem; klik otwiera okno), `awans-okno` (Zdolności klasowe Zwiadowcy: wiersze z
podglądem, dymek Mojego wroga, klik — okno).
