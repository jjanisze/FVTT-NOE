# Neuroshima 5e Module — Changelog & Implementation Tracker

## Stan projektu

**Etap: późna alfa** (v0.23.0, 2026-11-29 — Foundry 14.369, dnd5e 6.0.6). Zamknięte: M0, M1 (walka i powrót do
zdrowia wg RAW), M2 (produkcja i naprawa, v0.17.0), M3 (towarzysze i drony) i M5 (handel, szabrowanie, postój) —
v0.19.0; migracja na dnd5e 6 — v0.20.0; M4 (pojazdy, pościgi, wierzchowce) i M6 (drobne zasady RAW z biegłościami
profesji) — v0.21.0; M7 (zdolności poziomów 1–3) i M8 (ruch, skoki, ekonomia akcji, pasek walki) — v0.22.0;
K11 (okno Tworzenie postaci, sklep startowy, plecak-paczka) — v0.23.0. Walka,
ekwipunek, stany i przetrwanie grały się przy żywym stole; produkcja, towarzysze, drony, handel, postój, pojazdy,
pościgi i ekonomia tury czekają na pierwsze sesje (kampania testowa w styczniu). Czysta instalacja (B6) sprawdzana
przy każdym wydaniu. Przed betą: M9 (wygląd, E4–E6), dokumentacja, kandydat. Przegląd ludzki całej treści —
**[PLAN_przeglad.md](PLAN_przeglad.md)** (nie blokuje bety). Droga do bety, bramki i kolejność prac:
**[PLAN_beta.md](PLAN_beta.md)**.

**M9 — język wizualny (w toku, 2026-11-18):** silnik wykończeń `npm run build:finish` (tokeny z profilu, znaki UI, banery,
782 zatwierdzone ikony w `icons/finished/`, 22 rodziny, zero luk, `--check` w `release:check`), manifest `dev/finish/`;
`styles/noe/` (tokeny, komponenty K1–K18, most do dnd5e), wymuszony ciemny motyw okien NOE/dnd5e i kart czatu
(`scripts/ui/theme.mjs`), wiersze kart z kosztem A/B/R/I, skosem i powodem (`scripts/ui/sheet-rows.mjs`), zapadka
stylu w `npm test`, kontrakt stylu w Quench (`styl-m9`). Rama rdzenia bez zmian. Pozostałe powierzchnie (E4–E5)
czekają na akceptację wycinka E3 przez MG — `PLAN_m9_style.md` §9.
Pełny zestaw ikon zatwierdzony warunkowo z pięcioma poprawkami Batch 127 (Neodrugs, Tornado,
oba Narkotyki i Cygaro); model obrazu wykonał poprawki, bez awaryjnego przycinania. Paczki
piaskownicy i kampanii przebudowane i zwalidowane. Konteksty C4 / Detonuj, narzędzi / czynności
medyka oraz Naprawiania / naprawy drona mają osobne rozstrzygnięcia; nowe przedmioty otrzymują
wykończenia bez migracji istniejącego świata. Panele Zasobów wyświetlają rastry przez wspólny
glif 44 px (`dnd5e-icon` obsługuje tylko SVG). [Weryfikacja i ograniczenie testu UI](dev/icons/m9-pass/rollout-verification.json).
Końcowa poprawka Batch 128: kropka Trucizny i pozostałe poprawki broni zamknięte zatwierdzonym
normalizerem po odrzuceniu usługi obrazu. Brak otwartych zleceń grafiki M9. Następny krok:
wdrożenie stylu i aktualnych ścieżek obrazów do istniejących dokumentów Poligonu, bez resetu
stanowisk; dalej E3–E6. [Handoff](HANDOFF_m9_graphics_to_code.md).

RAW = `Neuro 5e/Podrecznik/NOE/` — konwersja PDF-a „październik” (jedyne źródło; numery stron to
strony drukowane tego wydania). Zmiany względem marca: `Neuro 5e/Podrecznik/CHANGELOG.md`.

**Od 2026-09-26 status mechanik zmienia się w tej macierzy.** Fazy 1–5 niżej zostają jako
historia prac i szczegóły implementacji; ich numeracja nie odpowiada rozdziałom podręcznika.

Legenda: ✅ reprezentowane i egzekwowane · 🟡 częściowo (reszta jawnie ręczna) · ❌ brak ·
M# = kamień milowy w `PLAN_beta.md`.

| Rozdział RAW | Podsystem | Stan | Gdzie / co zostaje |
|---|---|:-:|---|
| Zasady podstawowe | Cechy, testy, PB, ST, RO, TT, Ułatwienie/Utrudnienie, 18 umiejętności, 22 narzędzia | ✅ | `config/skills.mjs`, `tools.mjs`, `terminology.mjs` |
| | Przerzuty, Fuksy, Forsowanie | ✅ | `combat/rerolls.mjs`, `actors/fuks-pips.mjs` |
| Walka | Inicjatywa, Zaskoczenie, Niespodziewany atak | ✅ | natywne dnd5e + stan `ambush` (§1.12) |
| | Osłona, przebijanie osłony | ✅ | `combat/cover.mjs` (§1.10); premia osłony wchodzi do rozstrzygacza trafienia (`combat/trafienie.mjs`). Ataki dystansowe i wręcz (wręcz: wiersz w oknie, domyślnie „Brak”, bez przebijania — `PLAN_m1_walka.md` U9) |
| | TT postaci: jedna metoda (TT podstawowa, pancerz, Goła klata, Tarcza wiary) + premie (Obłęd, Obsługa pancerza, Kuloodporność, Trening w zbroi, Roszada, Tańczący z siekierkami, Zasłona, ochraniacze) | ✅ | `config/tt-rules.mjs`, `actors/tt.mjs` — dymek z rozkładem i „nie liczy się”; ochraniacze to pancerz w warunkach zdolności (autor systemu); bez ręcznej TT postaci (D17) — `PLAN_tt.md` |
| | Rzut ataku oddzielony od rzutu obrażeń; reakcje po trafieniu (Inteligentna obrona, Unik łowcy, Empiryk, Bullet time, Parowanie, Parowanie tarczą, Koci odskok, Krytyczna ochrona hełmu; reakcje BN z Bestiariusza) | ✅ | `combat/trafienie.mjs` (jeden rozstrzygacz, werdykt na karcie ataku), `combat/obrona.mjs` (okno „Reakcje celu”); obrażenia rzuca atakujący, nakłada MG tacką — `PLAN_tt.md` |
| | Pechowa jedynka: zacięcie, degradacja broni białej | ✅ | `weapons/jams.mjs`, `melee-degradation.mjs` |
| | Stopień Zranienia, Ostatnia akcja, Nokautowanie, stany | ✅ | `combat/zranienie.mjs`, `knockout.mjs`, `config/conditions.mjs`. Stany atakującego i celu w Teście Ataku i automatyczne TK ≤ 1,5 m — silnik okoliczności ataku (`config/okolicznosci-ataku.mjs`, `combat/okolicznosci.mjs`, M1 E3); Nieprzytomność z 0 PW kończy się przy leczeniu (E1) |
| | Neutralizacja Stopnia Zranienia (Regeneracja, Pomoc medyczna), kalendarzyk zdrowia | ✅ | `actors/rekonwalescencja.mjs`, `config/rekonwalescencja-rules.mjs` — jedna droga na każdy DO (Gojenie / Pomoc medyczna / samoleczenie WKK) w oknie Długiego odpoczynku, karta RO dla właściciela, przerzut przelicza werdykt; kalendarzyk z panelu Stan. Wyczerpanie: reguły zdejmowania, kolejność DO, uporczywe w ramce — `PLAN_m1_walka.md` E5–E6, e2e `rekonwalescencja` (NOE i WKK), `docs/Umieranie-i-zdrowie.md` |
| | Rzuty przeciw śmierci przy obrażeniach na 0 PW, Olbrzymie obrażenia (2× maks. PW), stabilizacja | ✅ | `combat/umieranie.mjs`, `config/umieranie-rules.mjs`, `items/staza.mjs` — porażki przy 0 PW (wręcz: 2), czysta k20, karty „Umiera” / „Śmierć” (potwierdza MG) / „BN pada”, stabilizacja (Medycyna, mały medyk, staza, trzy sukcesy), 1 PW po 1k8 h na zegarze świata, DO przy 0 PW odmówiony — `PLAN_m1_walka.md` E1–E2, e2e `umieranie`. Istoty Bestiariusza ze STOPNIEM ZRANIENIA i towarzysze-istoty umierają jak BG (s. 205, M3); maszyny na 0 PW — Wyłączone (drony) |
| | Akcja Bieganie; Utrudnienie w zwarciu i na zasięgu dalekim | ✅ | silnik okoliczności ataku (M1 E3–E4): domyślne Ułatwienie/Utrudnienie w oknie rzutu, jedna grupa plakietek z dymkiem; Bieganie i Unikanie — statusy z HUD żetonu i z panelu Stan w walce, zdejmowane na początku następnej tury. Przyspieszenie i Bieganie liczą się w budżecie ruchu M8 (wiersz „Ruch w turze”) |
| | Manewry wręcz: Odepchnięcie, Pochwycenie, Wytrącenie | ✅ | `combat/melee-maneuvers.mjs` (Wytrącenie: przedmiot z ręki ląduje u stóp celu; Pochwycenie zajmuje rękę) |
| | Broń palna jedną ręką, oburęczna/dwuręczna, atak drugą ręką; upuszczanie i podnoszenie [I] | ✅ | `combat/grip.mjs`, `actors/ground-items.mjs` — domyślne w oknie, pigułki na karcie |
| Eksploracja | Światło, pole widzenia 220°, noktowizja/termowizja, latarki, flary | ✅ | `items/light-sources.mjs`, `vision-sources.mjs`, `gogle.mjs`, `config/fov.mjs` |
| | Podróż: tempo, biomy, trudny teren, porządek marszu | ✅ | `actors/party-travel.mjs`, `config/podroz-data.mjs` |
| | Gambling: dostępność, ceny regionalne, punkty handlowe, zamówienie specjalne, stół wymiany, przeróbki | ✅ | `postoj/handel.mjs`, `handlarz.mjs`, `wymiana.mjs`, `stol-wymiany.mjs`, `zamowienie.mjs`, `config/handel-*.mjs`; portfel ukryty (barter), waluty lokalne, limit transakcji z RO; `docs/Handel-i-postoj.md` (M5) |
| Postój | Odpoczynki 4 h / 24 h, zakłócenie (notatka), czyszczenie broni, gotowanie, polowanie; produkcja i naprawa (KO 1 h, DO 10 h) | ✅ | `config/rest.mjs`, `actors/party-supplies.mjs`, `actors/rest-activities.mjs` (sekcja „Zajęcia”), §1.7 |
| | Sen (doba bez snu) | ✅ | `actors/zagrozenia.mjs` — narzędzie MG „Zagrożenia” w kontrolkach żetonów: RO na Kondycję ST 20 dla zaznaczonych, porażka — Bezsenność (M1 E7, e2e `zagrozenia`) |
| | Doba postoju: sen, koszt utrzymania, Praca, Trening/Nauka, Budowa bazy, Rozrywka, Plotki, Hazard, Za garść gambli, szukanie towarzysza; rachunek; przeskok narracyjny | ✅ | `postoj/doba.mjs`, `doba-okno.mjs`, `zajecia.mjs`, `przeskok.mjs`, `config/postoj-rules.mjs`; gracz proponuje szkic, MG zatwierdza drużynę; WKK: sen, jakość wody, Bogate życie (M5) |
| Tworzenie postaci | Poziomy, PD, PW/KW, wieloklasowość, karta | ✅ | `actors/pd-panel.mjs`, `pw.mjs`, `class-rules.mjs`, `sheet-shell.mjs` |
| | Tworzenie postaci zgodne z NOE (s. 48–59): okno kroków, limit 18, Pochodzenie, Sztuczka albo gamble, sprzęt początkowy, wygląd i wiek, choroba i fobia | 🟡 | [PLAN_tworzenie_postaci.md](PLAN_tworzenie_postaci.md) (K11). E0–E8 gotowe, pregeni przebudowani, jedno okno od początku do końca (D31): zasady `config/tworzenie-rules.mjs`, wymagania Sztuczek `config/wymagania.mjs` (na postaci, w awansie i przy drugiej klasie: `actors/wymagania-postaci.mjs`), zestawy `config/zestawy-data.mjs`, tabele tworzenia; okno `actors/tworzenie-postaci.mjs` z krokami Klasa, Cechy (`tworzenie-cechy.mjs`, limit 18), Pochodzenie (`tworzenie-pochodzenie.mjs`) Sztuczka albo gamble (`tworzenie-sztuczka.mjs`), Sprzęt (`tworzenie-sprzet.mjs`, sklep `config/sklep-startowy.mjs`), Wygląd i wiek (`tworzenie-wyglad.mjs`), Choroba i fobia (`tworzenie-choroba.mjs`) i Podsumowanie z [Zatwierdź] i startem na wyższym poziomie (`tworzenie-podsumowanie.mjs`), pigułkami i narzędziem MG „Nowa postać”; PW z Kolorem; plecak-paczka na Plecach (E4b); [Losowa postać] (`tworzenie-losowa.mjs`); Cechy: Szablon | Przydział ręczny (D32, D33); cofnięcie klasy to nie obrażenia (D34); koniec tworzenia — karta (D35); sklep: korekta budżetu, „Poza budżetem”, podgląd przedmiotu (D36–D38), także plecaka i zestawu (B); Rzuty Obronne klasy po imieniu; krok 7: jedno pole Cechy, dobrowolny rzut wiąże (D3); wybory dnd5e w treści kroku, stopka [Wstecz]/[Dalej], pytania w oknie (`tworzenie-pytanie.mjs`); pregeni do RAW — czeka na przegląd MG |
| | Udźwig (dwa progi), przedmioty podręczne (3 sloty) | ✅ | `config/encumbrance-config.mjs`, `actors/udzwig-*.mjs`, `handy-items.mjs`, `handy-belt.mjs` |
| | **Lalka** (dla graczy: Oporządzenie): dwie ręce, 4 + 3 egzemplarze broni pod ręką, pas, noszone (pancerz, hełm, ochraniacze, Głowa/Twarz/Ramię/Strój); dobywanie, chwyt, koszty ruchów | ✅ | `actors/doll*.mjs`, `combat/grip.mjs`, `PLAN_paper_doll.md`. Migracja D9 zastosowana, przekaźnik sprawdzony z klientem gracza, paczki przebudowane, grafika zaakceptowana. Zostały ikony „śmieci sprzedawcy" (partia 42) |
| Pochodzenie | 12 Pochodzeń + 36 zdolności (dane) | ✅ | paczki `pochodzenia`, `zdolnosci-pochodzenia` |
| | Automatyka zdolności | 🟡 | 35/36 — 21 pełnych, 14 częściowych (`game.neuroshima.pochodzenia.report()`); M7 i dogrywka, `docs/Zdolnosci.md` |
| Klasy | 6 klas, 18 profesji, 133 zdolności (dane, awans, PW) | ✅ | paczki `klasy`, `profesje`, `zdolnosci-klasowe` |
| | Biegłości profesji i klas: umiejętności, zestawy, instrumenty, broń, wieloklasowość (s. 69–101) | ✅ | awanse `Trait` w paczkach (`dev/packs/build-packs.mjs`, `validate-packs`), ostrzeżenie po awansie i audyt postaci — `actors/bieglosci.mjs` (M6 E1, e2e `postac`); przegląd istniejących BG — `HANDOFF_bieglosci_retro.md` |
| | Automatyka zdolności | 🟡 | 103/133 — 48 pełnych, 55 częściowych (`game.neuroshima.zdolnosci.report()`, `config/class-features-coverage.mjs`); reszta — fabuła albo warstwa ruchu (handoff). M7, `docs/Zdolnosci.md` |
| | Towarzysze (Partner, Oswajanie zwierząt, Prawa ręka) i drony | ✅ | `actors/towarzysze*.mjs`, `combat/towarzysze-walka.mjs`, `actors/drony*.mjs`, `items/kontroler.mjs`, paczka `towarzysze`; `PLAN_m3_towarzysze.md`, `docs/Towarzysze-i-drony.md`. Wartości z właściciela, tura po nim i Komenda, umieranie jak BG; drony z produkcji, kontrolery, tryb zdalny z kamerą i OSD, zasilanie, awarie, naprawy, wrak; Emiter EMP. Szukanie nowego towarzysza — zajęcie doby postoju (M5) |
| Sztuczki | 53 Sztuczki (dane) | ✅ | paczka `sztuczki` |
| | Automatyka | 🟡 | 53/53 — 34 pełne, 19 częściowych (`game.neuroshima.sztuczki.report()`); Rozwój Cechy i biegłości — awanse przy wyborze; sam ASI nie daje plakietki „pełne” (`validate-packs`). M7 |
| Choroby i fobie | Choroby przewlekłe i popularne, fobie, leki, Zachód słońca | ✅ | 22/24 stanów egzekwowanych, `actors/health-panel.mjs`, `disease-effects.mjs` |
| Ekwipunek | Broń, kalibry, magazynki symulacyjne, tryby ognia, granaty, miny i ładunki, ulepszenia | ✅ | `weapons/*`, `actors/grenade-inventory.mjs`, `placed-charges.mjs` |
| | Właściwości broni | ✅ | `dluga`, `ciezka`, `jednorazowa` — `weapons/wlasciwosci.mjs`, wiersze silnika okoliczności (M6 E2); `ppanc`/`przebijająca` — `combat/armour-piercing.mjs`; `burząca`/`karczująca` na obiektach i pojazdach — `scenes/obiekty.mjs`; `PLAN_weapon_properties.md` |
| | Pancerze, hełmy, tarcze | 🟡 | `actors/armor-rules.mjs` (próg, odporność kinetyczna, kary); TT z pancerza — silnik TT; Parowanie tarczą i Krytyczna ochrona hełmu — okno „Reakcje celu” (`combat/obrona.mjs`); Cios i Osłona tarczą, szczelność ręcznie; wytrzymałość pancerzy — ustawienie świata (`production/naprawa.mjs`) |
| | Leki i używki, narzędzia, elektronika, różności | 🟡 | 35 pozycji chemii, 22 zestawy, latarka/gogle/detonator/kwas/kolczatki; Fanty (51, folder w `sprzet`) z aktywnością dającą Fuksa (M5); część Różności tylko jako przedmioty bez akcji |
| | **Produkcja przedmiotów**, schematy, elaboracja amunicji, naprawianie | ✅ | `production/*`, zakładka Produkcja, paczka `schematy`; `PLAN_produkcja.md`, `docs/Produkcja.md`. Nieograne przy stole; drony — aktor i uchwyt (M3); pojazdy to karta dla MG — M4 |
| Teczka MG | Szabrowanie (komplikacja w ukryciu, losowe przedmioty), bebeszenie, rozbiórka; paczka `tabele` | ✅ | `postoj/szabrowanie.mjs`, `bebeszenie.mjs`, `rozbiorka.mjs`, `config/szabrowanie-data.mjs`, `bebeszenie-data.mjs`, `dev/packs/tabele.mjs` (26 RollTable); `docs/Wyprawy.md` (M5) |
| | Kolory Neuroshimy (Rdza, Rtęć, Stal, Chrom) | ❌ | po becie; WKK to osobna nakładka (`scripts/wkk/`) |
| Notatnik łowcy | Bestiariusz, SP, próg obrażeń, awarie maszyn, amunicja BN, autodestrukcja | ✅ | 51 istot, 100/260 zdolności zautomatyzowane (autodestrukcja 8 maszyn — odliczanie, wybuch, wrak: `combat/autodestrukcja.mjs`, M5), 46 istot z własnym żetonem, 6 na żetonach pożyczonych z dnd5e (`tokens/aliases.json`). Awarie maszyn: rzut z pominięciem niepasujących pozycji i [Zastosuj] dla MG (`combat/maszyny.mjs`, M3) |
| Zasady szczegółowe | Upojenie, Skażenie, Spadanie, Podpalenie, Krwawienie, Niedożywienie, Odwodnienie | ✅ | §1.5b, §4.1b–c, `combat/podpalenie.mjs`, `party-supplies.mjs` |
| | Uduszenie, Przemarznięcie | ✅ | `actors/zagrozenia.mjs` — to samo narzędzie MG: mróz (ST z temperatury co godzinę; ciepło ubrany, śpiwór, koc), Uduszenie (faza na statusie, koniec tury w walce, karta RO przy obrażeniach, „Złap oddech” w panelu Stan); „W cieple” w oknie DO — `PLAN_m1_walka.md` E7 |
| | Próg obrażeń, pochwycenie, wytrącenie, udźwig, typy obrażeń | ✅ | |
| | Niszczenie obiektów | 🟡 | `scenes/obiekty.mjs` (M6 E4, e2e `obiekt`): MG ufizycznia to, co gracze chcą zniszczyć (P8 — nie każdy obiekt sceny); materiał przegród z eksportu — `PLAN_1_0.md` |
| | Broń improwizowana (reguła ogólna), Łyżeczka | ✅ | `actors/improwizacja.mjs` (M6 E3, e2e `improwizacja`); typ obrażeń wybiera gracz w oknie, „działa jak…” — MG |
| | Latanie | ✅ | `actors/latanie.mjs` (M6 E5, e2e `latanie`) |
| | Pływanie, walka pod wodą, wspinaczka | 🟡 | `scenes/woda.mjs`, `wspinaczka.mjs` (M6 E6, e2e `woda`), `docs/Ruch-i-teren.md`; w walce karty same, poza walką na żądanie MG (U15); Regiony wody z eksportu map — `TODO.md` repo map, dziś MG rysuje je ręcznie |
| | Walka na wierzchowcu | ✅ | M4 część 3 (`PLAN_m4_pojazdy.md` §6.3, W0–W5): koń z Bestiariusza to nośnik jak pojazd — jeździec widoczny w siodle (`pojazdy/stan.mjs`, `jadacy.mjs`), Inicjatywa jeźdźca przez kotwicę tury (`combat/kotwica-tury.mjs`), akcje wierzchowca w palecie (`pojazdy/paleta.mjs`), utrzymanie się w siodle i atak z grzbietu (`jadacy.mjs`, `jazda.mjs`), Jeździec, Rodeo i Zawsze w siodle (`pojazdy/jezdziec.mjs`); stanowisko Poligonu Stajnia; e2e `wierzchowiec`. żetony koni z góry z siodłem na dwoje (2026-10-31); pościg konny — po becie (W-P1) |
| | Ruch w turze i ekonomia akcji (M8) | ✅ | Ledger walczącego: wspólne A/B/R/I, granty (Zryw, Szybkie ręce), zakazy (rany, Obezwładnienie, zmęczenie po Berserku), ruch z natywnej historii z Undo, Przyspieszenie/Bieganie/Unikanie/Odstąpienie/Padnij/Powstań z karty, ruch w Reakcji, linijka z budżetem, korekty — `config/ekonomia-data.mjs`, `combat/ekonomia*.mjs`, `actors/ekonomia-karta.mjs`, `actors/actions.mjs`. skok NOE (karta, Region, ruch „Skok”, lądowanie, Skok Gladiatora — `combat/skok.mjs`, `config/skok-data.mjs`), Pomaganie, Wyczekanie i Reakcja (`combat/pomaganie.mjs`, `actors/actions.mjs`), Atakowanie ze slotami i „Sposób ataku” (`combat/atakowanie.mjs`), panel gotowości z zegarem (`combat/gotowosc.mjs`), szablony paska i palety Ruch/Więcej (`actors/pasek-szablony.mjs`). E0–E9 — `PLAN_m8_ruch_i_ekonomia_akcji.md` §13; macierz odbioru 42/46 automatycznie, 4 częściowo (reszta — Poligon `ruch`) |
| | Skakanie | ✅ | `combat/skok.mjs`, `config/skok-data.mjs` (M8 E3): kalkulator NOE (w dal, wzwyż, rozbieg, Skoczek, Gladiator, stały skok istot), natywny ruch „Skok” z ostrzeżeniem zasięgu, lądowanie na trudnym terenie, Skok Gladiatora; Region `skok` na tym samym kalkulatorze; `docs/Ruch-i-teren.md` |
| Pojazdy i pościgi | 14 podwozi, plansza pościgu, przyciąganie i recentrowanie, trzy motywy, kierunek pojazdów, kołysanie | ✅ | `config/vehicles-data.mjs`, `scenes/poscig*.mjs`; Nevada i Ruiny Ameryki: strumieniowane katalogi po cztery drogi, cztery krajobrazy i 20 elementów pierwszego planu, nieprzezroczyste sylwetki pobocza, kamera 45°, wejście przepuszczane; domyślne tempo 2; obrót dokumentu w pasie, animacja siatki graficznej per użytkownik zależna od rozmiaru grafiki; `docs/Poscigi.md` |
| | Pojazdy poza pościgiem (M4 część 1): katalog 14 pojazdów, karta, wsiadanie i miejsca, jadący na mapie z kropkami i prześwietleniem, obrys prostokątny, silnik (dym, drgania, światła, kluczyki, na krótko), jazda w walce (tura kierowcy, skręty, teren, potrącenia, bezruch), awarie k20 z zegarami i naprawami (dym awarii 5 — Region i Oślepienie zakrytych), wrak i wybuch baku, broń montowana (ręce w lalce), paleta kierowcy (akcje cech, bieg wsteczny), Wojownik autostrady; jadący rysowany jak na mapie, skala grafiki istot (ustawienie świata, f = 0,8) i pojazdy ×1,1 | ✅ | `scripts/pojazdy/*`, `scenes/skala-istot.mjs`, paczka `pojazdy`, `PLAN_m4_pojazdy.md` §11; stanowisko Poligonu Garaż; e2e `pojazd`, `pojazd-paleta`, `pojazd-prezentacja`, `garaz-grafika`. Grafika gotowa; 7 dźwięków do dostawy (MISSING §P) |
| | Manewry pościgu, Test Pościgu, komplikacje k20, ataki i wypadanie na planszy | ✅ | M4 część 2 (`PLAN_m4_pojazdy.md` §6.2.5, P5–P6): tura pościgu z budżetem w znacznikach i zapasem, karta Testu Pościgu, komplikacje k20 z [Zastosuj], atak na kierowcę, RO pojazdu ze Slalomem, wręcz na znaczniku, dryf drogi, Za kierowcą, koniec pościgu i meta (`scenes/poscig-tura.mjs`, `poscig-zasady.mjs`), manewry w palecie kierowcy (`pojazdy/paleta.mjs`); stanowisko Poligonu Pościg (Start–meta); e2e `poscig-p5` |

## Files

| Plik | Rola |
|------|------|
| `module.json` | Manifest modułu |
| `scripts/main.mjs` | Entry point — hooki init/i18nInit/ready |
| `scripts/config/skills.mjs` | 18 skilli Neuroshimy |
| `scripts/config/tools.mjs` | 22 zestawy narzędzi + 12 instrumentów (kategorie dnd5e, przedmioty bazowe w `narzedzia` — id literałami) |
| `scripts/config/damage-types.mjs` | 11 typów obrażeń + leczenie |
| `scripts/config/terminology.mjs` | Polskie cechy, waluta, jednostki |
| `scripts/config/spellcasting.mjs` | Usunięcie spellcastingu |
| `scripts/config/localization.mjs` | Fallback i18n (weryfikacja + ręczny fetch) |
| `lang/pl.json` | 617 tłumaczeń (zagnieżdżone JSON; policzone 2026-09-26) |
| `scripts/config/conditions.mjs` | Stany — 14 z TABELI STANÓW + 9 zagrożeń + 5 znaczników + 3 stopniowane; usunięcie stanów fantasy |
| `scripts/config/levelled-conditions-data.mjs` | Tabele Upojenia (4 stopnie) i Skażenia (4 poziomy, ST) |
| `scripts/actors/levelled-conditions.mjs` | Egzekwowanie Upojenia/Skażenia + rejestr HUD dla stanów stopniowanych (też Zranienie) |
| `icons/statuses/ASSETS.md` | Specyfikacja ikon dla 2 stanów bez odpowiednika w dnd5e |
| `scripts/config/exhaustion.mjs` | Wyczerpanie — źródła, jedyny lejek zapisu (poziom z `_source`), zdejmowanie DO wg reguł (U10/U14), dodatkowe wyjścia, pipki toru (`pipkiWyczerpania`) |
| `scripts/config/rest.mjs` | Odpoczynki (4h KO / 24h DO) |
| `scripts/actors/abilities.mjs` | Most: stare klucze zdolności -> realne przedmioty z packów |
| `scripts/config/diseases-data.mjs` | 8 chorób przewlekłych (k8) + 4 popularne — tekst stanów wg RAW |
| `scripts/config/phobias-data.mjs` | 8 fobii (k8) — Efekt + Przełamanie wg RAW |
| `scripts/config/chemia-data.mjs` | 35 pozycji chemii: leki, narkotyki, używki, materiały pirotechniczne — dane, Active Effects, activities |
| `scripts/items/chemia.mjs` | Egzekwowanie chemii: leczenie, dawki dzienne, szał, efekty odroczone, karty czatu |
| `scripts/config/magazines-data.mjs` | Katalog pojemników na naboje (31): magazynki per model, taśmy, kołczany, szybkoładowarki |
| `scripts/weapons/magazine-model.mjs` | Model danych magazynków: kolejka naboi, komora, `consumeRounds()` — jedyne lejko |
| `scripts/weapons/npc-ammo.mjs` | Budżet amunicji NPC („Szybkie palce" zeruje licznik użyć) |
| `scripts/actors/handy-items.mjs` | Przedmioty podręczne — trzy sloty RAW, wspólne dla magazynków/granatów/leków; zapis przez lejek lalki (`belt.N`) |
| `scripts/actors/doll-model.mjs` | Lalka — czysty model: sloty, rodziny, `resolve()` (zamiany, wypieranie, pytania), koszty ruchów, chwyt, zużycie |
| `scripts/actors/doll.mjs` | Lalka — warstwa Foundry: lejek `place`/`takeOff`/`drop`, `equipped` = aktywny, przechwyty, bramka użycia, migracja |
| `scripts/actors/doll-panel.mjs` | Lalka — panel przy karcie (bezramkowa ApplicationV2), manekin, gesty, FLIP, „Na ziemi obok" |
| `scripts/actors/doll-rows.mjs` | Lalka — wskaźnik miejsca w wierszu Ekwipunku zamiast przełącznika „założony" |
| `scripts/actors/ground-items.mjs` | Przedmioty na ziemi — Kafelki z danymi przedmiotu, przekaźnik MG, podnoszenie, BN upuszczają broń przy 0 PW |
| `scripts/migration/migrate-magazynki.mjs` | Migracja broni palnej postaci na magazynki symulacyjne + sweep kontrolny |
| `scripts/config/sztuczki-data.mjs` | 53 Sztuczki + rejestr tego, co system faktycznie automatyzuje |
| `scripts/config/pochodzenia-data.mjs` | 12 Pochodzeń jako `background` (pack `pochodzenia`) + 36 zdolności (pack `zdolnosci-pochodzenia`) + rejestr automatyki |
| `scripts/migration/migrate-pochodzenia.mjs` | Wstawienie Pochodzenia w slot `background` postaci z Roll20 (cofa +1/+1 wliczone ręcznie) |
| `scripts/migration/resync-class-features.mjs` | Dosyłanie mechaniki zdolności klasowych z paczki do kopii na kartach (aktywności, użycia, flagi, plakietka) — `game.neuroshima.zdolnosci.resync()` |
| `scripts/config/coverage-ledger.mjs` | Wspólna fabryka rejestru automatyki (`status`/`html`/`coverage`/`report`) dla Sztuczek i Pochodzeń |
| `scripts/config/class-features-coverage.mjs` | Rejestr automatyki 133 zdolności klasowych i profesji (B5) — czyta `auto`/`manual` z danych, `game.neuroshima.zdolnosci` |
| `scripts/config/tt-rules.mjs` | Silnik TT (czysty): metody, limit Treningu w zbroi, premie, `computeTT` z odrzuconymi źródłami i powodami (PLAN_tt) |
| `scripts/actors/tt.mjs` | TT na karcie: migawka z lalki, dane pochodne (`ac.neuroshima`), dymek, okno TT, efekty do początku tury właściciela, porządki po starych efektach; bez ręcznej TT postaci — strażnik, czyszczenie przy starcie, szept MG (D17) — `game.neuroshima.tt` |
| `scripts/config/defense-rules.mjs` | Rozstrzygacz trafienia `resolveHit`, katalog reakcji `DEFENSE_REACTIONS`, stany przycisków `reactionState` (czyste) |
| `scripts/combat/trafienie.mjs` | `ttAgainst`, werdykt stemplowany na karcie ataku, tacka celów; odczyt werdyktu dla dźwięków, smugacza, Dozownika, olejku |
| `scripts/combat/obrona.mjs` | Okno „Reakcje celu”: przyciski per widz, prośba gracza → MG, efekty reakcji, ⏳, „Ustaw cel”, Krytyczna ochrona hełmu, reakcje BN — `game.neuroshima.obrona` |
| `scripts/migration/oznacz-reakcje-bn.mjs` | Sucha próba / oznaczenie Reakcji ręcznych BN aktywnością „Reakcja” — `api.migration.oznaczReakcjeBN()` |
| `scripts/wkk/config/dziurawy-helm.mjs` | WKK: „Dziurawy hełm” po Krytycznej ochronie (gospodarz `combat/obrona.mjs`) |
| `scripts/actors/health-panel.mjs` | Panel Choroby/Fobie (Biografia), pasek w sidebarze, dawki, Przełamanie, Zachód słońca |
| `scripts/config/disease-effects.mjs` | Mechanika stanów chorób — zmiany AE, ataki, sytuacyjne, szał, krwawienie, mnożnik upadku |
| `scripts/actors/disease-effects.mjs` | Egzekwowanie: sync Active Effects, Utrudnienie do ataków, przycisk Szału |
| `scripts/combat/bleeding.mjs` | Krwawienie (Hemofilia) — wyzwalacz, RO na koniec tury, trzy drogi zatrzymania |
| `scripts/combat/falling.mjs` | Spadanie [ZAGROŻENIE] — 1k6/1,5 m, Powalenie, upadek do cieczy, mnożnik Osteoporozy |
| `scripts/actors/latanie.mjs` | Latanie (s. 253, M6 E5): lotnik spada przy Nieprzytomności i Szybkości 0, Powalony opada bez karty, samo Obezwładnienie nie strąca — opakowania `_isFalling`/`plummet` dnd5e; `szybkoscPrzedStanami` |
| `scripts/actors/fuks-pips.mjs` | Trzy piki Fuksa w nagłówku karty (zastępują gwiazdkę Inspiration) |
| ~~`scripts/migration/migrate-health.mjs`~~ | Migracja Chorób/Fobii/Fuksów z pól tekstowych na flagi — **usunięta** (`62dfd4c`, dane graczy poza publicznym repo); wykonana, opis w §4.3 |
| `scripts/combat/zranienie.mjs` | Stopień Zranienia (wound levels 0–4); zejście z Krytycznego zdejmuje Wyczerpanie ze Zranienia (RAI) |
| `scripts/config/umieranie-rules.mjs` | Umieranie i zagrożenia — czyste zasady: porażki przy 0 PW, Olbrzymie obrażenia, Rzut Przeciw Śmierci, stan maszyny, oddech po turze, plan mrozu, sen (M1) |
| `scripts/combat/umieranie.mjs` | Umieranie i stabilizacja — maszyna stanów, lejek zapisu, karty „Umiera” / „Śmierć” / „BN pada”, 1 PW po 1k8 h na zegarze świata |
| `scripts/config/towarzysze-rules.mjs` | Towarzysze i drony — czyste zasady (M3): wartości pochodne ze wzorów, kupowanie 24 pkt, kolejność w walce, zakres aktywacji drona, Tabela awarii z pomijaniem, naprawy, sygnał i RSSI, upadek, zasilanie, TT celu EMP |
| `scripts/config/towarzysze-data.mjs` | Rodzaje towarzyszy, statblocki, kontrolery — **GENEROWANE** (`dev/classes/gen_companions.py`) |
| `scripts/config/osd.mjs` | OSD kamery drona — czysty układ napisów (czcionka MAX7456) |
| `scripts/actors/towarzysze.mjs` | Towarzysz powiązany z właścicielem: flaga, roll data `@wlasciciel`/`@tworca`/`@operator`, wartości na żywo |
| `scripts/actors/towarzysze-karta.mjs` | Pasek towarzyszy na karcie właściciela, plakietka towarzysza, drużyna |
| `scripts/actors/towarzysze-tworzenie.mjs` | Narzędzie MG „Nowy towarzysz”, kreator ludzkiego towarzysza, poziomy za właścicielem, [Odłącz] |
| `scripts/combat/towarzysze-walka.mjs` | Grupa inicjatywy z właścicielem, Komenda, tura bez Komendy (Unikanie) |
| `scripts/actors/drony.mjs` | Dron: aktor ze stemplem twórcy i uchwyt (Rozłóż/Złóż, bez klonów), przekaźnik MG, nadania własności, wrak |
| `scripts/actors/drony-sterowanie.mjs` | Komenda [B] / Steruj [A] / Reaguj [R] / Przejmij z Kontrolera, zatrzask, plakietki |
| `scripts/actors/drony-zdalne.mjs` | Tryb zdalny: sygnał, sesja operatora, wyjścia, bramka wizji, Esc, pole sceny „Pod ziemią” |
| `scripts/actors/drony-obraz.mjs` | Tryb wizji „Kamera drona” i analogowy kanał FPV (filtr ekranu) |
| `scripts/actors/drony-osd.mjs` | OSD kamery drona (atlas czcionki Betaflight z `fonts/osd/`) |
| `scripts/actors/drony-bron.mjs` | Broń zamontowana na dronie: formuły z twórcy i operatora |
| `scripts/actors/drony-stan.mjs` | Zasilanie drona na zegarze świata, Włóż akumulator, agregat, upadek latającego |
| `scripts/actors/drony-naprawa.mjs` | Naprawa PW (RAW) i awarii (NOE: karta MG; WKK: części wg tabeli), zajęcie Postoju |
| `scripts/items/kontroler.mjs` | Kontrolery zdalnego sterowania (fabryczny, domowy) — dane przedmiotu i aktywności |
| `scripts/combat/maszyny.mjs` | Stan Wyłączony z przyczynami, Tabela awarii maszyn: [Zastosuj], awarie trwałe i ich naprawa |
| `scripts/combat/czas-efektu.mjs` | Pełne `start` efektu przestawione na innego uczestnika walki (v14) |
| `scripts/weapons/emiter-emp.mjs` | Emiter EMP: biegłość ze zdolności, TT celu-maszyny (D27), ×0 na istoty żywe, Naładuj (230 V) |
| `scripts/migration/migrate-towarzysze.mjs` | Migracja ręcznie zrobionego ludzkiego towarzysza (próba na sucho, kopia) |
| `fonts/osd/` | Czcionka OSD Betaflight — osobny zasób GPL-3 (`.mcm`, licencja, nota, atlas z `dev/osd/gen_osd_font.py`) |
| `scripts/items/staza.mjs` | Staza — przedmiot z kompendium `sprzet`, stabilizacja przez lejek umierania |
| `scripts/config/okolicznosci-ataku.mjs` | Okoliczności Testu Ataku — czysty silnik: tabela źródeł RAW, tryb rzutu, automatyczne TK ≤ 1,5 m |
| `scripts/combat/okolicznosci.mjs` | Okoliczności Testu Ataku — migawka sceny, jeden hak `dnd5e.preRollAttack`, plakietki na karcie, rejestr źródeł spoza RAW |
| `scripts/actors/actions.mjs` | Znaczniki „Reakcja zużyta” / „Akcja bonusowa zużyta”, lejek `zadeklaruj`, `dodatkowa` (Zryw) — M7 §3.0.1 |
| `scripts/combat/po-rzucie.mjs` | Rejestr modyfikacji po rzucie (Fuks, Forsowanie, zdolności), łańcuch kart, hak `neuroshima.rollModified` — M7 §3.0.2 |
| `scripts/combat/ulatwienia-testow.mjs` | Rejestr Ułatwień w testach i RO z warunkiem (walka, źródło RO, „stół”) — M7 §3.0.3 |
| `scripts/config/zdolnosci-efekty.mjs` | Zdolności jako dane: Efekty Aktywne, awanse `Trait`, wiersze rejestru Ułatwień — M7 E3 |
| `scripts/combat/zdolnosci-po-rzucie.mjs` | Zdolności po rzucie (Motywacja, Szczęście, Spieprzysz to!, Łeb jak sklep, Amen, Twardość, Fart…) — M7 E1 |
| `scripts/combat/zdolnosci-wsparcie.mjs` | Wsparcie sojusznika (Dobra rada, Łaska boża, Let's rock, Odważny, Kolejka, Kakofonia) — M7 E2 |
| `scripts/combat/zdolnosci-walka.mjs` | Premie i Ułatwienia w ataku ze zdolności (Mój wróg, Rzeźnik, Dwóch na jednego, Zasadzka…) — M7 E4 |
| `scripts/combat/zdolnosci-akcje.mjs` | Akcje bonusowe i dodatkowe ataki (Ulubiona broń, Promocja, Celowanie, Słaby punkt, Strzelec) — M7 E4 |
| `scripts/combat/zdolnosci-trafienie.mjs` | Przyciski pod trafieniem (Bolesny i Podstępny atak, Mój bóg kule nosi, Skuteczny cios) — M7 E5 |
| `scripts/combat/przycelowanie.mjs` | Przycelowanie: „Celuję w…” w oknie ataku, TT części, skutek pod trafieniem — M7 E6 |
| `scripts/combat/zdolnosci-karty.mjs` | Karty MG (Zryw, Kłusownik, Wierzę, Bez tajemnic, Coś mi tu śmierdzi, Łapiduch) — M7 E7; zasady `config/zdolnosci-karty-rules.mjs` |
| `scripts/actors/podaj-dawke.mjs` | Podanie leku innej postaci: „Podaj” na liście Leków, okno pacjenta (Przyjmij/Odmów), wykonanie u MG; Pan Plaster — pół dawki (D18) |
| `scripts/config/dawki-rules.mjs` | Ułamek dawki leku (napoczęta połowa na przedmiocie), lista pacjentów leku — czyste funkcje |
| `scripts/combat/sztuczki-ataki.mjs` | Sztuczki z atakami i przyciskami: Karateka (SIŁ albo ZRC), zapowiedziany atak (Nożownik, Celowanie), Barbarka (Z baśki, Wyjaśnić ci?), Zajebista gadka, Benzyna zamiast krwi |
| `scripts/config/sztuczki-ataki.mjs` | Ich czyste zasady: noże (D19), łuki i kusze, rozmiar i ST Powalenia, sporny test, zapowiedź, Grigorij |
| `scripts/combat/sztuczki-walka.mjs` | Dogrywka Sztuczek 8c: Wrestler (Chwyt zapaśnika, Duszenie), Ławnik (Rozbijanie czaszek, Przygniecenie), Młynek, Pewny strzał, Fechmistrz (wybór, zajęcie odpoczynku), krok awansu Patrioty |
| `scripts/config/sztuczki-walka.mjs` | Ich czyste zasady: Immunitet (co zatrzymuje), zasięg Szturmowca, Grenadier ×2, ciężki przedmiot Ławnika, ST z SIŁ, trening Fechmistrza (RAW i WKK) |
| `scripts/wkk/config/fechmistrz-kobalt.mjs` | WKK zasada 44: 30 h treningu na zmianę broni Fechmistrza |
| `scripts/config/krwawienia-data.mjs` | Krwawienia jako osobne efekty — dane (`docs/Krwawienia.md`); silnik `combat/bleeding.mjs` |
| `scripts/combat/sygnal-naruszenia.mjs` | Sygnał naruszenia „oznaczać, nie zakazywać”: szept do MG i właścicieli z powodami + dźwięk porażki (M6 D1, D11; M7) |
| `scripts/config/rekonwalescencja-rules.mjs` | Powrót do zdrowia — czyste zasady: reguły zdejmowania Wyczerpania (NOE/RAI/WKK), kolejność DO, widok pipek, licznik Regeneracji, szansa RO, prognoza kalendarzyka |
| `scripts/actors/rekonwalescencja.mjs` | Neutralizacja Stopnia Zranienia po DO (Gojenie, Pomoc medyczna, samoleczenie WKK), sekcja w oknie DO, karty RO, przekaźnik ładunku, kalendarzyk zdrowia |
| `scripts/migration/migrate-dni-swiata.mjs` | Jednorazowo: dni chorób, dawek i limitów chemii ze starego licznika `dayCounter` na dzień kalendarza świata; blokada odpoczynku → doba gry |
| `scripts/actors/zagrozenia.mjs` | Zagrożenia: Przemarznięcie, doba bez snu, Uduszenie — narzędzie MG, faza oddechu, karty RO, wiersz w panelu Stan |
| `scripts/config/woda-rules.mjs` | Woda i wspinaczka — czyste zasady (s. 255–256): ST nurtu, test na początku tury (tylko w walce, U15), skutek testu, zacięcie ≤ 5, połowa obrażeń, wspinaczka |
| `scripts/scenes/woda.mjs` | Region `woda` (głębokość, nurt, grząska): karty wejścia i testu pływania, Tonie / Pod wodą z oddechem, HUD „Test pływania”, połowa obrażeń, Osłona ½ w płytkiej wodzie (M6 E6) |
| `scripts/scenes/wspinaczka.mjs` | Wspinaczka w walce: karta Atletyki ST 10/15 przy pierwszym odcinku `climb` w turze, dwie wolne ręce, ciężki plecak (M6 E6) |
| `scripts/wkk/config/rekonwalescencja-kobalt.mjs` | WKK: Wyczerpanie z Krytycznego uporczywe; Pomoc medyczna — ładunek, cały DO, jeden pacjent; samoleczenie (gospodarz `config/rekonwalescencja-rules.mjs`, `actors/rekonwalescencja.mjs`) |
| `scripts/combat/rerolls.mjs` | Przerzuty: Forsowanie + Fuks (reroll mechanics) |
| `scripts/combat/knockout.mjs` | Nokautowanie + Ostatnia Akcja |
| `scripts/combat/cover.mjs` | Dynamiczna osłona per atak + redukcja dla strzału przez |
| `scripts/combat/obalajaca.mjs` | Obsługa właściwości broni "Obalająca" i wymuszania RO na Siłę |
| `scripts/combat/weapon-save-properties.mjs` | Cechy "RO przy trafieniu": Porażająca/Powalająca/Unieruchamiająca — przycisk + save + stan, respektuje odporności |
| `scripts/combat/melee-maneuvers.mjs` | Pochwycenie / Odepchnięcie / Wytrącenie — okno manewru, RO celu (SIŁ albo ZRC), stan/ruch/wypuszczenie przedmiotu |
| `scripts/weapons/jams.mjs` | Zacięcie i uszkodzenie broni palnej |
| `scripts/config/ammo-data.mjs` | 20 definicji kalibru (edytowalnych) — formuły, typy obrażeń, efekty |
| `scripts/weapons/ammo.mjs` | System amunicji — sync obrażeń, auto-apply, przycisk Obrażenia |
| `scripts/actors/ammo-inventory.mjs` | Natywne okno dodawania amunicji na karcie oraz UI Illusion (kategoria Amunicja); filtruje `magazine-*` |
| `scripts/actors/grenade-inventory.mjs` | Sekcja „Materiały wybuchowe" — osobna tabela granatów/min/ładunków, rzut na scenę, karta czatu z RO/obrażeniami; leżące ładunki (Tile `pendingCharge`) i ich wybuch (`detonateCharge`) |
| `scripts/actors/charge-rules.mjs` | Podkładane ładunki — czyste zasady: wynik Testu ST 10, sposoby detonacji, czas zapalnika, kto odpala zdalnie (testy w `ekwipunek-dane`) |
| `scripts/actors/placed-charges.mjs` | Podkładanie min/C4/IED (dialog, punkt w 3 m, Test), lista detonacji gracza i MG, HUD Tile'a, prośby gracza do MG |
| `scripts/items/detonator.mjs` | Detonator radiowy (pilot + 10 zapalników łączonych `kitId`) i Zapalnik elektryczny — RAW, Elektronika |
| `scripts/items/kwas.mjs` | Kwas (fiolka) — RAW, Różności; natywna aktywność `save` |
| `scripts/actors/molotov.mjs` | Koktajl Mołotowa: podpalanie butelki (Akcja Bonusowa/Używanie + źródło ognia), migoczące światło, pęknięcie po 3 rundach |
| `scripts/scenes/area-picker.mjs` | Wspólny wybór punktu na mapie z podglądem obszaru, linią zasięgu i pasmami (granaty, miny, kolczatka, flara, raca) |
| `scripts/actors/magazine-inventory.mjs` | Sekcja „Magazynki" — wiersz na **sztukę** (model broni, naboje w środku, wpięty/przy pasie), dialog dodawania z katalogu per model (`PLAN_magazynki.md` §7) |
| `scripts/weapons/magazine.mjs` | Magazynki symulacyjne: akcje, aktywności (przeładuj, doładuj 1 nabój, wymień), UI karty broni, karty czatu, ekonomia akcji; fasada nad `magazine-model.mjs` |
| `scripts/weapons/fire-modes.mjs` | KS/DS/MS/OZ + synchronizacja aktywności |
| `scripts/weapons/sounds.mjs` | Dźwięki broni i materiałów wybuchowych (strzały, eksplozje, zapalniki, miny) |
| `scripts/weapons/sequencer.mjs` | Integracja Sequencera — `seqPlayAudio`/`seqStartLoop`/`seqStopLoop`/`seqScrollText` (soft dependency, legacy fallback) |
| `scripts/weapons/engine.mjs` | Silnik (`spalinowa`) — start/stop pętli dźwięku przez `seqStartLoop`/`seqStopLoop`, auto-tworzenie aktywności uruchom/zgaś |
| `scripts/wkk/items/pochodnia.mjs` | Pochodnia (broń improwizowana, **WKK**) — 2 warianty, paliwo %, zapal/zgaś, wypalanie przez zegar świata (`updateWorldTime`), światło przez `light-sources.mjs`. Przeniesiona z `weapons/` przy oddzieleniu WKK (`15e82da`) |
| `scripts/weapons/tracer-vfx.mjs` | Własny silnik PIXI smug/błysków lufy (baked textures, nie Sequencer webm) — `tracerFire`/`tracerFireArea`, cache wizualny per kaliber/broń |
| `scripts/weapons/tracer-debug-panel.mjs` | Panel GM do tuningu VFX na żywo (suwaki TUNE, testowe salwy, eksport configu) |
| `scripts/weapons/sound-debug-panel.mjs` | Panel GM do audiobanków (odsłuch pojedynczych plików, audyt rozwiązania kaliber→bank) |
| `scripts/config/caliber-vfx.mjs` | Warianty VFX per kaliber (14 kalibrów: długość/kolor/prędkość smugi, rozrzut) |
| `scripts/config/weapon-vfx.mjs` | Nadpisania VFX dla broni sygnaturowych (Minigun, Świnia, Browning, Light Fifty 2K20, Miotacz ognia, LAW) |
| `scripts/config/sound-bank-manifest.mjs` | Auto-generowana lista plików audio (wejście do `sound-banks.mjs`) |
| `scripts/config/sound-banks.mjs` | Redakcyjne mapowanie kaliber/broń → bank → slot → losowy take |
| `scripts/weapons/damage-reduction.mjs` | Rozszerzenie panelu Apply Damage o redukcję materiałową |
| `scripts/weapons/addons.mjs` | System Ulepszeń Broni — install/remove, delta, bonusy warunkowe, aktywności (bagnet/granatnik/śrutówka), toggle setup |
| `scripts/weapons/melee-degradation.mjs` | Degradacja kości obrażeń broni białej (k12→…→1) + naprawa; Naostrzenie niszczone przy uszkodzeniu (RAW) |
| `scripts/weapons/dozownik.mjs` | Ulepszenie Dozownik — zasób dawek (np. trucizna na ostrzu) |
| `scripts/weapons/thrown.mjs` | Broń rzucana — sztuka ląduje u celu jako przedmiot na ziemi; Powracająca wraca |
| `scripts/weapons/wlasciwosci.mjs` | Właściwości `długa`, `ciężka`, `jednorazowa` (s. 117, M6 E2): stan broni dla silnika okoliczności, „Oprzyj broń”, zużyta wyrzutnia w tej samej ręce |
| `scripts/config/improwizacja-rules.mjs` | Broń improwizowana — czyste zasady (s. 253, Łyżeczka s. 70): 1k4 i 3/9 m, chwyt od 2 kg, typ obrażeń, odpowiednik broni białej do 1k6, tabela Łyżeczki rozłączna z improwizowaną |
| `scripts/actors/improwizacja.mjs` | Bliźniak przedmiotu w ręce (M6 E3): ukryta broń improwizowana, kolbą/rękojeścią, „Działa jak…” (MG), rzut na ziemię, Łyżeczka i jej pękanie |
| `scripts/actors/addons-inventory.mjs` | UI Ulepszeń — context menu na loot, panel na arkuszu broni, chat tagi, przyciski toggle setup |
| `scripts/config/addons-data.mjs` | Statyczny słownik ADDON_DEFS (definicje wszystkich ulepszeń) |
| `scripts/config/weapons.mjs` | Override kategorii broni D&D 5e na kategorie Neuroshimy |
| `scripts/config/weapons-data.mjs` | 74 bronie z tabel — obrażenia, zasięgi, właściwości, kaliber, magazynek, waga, cena, dostępność. Źródło packa `bron` i `createWeapons()` |
| `scripts/config/armor-data.mjs` | 17 pancerzy z `Pancerz.md` — KP, wymagana SIŁA, próg obrażeń, odporność kinetyczna, szczelność, czas zakładania |
| `scripts/config/armor.mjs` | Override `equipmentTypes`/`armorProficiencies`, czyszczenie `armorIds`/`shieldIds`, trzy własne właściwości ekwipunku |
| `scripts/actors/armor-rules.mjs` | Mechanika pancerzy — próg obrażeń, odporność kinetyczna, kara za brak wyszkolenia, kara Szybkości, Skradanie się, ostrzeżenia o regułach ręcznych |
| `scripts/migration/migrate-weapon-ammo.js` | Migracja istniejących broni → kalibry |
| `scripts/migration/migrate-weapon-types.js` | Migracja istniejących broni → poprawne kategorie Neuroshimy |
| `scripts/actors/surowce-inventory.mjs` | Panel „Surowce" w Ekwipunku — 5 typów (CH/CE/CZ/MK/MO) wyciągnięte z Używek jako osobne pule z paskiem wagi. Żywe, wpięte w `main.mjs`; dopisane do tabeli 2026-08-21, wcześniej brakowało wiersza mimo że kod istniał od dawna |
| `scripts/actors/zbrojownia-sync.mjs` | Narzędzie GM: jeden NPC jako kanoniczna „Zbrojownia" — przycisk w nagłówku karty synchronizuje broń z jego ekwipunku do folderów w World Items |
| `scripts/actors/sheet-shell.mjs` | Powłoka arkusza (§1.15) — podklasy `NeuroshimaCharacterSheet`/`NeuroshimaNPCSheet` (tylko `PARTS`/`TABS`), zakładka Zasoby, panel Stan, skrót ZR/WY. Rejestracja w `ready`, hook renderowania rejestrowany jako ostatni w `main.mjs` |
| `scripts/actors/vehicle-portrait.mjs` | Karta Pojazdu (§1.15a) — przełącznik Portret/Token na żywym DOM karty pojazdu (stockowej i podklasy M4 — `renderVehicleActorSheet` odpala dla obu) |
| `scripts/pojazdy/*.mjs` | M4 Pojazdy (`PLAN_m4_pojazdy.md`): `stan` (flagi, obrys, miejsca), `geometria` (czyste funkcje), `zeton` (podklasa żetonu: obrys, jadący w animacji, ukrycie, kropki, prześwietlenie), `jadacy` + `okno-miejsc` (wsiadanie, przesiadka, wysiadka, dostęp z obecności), `silnik` + `efekty-silnika`, `jazda`, `awarie`, `wrak`, `naprawy`, `bron`, `katalog`, `karta`, `wojownik`; API `game.neuroshima.pojazdy` |
| `scripts/actors/class-resource-dice.mjs` | Zdolności „raz na rundę, N kości" (Phase 3) — Wściekły cios wdrożony i przetestowany, mechanizm generyczny po `resource`/`oncePerTurn`, reszta rodziny czeka na osobny przebieg |
| `templates/tab-zasoby.hbs` | Pusta skorupa zakładki Zasoby — wypełniana po renderze przez `sheet-shell.mjs` |
| `scripts/dev/token-sizes.mjs` | Tabela rozmiarów + wzorce dnd5e + `storedScale()` — wspólna dla obu szaf i paczki testowej |
| `scripts/dev/closet-layout.mjs` | Silnik układu szaf: pasma, rzędy po rozmiarze, kafle wzorców, podpisy |
| `scripts/dev/character-closet.mjs` | Szafa z postaciami — 89 aktorów świata w pasmach wg jakości; `regenerate/harvest/apply/report` |
| `scripts/dev/test-scenes.mjs` | Sceny kalibracyjne — flaga `testScene`, wyrzuć/zbuduj od nowa, jednorazowe kopie aktorów; wspólne plumbing dla Szafy i przyszłej strzelnicy |
| `scripts/dev/monster-closet.mjs` | Szafa z potworami — 51 żetonów Bestiariusza + wzorce dnd5e per rozmiar; `regenerate/harvest/suggest/report/remove` |
| `tokens/scale-overrides.json` | Skala żetonu per istota — **jedyne** źródło `prototypeToken.texture.scaleX/scaleY` |
| `dev/icons/gen_scale_defaults.py` | Zasiew skali: docelowe wypełnienie kadru / zmierzone (`npm run seed:token-scales`) |
| `scripts/tests/skala-zetonow.test.mjs` | Domknięcie `scale-overrides.json` — każda istota ma wpis, brak wpisów-widm, pack zgadza się z plikiem |
| `styles/neuroshima.css` | CSS — post-apo visual + hide spellcasting (3603 linie, sekcje oznaczone `/* === */`, waliduj po edycji: `npm run validate:css`) |
| `scripts/actors/ability-hotbar.mjs` | Pasek skrótów zdolności — auto-makra dla zdolności z `hotbar: true`, licznik ładunków, grafika stanu aktywnego |
| `scripts/actors/bez-dna.mjs` | Bez dna (klauzula Sztuczki Pakowanie) — Udźwig ×2, plakietka w Ekwipunku, blokada duplikatów |
| `scripts/actors/cichy-krok.mjs` | Cichy krok (Zwiadowca 3) — trudny teren, Skradanie w pancerzu, Ukrywanie bez ciężkiego pancerza |
| `scripts/actors/class-rules.mjs` | Wieloklasowość — niekumulowanie TT bez pancerza (Goła klata, Tarcza wiary…) i Drugiego/Trzeciego ataku |
| `scripts/actors/bieglosci.mjs` | Biegłości profesji i klas (M6 E1): ostrzeżenie D1 po awansie, audyt postaci (`game.neuroshima.bieglosci.audyt`), stare klucze umiejętności |
| `scripts/actors/class-state.mjs` | Zdolności stanowe (Berserk, Kondycha) — AE, czas trwania, przerwania, karta czatu przy każdym zejściu |
| `scripts/actors/encumbrance-breakdown.mjs` | Pasek udźwigu podzielony na kategorie, legenda, linijka progów RAW (Normalna / Przeciążenie / Unieruchomienie) |
| `scripts/actors/handy-belt.mjs` | Pas przedmiotów podręcznych w nagłówku karty — widok i gesty (model w `handy-items.mjs`, `PLAN_przedmioty_podreczne_v2.md`) |
| `scripts/actors/inventory-toggle-fix.mjs` | Poprawka zacinającej się ikony rozwijania wiersza ekwipunku (błąd stockowego dnd5e) |
| `scripts/actors/item-state-pips.mjs` | Wspólny pasek plakietek stanu na wierszu ekwipunku (zamiast pięciu rywalizujących `::after`) |
| `scripts/actors/kobalt-advancement.mjs` | Pula awansu (ItemChoice) bez przedmiotów z flagą `kobalt`, gdy Kolor Kobaltu jest wyłączony |
| `scripts/actors/leki-inventory.mjs` | Panel Leki w zakładce Zasoby — ±Ilość, Zażyj, pas, dawki w otwartym opakowaniu |
| `scripts/actors/party-loot-lock.mjs` | Blokada łupu drużynowego — pauza gry, dopóki worek grupy nie jest pusty |
| `scripts/actors/party-sheet.mjs` | Karta Drużyny — cienka podklasa `GroupActorSheet` (podróż, zapasy, łup) |
| `scripts/actors/party-supplies.mjs` | Zapasy drużyny — dzienne jedzenie/woda (Niedożywienie, Odwodnienie), polowanie, gotowanie, paliwo |
| `scripts/actors/party-travel.mjs` | Podróż drużyny — tempo RAW, biomy, trudny teren, upływ czasu, Mój biom / Mój wróg |
| `scripts/actors/pd-panel.mjs` | Panel PD — PD grupowe i osobiste, progi poziomów 0…3400, auto-PD za Stopień Zranienia |
| `scripts/actors/prowiant-inventory.mjs` | Panel Prowiant w zakładce Zasoby |
| `scripts/actors/pw.mjs` | PW wg Neuroshimy — płasko na poziom (16+KON / 4+KON, 12+KON / 3+KON); przy awansie obecne PW rosną o przyrost maksimum, nie o kość dnd5e |
| `scripts/actors/character-defaults.mjs` | Wartości startowe, które dnd5e bierze z gatunku (NOE gatunków nie ma): Szybkość 9 m przy tworzeniu postaci |
| `scripts/actors/rewolwerowiec.mjs` | Rewolwerowiec (Kowboj) i Pistolero (WKK) — rewolwer vs pistolet, Niezawodny |
| `scripts/actors/samuraj.mjs` | Sztuczka Samuraj — +1 TA/obrażeń bronią sieczną, TT +1 z nią w ręku, dobycie bez Darmowej Interakcji |
| `scripts/actors/sp.mjs` | Siła Przeciwnika ≠ PB dla BN (`details.cr` trzyma SP, PB z flagi) |
| `scripts/actors/tool-availability.mjs` | Notka „masz zestaw / brak zestawu" na karcie testu narzędzi |
| `scripts/actors/udzwig-slowdown.mjs` | Przeciążenie / Unieruchomienie — kara Szybkości z Udźwigu |
| `scripts/combat/bestiary-thresholds.mjs` | Próg obrażeń (`ppanc` go ignoruje), Próg awarii + tabela awarii maszyn, Tchórzliwość |
| `scripts/config/obiekty-rules.mjs` | Obiekty — czyste tabele (s. 253): TT z materiału, PW z rozmiaru × kruchości, rozmiar z wagi, szablony przegród, mnożnik `burząca`/`karczująca` |
| `scripts/scenes/obiekty.mjs` | Fizyczność na żądanie (M6 E4): „Ufizycznij” (żeton-licznik na drzwiach, kaflu, rysunku, przedmiocie, punkcie), RO −99, ×2, karta zniszczenia z X, pamięć zniszczeń dla `map-sync`, okno „Zniszczenia” |
| `scripts/combat/crit-riders.mjs` | Skutki trafień krytycznych istot Bestiariusza (np. Palcożerca) — wykrycie, klik MG |
| `scripts/combat/pack-tactics.mjs` | Współpraca — Ułatwienie, gdy sojusznik stoi ≤ 1,5 m od celu |
| `scripts/combat/podpalenie.mjs` | Podpalenie [ZAGROŻENIE] — 1k4 ognia na początku tury, `igniteFor()`, akcja „Ugaś się" (v0.14.5) |
| `scripts/combat/udzwig-attack-disadvantage.mjs` | Przeciążenie — domyślne Utrudnienie do ataków w dialogu |
| `scripts/combat/grip.mjs` | Chwyt — strzał jedną ręką, oburęczna, dwuręczna, atak drugą ręką, pigułki „brak wolnej ręki" |
| `scripts/combat/drop-on-fail.mjs` | „Poddaj się!" (Szeryf) — oblany RO: broń z rąk postaci na ziemię |
| `scripts/config/bestiary-data.mjs` | 51 istot Bestiariusza — **GENEROWANE** (`dev/bestiary/gen_bestiary.py`) |
| `scripts/config/class-features-data.mjs` | 133 zdolności klasowe i profesji — **GENEROWANE** (`dev/classes/gen_features.py`) |
| `scripts/config/classes-data.mjs` | 6 klas × 12 poziomów + 18 profesji (źródło: tabele z `Podrecznik/NOE/07 KLASY/`) |
| `scripts/config/creature-types.mjs` | 5 kategorii Bestiariusza zamiast taksonomii fantasy; kolor krwi dla Splattera |
| `scripts/config/detection-termowizja.mjs` | Termowizja jako prawdziwy DetectionMode + VisionMode |
| `scripts/config/effect-changes.mjs` | Słownik zmian Active Effect — typ + jawny priorytet (drabinka domowa) |
| `scripts/config/encumbrance-config.mjs` | Udźwig RAW — SIŁ×5 / SIŁ×10 kg, mnożniki rozmiaru |
| `scripts/config/explosion-vfx.mjs` | Grafiki wybuchów granatów (z tile'i sceny „!!SZABLONY!!") |
| `scripts/config/fov.mjs` | Pole widzenia 220° (poza Ślepowidzeniem i maszynami Molocha) |
| `scripts/config/gear-data.mjs` | Wyjście produkcji zestawów narzędzi: zaślepki `craftingPlaceholder` + sprzęt przeniesiony do prawdziwych przedmiotów |
| `scripts/config/inventory-audit.mjs` | Audyt i naprawa kategorii przedmiotów w całym świecie |
| `scripts/config/pause-screen.mjs` | Własny ekran pauzy |
| `scripts/config/podroz-data.mjs` | Dane podróży, biomów i zapasów (tabele RAW, zero logiki) |
| `scripts/config/prowiant-data.mjs` | Prowiant — progi dzienne, kategorie jedzenia/wody |
| `scripts/config/settings.mjs` | Ustawienia świata, w tym przełącznik Koloru Kobaltu (`docs/Kobalt.md`) |
| `scripts/config/srd-cleanup.mjs` | Ukrycie treści SRD fantasy — katalog kompendiów i Compendium Browser |
| `scripts/config/state-colors.mjs` | Paleta torów stanów — jedno źródło dla CSS i generatora ikon |
| `scripts/config/surowce-data.mjs` | 5 typów surowców (CH, CE, CZ, MK, MO) |
| `scripts/config/tool-proficiency.mjs` | Biegłość / Specjalizacja narzędzi |
| `scripts/config/toolkits-data.mjs` | 22 zestawy narzędzi — ST akcji, produkcja, `createToolkits()` |
| `scripts/config/validation.mjs` | Hooki walidujące dane (np. broń bez kości obrażeń); opakowanie `Item#use` z bramką lalki |
| `scripts/config/doll-anchors.mjs` | Lalka — punkty zaczepienia linii na manekinie (do przemierzenia po nowej grafice) |
| `scripts/config/vehicles-data.mjs` | 14 podwozi (tabela RAW), środowiska i ST pościgu (`PLAN_poscigi.md`) |
| `scripts/items/baterie.mjs` | Baterie — wspólne ogniwo zasilania (2k4 h) |
| `scripts/items/gogle.mjs` | Gogle noktowizyjne / termowizyjne (homebrew, wzrok właściciela) |
| `scripts/items/kolczatka.mjs` | Kolczatki — rozsypanie 1,5 × 1,5 m, RO ZRC ST 15 |
| `scripts/items/latarka.mjs` | Latarka (RAW) — dwa stożki światła, bateria |
| `scripts/items/light-sources.mjs` | Resolver aktywnego źródła światła aktora (szeroki stożek na żetonie + wąski `AmbientLight`) |
| `scripts/items/power-source.mjs` | Wspólny wzorzec paliwa / baterii — wiersz na karcie przedmiotu i w ekwipunku |
| `scripts/items/toolkit-check-activity.mjs` | Natywna aktywność `check` dla zestawów — rzut za właściciela |
| `scripts/items/toolkit-check.mjs` | Testy zestawów zawsze za właściciela, nie za cele sceny |
| `scripts/items/toolkit-kowal.mjs` | Mały kowal — Naostrzenie i naprawa zdegradowanej broni białej |
| `scripts/items/toolkit-medyk.mjs` | Mały medyk — Przywracanie PW, stabilizacja, Pan Plaster, Aspiryna i Miętusy |
| `scripts/items/vision-sources.mjs` | Resolver „co widzi właściciel" — tryb wizji i detekcji z urządzeń |
| `scripts/scenes/difficult-terrain-hint.mjs` | Trudny teren widoczny tylko przy planowaniu ruchu |
| `scripts/scenes/map-props.mjs`, `map-sync.mjs`, `map-watch.mjs` | Mapy z Tiled — przegrody sterowane drzwiami, aktualizacja sceny z ponownego eksportu, nasłuch wypchniętych map |
| `scripts/scenes/poscig.mjs`, `poscig-canvas.mjs`, `poscig-snap.mjs`, `poscig-ui.mjs` | Pościgi — plansza, paralaksa, przyciąganie do torów, UI MG (`PLAN_poscigi.md`) |
| `scripts/wkk/registry.mjs` | Rejestr całej treści WKK (reguła klasyfikacji: `scripts/wkk/README.md`) |
| `scripts/wkk/config/*.mjs` | Dodatki WKK do danych NOE — amunicja (dum-dum, raca), bronie (Laska, Miecz, Pistolet na Race), Kamizelka taktyczna, choroby, fobie, latarka, światło koktajlu |
| `scripts/wkk/combat/bleeding.mjs`, `weapon-save-properties.mjs` | Profil krwawienia dum-dum i cecha „Rozrywająca" (WKK) |
| `scripts/wkk/items/flara.mjs` | Flara ręczna — światło w punkcie upadku |
| `scripts/wkk/items/gadzety.mjs` | Gadżety — przedmioty smaczkowe z dźwiękiem, bez mechaniki |
| `scripts/wkk/items/pistolet-na-race.mjs` | Pistolet na Race — „Wystrzel flarę" |
| `scripts/wkk/items/zeton-luxor.mjs` | Żeton Luxor (10 gb) |
| `scripts/config/production-rules.mjs` | Produkcja — czyste wzory: surowce, czas w minutach, ST, mnożniki i podłoga, podział i alokacja surowców, zwrot, waga Roboty i Schematu, naprawa, parsery czasu i korekty |
| `scripts/config/recipes-data.mjs` | Katalog produkcji i przepisy: standardowe (wzór), profesji (tabele s. 80–84 z erratą D31), elaboracji, zdolności (Pogromca) |
| `scripts/config/schematy-data.mjs` | Schemat jako przedmiot — kształt, rozmiary, ikony; źródło paczki `schematy` |
| `scripts/config/tool-expr.mjs` | Wymóg narzędzi jako wyrażenie `&` / `\|` / nawiasy — parser, normalizacja, ocena, opis po polsku |
| `scripts/wkk/config/production-kobalt.mjs` | Liczby WKK produkcji — porzucenie, waga Roboty, waga Schematu, cecha profesji |
| `scripts/wkk/config/pojedynczy-naboj.mjs` | WKK: nabój do wpiętego magazynka w walce — ST wg kalibru, skutek Testu (gospodarz `weapons/magazine.mjs`) |
| `scripts/actors/surowce-store.mjs` | Lejek surowców — pobieranie i oddawanie w gamblach (reszta w pełnych jednostkach), transfer |
| `scripts/actors/rest-activities.mjs` | Rejestr zajęć odpoczynku — sekcja „Zajęcia” w oknach KO / DO, budżet pracy, zbiorcza karta |
| `scripts/production/robota.mjs` | Robota — jedyny lejek zapisu: start, praca, korekta, Test, porzucenie, zakończenie, narzędzia MG |
| `scripts/production/zakladka.mjs`, `okna.mjs`, `karty.mjs`, `templates/tab-produkcja.hbs` | Zakładka Produkcja, okna (start, praca, korekta, menu Roboty, Wprawa, ad hoc), karty czatu |
| `scripts/production/zp.mjs`, `wykonawca.mjs`, `pula.mjs`, `wynik.mjs` | Dostęp (Proste / Schemat / Wprawa), cechy i mnożniki wykonawcy, pula drużyny, wynik z kompendium albo z buildera |
| `scripts/production/schematy.mjs`, `przenoszenie.mjs` | Waga Schematu i Roboty, „Utwórz schemat”, plakietki w Ekwipunku; przenoszenie Robót, zakaz klonowania, Miejsca |
| `scripts/production/odpoczynek.mjs`, `szybka.mjs`, `olejek.mjs`, `naprawa.mjs`, `oprawa.mjs` | Zajęcia odpoczynku (produkcja, czyszczenie broni, Truciciel, Pogromca), Szybka produkcja, Olejek trujący, naprawa i wytrzymałość pancerzy, dźwięk i Sequencer |
| `dev/validate-recipes.mjs` | `npm run validate:recipes` — spójność przepisów, audyt przepisów profesji, braki katalogu |
| `scripts/doc-liveness.mjs` | Czy dokument jeszcze istnieje, zanim async sync do niego zapisze |
| `scripts/world-clock.mjs` | Przesunięcie zegara świata przez MG („wydaj N minut") |
| `scripts/postoj/*` | M5 (`PLAN_m5_postoj.md`): `index.mjs` (rejestracja, API `game.neuroshima.handel` / `.postoj` / `.fuksy` / `.fanty`), `karty.mjs` (karty czatu z `data-neuro-postoj`), `przekaznik.mjs` (prośby gracza wykonywane przez MG), `miejsce.mjs`, `portfel.mjs`, `cennik.mjs`, `zamowienie.mjs`, `handlarz.mjs`, `handel.mjs`, `wymiana.mjs` + `stol-wymiany.mjs`, `zakladka*.mjs` (zakładka Postój), `doba.mjs` + `doba-okno.mjs`, `zajecia.mjs`, `przeskok.mjs`, `szabrowanie.mjs`, `bebeszenie.mjs`, `rozbiorka.mjs` |
| `scripts/config/{handel-data,handel-rules,postoj-rules,fuksy-rules,fanty-data,szabrowanie-data,bebeszenie-data,autodestrukcja-rules,losowanie,ilustracje}.mjs` | Czyste zasady i dane M5 (bez `game`, czytane też przez Node — paczka `tabele`); liczby WKK w `scripts/wkk/config/{handel,sen,utrzymanie,woda,bebeszenie}-kobalt.mjs` |
| `scripts/actors/fuksy.mjs`, `fuks-pips.mjs`, `scripts/items/fanty.mjs` | Fuksy v2 (lista ze źródłem i terminem, maks. 3, kropki przy Przerzucie) i Fanty (aktywność, kilkuosobowe) |
| `scripts/combat/autodestrukcja.mjs` | Autodestrukcja maszyn: karta MG z k100, odliczanie na rundach, wybuch ścieżką granatów, wrak żetonu |
| `dev/packs/tabele.mjs` | Paczka `tabele` (RollTable) z danych szabrowania i Fantów; domknięcia sprawdza `build-packs` i `validate-packs` |
| `scripts/migration/*` (pozostałe) | Jednorazowe migracje: `migrate-classes`, `migrate-effect-priorities`, `migrate-gadzety`, `migrate-gear-graduation`, `migrate-medyk-graduation`, `migrate-pistolet-race`, `migrate-tool-substitutes`, `migrate-zeton-luxor`, `normalize-fov-angle`, `normalize-sight-range`, `rescale-surowce-units`, `apply-weapon-icons-macro.js` — opis przy wpisie changelogu, który je wprowadził |

---

**Znaczniki w trackerze:** `[x]` zrobione · `[~]` częściowo (zakres opisany przy wpisie) ·
`[ ]` do zrobienia · `[—]` świadoma decyzja, że tego nie robimy — nie zaległość.

## Phase 1: Playable MVP

### 1.1 Terminology & Localization
- [x] Polskie nazwy cech (SIŁ, ZRC, KON, INT, MDR, CHA) — direct strings
- [x] Usunięcie HON/SAN
- [x] AC → TT, HP → PW, HD → KW w CONFIG
- [x] Waluta → Gamble (gb)
- [x] Jednostki ruchu → metry (m/km)
- [x] Level cap → 12
- [x] `lang/pl.json` — 617 tłumaczeń (TYPES, EFFECT, DND5E nested; 553 przy starcie, policzone ponownie 2026-09-26)
- [x] `module.json` — rejestracja lang dla "en" i "pl"
- [x] `localization.mjs` — async fallback z weryfikacją sentinel key

### 1.2 Skills & Tools
- [x] 18 skilli Neuroshimy z poprawnymi cechami (Medycyna=INT, Pojazdy=MDR)
- [x] 22 zestawy narzędzi z polskimi nazwami
- [x] Usunięcie standardowych skilli dnd5e

### 1.3 Damage Types
- [x] 11 typów obrażeń (dodano Wybuchowe, usunięto Force/Necrotic/Thunder)
- [x] Polskie nazwy typów leczenia

### 1.4 Spellcasting Removal
- [x] Wyzerowanie spell schools, spell levels, spell list preparation modes
- [x] Ukrycie zakładki Spellbook w sheet (CSS: `.tab[data-tab="spells"]`)
- [x] Ukrycie spell slots, spell DC, spell attack bonus, pact magic, concentration

### 1.5 Stopień Zranienia
- [x] Flagi modułu na aktorze: `zranienie.level` (0–4)
- [x] Automatyczne nadanie Zranienia przy PW→0 (hook updateActor)
- [x] Automatyczne nadanie Zranienia przy trafieniu krytycznym (hook dnd5e.rollDamage)
- [x] Penalty: speed -1.5/3/4.5/6 m, no reactions (lvl 2+), no bonus actions (lvl 3+)
- [x] Krytyczny Stopień + kolejny = śmierć (karta „Śmierć” dla MG, `combat/umieranie.mjs`, 2026-10-07)
- [x] Auto-Wyczerpanie przy Krytycznym (lvl 4)
- [x] Komunikaty czatu z informacją o karach
- [x] Active Effects for speed penalties (walk/fly/swim/climb/burrow reduction)
- [x] Stopień Zranienia wyświetlany na karcie BN (renderNPCActorSheet) — piki w kolumnie portretu, pod paskiem HP
- [x] Ostatnia Akcja — przypomnienie na karcie „Śmierć” przy trzeciej porażce (2026-10-07; wcześniej osobna karta z `knockout.mjs`)
- [x] Nokautowanie — melee bludgeoning at 0 PW → choice: 1 PW + Nieprzytomność
- [x] **Neutralizacja Stopnia Zranienia** (RAW *Walka* i *Postój*): Regeneracja — po trzech kolejnych
  Długich odpoczynkach RO KON ST 15, sukces = −1 stopień; Pomoc medyczna — po DO leczący z biegłością
  w Medycynie i narzędziami małego medyka zdejmuje stopień — M1 E6 (2026-10-07), changelog niżej
- [x] Rzuty przeciw śmierci przy obrażeniach na 0 PW (+1 porażka, atak wręcz +2), Olbrzymie obrażenia
  (jednorazowo ≥ 2× maks. PW → śmierć), stabilizacja Testem Medycyny ST 10 i 1 PW po 1k8 h — M1 E1–E2
  (2026-10-07), changelog niżej
- [x] **Stan `zranienie` na pionku (2026-08-03)** — trzeci *widok* tej samej flagi, obok efektu
  i pików. Nie drugie miejsce przechowywania: `flags.<mod>.zranienie.level` pozostaje jedynym
  magazynem, wszystko inne z niego wynika i zapisuje przez `setZranienie`/`applyZranienie`.
  Ten sam układ, którym dnd5e trzyma w ryzach Wyczerpanie (jeden magazyn, N widoków, jeden lejek
  zapisu) — z tą różnicą, że dnd5e trzyma poziom na efekcie i wylicza atrybut aktora
  (`prepareExhaustionLevel` + `_onUpdateExhaustion`), a tu jest odwrotnie. Kierunek jest obojętny;
  dwa magazyny nie
- [x] **Statyczne `_id` efektu** (`dnd5ezranienie00`, czytane z `CONFIG.statusEffects`, nie wpisane
  na sztywno) — bez tego `toggleStatusEffect("zranienie")` z makra lub innego modułu tworzyłby
  **drugi, niezarządzany** efekt rany obok właściwego. To była realna wersja obawy o duplikację.
  Zweryfikowane na żywo: włączenie statusu z zewnątrz trafia w dokument modułu, nie tworzy rywala
- [x] Ikona zmieniona z `bleeding.svg` na `bloodied.svg` — po rejestracji Krwawienia jako osobnego
  stanu stara ikona była nie do odróżnienia od niego na pionku. `bloodied.svg` zwolniło się,
  bo moduł zeruje `bloodied.threshold` (Neuroshima mierzy obrażenia Stopniem Zranienia), więc
  ikona ląduje na mechanice, która ją zastąpiła — zero nowych assetów
- [x] Klik w HUD idzie przez `setZranienie`, ten sam zapis co piki na karcie, więc oba gesty robią
  dokładnie to samo — w tym **nie** odpalają sprawdzenia śmierci ani auto-Wyczerpania, które
  należą do `applyZranienie` (rany od obrażeń) i z ręcznej edycji pików nigdy nie leciały
- [x] **Backfill przy starcie** — jak przy chorobach i stanach stopniowanych. Wykrył i naprawił
  realny, wcześniejszy rozjazd: Piekarz i Victor von Blitz mieli flagę Zranienia 2 i **zero
  efektu**, czyli od jakiegoś czasu nie płacili −4,5 m (Victor chodził 9 m zamiast 4,5)

### 1.5a Stany (Conditions / Status Effects)
Źródło: **TABELA STANÓW** (*Walka*) + **ZAGROŻENIA** (*Zasady szczegółowe*).

- [x] **14 stanów z TABELI STANÓW** — wszystkie mapują się 1:1 na istniejące id dnd5e:
  Nieprzytomność=`unconscious`, Niewidoczność=`invisible`, Obezwładnienie=`incapacitated`,
  Ogłuchnięcie=`deafened`, Ogłuszenie=`stunned`, Oślepienie=`blinded`, Pochwycenie=`grappled`,
  Powalenie=`prone`, Przerażenie=`frightened`, Sparaliżowanie=`paralyzed`,
  Unieruchomienie=`restrained`, Wyczerpanie=`exhaustion`, Zatrucie=`poisoned`, Zauroczenie=`charmed`
- [x] **Kolizja nazw naprawiona**: `lang/pl.json` tłumaczyło `ConDeafened` jako „Ogłuszony", a w
  Neuroshimie **Ogłuszenie to `stunned`**, zaś `deafened` to Ogłuchnięcie. Nazwy ustawiane są
  teraz literalnie w `conditions.mjs` (przechodzą przez `preLocalize` bez zmian, jak
  `exhaustion.name` już wcześniej), więc rulebookowe brzmienie stoi obok rulebookowego tekstu
- [x] **9 zagrożeń** zachowanych: Krwawienie, Podpalenie, Uduszenie, Niedożywienie, Odwodnienie,
  Spadanie, Choroba, Zaskoczenie, Niespodziewany atak (`ambush` — lustrzane odbicie Zaskoczenia,
  jedyny stan bez odpowiednika w dnd5e). Każde z nich albo jest nazwanym [ZAGROŻENIEM] z
  podręcznika, albo jest już sterowane kodem modułu (`bleeding.mjs`, `falling.mjs`)
- [x] **5 znaczników** technicznych: Martwy (`DEFEATED` — wymagany przez rdzeń), Ustabilizowany,
  Unikanie, Ukrywanie się, Sen
- [x] **13 usuniętych**: `petrified`, `cursed`, `transformed`, `silenced`, `concentrating`,
  `ethereal`, `flying`, `hovering`, `burrowing`, `marked`, `coverHalf/ThreeQuarters/Total`.
  Osłona jest rozstrzygana per atak w dialogu (`cover.mjs`) i nigdy nie czytana z pionka, więc
  trzy znaczniki osłony były wyłącznie dekoracją
- [x] `reference` usuwane ze wszystkich stanów — wskazywały na strony reguł SRD opisujące
  **D&D-ową** wersję stanu; zastąpione tekstem z podręcznika w `description`
- [x] **Bugfix: `conditionEffects`** — dnd5e stosuje drabinkę Wyczerpania z 2024 (Utrudnienie do
  testów na 1, ½ ruchu na 2, Utrudnienie do RO i ataków na 3, **½ maks. PW na 4**, brak ruchu na 5).
  Neuroshima ma płaskie −2/poziom i −1,5 m/poziom i nic więcej. Bez tej poprawki postać
  z Wyczerpaniem 2 dostawała modułowe −3 m **oraz** dnd5e-owe ×0,5, a na poziomie 4 po cichu
  traciła połowę maksymalnych PW. Wszystkie wpisy `exhaustion-N` wycięte
- [x] **Przerażenie** dopisane do `abilityCheckDisadvantage`/`attackDisadvantage` — w 5e Utrudnienie
  działa tylko przy widocznym źródle, więc dnd5e zostawia to MG; wpis Neuroshimy jest bezwarunkowy
- [x] `bloodied.threshold = 0` — Zakrwawiony (≤50% PW) wyłączony; Neuroshima mierzy obrażenia
  Stopniem Zranienia i dwa konkurujące wskaźniki „jak bardzo oberwałem" są gorsze niż jeden
- [x] Ostrzeżenie w konsoli, gdy aktualizacja dnd5e wprowadzi stan spoza list — cicha akceptacja
  wpuszczałaby reguły 5e z powrotem, ciche usunięcie mogłoby zepsuć silnik

### 1.5b Stany stopniowane — Upojenie, Skażenie, Zranienie
Stany z drabinką poziomów. **Ograniczenie**: mechanika stopni w dnd5e jest
zaszyta pod literalne `exhaustion` i `system.attributes.exhaustion`
(`active-effect.mjs` → `_prepareExhaustionLevel`, `_manageExhaustion`), więc `levels: 4` samo
z siebie nic nie daje — poziomy, piki i cykl kliknięć musiały powstać od zera.

- [x] **Upojenie** (4 stopnie, tabela z *Zasad szczegółowych*) — kumulatywne: stopień 3 niesie
  też 1 i 2. Stopień 1: Utrudnienie CHA/INT; 2: + MDR; 3: + wszystkie Testy Cech i Testy Ataku,
  ½ Szybkości; 4: `unconscious`
- [x] **Skażenie radioaktywne** (4 poziomy: Niski ST 10 / Niebezpieczny ST 15 / Krytyczny ST 20 /
  Zabójczy ST 25). Poziom **nie** nakłada kar wprost — niesie ST godzinowego RO na Kondycję,
  a szkoda przychodzi jako Wyczerpanie. Licznik oblanych RO na aktorze; trzeci = choroba popromienna
- [x] **Uwaga**: `neuroshima_5e_modifications.md` §16.2 podaje ST 5/10/15/20 — to **nie zgadza się
  z RAW**. Tabela POZIOM SKAŻENIA RADIOAKTYWNEGO daje 10/15/20/25. Kod idzie za podręcznikiem
- [x] Poziomy trzymane w fladze `flags.<mod>.upojenie` / `.skazenie` (0–4); jeden hook `updateActor`
  obsługuje wszystkie ścieżki zmiany
- [x] Active Effects budowane z poziomu, własność modułu przez flagę `levelledCondition` —
  ten sam kontrakt co `disease-effects.mjs`; ręcznie dodanych efektów nie rusza
- [x] Utrudnienie do ataków (Upojenie 3) przez `dnd5e.postBuildAttackRollConfig` — dnd5e nie ma
  pola `attack.roll.mode`; `advantageMode` pisany wprost, bo `applyKeybindings` rozwiązuje
  `options.disadvantage` **przed** hookiem
- [x] Cykl poziomów w HUD pionka: LPM w górę, PPM w dół — ten sam gest co Wyczerpanie. Poziom
  pokazuje nakładka z numerem (`.neuro-condition-level`) w barwie toru; stany, które mają komplet
  ikon z wrysowaną cyfrą (Zranienie, Wyczerpanie), zamiast niej podmieniają tło kontrolki — patrz v0.14.4
- [x] **Nakładka musi wisieć na palecie, nie na ikonie** — Foundry buduje każdy przycisk statusu
  jako goły `<img class="effect-control">`, a `<img>` to element pusty: `append()` przechodzi
  w DOM i nigdy się nie renderuje. Nakładka trafia więc do palety (`position: absolute`, czyli
  blok zawierający i `offsetParent` ikon) i jest pozycjonowana nad swoją ikoną. Pozycję trzeba
  zmierzyć, a w chwili renderu paleta jest jeszcze zwinięta i wszystkie offsety wynoszą 0 —
  `ResizeObserver` przelicza ją, gdy paleta faktycznie dostanie layout
- [x] **Rejestr HUD** (`registerHudLevelled`) — Upojenie i Skażenie rejestrują się z tabel w tym
  pliku, **Zranienie z `combat/zranienie.mjs`**. Odwrócona zależność: warstwa HUD dostaje gest
  i nakładkę, a nie dowiaduje się, jak działają rany
- [x] API `game.neuroshima.conditions`: `drink()` (RO KON ST 15), `soberUp()` (Kac — RO KON ST 10,
  porażka = Wyczerpanie), `radiationSave()`, `clearRadiation()` (RadOff), `get/set/adjust/sync`
- [x] Backfill przy starcie świata dla GM — jak przy chorobach; sync jest no-opem, gdy nic się nie różni
- [—] Świadomie **poza automatyką** (wyzwalacze czasu i miejsca, per wybór zakresu):
  odliczanie 4 h do kolejnego stopnia Kaca, godzinowy tick skażenia, tagowanie sceny/strefy
  poziomem skażenia. Warstwa daje przyciski i arytmetykę; kiedy je nacisnąć, decyduje MG
- [—] Świadomie poza automatyką (brak pola w dnd5e / czysty opis): „Ułatwienie do RO przeciw
  Przerażeniu" (RO są kluczowane cechą, nie odpieranym stanem), „nie potrafisz przejść 3 m
  w linii prostej". Wypisywane w opisie efektu jako „Poza automatyką: …"
- [x] Ikony: placeholdery `icons/statuses/upojenie.svg` / `skazenie.svg` + pełna specyfikacja
  do podmiany w `icons/statuses/ASSETS.md`
- [x] Wspólna paleta torów (`config/state-colors.mjs`) — jedna tabela zasila pipki, cyfry na
  ikonach żetonu, nakładkę w HUD i akcenty paneli; patrz v0.14.4

### 1.6 Wyczerpanie (Neuroshima rules)
- [x] -2 do każdego testu k20 per level (dnd5e modern rules — `rolls: 2`)
- [x] -1.5m Szybkości per level (`reduction.speed = 1.5`)
- [x] Śmierć przy 6 poziomach (kept from dnd5e)
- [x] EXHAUSTION_SOURCES enum (bezsenność, kac, niedożywienie, odwodnienie, etc.)
- [x] Tracking source type per actor (flags + pip tooltips + add/remove dialogs)
- [x] preUpdateActor blocks raw pip clicks → source selection dialog
- [x] renderCharacterActorSheet hook injects source labels into pip tooltips
- [x] Rest recovery wg reguł zdejmowania (`config/rekonwalescencja-rules.mjs`, M1 E5): jeden poziom na DO,
  najpierw bez innego wyjścia, w grupie najstarszy; uporczywe nigdy (Odwodnienie, Niedożywienie do
  pełnej racji; Choroba, Deadline; WKK — Zranienie z Krytycznego); dodatkowe wyjścia zdejmują wszystkie
  poziomy źródła (DO w cieple, oddech, RadOff, zejście z Krytycznego)
- [x] Pipki Wyczerpania: kolejność toru = kolejność zdejmowania, uporczywe w kwadratowej ramce, dymek
  z drogą wyjścia — panel Stan i karta drużyny (M1 E5, `PLAN_m1_walka.md` §7.9)
- [x] Lejek zapisu czyta poziom z `_source` i pisze poziom = długość listy źródeł (F15)
- [x] Własny komplet ikon poziomów (`wyczerpanie-1..6.svg`, niebieska cyfra) przez podmianę
  `conditionTypes.exhaustion.img` — bez nadpisywania `_getExhaustionImage`

### 1.7 Ammo & Magazine Tracking (Native)
- [x] Natywny Tab Amunicji: Oddzielenie amunicji od `Używek` metodą UI Illusion (własny panel w ekwipunku) + suwak tworzenia per kaliber (baza `ammo-data.mjs`).
- [x] Różnicowanie Strzelb: Jeżeli broń ma kaliber `.12 Ga`, a gracz posiada oba typy pudełek (Śrut i Breneka), okno Przeładowania zadaje pytanie wyboru, aktualizując modyfikatory lufy w locie.  
- [—] ~~Magazynki kwantowe~~ (śledzenie sztuk, blokada przeładowania w walce, reset po walce,
  kolumna „Gotowych", 6 typów generycznych) — **usunięte 2026-09-22**, patrz changelog (36).
  Zastąpione magazynkami symulacyjnymi: magazynek to fizyczny pojemnik z kolejką naboi przypisany
  do modelu broni (`config/magazines-data.mjs`, 31 pojemników), mieszana amunicja rozstrzygana
  w chwili rzutu, `wmag`/`beb` trzymają kolejkę w broni, BN mają jeden magazynek na walkę
  (`weapons/npc-ammo.mjs`). Projekt: `PLAN_magazynki.md`
- [x] **Sekcja „Magazynki"** (`magazine-inventory.mjs`) — wiersz na sztukę, dialog dodawania z katalogu
  per model; magazynki przy pasie współdzielą 3 sloty podręczne (`handy-items.mjs`)
- [x] Ikony magazynków: `icons/magazines/` — 6 SVG (5 z Weapons_Resize_11 + `speedloader.svg` z Weapons_Resize_12)
- [x] `dev/icons/process_grid_12.py` — przetworzono 9 ikon (speedloader, tourniquet, wax_candle, super_glue, disinfectant_spray, magnifying_glass, detergent, duct_tape, lighter)
- [x] `dev/icons/process_single.py` — nowy skrypt do przetwarzania pojedynczych tile'ów (nie siatek)
- [x] `PLAN_magazine_system.md` — architektura systemu (model danych, algorytm przeładowania, layout UI)
- [x] Pop-upy i Czat: Zlikwidowano uciążliwy slider "Ilu naboi ładujesz?" na rzecz natychmiastowego `fill-to-max` i potrącenia z karty; Czat loguje flavour tekst, np: *[Załadował wszystkie swoje X do Y] / [Załadował do pełna]*.
- [x] Komunikaty czatu: broń pusta / zacięcie
- [x] Nieudane odblokowanie zacięcia uszkadza broń i wymaga naprawy
- [x] Naprawa uszkodzonej broni wymaga Narzędzi małego rusznikarza
- [x] Flaga `cleaned` per broń + osobny przycisk czyszczenia jako aktywność odpoczynku (1h)
- [x] `cleaned` znika po następnym użyciu broni
- [x] Hooki na `Jak Dbasz, Tak Masz` i `Wychuchana spluwa`
- [x] Brak automatycznej walidacji wymagań sztuczek / zdolności; warunki zakupu pozostają po stronie MG
- [x] `Grad ołowiu` znosi tylko blokadę `KS -> kolejna KS` w tej samej rundzie
- [x] `Wychuchana spluwa` może być zmieniana tylko poza walką, z komunikatami start/stop i jedną aktywną bronią naraz
- [x] Zdolności wpływające na broń wynikają wyłącznie z przedmiotów na karcie (zdolność klasowa / Sztuczka / zdolność z Pochodzenia). Panel prototypowy z flagami per aktor / per pionek został usunięty — patrz nagłówek `actors/abilities.mjs`
- [x] `Wychuchana spluwa` działa tylko przy posiadanej zdolności; sama flaga na broni nie wystarcza

### 1.7a Materiały Wybuchowe / Granaty
- [x] Oddzielenie materiałów wybuchowych od sekcji Amunicja — osobna tabela „Materiały wybuchowe" w inventory
- [x] Obsługiwane typy `grenade-*` (wg RAW od 2026-09-24): granaty, miny przeciwpiechotna i przeciwpancerna,
  Plastik C4, Dynamit, IED (zastąpił pipebomb), Koktajl Mołotowa, granat zapalający; granat sygnałowy → WKK
- [x] Wybuch rzuconego ładunku na końcu tury rzucającego (Tile `pendingCharge`), podkładanie min/C4/IED
  z Testem ST 10 i czterema sposobami detonacji, Detonator radiowy — patrz changelog 2026-09-23 i 2026-09-25
- [x] Klik na nazwę / przycisk „Rzuć" inicjuje wybór punktu na scenie, pomiar odległości i redukcję ilości
- [x] Zasięg rzutu: 9 + max(9, 9 × mod. SIŁ) — min. 18 m (RAI, sprzeczność reguła/przykład w podręczniku), bez wpływu wagi; karta czatu pokazuje odległość i czy w zasięgu (poprawione 2026-09-23 — wcześniej wymyślony model SIŁ × 2 / waga)
- [x] Obszary efektu parsowane z definicji (`Koło`, `Sześcian`, wariant otwarty/budynek)
- [x] Sześciany wybuchu renderowane jako `Drawing`, nie `MeasuredTemplate rect`, aby uniknąć artefaktów FVTT
- [x] Miny stawiają marker uzbrojenia zamiast standardowego template wybuchu
- [x] Tekst na scenie przy markerach/template jest mały i opisuje powiązany ładunek (np. „granat zapalający")
- [x] Karta czatu granatu ma akcje „Rzuć RO na zaznaczonych" i „Rzuć obrażenia"
- [x] `Rzuć obrażenia` generuje standardowy roll obrażeń do chatu, a dalsze Apply Damage odbywa się już w natywnym panelu dnd5e
- [x] `Rzuć RO na zaznaczonych` działa natychmiast (`configure: false`) na zaznaczonych lub wycelowanych pionkach
- [x] Dźwięki materiałów wybuchowych są mapowane per subtype (gaz, flashbang, Mołotow, pipebomb, mina, C4/dynamit, granat zapalający)

### 1.7b Stabilność UI Inventory
- [x] Przewinięcie karty stoi w miejscu po każdym +/- (własne i natywne przyciski) — `_preRender` zapisuje,
  `_postRender` przywraca `scrollTop` kontenera `.main-content` w podklasie arkusza (`sheet-shell.mjs`,
  2026-09-23). Stara łatka `sheet-position-stability.mjs` (snapshot przy kliku, tylko wybrane sekcje)
  **usunięta**

### 1.8 Fire Modes (Tryby Ognia)
- [x] Ogień pojedynczy (P) — bazowa aktywność `attack` broni palnej automatycznie przemianowana na „Ogień pojedynczy" przy sync
- [x] **Bugfix (2026-07-04)**: P był zawsze obecny niezależnie od `tryb_p` (broń bez tej właściwości, np. Minigun — RAW ma tylko MS — i tak dostawała pojedynczy strzał). `syncBaseAttackActivity` teraz bramkuje bazową aktywność `attack` przez `_hasProperty(item,"tryb_p")`, symetrycznie jak KS/DS/MS/OZ (tworzy/usuwa). `_findReferenceAttackActivity` ma fallback do `DEFAULT_ATTACK_ACTIVITY_TEMPLATE`, żeby buildery KS/DS/MS/OZ nadal miały wzorzec (zasięg/aktywacja) nawet gdy broń nie ma trybu P. Zweryfikowano na całym świecie (188 broni palnych, 0 anomalii po fixie); przy okazji naprawiono niezwiązaną korupcję danych na „H&K UMP (uszkodzone)" (klucz mapy `system.activities` różnił się od wewnętrznego `_id` aktywności, przez co natywny `item.deleteActivity()` cicho nic nie robił).
- [x] Krótka seria (KS): 3 naboje, Utrudnienie, 3× obrażenia, bez mod.
- [x] `Grad ołowiu` zdejmuje limit `1 KS/rundę`; limit ataków w turze pozostaje po stronie gracza / MG, nie karty
- [x] `Szturmowiec` zmienia domyślny rzut `KS` z utrudnienia na normalny; MG może ręcznie nadpisać wybór w dialogu
- [x] Długa seria (DS): 10–30 nabojów, linia, RO ZRC, progi obrażeń — vertical slice
- [x] `Ruchome gniazdo CKM` podwaja koszt amunicji i liczbę kości obrażeń dla `DS`, z osobnym komunikatem wyjątku reguły
- [x] Template DS/MS znika automatycznie po wyjściu z tury strzelca
- [x] Miażdżąca seria (MS): 50–200 nabojów, szerokość 3m, RO ZRC + RO SIŁ
- [x] Ogień zaporowy (OZ): 6 nabojów, template do początku następnej tury strzelca, RO MDR, blokada Akcji/BA — vertical slice
- [x] Pechowa jedynka: zacięcie na nat 1, Akcja + Zwinne dłonie ST 10, porażka = uszkodzenie broni
- [x] **Bugfix**: guard serii/OZ sprawdza `item.actor?.inCombat` — ostrzeżenie nie odpala się poza walką
- [x] **Bugfix**: DS/MS `rollDamage` z chat carda używał zawsze domyślnego mnożnika — root cause: `syncLongBurstActivity` resetuje `damage.parts`/flagi do `DS_THRESHOLDS[0]` przy każdym `updateItem`; fix: `_burstSelectionCache` (module Map) + `sync*BurstActivity` teraz zachowuje istniejącą selekcję
- [x] Ikony aktywności: `icons/activities/` — 9 SVG (process_grid_13.py); `metadata.img` ustawione dla wszystkich neuro* typów; `syncBaseAttackActivityName` ustawia też `img` dla „Ogień pojedynczy"

### 1.19 Sequencer Integration
Szczegółowy plan: `PLAN_sequencer.md` (status w planie był nieaktualny — patrz commit 2026-07-29, poniższe odzwierciedla stan faktyczny)

**Phase 0 — Setup (soft dependency)** — [x] DONE
- [x] `module.json` — Sequencer jako `relationships.optional` (min 4.0.0)
- [x] `scripts/weapons/sequencer.mjs` — `_getSequencer()` helper, legacy fallback pozostaje po stronie wołających (`sounds.mjs`)
- [x] `seqPlayAudio(src, vol, { token, soundKey })` — jedyny punkt wyjścia dla audio przez Sequencer
- [x] `seqScrollText(text, token, opts)` — no-op bez Sequencera

**Phase 1 — Audio Migration (globalne dźwięki, identyczne zachowanie)** — [x] DONE
- [x] `playWeaponSound()` (`sounds.mjs`) woła `seqPlayAudio()` jako pierwsze; `AudioHelper.play()` + `game.socket.emit()` to **świadomie zachowany** fallback na wypadek braku Sequencera, nie dług techniczny
- [x] `SOCKET_EVENT`/listener celowo pozostają żywe dopóki fallback jest w użyciu (zgodnie z pierwotnym planem — usunięcie odłożone, nie zapomniane)
- [x] Walidacja: wieloosobowo — wszyscy słyszą strzał bez custom socketu (gdy Sequencer aktywny)

**Phase 2 — Positional Audio** — [x] DONE
- [x] `seqPlayAudio` — gałąź pozycyjna (`SOUND_RADIUS` per soundKey, `distanceEasing`/`panSound`/`muffledEffect`, `alwaysForGMs`)
- [x] Pojedynczy strzał / przeładowanie / puste kliknięcie (`magazine.mjs`) i trafienie (`ammo.mjs`, impact na celu) przekazują `token`
- [x] **(2026-07-29)** KS/DS/MS/OZ w `fire-modes.mjs` przełączone z `playWeaponSound(WeaponSound.BURST_*)` na `playBurstSound(liveItem, mode, { caliberId, token })` — serie ogniowe grają się teraz pozycyjnie z tokena strzelca, tak samo jak P

**Phase 3 — Scrolling Combat Text (zero nowych assetów)** — [x] DONE
- [x] `ZACIĘCIE!` (czerwony) nad tokenem strzelca — `jams.mjs`
- [x] `PUSTE!` (pomarańczowy) + `ZAŁADOWANO` (żółty) — `magazine.mjs`
- [x] `ZRANIONY!` / `KRYTYCZNE ZRANIENIE!` (czerwony/fioletowy) — `zranienie.mjs`
- [x] `WYCZERPANIE` (niebieski) — `exhaustion.mjs` `addExhaustion` path
- [x] `FUKS!` (zielony) — `rerolls.mjs` po użyciu Fuksa
- [x] Bonus poza planem: `toolkit-medyk.mjs` (tekst stabilizacji/leczenia)

### 1.21 Tracer/Muzzle VFX Engine
Zastępuje pierwotne podejście z `PLAN_shooting_vfx.md` (Sequencer `.effect()` + webm JB2A) — nie skaluje się do serii Minigunu. Zamiast tego własny silnik PIXI z wypiekanymi (baked) teksturami.

- [x] `tracer-vfx.mjs` — `tracerFire()` (pojedynczy cel), `tracerFireArea()` (linia/szablon, per-token trafienie), `_bakeTracerTexture`/`_bakeMuzzleTexture`, pula obiektów, licznik FPS
- [x] Warianty wizualne per kaliber (`caliber-vfx.mjs`, 14 kalibrów) i per broń sygnaturowa (`weapon-vfx.mjs`, 6 broni: Minigun, Świnia, Browning, Light Fifty 2K20, Miotacz ognia, LAW) — kaskada broń > kaliber > globalny TUNE
- [x] **Pojedynczy strzał**: `magazine.mjs` `_playSingleShotVfx()` woła `tracerFire()` z realnego `neuroRollAttack` — trafienie/pudło rozstrzygane przez `_isAttackHit()` (krytyk=trafienie, pech=pudło, inaczej rzut≥TT)
- [x] **KS**: `fire-modes.mjs` `_playShortBurstVfx()` analogicznie
- [x] **(2026-07-29) DS/MS**: `_playAreaBurstVfx()` (nowy helper, mirror `_playShortBurstVfx`) woła `tracerFireArea(liveItem, results.templates[0], selection.bullets)` z produkcyjnych handlerów `use()` — serie obszarowe mają teraz tracer na stole. Bez per-tokenowego trafienie/pudło: `tracerFireArea` zawsze kończy próbkowane impakty (`hit:true`), zgodnie z RAW, gdzie każdy nabój serii ląduje gdzieś w szablonie niezależnie od indywidualnych RO celów. OZ świadomie pominięte (poza zakresem VFX per `PLAN_shooting_vfx.md` §2), dostało tylko poprawkę dźwięku (patrz Phase 2 wyżej)
- [ ] Screen shake (zaplanowany w `PLAN_sequencer.md` §6.3 dla DS/MS) — nieobecny w kodzie
- [—] Impact spark/blood + błysk tokena (`PLAN_shooting_vfx.md` §3, warstwy "impact"/"token flash") — porzucone, nie tylko odłożone; trafienie ma dziś tylko warstwę dźwiękową
- [x] Panel debug (`tracer-debug-panel.mjs`) — rejestrowany w `init`, przycisk widoczny tylko dla GM (`visible: game.user?.isGM`), testowe salwy wszystkich 6 trybów + eksport configu

### 1.22 Sound Banks (Audiobanki)
- [x] `sound-bank-manifest.mjs` (auto-lista plików) + `sound-banks.mjs` (redakcyjne mapowanie kaliber/broń → bank → slot → losowy take), w tym syntezowane banki serii (`smg-synth`/`ar-synth`/`fnfal-synth`) tam, gdzie nie istniało nagranie
- [x] Żywe dla: pojedynczy strzał, przeładowanie, puste kliknięcie (`magazine.mjs`), trafienie pojedynczym strzałem (`ammo.mjs`)
- [x] **(2026-07-29)** `fire-modes.mjs` KS/DS/MS/OZ przełączone na `playBurstSound()` — banki serii (w tym syntezowane `smg-synth`/`ar-synth`/`fnfal-synth`) rozwiązują się teraz w realnej rozgrywce, nie tylko w panelu debug
- [—] Dźwięki trafienia serią (`impact-burst-*`) nieosiągalne strukturalnie — obrażenia serii idą przez `Activity.rollDamage` + ręczny Apply Damage, z pominięciem ścieżki w `ammo.mjs`, która zna kaliber+broń (udokumentowane w komentarzu `ammo.mjs:178-181`)
- [x] Panel debug (`sound-debug-panel.mjs`) — 3 zakładki (BANKI/KALIBRY/NIEZNANE), rejestrowany w `init`, GM-only, odtwarzanie lokalne bez broadcastu

### 1.20 Melee Weapon Degradation
- [x] Nat 1 → kość obrażeń spada (k12→k10→k8→k6→k4)
- [x] Tracking current vs base damage die per weapon
- [x] Naprawa przez kowala lub narzędzia

### 1.10 Osłona (Cover)
- [x] Osłona rozstrzygana per konkretny atak, domyślnie brak osłony
- [x] Wokół osłony: +2/+5 TT i +2/+5 RO ZRC, pełna osłona blokuje strzał bezpośredni
- [x] Przez osłonę: bez bonusu do TT/RO, poziom 1-5 daje redukcję obrażeń 5/10/15/20/40
- [x] KS i ataki bezpośrednie pytają o osłonę celu względem strzelca
- [x] DS pyta o osłonę osobno dla każdego celu; redukcję dla strzału przez MG stosuje ręcznie
- [x] OZ nie sprawdza automatycznie, czy cel jest pod osłoną

### 1.11 Forsowanie (Optional)
- [x] "Forsuj" button w chat card po skill/tool/ability check
- [x] Reroll: k20 + pełna wartość cechy (nie mod.)
- [x] Auto 1 Wyczerpanie
- [x] Nie dotyczy: ataki, rzuty obronne (filtr rollType)
- [x] World-level toggle (`forsowanieEnabled` setting)
- [x] Przyciski dostępne tylko dla aktorów typu `character` (BG), nie dla BN (`npc`)
- [x] Fuks (Lucky Break) — reroll any d20 test, costs 1 Fuks (max 3)
- [x] Fuks button greyed out when 0 Fuksy
- [x] **Fuks na karcie (`fuks-pips.mjs`)**: natywna gwiazdka Inspiration usunięta z nagłówka
  (była binarna i podpięta pod `system.attributes.inspiration`, czyli pod nic — realny zasób
  od zawsze siedzi w `flags.<mod>.fuksy`). W jej miejsce trzy klikalne koniczyny 0–3, ta sama
  semantyka klikania co piki Zranienia (klik w najwyższy zapalony cofa o jeden)
- [x] Confirmation dialogs for both Forsowanie and Fuks
- [x] Styled chat messages (amber for Forsowanie, green for Fuks)

### 1.12 Initiative Variants
- [x] Zaskoczenie → Utrudnienie do inicjatywy — **natywny mechanizm dnd5e, zero własnego kodu**.
  `prepareInitiative()` (`data/actor/templates/attributes.mjs`) czyta `hasConditionEffect("initiativeDisadvantage")`,
  a `surprised` jest w tej tablicy od startu. Zweryfikowane na żywo: formuła `1d20 + 0` → `1d20dis + 0`.
  Uwaga: `settings.mjs → applyLegacyRules()` usuwa `surprised` z tej tablicy przy `rulesVersion: "legacy"` —
  świat jedzie na `modern`, więc nie dotyczy
- [x] Niespodziewany atak → Ułatwienie do inicjatywy — nowy stan `ambush` („Niespodziewany atak")
  w `NEUROSHIMA_ZAGROZENIA` + `conditionEffects.initiativeAdvantage`. Nakładany ręcznie z palety
  stanów żetonu, symetrycznie do `surprised` — kto był gotów w chwili wybuchu walki, rozstrzyga MG,
  nie mechanika. Ikona po skasowanym `marked`. Zweryfikowane na żywo: `1d20adv + 0`

### 1.13 Special Melee Actions
- [x] Odepchnięcie, Pochwycenie, Wytrącenie jako opcje ataku (`combat/melee-maneuvers.mjs`)
- [x] Akcja **Bieganie** (+2× Szybkość, Utrudnienie do własnych ataków, dystansowe przeciw biegnącemu
  z Utrudnieniem); domyślne Utrudnienie w dialogu dla ataku dystansowego w zwarciu i na zasięgu
  dalekim — silnik okoliczności ataku, M1 E3–E4 (2026-10-07), changelog niżej

### 1.14 Rest Overrides
- [x] Krótki odpoczynek = 4h / 240min (nie 1h)
- [x] Długi odpoczynek = 24h / 1440min (nie 8h)
- [x] Polskie etykiety (Krótki/Długi odpoczynek)
- [x] Zakłócenie DO — **notatka referencyjna w oknie odpoczynku (`config/rest.mjs`), nie automatyka**. Było: pole „Przerwany po (godz.)" liczące ≥4h → automatyczne przekierowanie na `actor.shortRest()`. Zamienione na statyczny cytat z reguły (triggery zakłócenia, próg 1 PW do rozpoczęcia, próg 4h do korzyści Krótkiego, wznowienie z +1h za przerwę) — świadoma decyzja: mniej pól nikt nie wypełnia poprawnie, GM i tak woli rozstrzygać to sam. Patrz v0.14.12

### 1.15 Custom Character Sheet Shell
Szczegółowy plan (pre-dig 2026-08-21: sheet class/PARTS/TABS map, wszystkie 15 istniejących
punktów wstrzykiwania w arkusz, decyzja architektoniczna do podjęcia): `PLAN_sheet_shell.md`

Wybrany wariant: **(C) Hybryda** — cienka podklasa `CharacterActorSheet`/`NPCActorSheet`
posiada wyłącznie `PARTS` i `TABS`, całą treść nadal wstrzykują istniejące hooki `render*`.
Rejestracja w `ready`, nie w `init`/`setup` — `DocumentSheetConfig.registerSheet` kolejkuje
wszystko zgłoszone przed `game.ready`, więc `CONFIG.Actor.sheetClasses` jest do tego momentu puste.

- [x] Ukrycie/usunięcie elementów fantasy (spellbook, pact magic, etc.)
  - Zakładka `spells` usunięta z `PARTS`/`TABS` obu arkuszy, `bastion` usunięty z karty postaci
  - Reguły CSS ukrywające sloty/koncentrację przepięte z `.dnd5e2.character` na `.dnd5e2.actor` —
    dotąd wszystkie 69 BN-ów miało w pełni widoczną zakładkę czarów
- [x] Sekcja Zranienie + Wyczerpanie na głównej karcie
  - Panel **Stan** w pasku bocznym (obie karty): Wyczerpanie, Zranienie, Upojenie jako klikalne
    rzędy pipsów, pod nimi rząd Skażenia (przycisk rzutu, nie tor)
  - Poziomy czytane z rejestru levelled-conditions (`getLevelledRegistry()`), więc panel nie wie,
    jak działa którykolwiek tor — ta sama inwersja zależności co HUD tokena
  - Wyczerpanie na pierwszym miejscu, powiększone pipsy, każdy zabarwiony kolorem **źródła** tego
    poziomu (`EXHAUSTION_SOURCES[key].color`); tooltip `Wyczerpanie n/6 — Kac`. Poziomy bez
    zapisanego źródła (ustawione surowo przez MG) dostają neutralny pips
  - Kolumna odczytu `n/max` skasowana z rzędów — pipsy niosą tę informację same, a zwolnione
    miejsce poszło na większe pipsy Wyczerpania
  - Tooltip pipsa wylicza **skumulowany** koszt stania na tym poziomie (tor wypełnia się
    ciągle od lewej, więc pips *n* to zawsze suma 1..*n*): Wyczerpanie liczy z `reduction`,
    Zranienie i Upojenie dostają go od właściciela toru przez `registerHudLevelled({ summary })`
  - Nagłówek `♥ STAN` jako legenda na środku górnej krawędzi ramki (tło przykrywa obramowanie)
  - Aktywne choroby i fobie przeniesione spod pipsów Zranienia na dół panelu, pod przycisk
    Skażenia — kursywa, listwa z lewej, 9 px; sterowanie nadal na zakładce Biografia
  - Natywne pipsy Wyczerpania (dzielone 3+3 wokół odznaki KP) ukryte — panel przejął ten tor
  - Stary wstrzykiwacz rzędu Zranienia w `combat/zranienie.mjs` wycofany (usunięte hooki + 6 funkcji)
- [x] Neuroshima-specific layout
  - Nowa zakładka **Zasoby** (za Ekwipunkiem): amunicja, magazynki, ładunki, surowce przeniesione
    z Ekwipunku po renderze — żaden z czterech wstrzykiwaczy nie wymagał zmiany
  - Ekwipunek jako domyślna zakładka karty postaci, Akcje i cechy dla BN
  - Polskie etykiety zakładek, nagłówek arkusza w stylistyce Neuroshimy

### 1.15a Karta Pojazdu — przełącznik Portret/Token
`scripts/actors/vehicle-portrait.mjs`. Pojazdy **nie** mają podklasy Neuroshimy — to wciąż
gołe `VehicleActorSheet` z dnd5e, więc to jedyne miejsce w module, gdzie łatka idzie na żywy
DOM stockowego arkusza zamiast przez `sheet-shell.mjs`.

- [x] **Zdiagnozowana luka górna**: `CharacterActorSheet`/`NPCActorSheet` wołają wspólny
  `_preparePortrait()` (`base-actor-sheet.mjs`), który daje przełącznik
  `flags.dnd5e.showTokenPortrait` + `<img>` śledzący ścieżkę Portret/Token. `VehicleActorSheet`
  nigdy tej metody nie woła, a `templates/actors/vehicle/sidebar.hbs` ma na sztywno
  `document.img` + `data-edit="img"` — zero przełącznika, zero podglądu/edycji tokena z karty.
  Zweryfikowane w źródle dnd5e (nie w tym module) — to luka stockowa, nie coś, co Neuroshima
  zepsuła
- [x] Backend już działa dla każdego typu aktora bez zmian: `Actor5e#getPreferredArtwork()`
  i akcje arkusza `editImage`/`showArtwork` (rdzeń Foundry, `document-sheet.mjs`) /
  `configurePrototypeToken` (rdzeń dnd5e, `actor-sheet.mjs`) są generyczne — problem był
  wyłącznie w szablonie, którego nie da się nadpisać z poziomu modułu bez kopiowania całego
  pliku systemu
- [x] Hook `renderVehicleActorSheet` dogrywa na żywym DOM to, czego brakuje w szablonie:
  przełącznik (`.slide-toggle`, ta sama klasa co reszta dnd5e — darmowe stylowanie, w tym
  okrągły kadr `.portrait.token`), `<img src>` śledzące flagę, `data-action`/`data-edit`/
  `data-type` przełączane między `img` a `prototypeToken.texture.src` (lub `token.texture.src`
  dla zsynchronizowanego tokena na scenie)
- [x] Przełącznik bez atrybutu `name` — zapis idzie wyłącznie przez jawny `actor.setFlag()`
  w handlerze `change`, żeby nie ścigać się z generycznym submitem formularza arkusza o tę samą
  flagę przy okazji edycji innego pola
- [x] Widoczny tylko gdy `app.isEditable` — usuwany z DOM, gdy odbierze się uprawnienia (np.
  graczowi bez właściciela), tak samo jak stockowy przełącznik na karcie postaci/BN
- [x] Live-verified na GMT400 (jedyny pojazd w świecie): kliknięcie przełącza podpis
  PORTRET ⇄ TOKEN, `<img>` faktycznie zmienia plik (`avatar.png` → `token.png`, różne pliki),
  kadr staje się okrągły, `data-edit` poprawnie wskazuje `prototypeToken.texture.src` w trybie
  token — kliknięcie obrazka otwiera FilePicker na właściwym polu

### 1.16 Level Progression
- [x] Level cap 12
- [x] PD thresholds (50, 150, 300… 3400) — `actors/pd-panel.mjs`, progi 0…3400 dla poz. 1–12.
  **Stał tu jako `[ ]` mimo zamknięcia w v0.6.0**; live: panel pokazuje „poz. 1 · 50 PD do 2"
- [x] Pasywna Percepcja display — natywne dnd5e, wartość pasywna stoi przy każdej Umiejętności
  (18 węzłów `.passive` na karcie). Nic do dopisania

### 1.17 Weapon Types / Kategorie Broni
- [x] Usunięcie The Simple/Martial D&D weapon types.
- [x] Zdefiniowanie `Broń biała`, `Broń miotana`, `Broń palna krótka/pośrednia/długa/ciężka`, `Broń specjalna`
- [x] Implementacja mutacyjna na `CONFIG.DND5E.weaponTypes` chroniąca przed DataModelValidationError
- [x] Podpięcie hooków `setup` oraz `i18nInit` dla uniknięcia cache'owania UI Dropdownu
- [x] Skrypt `migrate-weapon-types.js` do aktualizacji przedmiotów na the Aktorach i w świecie

### 1.18 Ulepszenia Broni (Weapon Addons)
- [x] Architektura: ulepszenie = loot item z flagą `ulepszenie: ID`; instalacja zużywa przedmiot, deinstalacja zwraca go do ekwipunku (`PLAN_weapon_addons.md`)
- [x] `addons-data.mjs` — statyczny słownik `ADDON_DEFS` (kategorie, ceny, wymagania, tryby `direct`/`property`/`conditional`/`activity`, sloty SM)
- [x] `installAddon` / `removeAddon` — system delta (reversible): `_computeDelta`/`_applyDelta`/`_reverseDelta`; rollback przy błędzie (`try/catch`)
- [x] Kaskadowe usuwanie zależnych ulepszeń (`removeAddon(..., {cascade})`, `_getDependentAddons`); blokada gdy `cascade:false`
- [x] Tryb `direct` — statyczne bonusy: +1 TA wstrzykiwany w `dnd5e.postBuildAttackRollConfig` (dnd5e 5.3 nie ma `system.attack.bonus`), +1 obrażeń na `system.damage.base.bonus`
- [x] Tryb `property` — nadanie/odebranie właściwości broni (`cicha`, `porazajaca`, `dluga`…) przez `system.properties`
- [x] Tryb `conditional` — bonusy zależne od strefy zasięgu / braku celownika / toggle, liczone w hooku roll-time
- [x] Tryb `activity` — ulepszenia tworzące własną aktywność (bagnet, granatnik, śrutówka) przez `item.createActivity`; oznaczone `flags.managedActivity`+`addonActivity`; `damage.includeBase:false`, `range.override:true`
- [x] Szyna montażowa (SM) — sloty (max 3), walidacja kompatybilności, `countSMSlots`
- [x] Toggle setup (Kolba składana, laser, dwójnóg) — `flags.setup`, przyciski na arkuszu + checkbox w dialogu ataku
- [x] UI: context menu „Zainstaluj na broni" na loot, panel ulepszeń na arkuszu broni, piny w chat cardzie
- [x] Integracja z jams (`zestaw-sprezyn`), degradacją (`utwardzenie` = odporność na uszkodzenie), trybami ognia (`chwyt-przedni`+1, `trojnog`+2, `ruchome-gniazdo`)
- [x] Dozownik (`dozownik.mjs`) — zasób dawek, klucz `clearDose`/`initDose`
- [x] **Naostrzenie (RAW)**: +1 TA / +1 obrażeń „do czasu uszkodzenia broni" — przy degradacji broni Naostrzenie jest **trwale niszczone** (`removeAddon(..., {refund:false})`), nie wraca po naprawie; gracz musi kupić nowe. Usunięto błędny system „blunted/stępione"
- [x] Walidacja live (FVTT 14.361 / dnd5e 5.3): wszystkie 5 klas ulepszeń install/roll/remove odwracalnie; testy awaryjne (głęboka kaskada, podwójne usunięcie, duplikat) nie rzucają wyjątków

---

## Phase 2: Full Equipment Layer
- [x] **Sequencer: Spatial Audio** — pozycjonowanie dźwięku z tokena, zanikanie z odległością, stereo pan, muffling przez ściany — żywe dla P/KS/DS/MS/OZ oraz trafienia (patrz §1.19 Phase 2)
- [~] Weapon properties (cicha, ppanc, Wmag, etc.) — zdefiniowane + filtrowane per typ + tooltipy; egzekwowanie mechaniczne częściowe. Porażająca/Powalająca/Unieruchamiająca egzekwowane (`weapon-save-properties.mjs`, live-verified), Dublet jako tryb ognia (`fire-modes.mjs`). `ppanc` omija dziś tylko próg obrażeń istot Bestiariusza — **nie** próg ani odporność kinetyczną pancerza BG (`PLAN_beta.md` M1); `dluga`/`ciezka`/`jednorazowa` — M6. Szczegóły: `PLAN_weapon_properties.md`
- [x] Właściwość "Obalająca" (skrypt wymuszający rzut obronny na celach, sprawdzenie rozmiaru celów)
- [x] Weapon attachments/upgrades — patrz §1.18 Ulepszenia Broni (`addons.mjs`, live-verified)
- [x] **Armor handling** (lekki/średni/ciężki + wspomagany) — `config/armor-data.mjs` (17 pozycji),
  `config/armor.mjs` (override `CONFIG.DND5E` bez zawężania schematu), `actors/armor-rules.mjs`
  (próg obrażeń, odporność kinetyczna, kara za brak wyszkolenia, kara prędkości za niską SIŁĘ).
  Patrz v0.11.0 w Changelogu
- [—] Armor durability — **decyzja: świadomie poza automatyką**, nie „odłożone". Wytrzymałość
  pancerzy siedzi w polu `manual`, drukuje się w opisie przedmiotu i zbiera przez
  `game.neuroshima.pancerze.report()`
- [x] **Udźwig** (SIŁ×5 / SIŁ×10 kg, mnożniki rozmiaru, kara Szybkości i Utrudnienie do ataków przy
  Przeciążeniu) — changelog (32), `config/encumbrance-config.mjs`, `actors/udzwig-*.mjs`,
  `combat/udzwig-attack-disadvantage.mjs`. Stało tu jako `[ ]` od sierpnia
- [x] **Przedmioty podręczne** (3 sloty RAW, liczone na sztuki, pas w nagłówku karty, +1 slot
  z Kamizelką taktyczną WKK) — changelog (36) i 2026-09-24/25, `actors/handy-items.mjs`,
  `handy-belt.mjs`, `PLAN_przedmioty_podreczne_v2.md`
- [x] **Surowce** (5 typów: CH, CE, CZ, MK, MO) — `actors/surowce-inventory.mjs`, panel w Ekwipunku.
  Był tu jako `[ ]` mimo gotowego, wpiętego kodu — znalezione przy porządkach 2026-08-21 (patrz
  wiersz w tabeli plików na górze)
- [x] **Lekarstwa** jako Używki — zrobione, patrz §4.2 (Phase 4). ~~Medical items~~ wykreślone stąd
  z tego samego powodu co Surowce wyżej
- [~] Fanty i pozostałe consumables — Prowiant (panel Zasoby), Kwas, Kolczatki, Flara, Detonator
  i zapalniki, Baterie, Latarka, Gogle, Gadżety (WKK), sprzęt z `gear-data.mjs`. Tabela Fantów i reszta
  Różności bez akcji — przedmioty z opisem
- [ ] Gambling/barter UI (k100, location mods, regional prices) — `PLAN_beta.md` M5
- [ ] Object destruction (TT/PW by material/size), `burząca`/`karczująca` ×2 — M6
- [~] **Broń improwizowana** — jeden konkretny przykład zrobiony (Pochodnia, patrz §1.23),
  ogólna zasada „1k4, bez Premii Biegłości, typ wg MG" pozostaje ręczna dla innych przedmiotów — M6
- [x] **Produkcja przedmiotów i naprawa** (surowce = ½ ceny, czas, ST wg wartości, schematy,
  elaboracja amunicji, tabela naprawy) — v0.17.0, `PLAN_produkcja.md`

### 1.23 Pochodnia (improvised torch)
- [x] `wkk/items/pochodnia.mjs` (do oddzielenia WKK: `weapons/pochodnia.mjs`) — homebrew zastępujące zepsuty SRD Torch (jego auto-wygenerowana
  aktywność ataku niosła `target.template` typu promień 40 stóp — kompendium modeluje zasięg
  światła jako cel ataku, stąd gigantyczny szablon przy próbie użycia). Zamiast łatać, świeży
  `weapon` item od zera
- [x] RAW **Broń improwizowana**: bez Premii Biegłości (`proficient: 0`), 1k4 obuchowe. Zapalona
  dodaje płaski +1 od ognia (osobna część obrażeń, ten sam wzorzec co „+1 fire" na oryginalnym
  SRD Torch)
- [x] 2 warianty: **Pochodnia Improwizowana** (patyk+szmata, 30 min, 0,6 kg, 0 gb) i
  **Pochodnia Smołowa** (maczana w smole, 1,5 h, 0,4 kg — lżejsza, ma wartość, 8 gb)
- [x] Paliwo jako flaga itemu 0–100% (nie `system.uses` — Pochodnia bywa nieprzypisanym
  przedmiotem świata, bez aktora do trzymania recovery). Zapalenie kosztuje **10% maks. paliwa**
  zawsze, niezależnie od wariantu
- [x] **Nieudane zapalenie**: przy paliwie ≤10% zapalenie nie odpala światła — reszta paliwa
  syczy i gaśnie, item od razu staje się Wypaloną Pochodnią (specjalny komunikat czatu)
- [x] Ręczne zgaszenie (aktywność `special`, bez kosztu akcji w grze) zachowuje niewypalone
  paliwo — oblicza `elapsed / burnSeconds` względem `game.time.worldTime` w chwili zapalenia
- [x] **Wypalanie samoistne przez zegar świata** — paliwo to flaga itemu, nie Active Effect
  (patrz wyżej), więc rdzeniowy `ActiveEffectRegistry` (Foundry v13+, patrz DEV_GUIDE.md §10e)
  nie ma tu czego pilnować niezależnie od tego, że istnieje. `pochodnia.mjs` planuje absolutny
  moment wypalenia (`worldTime`) i zamiata go hookiem `updateWorldTime`, tylko GM
  (`game.user.isActiveGM`) — identyczny kształt co `chemiaPending`/`_onWorldTime` w chemii
- [x] Wypalenie **w miejscu** (ten sam `_id`) — zmienia nazwę/ikonę/opis/obrażenia na
  Wypaloną Pochodnię zamiast usuwać i tworzyć nowy przedmiot; nadal używalna jako pałka (1k4
  obuchowe, bez ognia, bez światła, nie da się ponownie zapalić)
- [x] **Oświetlenie tokena — best effort, nie warstwowe**. Brak natywnego łącza item→token
  light w tej wersji dnd5e (Active Effects dotykają tylko Actor, `prototypeToken` nie
  synchronizuje się z już postawionymi tokenami). `syncTokenLight()` ręcznie nadpisuje
  `token.document.light` najjaśniejszą zapaloną+założoną Pochodnią aktora przy zapaleniu/
  zgaszeniu/zmianie `equipped`/nowym tokenie na scenie. **Nadpisuje, nie sumuje** z innym
  źródłem światła — świadomie bez konfliktu, dopóki to jedyny item ze światłem w module
- [x] Piekarz: istniejący placeholder „Pochodnia" (finezyjna/lekka, bez ognia/światła)
  zaktualizowany w miejscu na Pochodnię Smołową (ten sam `_id`) zamiast zostawiony jako martwy
  duplikat — patrz `game.neuroshima.pochodnia.initialize(item, "smolowa")`
- [x] Ikony `pochodnia_improwizowana.svg` / `pochodnia_smolowa.svg` / `pochodnia_wypalona.svg` —
  `dev/icons/process_grid_29.py` (batch 29, 9 ikon: 3 Pochodnia + 6 zaległości Piekarza,
  patrz niżej). Piekarz przełączony ze stockowego `torch-brown-lit.webp` na docelową ikonę
- [x] `game.neuroshima.pochodnia` API: `.variants`, `.ignite()`, `.extinguish()`, `.burnOut()`,
  `.initialize(item, variantKey)`, `.create(variantKey, {actor})`
- [x] `dev/icons/process_grid_29.py` — 9 ikony z jednego batcha: 3 Pochodnia (`weapons/`) +
  6 zaległości Piekarza (`items/loot/`: `fajka`, `nabicie_tytoniu`, `manierka`,
  `zdjecie_kobiety`, `flaga_usa`, `zetony`). Wszystkie 7 (Pochodnia + 6) podpięte na żywo do
  jego przedmiotów; `Konserwa` (osobny leftover z Roll20) przy okazji podpięta pod już istniejącą,
  wcześniej niewykorzystaną `weapons/canned_food.svg`

## Phase 3: Progression Layer
Szczegółowy plan: `PLAN_classes.md`
- [x] 6 klas z progression tables — `config/classes-data.mjs`, pack `neuroshima.klasy` (165 advancementów)
- [x] Professions (subklasy) — 18 profesji, pack `neuroshima.profesje`
- [x] 133 zdolności klasowych/profesji — pack `neuroshima.zdolnosci-klasowe`, tekst dosłownie z podręcznika
- [x] PW wg Neuroshimy (16+KON / 4+KON, 12+KON / 3+KON) — `actors/pw.mjs`; natywny `HitPoints` advancement tego nie wyraża
- [x] Obecne PW przy awansie = przyrost maksimum PW (postać od zera startuje z pełnymi PW, nie 8/16) i Szybkość startowa 9 m bez gatunku — 2026-10-08, znalezione przez e2e `postac` (B6)
- [x] Zdolności stanowe (Berserk, Kondycha) — `actors/class-state.mjs`, AE + czas trwania + warunki przerwania.
  **Berserk vs. stock Rage** (2026-08-28, `PLAN_berserk.md`): AE dobite o Obrażenia Berserkera
  (`bonuses.mwak.damage += @scale.brutal.obrazeniaBerserkera`) i Siłę Berserkera (Ułatwienie
  `str.check`/`str.save`) — tekst zdolności je obiecywał, żadne nie miało automatyki. Świadomie
  **nie** dobite: odporność na obrażenia (Rage ją ma, Berserk w ogóle jej nie obiecuje w tekście —
  to nie luka, to różnica reguł) ani zerwanie stanu przy założeniu ciężkiego pancerza (też nienapisane
  w tekście). Karta czatu na **każde** zejście stanu (ręczne, przerwane, po czasie), nie tylko po
  czasie jak wcześniej — patrz plan po szczegóły stylu. Kara „bez akcji po Berserku" zostaje
  świadomie tylko po naturalnym końcu 10 rund (nie po ręcznym zejściu ani przerwaniu — wyjątek
  jakości życia, nie błąd). Cztery zdolności czytające `requiresState: "neuro-berserk"`
  (Z bara!, Ja i mój gang!, Zew areny, Maszyna do zabijania) zostają bez automatyki bramkowania —
  sprawdzone wprost na źródle dnd5e (`fvtt-dnd5e`, ścieżka Berserkera): nawet oficjalny moduł nie
  bramkuje swoich odpowiedników (Frenzy, Mindless Rage, Retaliation) stanem Rage
- [~] **Zdolności „raz na rundę, N kości"** (Wściekły cios i pokrewne) — `actors/class-resource-dice.mjs`.
  Dane (`resource`/`oncePerTurn` w `class-features-data.mjs`) istniały od dawna dla sześciu zdolności
  (Wściekły cios, Bolesny atak, Słaby punkt, Mutant na śniadanie, Maszyna do zabijania, Mój bóg kule
  nosi), ale nic ich nie czytało — aktywacja paliła jedno użycie i drukowała gołą kartę z tekstem
  zdolności, bez rzutu, bez bramki rundy. Mechanizm napisany generycznie po tych polach, ale
  **przetestowany end-to-end tylko na Wściekłym ciosie** — reszta rodziny ma inne warunki spustu
  (bardziej Sneak Attack niż Rage) i celowo czeka na osobny przebieg
  - Klik zdolności (pasek skrótów lub własny przycisk „Użyj" na karcie) przechwytywany przez
    `dnd5e.preUseActivity` (ten sam punkt co przełączniki stanowe w `class-state.mjs`, z tego samego
    powodu: karta postaci ma drugie wejście do tej samej aktywności, które inaczej cicho paliłoby
    użycie bez żadnego efektu)
  - Zamiast Dialogu — **karta czatu** z rzędem przycisków `1k6…Nk6` (N = pozostałe użycia) i
    selektorem typu obrażeń (domyślnie Obuchowe). Jeden klik = cała decyzja, zero dodatkowego
    potwierdzania — zgodnie z „raz w rundzie" z tekstu zdolności
  - Bramka rundy: flaga na przedmiocie (`combatId`+`round`), aktywna tylko w trakcie walki — poza
    walką nie da się policzyć „rundy", więc świadomie bez blokady (stołowa decyzja, jak Forsowanie)
  - Rzut idzie przez `CONFIG.Dice.DamageRoll` + `roll.toMessage()` (ten sam wzorzec co „Rzuć
    obrażenia" na kartach granatów) — naturalna, natywna karta Apply Damage, moduł nigdy sam nie
    rusza PW celu. Cel = to, co jest aktualnie zaznaczone w `game.user.targets` w chwili kliknięcia
    (to samo założenie, na którym stoi natywny przycisk Apply Damage i już wcześniej wykrywanie trafień
    w `dozownik.mjs`) — nie osobny tracker „ostatniego celu"
  - Sequencer (miękka zależność): `seqScrollText` nad atakującym, `jb2a.impact.009.orange` na celu
    (JB2A zweryfikowany na żywo w bazie Sequencera — klucz istnieje, nie zgadywany)
  - Live-verified na Piekarzu (Brutal 3): karta z 2 z 3 dostępnych kości, klik „2k6" → zużycie
    3/3, poprawny rzut 2k6 Obuchowe, natywny panel Apply Damage z realnym celem, bramka rundy
    potwierdzona (drugi klik w tej samej rundzie walki nie tworzy żadnej nowej wiadomości)
- [x] Pasek skrótów zdolności — `actors/ability-hotbar.mjs`, auto-makra + licznik ładunków + grafika stanu aktywnego
- [x] Odnawianie na odpoczynkach — **bez własnego kodu**, natywne `uses.recovery` (`sr`/`lr`) działa na przedefiniowanych 4h/24h
- [x] Multiclass rules (nie kumulują się: TT bez pancerza, Drugi atak) — `actors/class-rules.mjs`
- [x] XP panel + personal PD tracking — `actors/pd-panel.mjs` (progi 0…3400, auto-PD za Stopień Zranienia)
- [x] Migracja 22 istniejących postaci — `migration/migrate-classes.mjs` (11 rozpoznanych, homebrew zachowany)
- [x] Usunięcie pozostałości SRD — `config/srd-cleanup.mjs` (klasy/zaklęcia/rasy ukryte i zablokowane).
  **Bugfix (2026-08-28)**: to ukrywało tylko wpis w bocznym pasku Compendium Directory — osobny,
  nigdy nie dotknięty mechanizm dnd5e (`dnd5e.packSourceConfiguration`, czyta go Compendium
  Browser przy każdym otwarciu, `CompendiumBrowserSettingsConfig.collateSources()`) wciąż wliczał
  te same pakiety. Złapane na żywo: wybór Profesji (podklasy) dla Victora nadal listował
  wszystkich 12 fantasy klas SRD (Barbarian…Wizard) obok 6 klas Neuroshimy, mimo że
  `hideSrdPacks` jest domyślnie włączone. `hideFromCompendiumBrowser()` dopisuje te same
  `FANTASY_PACKS` do tego drugiego ustawienia. **Uwaga**: `dnd5e.registry.classes` (lista w
  filtrze „KLASA" po lewej) cache'uje się raz na sesję, leniwie, przy pierwszym otwarciu
  przeglądarki — działa poprawnie tylko dla przeglądarek otwartych **po** przeładowaniu klienta,
  które nastąpi po tym ustawieniu (nic do naprawienia, po prostu wymaga F5, tak jak reszta
  zmian w tej sesji)
- [x] Sztuczki (feat-like items) — pack `neuroshima.sztuczki` z **53 pozycjami** (`config/sztuczki-data.mjs`),
  ItemChoice podpięte do puli po obu stronach (klasy i profesje). Mechanikę ma **9/53**
  (3 pełne: Aspiryna i Miętusy, Ruchome gniazdo CKM, Szybkie palce; 6 częściowych: Aramis, Grad ołowiu,
  Pakowanie, Pan Plaster, Samuraj, Szturmowiec; policzone 2026-09-26) — reszta to opis + jawny rejestr
  „tego nie automatyzujemy" (`game.neuroshima.sztuczki.report()`)
- [x] **Rejestr automatyki zdolności klasowych** (2026-10-03) — `config/class-features-coverage.mjs`
  nad danymi z generatora: 22/133 (6 pełnych, 16 częściowych), plakietka na każdej zdolności.
  Mój wróg okazał się niezautomatyzowany (tylko skala w awansie) — „×2" z wcześniejszego liczenia to
  dwa warianty na kartach, nie kod
- [x] **Towarzysze** (Partner Sędziego, Oswajanie zwierząt Łowcy mutantów, Prawa ręka Mafiozo) i **drony**
  Hakera — M3, 2026-10-10 (`PLAN_m3_towarzysze.md`; changelog „M3 E0–E10”)
- [x] 12 Pochodzeń (origins) z bonusami cech — pack `pochodzenia` (12 itemów typu `background`,
  natywny slot dnd5e) i `zdolnosci-pochodzenia` (36 zdolności z `Tabele/Pochodzenie.md`),
  oba z `config/pochodzenia-data.mjs`. Premie +1/+1 nakłada `AbilityScoreImprovement` z `fixed`,
  wybór zdolności — `ItemChoice` z pulą trzech pozycji regionu. Bez własnego kodu.
  Mechanikę ma **1 z 36** (`Wychuchana spluwa`); reszta to opis + rejestr
  (`game.neuroshima.pochodzenia.report()`)
- [x] Migracja Pochodzeń — `migration/migrate-pochodzenia.mjs` (13 postaci: 10 wywnioskowanych
  z ręcznych featów, 3 wylosowane k12; premie wliczone wcześniej ręcznie cofnięte, cechy bez zmian)
- [x] **Cichy krok** (Zwiadowca poz. 3, `actors/cichy-krok.mjs`, 2026-08-21) — pierwsza z 133 zdolności
  klasowych/profesji, która dostała mechanikę zamiast samego tekstu. Trzy klauzule:
  - Trudny teren nie spowalnia ruchu — Active Effect (`ADD "all"` na natywnym
    `movement.ignoredDifficultTerrain`), sync przy `createItem`/`deleteItem`/`advancementManagerComplete`
    + backfill na `ready` (ten sam wzorzec co `zranienie.mjs`)
  - Ułatwienie do Skradania bez ciężkiej zbroi — `dnd5e.postBuildSkillRollConfig`, bo dnd5e liczy
    Utrudnienie ze zbroi wprost w `prepareDerivedData` (żadne pole do nadpisania przez AE, jak przy
    Utrudnieniu z ataku w `pack-tactics.mjs`)
  - **Bugfix sąsiedni, nieusunięty**: Utrudnienie ze zbroi w rdzeniu dnd5e ląduje na sztywno pod
    `skills.ste.roll.mode`, a Skradanie się w tym świecie ma klucz `skr` (`config/skills.mjs`) — więc
    ta gałąź rdzenia jest dziś martwym kodem, zbroja nigdy nie daje Utrudnienia do Skradania.
    Zweryfikowane na żywo. Nieszkodliwe (Cichy krok i tak daje Ułatwienie), ale osobny fix na przyszłość
  - Wszystko zweryfikowane live na Alanie (CDP): efekt terenu doszedł backfillem, rzut na `skr` wyszedł
    jako `1d20adv`
  - **Bugfix (2026-08-28)**: `_id` na sztywno (`neuroCichyKrok01`) + trzy hooki (`createItem`/`deleteItem`/
    `advancementManagerComplete`) wołające sync bez żadnej serializacji — awans o poziom, który przyznaje
    Cichy krok razem z czymkolwiek innym (złapane live: Victor → poziom 3 → Profesja Partner), tworzy oba
    itemy w jednym `createEmbeddedDocuments`, więc kilka niezależnych, nieawaitowanych wywołań widzi ten sam
    stan „efektu jeszcze nie ma" i więcej niż jedno próbuje go stworzyć — pierwsze wygrywa, reszta rzuca
    nieobsłużony `The _id [...] already exists`. Dane nigdy się nie psuły (Foundry odrzuca duplikat po ID —
    Victor po incydencie miał dokładnie jeden efekt), ale konsola wyglądała jak awaria. Fix: debounce +
    serializacja per aktor, ten sam kształt co `queueHotbarSync`/`scheduleHotbarSync` w `ability-hotbar.mjs`,
    plus try/catch połykający przegraną stronę wyścigu jako no-op zamiast rzucać. Live-verified: ten sam
    ciąg zdarzeń (batch dwóch itemów + dwa `advancementManagerComplete` z rzędu) na świeżym, przeładowanym
    kliencie — jeden efekt, zero błędów, zero unhandled rejections

### Bestiariusz
Dodane do trackera 2026-08-21 — warstwa była kompletna i zweryfikowana od jakiegoś czasu, ale nie
miała tu własnego miejsca (patrz stary, błędny wpis `[ ] Enemy sheets + bestiary imports` pod
Phase 5, teraz skreślony). Pełny opis pipeline'u: `DEV_GUIDE.md` §11.

- [x] 51 istot jako kompendium `neuroshima.bestiariusz` (6 folderów) — pipeline
  `Podrecznik/NOE/13 NOTATNIK ŁOWCY/` (konwersja PDF-a, źródło treści) + `dev/bestiary/lore-extras.json`
  (tagi krwi) → `dev/bestiary/extract_bestiary.py` →
  `gen_bestiary.py` → `scripts/config/bestiary-data.mjs` → `dev/packs/build-packs.mjs`
- [x] **89 z 260 zdolności zautomatyzowane** — `RULES` (klucz = nazwa zdolności, powtarzalne
  między istotami: Pierwsze spotkanie, Algorytm czuwania, Współpraca, Światłowstręt) +
  `AUTOMATION` (klucz = `"<istota>.<zdolność>"`, przypadki jednostkowe). Reszta: `feat` z samym
  tekstem, czytelne na karcie, nieautomatyczne
- [x] Doktryna MG-w-pętli: `combat/crit-riders.mjs` (Palcożerca) wykrywa i czeka na klik MG;
  `combat/pack-tactics.mjs` (Współpraca) stosuje się automatycznie — czysta geometria, brak decyzji
- [x] `combat/bestiary-thresholds.mjs` — próg obrażeń (dnd5e ma to tylko na pojazdach; broń `ppanc`
  go ignoruje), próg awarii maszyn (krytyk lub ≥próg → `MACHINE_FAILURES` k20), Tchórzliwość
  (podpowiedź dla MG, nie wymusza zachowania)
- [x] `actors/sp.mjs` — SP ≠ PB dla NPC. `npc.mjs:380` rdzenia liczy PB z CR; Koń (Skażony) ma
  PB **+1**, którego 5e w ogóle nie zna. `details.cr` trzyma SP, PB wraca z flagi
- [x] `config/creature-types.mjs` — 5 kategorii Bestiariusza zamiast taksonomii fantasy; też
  źródło koloru krwi dla Splatter (`prototypeToken.flags.splatter.bloodColor`)
- [x] `config/detection-termowizja.mjs` — Termowizja jako prawdziwy DetectionMode na żetonie
  (schemat `senses` w dnd5e jest zamknięty). Widzi przez Niewidoczność, nie przez ściany
- [x] Żetony top-down (stan 2026-09-20): **25/51 grafika docelowa** (`tokens/<id>.png`),
  14/51 aliasy na grafikę systemową już w Data (`tokens/aliases.json`, licencja Forgotten
  Adventures zabrania kopiowania plików), 12/51 wygenerowane placeholdery
  (`tokens/_placeholder/`, żółto-czarny pas + kod literowy + trójkąt kierunku). Token art
  z Roll20 świadomie zignorowany (okrągłe kadry, nie top-down)
- [x] Portret aktora (`img`): `tokens/portraits/<id>.webp` (35/51 od 2026-10-17, źródła w `CREDITS.md`), a bez niego
  grafika żetonu — nigdy ścieżka świata kampanii; `validate-packs` pilnuje obrazów w paczkach
- [x] **Skala żetonu per istota** — `tokens/scale-overrides.json` jako jedyne źródło
  `prototypeToken.texture.scaleX/scaleY`, zasiewane pomiarem obwiedni alfy
  (`npm run seed:token-scales`), kalibrowane ręcznie w Szafie z potworami
  (`game.neuroshima.monsterCloset`). Patrz `DEV_GUIDE.md` §11.7a i §11.7b
- [x] **Pierwsze 25 z 51 żetonów docelowych** (`tokens/<id>.webp`) — w repo jako WEBP,
  nie PNG: 39,5 MB → 4,9 MB, przy niezmienionej obwiedni alfy. Reguła zapisana w
  `tokens/README.md`, `DEV_GUIDE.md` §11.7, `CONTRIBUTING.md` i `ARCHITECTURE.md`
- [ ] Docelowa grafika (poziom 1 pipeline'u) dla pozostałych — 26 z 51 wciąż na
  aliasie albo placeholderze, patrz `tokens/README.md`
- [ ] Ręczna kalibracja skali (krok 2 obiegu z `PLAN_monster_closet.md` §8) — wartości
  w `scale-overrides.json` są zasiane pomiarem, ale **żadna nie przeszła jeszcze przez oko MG**
- [—] Zombie (nakładka Death Breath) i Mobsprzęt (losowane podwozie/broń) świadomie poza packiem —
  patrz `DEV_GUIDE.md` §11.8

## Phase 4: Long-Term Survival

### 4.1 Choroby i Fobie (`health-panel.mjs`)
- [x] **Panel na zakładce Biografia** — dwa bloki (Choroby / Fobie) nad polem biografii.
  Pusty blok to jedna linia z listą wyboru + `+`; każdy wpis to jeden wiersz ze wszystkimi
  kontrolkami. Obsługuje 0, 1 i wiele wpisów bez zmiany „ciężaru" layoutu
- [x] **Pasek statusu w sidebarze** — pod pikami Zranienia, tylko do odczytu (kontrolki są
  na Biografii, więc pasek wyłącznie raportuje); znika całkowicie, gdy nie ma czego pokazać
- [x] `diseases-data.mjs` — 8 chorób przewlekłych z tabeli k8 + 4 popularne (popromienna,
  szczurza gorączka, zakaźna, Death Breath); tekst stanów dosłownie z podręcznika
- [x] Wybór z listy prefilluje nazwę/lek/stany; **wszystko pozostaje edytowalne**, a wpis
  „własna…" pozwala napisać własną chorobę z własną drabinką stanów
- [x] Choroba z samym „stanem ogólnym" (Hemofilia) nie bierze udziału w RO o zachodzie słońca (RAW str. 109)
- [x] `phobias-data.mjs` — 8 fobii z tabeli k8 (Efekt + Przełamanie), również edytowalne
- [x] **Przełamanie**: przycisk rzuca RO na Mądrość ST 15; sukces = Przełamanie i +1 do serii,
  trzy z rzędu leczą fobię na stałe (wpis znika); porażka zeruje serię i zapala stan „Lęk!"
- [x] Piki serii 0/3 na wierszu fobii + przełącznik „wyzwalacz w zasięgu"
### 4.1a Egzekwowanie stanów chorób (`disease-effects.mjs`)
Mechanika mieszka osobno od tekstu (`diseases-data.mjs` cytuje podręcznik i nie może dryfować;
`config/disease-effects.mjs` koduje decyzje, jak to zdanie przekłada się na dnd5e).
**22 z 24 stanów** ma egzekwowaną część mechaniczną; wszystkie zweryfikowane na żywo.

- [x] **Active Effects, jeden per (wpis choroby, stan)** — realne, widoczne efekty w zakładce
  Efekty, nie ukryta matematyka przy rzucie. Gracz z Utrudnieniem może pokazać palcem powód.
  Moduł jest właścicielem tylko swoich efektów (flaga `diseaseEffect`); ręcznie dodanych nie rusza,
  a ręcznie wyłączonego nie włącza z powrotem
- [x] **Kluczowe odkrycie**: dnd5e 5.3 ma `AdvantageModeField` na `abilities.<x>.check.roll.mode`,
  `.save.roll.mode` i `skills.<id>.roll.mode` (tryb ADD, −1 = Utrudnienie), a rzut umiejętności
  **łączy** tryb cechy z trybem umiejętności (`AdvantageModeField.combineFields`). Dlatego
  „Utrudnienie w Testach Cech opartych na Charyzmie" to **jedna** zmiana, obejmująca też testy
  umiejętności opartych na CHA — zgodnie z tym, jak Neuroshima rozumie „Test Cechy"
- [x] Nadpisania wartości: `int.value` → 6 / 2 (Thurman), `movement.walk` → 0 (OVERRIDE)
  lub ×0.5 (MULTIPLY, Osteoporoza), `senses.darkvision` → 18 (UPGRADE, Draculi)
- [x] Stany i odporności: `prone` (Niewydolność krytyczny), `frightened` (Paranoja krytyczny),
  **odporność** na `frightened` przez `traits.ci` (Thurman krytyczny)
- [x] **Utrudnienie do ataków** — dnd5e nie ma pola `attack.roll.mode`, więc jedzie na
  `dnd5e.postBuildAttackRollConfig` (ten sam hook co bonusy ulepszeń). Zakres per cecha
  („Testach Ataku opartych na Sile" trafia tylko w broń na SIŁ) albo globalny.
  **Uwaga na kolejność**: `BasicRoll.buildConfigure` woła `applyKeybindings` (które rozwiązuje
  `options.disadvantage` w `options.advantageMode`) **przed** `buildConfig`/hookiem — ustawienie
  booleana w hooku jest cichym no-opem. Kod pisze `advantageMode` wprost, a istniejące Ułatwienie
  znosi się do normalnego zamiast być nadpisane, tak jak stackuje to 5e
- [x] **Przełączniki sytuacyjne** — stany warunkowe, których system nie widzi („w świetle dziennym",
  „jako pasażer pojazdu"), dostają chip na wierszu choroby; włączenie tworzy drugi AE, wyłączenie
  go usuwa. Syndrom Draculi ostry/krytyczny dokłada przycisk `1k4`/`1k6` za minutę ekspozycji
- [x] **Szał** (Szaleństwo bostońskie) — przycisk pod nieudanym rzutem, tylko dla MG.
  Zasada domowa MG: **każdy nieudany k20 poza Rzutem Obronnym**. RAW mówi „Testach Cech" przy
  ostrym i „każda porażka" przy krytycznym; dosłowne czytanie tego drugiego odpalałoby prompt
  przy RO, czyli praktycznie co rundę walki. Stan ostry reaguje tylko na testy INT/CHA
  (jak w RAW), krytyczny na wszystko poza RO. ST bywa tylko w głowie MG, więc przycisk pojawia się
  na każdym kwalifikującym się rzucie **poza** tym, o którym wiadomo, że się udał. Nic nie
  rozstrzyga się samo — k100 leci dopiero po kliknięciu
- [x] Backfill przy starcie świata: karty sprzed tej warstwy i zmiany w tabeli efektów
  dojeżdżają same; sync jest no-opem, gdy nic się nie różni
- [—] Świadomie **poza automatyką** (2 stany bez części mechanicznej + zdania czysto opisowe):
  „atakujesz wszystkich wokół", „jedyną akcją jest Unikanie", „tylko broń improwizowana",
  „nie przejdziesz 3 m w linii prostej". Panel wypisuje je pod stanem jako „Poza automatyką: …",
  żeby było widać, która połowa stanu jest egzekwowana

### 4.1b Krwawienia (`bleeding.mjs`, `config/krwawienia-data.mjs`)
- [x] Od 2026-11-01 każde krwawienie to osobny efekt ze swoim stanem: Hemofilia, Podstępny atak, Przycelowanie — tętnica,
  Kolory (Rdza/Rtęć/Stal), piła Juggernauta, w WKK dum-dum; Wyciek maszyny osobno. Ten sam się nie powtarza, różne
  trwają naraz; tyka i zatrzymuje się osobno, przyciski na kartach krwawienia, przypomnienie poza walką. Zasady i
  ustalenia MG — [docs/Krwawienia.md](docs/Krwawienia.md); przebieg — `PLAN_m7_zdolnosci.md` §8.

### 4.1c Spadanie [ZAGROŻENIE] (`falling.mjs`)
- [x] dnd5e 5.3 ma tylko **ikonę statusu** `falling` — zero obrażeń od upadku w całym systemie.
  Zaimplementowane wg RAW: 1k6 obuchowych za każde 1,5 m, Powalenie po uderzeniu (chyba że
  obrażenia wyniosły 0), upadek do cieczy = Reakcja + Test Siły (Atletyka) lub Zręczności
  (Akrobatyka) ST 10, sukces znosi obrażenia, porażka je połowi
- [x] **Mnożnik Osteoporozy** (×2 przewlekły/ostry, ×4 krytyczny) czytany z tabeli efektów, nie
  wpisany na sztywno — mnożniki się nie kumulują, wygrywa najgorszy, żeby „poczwórne" zastępowało
  „podwójne" zamiast zbijać się do ×8. Rozliczany po teście na ciecz, więc czyste wejście do wody
  oznacza brak obrażeń, a choroba nie ma czego mnożyć
- [x] Przycisk MG na pasku narzędzi + `game.neuroshima.falling.fall(actor, { metres, intoLiquid })`;
  dialog pokazuje mnożnik z góry, zanim cokolwiek poleci

### 4.2 Lekarstwa i dawkowanie
- [x] `chemia-data.mjs` — **35 pozycji** (leki przewlekłe, bojowe, popromienne, narkotyki, używki,
  materiały pirotechniczne) jako **Używki** (`consumable`, typ `lekarstwo`
  zarejestrowany w `terminology.mjs`), z cenami/dostępnością z tabeli LEKARSTWA (str. 132)
  i aktywnością „Zażyj dawkę" (`itemUses` + `autoDestroy`). Zastąpił `medicine-data.mjs` (12 pozycji)
- [x] Kompendium `neuroshima-2026-overrides.lekarstwa` budowane z tego samego pliku
      (`dev/packs/build-packs.mjs`) — jedno źródło prawdy, bez ręcznej edycji packa
- [x] **Przycisk „Weź dawkę"** na wierszu choroby: zużycie idzie przez **natywną ścieżkę
  aktywności przedmiotu**, więc lek zachowuje się tak samo brany z panelu i z listy Używek
  (uses → quantity → autoDestroy). Stary loot bez aktywności (np. „Wapniak (20)") ma fallback
  na dekrementację `quantity` — dzięki temu istniejące karty działają bez migracji ekwipunku
- [x] Rozwiązywanie zapasu: jawny link do przedmiotu → dopasowanie po kluczu leku →
  luźne dopasowanie po nazwie (to ostatnie sprawia, że „Wapniak" trafia w „Wapniak (20)",
  a „Actinix" w „Actinix/Rephidal")
- [x] Brak leku w ekwipunku → dialog „dodać opakowanie?" importujący z kompendium
  (fallback: budowa przedmiotu wprost z `chemia-data.mjs`, gdy pack nie jest zbudowany)
- [x] Karta czatu z narracją — losowa linia per lek („*Góra chrupie kredową tabletkę wapniaka,
  krzywiąc się na smak tynku*"), plus zapas i ostrzeżenie przy ≤1 dawce
- [x] **Zachód słońca** (przycisk MG na pasku narzędzi + `game.neuroshima.health.sunset()`):
  każdy, kto nie wziął dziś dawki, rzuca RO na Kondycję ST 10 — naturalna 20 wraca do stanu
  przewlekłego, naturalna 1 pogarsza o dwa stany, porażka o jeden. Raport zbiorczy szeptem do MG
- [x] „Dzień" to dzień kalendarza świata (`dzienSwiata`, `world-clock.mjs`) — od 2026-10-07, decyzja MG
  „zawsze czas gry”. Wcześniej osobny licznik `dayCounter`, bo przy stole nie przesuwano zegara świata;
  M1 i tak oparł na zegarze stabilizację, kalendarzyk i znaczniki Wyczerpania, więc zegar trzeba
  przesuwać (Długi odpoczynek MG robi to sam, +24 h). Zachód słońca kończy dzień, który pokazuje zegar,
  i ostrzega przed drugim przebiegiem tego samego dnia — zapomniane przesunięcie zegara widać, zamiast
  cicho liczyć wczorajszą dawkę jako dzisiejszą. Przeniesienie stanu: `migration/migrate-dni-swiata.mjs`

### 4.3 Migracja z pól tekstowych (`migrate-health.mjs`)
- [x] Stan chorób/fobii/Fuksów żył wcześniej w trzech miejscach i trzech formatach:
  biografii (`<h1>CHOROBA: X</h1>`), `system.details.bond` („Zdrowy na X (lek)") oraz
  `.ideal`/`.flaw` („Fuksy: 3", „Zranienie: 2" + ręczny opis choroby)
- [x] 11 postaci zmigrowanych; plan jest **jawną tabelą per aktor**, nie regexem — formaty
  są niespójne, a to są żywe karty BG
- [x] Homebrew zachowany: „Lekarz i Farmaceuta" Raynalda (tabela k20 podmienianych tabletek)
  wylądował w notatkach choroby; „Narkoleptyk"/„Wyczulony" zostawione w polu Słabości,
  bo to nie choroba ani fobia
- [x] Sprzeczność u Góry rozstrzygnięta: pole Więzi mówiło „Zaburzenia błędnika (Actinix)"
  (kopiuj-wklej z Buźki), biografia i realny przedmiot mówiły Osteoporoza/Wapniak — wygrały te drugie
- [x] Reptiliofobia Carsona (spoza tabeli k8) przelosowana → **Pirofobia** (k8 = 6);
  przełamania wyrównane do RAW (1h/8h zamiast rozjechanych 24h)
- [x] Loot udający narzędzia zamieniony na realne przedmioty `tool` z `toolkits-data.mjs`:
  Rusznikarz (Carson), Kowal (Dante), Kucharz (Góra), Medyk (Iris), Ślusarz (Kluczyk)
- [x] Sekcja „BRONIE SPECJALNE" Buźki przeniesiona na opis przedmiotu Koktajl Mołotowa
- [x] `createToolkits(actor, { only })` — nowa opcja, żeby dołożyć pojedynczy zestaw

- [x] ~~Upojenie (4 levels, Kac mechanic)~~ — **stale, duplikat.** Zrobione, patrz §1.5b (4 stopnie,
  kumulatywne, HUD, `game.neuroshima.conditions.drink()`/`soberUp()`). Ten wpis powinien był
  zniknąć przy zamknięciu §1.5b i zamiast tego przeżył jako martwy TODO — znaleziony przy
  porządkach 2026-08-21
- [~] Environmental hazards. **Głód i Odwodnienie wykreślone** — zrobione w `actors/party-supplies.mjs`
  (`consumeDailyNeeds`: dzienne zapotrzebowanie z ekwipunku, pół racji bez konsekwencji, poniżej —
  RO KON ST 10 dla jedzenia i automatyczne Wyczerpanie dla wody, znaczniki `malnutrition`/`dehydration`,
  źródła `niedozywienie`/`odwodnienie`, których DO nie zdejmie). Wpis przeżył jako martwy TODO,
  tak samo jak Upojenie i Skażenie wyżej — znaleziony przy porządkach 2026-08-25.
  **Podpalenie wykreślone** — `combat/podpalenie.mjs`, v0.14.5 (1k4 ognia na początku tury,
  `duration` FVTT zamiast własnego licznika, płomień Sequencera na żetonie, akcja „Ugaś się"
  w panelu STAN). **Przemarznięcie, Uduszenie i Sen** (doba bez snu) — zrobione w M1 E7 (2026-10-07):
  `actors/zagrozenia.mjs`, narzędzie MG „Zagrożenia”
- [x] Rest activities — **polowanie i gotowanie zrobione** (`party-supplies.mjs`: `hunt()` — 1 h,
  Test Mądrości (Sztuka przetrwania) ST 15; `cook()`). Czyszczenie broni było gotowe od dawna (§1.7, aktywność
  odpoczynku 1 h). Rozrywka, plotkowanie, hazard i aktywności Długiego postoju (praca, trening, budowa bazy, koszt
  utrzymania) — M5, 2026-10-12 (`PLAN_m5_postoj.md`)
- [~] Vehicles (actor type + combat + chase system) — projekt: [PLAN_poscigi.md](PLAN_poscigi.md)
  (2026-09-11). **Zrobione:** `config/vehicles-data.mjs` (14 podwozi z tabeli s. 262, środowiska
  pościgu, stałe zasad); `scenes/poscig.mjs` + `scenes/poscig-canvas.mjs` — generowana plansza
  pościgu (niewidoczna siatka kwadratowa o boku toru — pierwotnie gridless, poprawione 2026-09-12; 1 znacznik = 36 m = 200 px, proceduralna pustynia z trójwarstwową paralaksą
  w `canvas.primary`, 12 numerowanych torów, dolna strefa swobodna na warstwę Rysunków MG);
  GMT400 przestawiony na podwozie Hammer (PW 180 zostaje — decyzja MG); nowy aktor
  „Hammer Posterunku" jako ścigający; `scenes/poscig-ui.mjs` — kontekstowy przycisk MG
  w narzędziach sceny („Nowy pościg" / „Ustawienia planszy") z pełną konfiguracją: tory,
  środowisko i ST, runda, tempo tła, dostawianie pojazdów. Scena testowa: „Pościg — test".
  Przyciąganie do torów i recentrowanie pola (`scenes/poscig-snap.mjs`) — gotowe.
  **Zostaje:** karta pojazdu (podklasa `VehicleActorSheet`), paleta manewrów z ruchem
  potwierdzanym kliknięciem, tabele k20 Awarii i Komplikacji. Istniejące zależności: `actors/party-travel.mjs` (paliwo pojazdu),
  `actors/vehicle-portrait.mjs` — oba wstrzykują się w `renderVehicleActorSheet`.
  Siedem cichych pułapek v14 znalezionych po drodze: PLAN §9a / ARCHITECTURE §11.
  Domknięcie rozdziału — `PLAN_beta.md` M4
- [x] Crafting system (schematy, produkcja, naprawa) — v0.17.0 (`PLAN_beta.md` M2); szabrowanie, bebeszenie i rozbiórka — M5 (2026-10-12)
- [ ] Drones — M3

## Phase 5: Content & Polish
- [~] **Tracer/Muzzle VFX** — muzzle flash + bullet tracer żywe dla P/KS/DS/MS (własny silnik PIXI, patrz §1.21); OZ świadomie bez tracera (poza zakresem). Wybuch granatu ma efekt z grafik sceny „!!SZABLONY!!" i ślady po
  wybuchu (changelog 2026-09-06 (7) i (11)); iskry/krew trafienia i screen shake — po becie
- [x] **Compendia broń i pancerze** — zbudowane w v0.11.0 (patrz Changelog). `bron` 74 pozycje
  (złożone z tabel `Tabele/Bronie/*.md` + Zbrojowni), `pancerze` 17 pozycji wraz z czterema
  regułami, których moduł nie miał. Rozpoznanie: [HANDOFF_bron_pancerze.md](HANDOFF_bron_pancerze.md).
  **Ten punkt stał tu jako `[ ]` jeszcze po wydaniu v0.11.0** — znalezione przy porządkach 2026-08-22
- [x] **Ikony pancerzy** — 36 plików w `icons/armor/` (v0.14.15 i batch 40). Stało tu jako `[ ]`
  od v0.11.0
- [x] **Bestiariusz** — 51 istot, kompendium `neuroshima.bestiariusz`. ~~Enemy sheets + bestiary imports~~
  było tu jako `[ ]` mimo że warstwa jest gotowa i zweryfikowana — patrz podsekcja „Bestiariusz"
  na końcu Phase 3 wyżej (dodana przy porządkach 2026-08-21, bo ta praca nigdy nie dostała
  własnego miejsca w tym trackerze)
- [ ] Color profiles (Stal, Rdza, Rtęć, Chrom) — **po becie** (`PLAN_beta.md` §4); Kolor Kobaltu to
  osobna nakładka stołowa (`scripts/wkk/`)
- [ ] Regional price tables — M5
- [ ] UI polish, tactical HUD
- [ ] **Czat: separatory tur + podsumowanie akcji w turze** (MG 2026-10-02) — pionowa kreska przy
  zmianie tury; z kart widać, co kto zrobił (dwa ataki, atak bonusowy, interakcja). Bez liczenia
  i bez blokad — sama widoczność. Jedno ze źródeł zdarzeń [I]: linie lalki (`PLAN_paper_doll.md` §7)
- [x] **Przedmioty upuszczone na scenie** — kafle (Tile) z danymi przedmiotu, zapis przez aktywnego
  MG (wzorzec kolczatki), także broń NPC przy 0 PW — `actors/ground-items.mjs`, changelog 2026-10-03.
  Zostaje: test przekaźnika z drugą przeglądarką gracza
- [—] **Ikony broni per-typ** (`weapons/icons.js`) — **plik usunięty w v0.13.0**. Był osierocony
  od 2026-08-21 (jedyny importer, `scripts/main.js`, był martwym duplikatem entry pointu).
  Zadanie okazało się zrobione gdzie indziej: broń obsługuje hook `preCreateItem`
  w `config/weapons.mjs` (`WEAPON_ICON_MAP` + aliasy + fallback per typ broni), a amunicja,
  granaty i materiały wybuchowe mają pole `icon` przy każdej z 34 pozycji w `config/ammo-data.mjs`.
  Jedyne, co `icons.js` wnosił ponad to, to dopasowanie po słowach kluczowych dla itemów robionych
  ręcznie — i to wadliwe (reguła `"bolt"` dla karabinów powtarzalnych przechwytywała bełty do kuszy,
  klucz `"ar"` łapał *Barrett*, a hook nadpisywał też ikony ustawione ręcznie przez MG)

---

## Changelog

### v0.23.0 — Tworzenie postaci (K11), plecak-paczka, tabliczki Chorób i Fobii (2026-11-29)

Wymaga **dnd5e 6.0.6** i Foundry **14.367+** (zweryfikowane na 14.369) — bez zmian względem v0.22.0. Przebieg i decyzje
MG: `PLAN_tworzenie_postaci.md` §8 (D1–D39); szczegóły — wpisy niżej. Bramka wydania — raport `logs/release/0.23.0-*.json`.
Migracja plecaka (`api.migration.migratePlecak()`) poszła w kampanii 2026-11-28 po kopii zapasowej; drugi przebieg jest pusty.

Co zobaczy stół:
- **Okno „Tworzenie postaci” (E0–E8):** osiem kroków w kolejności podręcznika w jednym oknie — Klasa, Cechy (szablony
  A/B/C, zakup za 27 pkt, przydział ręczny, limit 18 przy tworzeniu), Pochodzenie, Sztuczka albo gamble, Sprzęt, Wygląd
  i wiek, Choroba i fobia, Podsumowanie z [Zatwierdź]. Wybory dnd5e (klasa, Pochodzenie, awanse) rysują się w treści
  kroku. [Losowa postać] rzuca kroki 1–7 wg podręcznika; start na wyższym poziomie; narzędzie MG **Nowa postać**.
  Wymagania Sztuczek (53) liczone na żywej postaci także w oknie awansu i przy drugiej klasie.
- **Sklep startowy:** cały towar handlu z cenami Koloru, budżet, koszyk, udźwig na żywo, podglądy kart przedmiotów,
  plecak klasy jako przedmioty; cena na kartach przedmiotów w całym module („50 gb”).
- **Plecak-paczka:** slot Plecy na lalce; zdjęcie albo zrzucenie kładzie na ziemi jedną paczkę z zawartością; luzem bez
  plecaka (lalka ostrzega).
- **Pregeni Jazdy Próbnej** przebudowani do RAW (D30); pełne PW na start (KON podniesiona przy tworzeniu podnosi też
  bieżące PW); zmiana klasy w trakcie tworzenia nie uruchamia umierania ani krwi Splattera.
- **Choroby i Fobie:** zatwierdzone tabliczki (oliwkowe i różowe) w panelu Stan zdrowia, na pasku Stan, w kroku 7 i na
  efektach; ręcznie wyłączony efekt choroby zostaje wyłączony.
- **Grafika:** plecaki klas, Cechy i domyślne grafiki (Codex); profil wykończeń `noe-m9-r08`.
- **Narzędzia:** rejestr przeglądu (K6 R0–R2), wspólna powłoka narzędzi deweloperskich, Poligon `poligon:go`.

### K11 — Tworzenie postaci: opis Sztuczek i zdolności (2026-11-29)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E8, runda 5”, D39.
- Nazwy Sztuczek, zdolności klas i zdolności Pochodzeń w oknie Tworzenie postaci: najechanie pokazuje kartę z opisem,
  klik otwiera okno zdolności. Karty klas mówią, co klasa daje na 1. poziomie.
- Listy zdolności w oknie awansu (także przy awansie postaci): ta sama karta nad nazwą.

### Choroby — ręcznie wyłączony efekt zostaje wyłączony (2026-11-29)

`actors/disease-effects.mjs`. Efekt choroby, który MG wyłączył na karcie, włączał się sam: odświeżenie efektu
(zmiana nazwy wpisu albo danych choroby) zapisywało `disabled: false`, a zmiana stopnia zastępowała efekt nowym,
włączonym. Teraz wyłączenie należy do wpisu choroby — przeżywa odświeżenie i zmianę stopnia (osobno dla efektu
sytuacyjnego). Quench `choroby`.

### M9 — Tabliczki Chorób i Fobii (profil noe-m9-r08, 2026-11-29)

`HANDOFF_health_icon_finishes.md`, `PLAN_m9_style.md` §7.2.
- **Choroby i Fobie z tabliczką**: zatwierdzone przez MG oliwkowe (Choroby) i różowe (Fobie) tabliczki ze ściętymi
  narożami — w panelu Stan zdrowia, na pasku Stan, w kroku 7 tworzenia postaci i na efektach chorób. Własna grafika
  efektu i ręczne wyłączenie zostają.
- **Silnik wykończeń**: profil `noe-m9-r08` (rodziny `disease`, `phobia`, rola `health`), 22 eksporty; 782 wcześniejsze
  zatwierdzenia przeniesione po sprawdzeniu, że nic się w nich nie zmieniło.

### K11 — Tworzenie postaci: Rzuty Obronne, podgląd plecaka, czytelny krok 7 (2026-11-29)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E8, runda 4”, D3, D38.
- **Rzuty Obronne klasy**: krok Biegłości mówi „Rzut Obronny na Inteligencję”, nie „Inteligencja” (klasa nie daje
  biegłości w Cesze).
- **Plecak, zestaw (B) i wydany sprzęt** z podglądem jak w sklepie: dymek z kartą, klik rozwija ją pod listą.
- **Choroba i fobia**: wybór z trzech (dwie wylosowane albo „żadna z dwóch”), jedno podpisane pole Cechy — premia albo
  kara — z wynikiem w opcjach, lek z podpisem. Dobrowolny rzut wiąże (rozstrzygnięcie autora systemu, D3).

### K11 — Tworzenie postaci: sklep startowy po przeglądzie, pełne PW na start (2026-11-29)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E8, runda 3”, D36–D38.
- **Podgląd przedmiotu**: karta dnd5e w dymku nad nazwą, klik rozwija ją w wierszu; ulepszenia i prowiant bez wpisu w
  kompendium — karta z danych. Cena na kartach przedmiotów w całym module: „50 gb” zamiast gołej liczby.
- **Poza budżetem**: na dole listy, zwinięte; kolejność stała w trakcie zakupów, na co nie starcza reszty — przygaszone.
  Lista sklepu nie wraca już na górę po każdym [+].
- **Korekta budżetu** ± gb w kroku Sprzęt, w Podsumowaniu i na szepcie do MG.
- **Pełne PW na start**: KON podniesiona w kroku Cechy (po wyborze klasy) podnosi też bieżące PW — wcześniej każda
  postać z KON ≥ 12 zaczynała ranna (Brutal 16/18, Losowa na 4. poziomie 34/36).

### K11 — Tworzenie postaci: poprawki po przeglądzie E8, runda 2 (2026-11-29)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E8, runda 2”, D33–D35.
- **[Zmień klasę] nie zabija postaci**: PW zdjęte przez okno awansu w trakcie tworzenia nie uruchamiają umierania
  (Zranienie, Nieprzytomność, Powalenie, Krwawienie) ani krwi Splattera; obrażenia — jak zawsze.
- **Szablony Cech**: C Wszechstronny · A Wyspecjalizowany · B Skrajny (wg rozrzutu), na start A.
- **Cechy w oknie awansu** (Premia z Pochodzenia, Rozwój Cechy): wartość to odczyt — zmieniają ją tylko [−]/[+];
  stała premia bez ramek, zablokowane Cechy wyszarzone bez przycisków, [−]/[+] na wysokości liczby.
- **Sklep startowy**: wiersz rośnie z długą nazwą.
- **Koniec tworzenia**: okno zamyka się samo i pokazuje kartę, gdy nic nie czeka; [Cofnij zatwierdzenie (MG)] na szepcie.

### K11 — Tworzenie postaci: poprawki po przeglądzie E8 (2026-11-29)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E8”, D32.
- **Cechy: zakładki Szablon i Przydział ręczny.** Szablony (nazwy i kolejność poprawione w rundzie 2 — D33) rozdane
  pod klasę wg s. 49; wartości zamienia się przeciągnięciem na inną Cechę albo klik-klik (klawiatura, dotyk); bez
  osobnej zakładki „Gotowe” (to szablon A). Przy „tylko zakup” w Szablonie zostaje sam A.
- **Przydział ręczny nie skacze**: stałe kolumny, ta sama plakietka wymagania w obu stanach — [+] nie ucieka spod kursora.
- **Krok „Zdolności klasowe”** bez drugiego paska „Items” (wszystkie okna awansu); klucz przetłumaczony.
- **Opis wyborów nad menedżerem** bez „Wybory klasy”: „Brutal • Poziom 1 • Krok 3 z 5”; „Cofanie …”, „Awans — …”.

### K11 — Tworzenie postaci E8: jedno okno od początku do końca (2026-11-28)

`PLAN_tworzenie_postaci.md` E8, D31 (§8).
- **Wybory dnd5e w oknie tworzenia**: menedżer awansu (klasa, Pochodzenie, Sztuczka, awanse do poziomu startowego)
  rysuje się w treści kroku bez ramki; jego [Wstecz]/[Dalej]/[Zakończ] i [Przerwij] to stopka okna, po [Zakończ] okno
  idzie dalej. Okno odłączone — zwykłe okno awansu, to przygaszone.
- **Stopka każdego kroku**: [Wstecz], „Krok n z 8”, przyciski kroku i [Dalej].
- **Pytania kartą w oknie** (`actors/tworzenie-pytanie.mjs`): Zatwierdź, Zmień…, Przerwać wybory?, Niedokończony wybór,
  wiek 30–49, Ulubiona broń, Mój biom, Wychuchana spluwa. Z karty postaci — jak przedtem.
- Quench `tworzenie-okno` 42/42, e2e `tworzenie-postaci` (34 kroki menedżerów — wszystkie w oknie).

### K11 — Tworzenie postaci E7: Losowa postać, testy, dokumentacja (2026-11-28)

`PLAN_tworzenie_postaci.md` E7 i reszta E6 (§8).
- **[Losowa postać]**: kroki 1–7 rzutami z podręcznika i szybkimi ścieżkami, z przerwą tylko na wybory gracza
  ([Dalej losowo] wznawia); pole w narzędziu MG „Nowa postać”.
- **Księga Cech po zatwierdzeniu** dopisuje zmiany z awansów; **„nie ustawiono”** przy zdolności z pustym wyborem na
  karcie (Ulubiona broń, Wychuchana spluwa).
- e2e `tworzenie-postaci` (Spec, Brutal w Rdzy, losowa na 4. poziomie) w oknie gracza; Quench `tworzenie-okno` 35/35.
- Pregeni Jazdy Próbnej przebudowani do RAW (D30): Gotowe wartości wg klas, Carson zakupem 27 pkt; z plecakiem.

### K11 — Tworzenie postaci E4b: plecak-paczka (2026-11-28)

`PLAN_tworzenie_postaci.md` E4b (§7.2, §8, D22–D26).
- **Slot Plecy** na lalce i plecak, który niesie wszystko spoza lalki. Zdjęcie albo zrzucenie (Akcja) kładzie na ziemi
  jedną paczkę z zawartością; podniesienie bez plecaka — na Plecy, z plecakiem — zawartość do niego.
- **Luzem** bez plecaka (lalka ostrzega), wymiana noszonego plecaka z zawartością albo bez, plecak klasy z kroku Sprzęt
  od razu na Plecach.
- **Migracja** `api.migration.migratePlecak()`: plecak na Plecy każdej postaci, bez ruszania przedmiotów (podgląd,
  powtórka, cofnięcie); plecak z Roll20 przejęty, nie dublowany. Kampania zmigrowana 2026-11-28 po kopii zapasowej
  (8 postaci graczy: 5 przejętych, 3 nowe).
- Ładownia pojazdu wiąże magazynek z bronią po id, nie po kolejności wyniku.
- Testy: Quench `plecak` 12/12; całość 1781/1781. Poligon: sonda `plecak` na Arenie.

### K11 — Tworzenie postaci E6: Podsumowanie, [Zatwierdź], start na wyższym poziomie (2026-11-27)

`PLAN_tworzenie_postaci.md` E6 (§8), bez [Losowa postać].
- **Krok 8** (`actors/tworzenie-podsumowanie.mjs`): braki z przejściem do kroku, Cechy z księgi ze źródłami i „poza
  księgą”, postać w skrócie, wybory na później (Ulubiona broń, Mój biom) z [Ustaw]. [Zatwierdź tworzenie]: Fuks na
  start (Rtęć 0), Cechy do 20, kroki zamknięte, szept do MG; MG może cofnąć.
- **Start na N. poziomie**: po zatwierdzeniu [Awansuj na poziom k] w tym samym oknie (okno awansu dnd5e).
- **PW z Kolorem** (`actors/pw.mjs`, D19): korekta za każdy awans; kampania nie ma ustawionego Koloru — bez zmian.
- Okno nie ma już kroków „zrób na karcie”.
- Testy: Quench `tworzenie-zasady` 64/64, `tworzenie-okno` 31/31. Poligon `kreator`: sondy `podsumowanie`,
  `nowa-postac-poziom`.

### K11 — Tworzenie postaci E5: Wygląd i wiek, Choroba i fobia (2026-11-27)

`PLAN_tworzenie_postaci.md` E5 (§8).
- **Krok 6** (`actors/tworzenie-wyglad.mjs`): imię, płeć, opis, sylwetka k6, wzrost i waga z jej wzorów, wiek wpisany
  albo 10 + 5k10, [Losuj wszystko]; obowiązki z wieku i Koloru, przy 30–49 wybór choroba albo fobia (D4). Zapis do
  Biografii karty.
- **Krok 7** (`actors/tworzenie-choroba.mjs`): obowiązkowe i dobrowolne, 2 × k8 na czacie zapisane w stanie, przyjęcie
  +1 do Cechy (≤ 18) z wpisem na zakładce Stan zdrowia i 3 dawkami leku przypiętymi do wpisu (Hemofilia — lek do
  wyboru), odmowa obu −1 tylko dobrowolnej, [Zmień]. Zmiana wieku albo Koloru po kroku cofa go.
- Testy: Quench `tworzenie-zasady` 64/64, `tworzenie-okno` 29/29. Poligon `kreator`: sonda `wiek-choroba-fobia`.

### K11 — Tworzenie postaci E4: Sprzęt początkowy (2026-11-27)

`PLAN_tworzenie_postaci.md` E4 (§3.4, §8).
- **Krok Sprzęt** (`actors/tworzenie-sprzet.mjs`, zasady `config/sklep-startowy.mjs`): plecak klasy jako przedmioty (NOE
  z paczek, WKK „zawsze”), prowiant i woda w Zasobach; wybory (instrument do 50 gb, dowolny zestaw narzędzi) i tytuły
  książek naukowca (k100 albo własny); (A) gamble albo (B) zestaw.
- **Sklep startowy**: cały towar handlu, ceny z Kolorem (Rdza ×2, Stal ×½ broń i amunicja, Chrom ×½ leki), budżet
  (A + 50 za rezygnację ze Sztuczki + 100 gb × poziom przy starcie wyżej), koszyk, udźwig na żywo; Nówka sztuka
  (Asgard) poza budżetem; reszta → amunicja wybranego kalibru (D5).
- [Weź sprzęt] daje wszystko jednym zapisem ze znacznikiem na każdej sztuce; [Zmień sprzęt] zabiera dokładnie to.
  Broń bez naboi (D14). Zmiana klasy albo budżetu po wydaniu cofa krok.
- Testy: Quench `tworzenie-zasady` 61/61, `tworzenie-okno` 27/27. Poligon `kreator`: sonda `sprzet`.

### K11 — Tworzenie postaci: poprawki po przeglądzie E0–E3 (2026-11-27)

`PLAN_tworzenie_postaci.md` §8 „Po przeglądzie E0–E3”.
- **Kuloodporność**: „brak pancerza, hełmu i tarczy” to warunek działania, nie wymaganie wyboru (MG) — wybrać można
  w pancerzu, okno mówi „działa tylko bez … — teraz noszone: …” (`ocenWymagania` → `nieDziala`). Ochraniacze liczą się
  jak pancerz (autor systemu, D4 — ta sama reguła co silnik TT).
- **Zmiana klasy po Cechach otwiera krok Cech od nowa**: zapis pamięta klasę (`klasaCech`), fakt `cechy` cofa krok przy
  innej klasie, szkic rozdany pod nową klasę, uwaga w kroku. Wybrana Sztuczka z niespełnionymi już wymaganiami ma uwagę
  w kroku 4.
- Testy: Quench `tworzenie-zasady` 54/54, `tworzenie-okno` 23/23.

### K11 — Tworzenie postaci E3: Sztuczka albo gamble, wymagania w awansie i przy drugiej klasie (2026-11-27)

`PLAN_tworzenie_postaci.md` E3 i E3b (§8).
- **Krok Sztuczka albo gamble** (`actors/tworzenie-sztuczka.mjs`): 53 Sztuczki wg kategorii z wymaganiami ocenionymi
  na postaci, filtr „tylko dostępne” i szukanie; [Szybko: Ćwiczenie czyni mistrza] przez okno awansu (limit 18 — Cecha
  na 18 bez [+], z uwagą); [Biorę 50 gambli] (do budżetu sprzętu w E4); [Zmień] cofa Sztuczkę z premią. Premia ASI
  Sztuczki trafia do księgi. D7: gracz nie wybierze niespełnionej, MG — po potwierdzeniu, z oznaczeniem braków.
- **Wymagania na żywej postaci** (`actors/wymagania-postaci.mjs`): stan z karty i z Oporządzenia (pancerz, hełm,
  tarcza — Kuloodporność). Ta sama ocena w kroku wyboru Sztuczki w oknie awansu (4/8/12, „Zdolność z profesji /
  Sztuczka”): niespełnione z powodem, gracz — wyszarzone, MG — do wyboru. Upuszczenie drugiej klasy sprawdza jej
  wymaganie wstępne (s. 59): gracz dostaje odmowę z powodem, MG — pytanie (D20).
- Testy: Quench `tworzenie-zasady` 53/53, `tworzenie-okno` 21/21; całość 1748/1748 w piaskownicy. Poligon `kreator`:
  sondy `sztuczka-albo-gamble`, `wymagania-awans`.

### K11 — Tworzenie postaci E2: Cechy i Pochodzenie w oknie (2026-11-27)

`PLAN_tworzenie_postaci.md` E2 (§8).
- **Krok Cechy** (`actors/tworzenie-cechy.mjs`): zakładki Zestaw A/B/C (rozdany pod klasę, zmiana przy Cesze zamienia
  wartości), Zakup za 27 pkt (licznik, ±1 z powodem) i Gotowe wg klasy. Wymaganie klasy blokuje zapis z powodem przy
  Cesze. Zapis do księgi: baza podmieniona, wynik liczony od nowa — powtórzenie kroku po Pochodzeniu zostawia premię.
  Ustawienie świata **Tworzenie postaci: Cechy Bazowe** (D2: oba sposoby, tylko zestaw, tylko zakup).
- **Limit 18 w danych** (D1, §3.2): `abilities.<k>.max = 18` od rozpoczęcia tworzenia (także „Nowa postać”);
  [Przerwij tworzenie] przywraca 20. Okno awansu ostrzega „+1 KON przepada — limit 18 przy tworzeniu” przed
  zatwierdzeniem kroku premii; stopka MG pokazuje księgę, to, co przepadło, i „poza księgą” (D16).
- **Krok Pochodzenie** (`actors/tworzenie-pochodzenie.mjs`): 12 kart (k12, +1/+1, trzy zdolności z k6), [Losuj k12],
  okno awansu tła z przyciskiem **Losuj k6** w kroku zdolności; zachowanie z tabeli, k4 albo własne → Cechy charakteru
  (D11); [Zmień Pochodzenie] cofa premię, zdolność i wpisy księgi. Tło przeciągnięte spoza okna czeka na [Dalej].
- Stan i księga w `actors/tworzenie-stan.mjs` (wspólne dla okna i kroków).
- Testy: Quench `tworzenie-zasady` 52/52, `tworzenie-okno` 13/13; całość 1739/1739 w piaskownicy. Poligon `kreator`:
  sondy `cechy`, `limit-18`, `pochodzenie`; `od-zera` przepisana.

### K11 — Tworzenie postaci E1: okno, krok Klasa, „Nowa postać” (2026-11-27)

`PLAN_tworzenie_postaci.md` E1 (§8).
- **Okno „Tworzenie postaci”** (`actors/tworzenie-postaci.mjs`, `styles/tworzenie.css`): osiem kroków w kolejności
  podręcznika na szynie, stan we fladze `tworzenie` (zamknięte okno wraca do tego samego kroku), zablokowany krok da się
  obejrzeć z powodem. Krok Klasa: sześć kart z Podsumowania klas, [Losuj k6] na czacie, [Wybierz] uruchamia okno awansu
  i czeka na jego koniec, [Zmień klasę] cofa klasę na 1. poziomie. Kroki 2–8 na razie mówią, co zrobić na karcie.
- **Wejścia:** baner czystej karty [Stwórz postać]; pigułki kroków w nagłówku postaci w trakcie tworzenia; narzędzie MG
  **Nowa postać** w katalogu aktorów (imię, gracz, poziom startowy) — gracz dostaje postać i okno od razu.
- Testy: Quench `tworzenie-zasady` 46/46, `tworzenie-okno` 7/7; całość 1727/1727 w piaskownicy. Poligon `kreator`:
  sondy `okno-klasa` i `nowa-postac-mg`, trzy przepisane.

### K11 — Tworzenie postaci E0: zasady, dane, zestawy (2026-11-27)

`PLAN_tworzenie_postaci.md` E0 — bez interfejsu; okno przychodzi w E1.
- **Zasady** (`config/tworzenie-rules.mjs`, dane `config/tworzenie-data.mjs`): zestawy A/B/C, zakup za 27 pkt (ta sama
  funkcja, co 24 pkt towarzysza), gotowe wartości wg klasy, wymaganie klasy i nowej klasy, limit 18/20 i księga Cech,
  obowiązki choroby i fobii z wieku i Koloru, nagroda +1 i kara −1, budżet sprzętu, reszta → amunicja, PW i Fuks z Koloru.
- **Wymagania Sztuczek** (`config/wymagania.mjs`): 53 teksty `req` rozbierane na strukturę ścisłym parserem; jedna ocena
  także dla wymagania klasy. Kuloodporność: „brak pancerza, hełmu i tarczy” (NOE s. 104).
- **Dane RAW:** Tabela zachowań (12 × k4) przy Pochodzeniach i na ich kartach, kolumny Podsumowania klas, sylwetka, wiek;
  Fuks startowy jako źródło `start`. 30 RollTables w paczce `tabele` (folder „Tworzenie postaci”), z nimi Książki
  naukowca (k100, lista od MG).
- **Sprzęt początkowy** (`config/zestawy-data.mjs`, D17): każda pozycja zestawu każdej klasy to przedmiot. Dziesięć wierszy
  Różności (lina, śpiwór, książka, super klej, taśma, zapałki, świeczka, lusterko, kulki stalowe, zapalniczka) dostało
  przedmioty w paczce `sprzet` i odnośniki w tabeli szabrowania; 31 rzeczy bez wiersza to WKK „zawsze” (zasada 48).
  Bez Kobaltu plecak klasy waży dokładnie tyle, co w podręczniku (`validate-packs`); z Kobaltem te rzeczy ważą
  realistycznie (zasada 49, `wkk/items/waga-plecakow.mjs`).
- Testy: Quench `tworzenie-zasady` 42/42; całość 1716/1716 w piaskownicy.

### v0.22.0 — Zdolności poziomów 1–3 (M7), ruch i ekonomia tury (M8), nowy wygląd w toku (M9) (2026-11-22)

Wymaga **dnd5e 6.0.6** i Foundry **14.367+** (zweryfikowane na 14.369) — bez zmian względem v0.21.0. Przebieg i decyzje
MG: `PLAN_m7_zdolnosci.md` §8, `PLAN_m8_ruch_i_ekonomia_akcji.md` §13, `PLAN_m9_style.md` §9; szczegóły — wpisy niżej.
Testy przed wydaniem: Quench 1663/1663 w piaskownicy; bramka wydania — raport `logs/release/0.22.0-*.json`. Migracja
świata M8 (`game.neuroshima.migracje.m8`) idzie sama przy starcie; drugi przebieg jest pusty.

Co zobaczy stół:
- **Zdolności (M7):** wszystkie zdolności poziomów 1–3 klas i profesji, wszystkie 53 Sztuczki i zdolności Pochodzeń
  mają plakietkę pokrycia; przyciski „po rzucie”, wsparcie sojusznika, kości raz na turę, Przycelowanie, karty MG.
  Pokrycie: klasowe 103/133 (48 pełnych), Sztuczki 53/53 (34), Pochodzenia 35/36 (21). `docs/Zdolnosci.md`.
- **Ruch i ekonomia tury (M8):** licznik ruchu i A/B/R/I w panelu Stan, linijka z budżetem, przyczyny trudnego terenu
  NOE (także bez Tiled), skoki wg NOE, Pomaganie, Wyczekanie, Reakcja, Zryw, ataki w slotach z „Sposobem ataku”,
  plakietka kosztu na kartach, „Ułóż pasek”, panel gotowości do tury z zegarem. Liczniki ostrzegają, nie blokują.
  `docs/Ruch-i-teren.md`, `docs/TT-i-reakcje.md`.
- **Wygląd (M9, w toku):** ciemne okna NOE i dnd5e oraz karty czatu niezależnie od motywu Foundry, kroje Roboto,
  nowa karta postaci (nagłówek, tabliczki, mierniki, wiersze z kosztem A/B/R/I i skosem niedostępności), 782 ikony
  w jednym stylu w kompendiach i na nowych przedmiotach. Pozostałe okna przechodzą na nowy język przed betą.
- **Poprawka dnd5e:** `InventoryElement#_onResize` przełącza kolumny w następnej klatce — koniec błędu „ResizeObserver
  loop” przy każdym otwarciu karty postaci (`config/dnd5e-fixes.mjs`).
- **Magazynki:** projekcje wszystkich broni przy starcie przelicza tylko aktywny MG — gracz po przeładowaniu w walce
  dostawał „Nie możesz tak po prostu wcisnąć tego komuś!” przy cudzej broni bez projekcji (`weapons/magazine.mjs`).
- **Bramka wydania:** okna e2e mają widok co najmniej 1024 × 768 (Chrome 157 ma wyższą ramkę), Quench idzie w czystym
  świecie przed paczkami e2e, a `poligon` — na końcu; paczki nie zależą od poprzedniczek.

### M8 — M4 w ledgerze, migracja świata (E9) (2026-11-16)

- **Paleta M4 w ledgerze** (MG: zastępuje oznaczanie D7): pozycja kierowcy pobiera jego A (poza turą — w Reakcji), B albo
  R (`_kosztPalety` w `pojazdy/paleta.mjs`); podtytuł karty mówi, kto zapłacił, ostrzeżenia ledgera idą na kartę.
- **Wierzchowiec w turze jeźdźca** (MG: ledger konia): uczestnik z kotwicą i pomijaną turą ma w turze kotwicy własną
  chwilę (`chwila`, `_kotwicaPomijana` w `combat/ekonomia.mjs`), a jego instancja tury zapisuje się na starcie tury
  jeźdźca (ten sam id co przy własnym, zaraz pominiętym starcie). Akcje wierzchowca z palety (Bieganie, Przyspieszenie,
  Odstąpienie, Unikanie) to deklaracje w ledgerze konia: jedna akcja na turę jeźdźca, grant ruchu konia; jeździec nie
  płaci; druga akcja konia — ponad pulę z ostrzeżeniem.
- **Migracja świata** `game.neuroshima.migracje.m8({ commit })` (`migration/migrate-m8.mjs`, na sucho — raport):
  `resync` zdolności M7 (plakietki i efekty z danych M8), stare znaczniki R/B poza rozpoczętą walką, `lastBurstUse` na
  broniach, `dcFall` w Regionach `skok`, `userId` w makrach skrótów. Zakres (`aktorzy`, `sceny`, `makra`) dla testów.
- Opis krótkiej serii w aktywnościach broni (`chatFlavor`) mówi zasady M8 (osobna Akcja bez Gradu ołowiu, raz na
  rundę z ostrzeżeniem; z Gradem — atak Atakowania) — odświeża się sam przy starcie świata (`syncAllWeaponFireModes`).
- Testy: Quench `migracja-m8` (na sucho bez zmian, zapis, drugi przebieg pusty), `teren-m8` 13 (koń z jeźdźcem w
  siodle: Bieganie w ledgerze konia, jeździec bez kosztu, druga akcja ostrzega), `pojazdy`, `ekonomia`, `gotowosc`,
  `sztuczki-walka`; pełny Quench 1644/1644 przed E9; e2e `poligon` — wszystkie stanowiska (wyjątek rdzenia przy
  zakładaniu świata: samouczek nowego świata przed gotową kanwą).
- **Migracja wykonana** (MG: od razu): piaskownica — nic; Poligon — 53 kopie zdolności; kampania `output` po kopii
  zapasowej (`fvtt backup`) — 6 kopii zdolności i stare `lastBurstUse`; drugie przebiegi puste. Macierz odbioru §11 —
  §13.5 planu (42 z 46 wektorów z testem, 4 częściowo; nowe testy T03, T05, T42, T46).

### M8 — ledger we flagach walki (tura w bazie), kotwice w „za X”, e2e gotowości (E8, reszta) (2026-11-16)

- **Błąd: zapis ledgera zerował turę walki w bazie.** Serwer v14 (`dist/database/documents/combatant.mjs`) zapisuje
  `combatTurn` z aktualizacji kombatanta jako turę walki, gdy różni się od zapisanej — także `null`, które ledger
  podawał (obejście cofania tury z E1). Połączeni klienci trzymali turę w pamięci; przeładowany albo dołączający widział
  walkę bez bieżącego uczestnika (panel gotowości: „następny” zamiast „Twoja tura”). Teraz MG zapisuje ledger we flagach
  walki pod id kombatanta (`_zapiszLedger`: aktualizacja walki nie dotyka tury); bez MG — flaga kombatanta z
  `combatTurn` = bieżąca tura (liczba, serwer nic nie zmienia). `ledger(c)` czyta nowszą kopię po `rev` (trwające walki
  i zapis bez MG). Panel karty słucha też `updateCombat`. Inne haki `updateCombat` sprawdzone: reagują na turę/rundę
  albo są idempotentne. Walka, której tura jest dziś `null` w bazie, naprawia się przy następnej zmianie tury.
- **„Za X” z kotwicami M3/M4**: `stanGotowosci` pomija wpisy `pominiety` (kotwica z `pomin` — wierzchowiec prowadzony
  działa w turze jeźdźca): nie liczą się i nie dają sygnału; pasażer „Za kierowcą” i towarzysz z własną turą liczą się.
- e2e `gotowosc` (nowa seria: MG + Gracz 1 + Gracz 2): ukryty BN nie liczy się i nie jest zdradzany, MG bez paska,
  start tury z zegarem, przeładowanie Gracza 1 w środku tury — ten sam start zegara, bez nowego startu; zrzuty paska.
- Testy: Quench `ekonomia` 32 (tura w bazie po zapisie ledgera, świeży odczyt z serwera), `gotowosc` 7 (model z kotwicą,
  prawdziwy koń z jeźdźcem w siodle), zielone `wyczekanie`, `atakowanie`, `akcje`, `pasek-m8`, `teren-m8`, `skok`,
  `pojazdy`, `sztuczki-walka`, `zdolnosci-karty`; e2e `gotowosc`, `ruch`.

### M8 — wąski widok i klawiatura panelu w e2e (E7, reszta) (2026-11-16)

- e2e `ruch` +2 kroki: wąski widok — karta zwężona do minimum arkusza dnd5e (800 px), panel M8 w kolumnie Stan (212 px)
  bez poziomego przewijania, każdy przycisk w obrysie; klawiatura — fokus na [Skok], Tab przenosi na następny element
  panelu, Spacja otwiera kalkulator skoku, Escape zamyka, nic nie zostaje wydane.
- Runner e2e: `pressKey` zna Tab, Enter i Spację (Enter/Spacja ze znakiem — aktywacja przycisku z fokusem).
- Zostaje ocena list decyzji klasowych szablonu paska przez MG (Poligon, próba `szablon-paska`).

### M8 — Stalowe jaja i zagnieżdżona reakcja (E5, reszta) (2026-11-16)

- **Grenadier, Stalowe jaja [R]** (s. 103) — deklaracja `staloweJaja` (`DEKLARACJE`, `grantStaly: 4.5`): R raz (poza
  turą z nowym `reakcjaStart`, w otwartej reakcji bez akcji — do niej), stały grant 4,5 m tylko tej reakcji (bez świeżej
  bazy, D30; bez D14 — długość nie zależy od Szybkości), bez osobnych [I]/[A]. `staloweJaja(actor)` w
  `actors/ekonomia-karta.mjs`: przycisk w oknie Reaguj i w palecie Więcej (posiadacze Sztuczki), karta z resztą (bez
  ataków okazyjnych — moduł ich nie śledzi; rzut ×2 z Prawidłowym rzutem; wybuch przenosi MG — bez wymaganej strefy
  granatu na mapie, §9). Opis automatyki Grenadiera i paczka `sztuczki` zaktualizowane.
- **T12 — zagnieżdżona reakcja przeciwnika**: R i ruch przeciwnika w jego ledgerze nie zamykają reakcji biegnącego
  ani jego ochrony; jego ruch zostaje świeżym 18 m tej reakcji, bez drugiej R (test).
- Testy: Quench `wyczekanie` 13/13 (Stalowe jaja: R, 4,5 m z chodu, bez A/I, karta, paleta; T12 zagnieżdżona),
  `ekonomia`, `sztuczki-dane`, `pasek-m8`, `akcje`. Poligon `ruch`: persona `m7-lyzeczka` (Grenadier, MG), próba
  `stalowe-jaja`.

### M8 — plakietka kosztu na kartach użycia, Siekierezada w parze, wyjątki dobycia w e2e (E4, reszta) (2026-11-16)

- **Plakietka kosztu na karcie użycia** (§7.5) — `actors/actions.mjs`: po zapisie kosztu natywnej aktywności (nie
  ataku) autor karty dopisuje flagę `uzycieM8` (`{op, koszt, cel, ogr, reakcja, zrodlo, ostrz}`), a hak renderowania
  dokłada plakietkę (`E.opisKosztuUzycia`: „Akcja [A]”, „Używanie [A] — Szybkie ręce”, „Reakcja [R]”, „w trwającej
  Reakcji”), z ostrzeżeniami w dymku. Wstawiana po złożeniu wierszy karty przez dnd5e (`setTimeout`, jak Dozownik) —
  synchroniczny dopisek w haku przepadał. `zadeklaruj` zwraca też operację.
- **Siekierezada** (s. 107): druga siekierka dobyta w tym samym kontekście nie kosztuje drugiej [I] — znacznik `tag`
  operacji ledgera (`zastosuj`), para `E.drugaZPary`, zapis bez kosztu w `interakcja`; trzecia otwiera nową parę. Wcześniej
  linia lalki ją tylko nazywała, a ledger brał [I] i Używanie [A].
- Opisy automatyki Pakowania („Mam pod ręką” — [I] zamiast Akcji), Siekierezady i Samuraja zaktualizowane do ledgera
  M8 (bez „Darmowych Interakcji nikt nie liczy”); paczka `sztuczki` przebudowana w repo i piaskownicy.
- Testy: Quench `atakowanie` 17/17 (Pakowanie z plecaka, para siekierek, trzecia płaci, plakietka [B] w czacie, opisy),
  `sztuczki-walka` (rejestr Samuraja), `akcje`, `lalka`, `karty-czatu`; e2e `ruch` +4 kroki (runda 4: Pakowanie z
  plecaka — [I]; klik w sztylet w pochwie — dobycie bez okna ataku, druga interakcja — Używanie [A]; plakietka [B]).

### M8 — skoki istot, Sportowiec, upadek po skoku (E3, reszta) (2026-11-15)

- **Stały skok istoty** w generatorze Bestiariusza (`dev/bestiary/gen_bestiary.py`, `rule_skok_istoty`): cecha
  „Skok…”/„Skakun…” z liczbami → automatyka `{kind: "skok", dal, wzwyz, zamiastRuchu}` (Bit-boy 6/3 — wcześniej
  `descriptive`, Gigantyczny pająk 18); skok warunkowy („co najmniej 9 m”, Skok łowcy) zostaje opisowy. Kalkulator
  (`combat/skok.mjs`) czyta automatykę, a na starszych kopiach ten sam opis (`skokIstotyZOpisu` w `config/skok-data.mjs`);
  `zasiegIstoty` — ten sam kształt co ludzki zasięg, z rozbiegu i z miejsca jednakowo, ostrzeżenie „stały skok
  istoty”; bez liczby wzwyż — bez ostrzeżenia wysokości; bez długości — opis do stołu (także w Regionie `skok`).
- **Sportowiec** (Zwiadowca 7, s. 98): `EFEKTY` — Szybkość +3 m; `ULATWIENIA` — Ułatwienie Atletyki przy źródłach
  testu „wspinaczka”/„pływanie”/„skok” (`KONTEKSTY_RO`), karty wspinaczki i pływania podają `neuroKontekst`; skok bez
  testu — podpowiedź w kalkulatorze. Opis automatyki w `dev/classes/gen_features.py` (COVERAGE), generator uruchomiony.
- **Upadek po skoku**: ruch `fall` (mimowolny, dnd5e 6) nie trafia do ledgera (`ruchSieLiczy`); zejście w dół nie jest
  wysokością skoku ani Skoku Gladiatora (test). Kontrola jednostek skoku — wspólne `jednostkiSceny`.
- Paczki `bestiariusz` i `zdolnosci-klasowe` przebudowane w repo i piaskownicy. Testy: Quench `skok` 23/23 (skoki istot
  z opisu i z paczki, Sportowiec z paczki, upadek), zielone `teren-m8`, `ekonomia`, `zdolnosci-*`,
  `ulatwienia-testow`, `woda`, `poziomy`, `dogrywka-m7`, `obrona`. Poligon: persona `zwiadowca-7-sportowiec` (obsada,
  doklejona na końcu), stanowisko `ruch` — Bit-boy, próby `skok-istoty` i `sportowiec`. Dokumentacja:
  `docs/Ruch-i-teren.md`, `docs/Zdolnosci.md`.

### M8 — teren bez Tiled, odporności, ciągnięcie, wsiadanie w budżecie, jednostki sceny (E2) (2026-11-15)

- **Przyczyny trudnego terenu z NOE** (`config/teren-data.mjs`, `scenes/teren-preset.mjs`): etykiety
  `CONFIG.DND5E.difficultTerrainTypes` po polsku (klucze dnd5e zostają) plus `stairs`, `clutter`, `lowCeiling`, których
  system nie ma; rejestracja w `init`, przed `preLocalize`. Rejestracja Schodów przeniesiona z `combat/ekonomia.mjs`.
- **Preset MG** — przycisk w kontrolkach Regionów: wybór przyczyn, uzbrojenie na kliencie, `preCreateRegion` dokłada
  zachowanie `dnd5e.difficultTerrain`, nazwę, kolor, widoczność MG i flagę `source: "preset"` (podświetlenie przy
  planowaniu ruchu — `difficult-terrain-hint.mjs`); zaznaczone Regiony dostają przyczyny w istniejącym zachowaniu
  (`zastosuj`, bez drugiego zachowania). API `game.neuroshima.teren`.
- **Odporności** jako Efekty Aktywne (`ignoredDifficultTerrain`, liczy dnd5e): Człowiek-pająk — `stairs`, `slope`
  (Sztuczka, „Po dwa naraz”), Włóczykij — `mud`, `sand` (MG: bez wody); Cichy krok bez zmian (`all`). Region bez
  przyczyny ignoruje tylko „all” (§8.2).
- **Alpinista warunkowy** (T20): efekt Sztuczki z warunkiem dnd5e 6 na `@neuro.rece.wspinaczka` — nowy getter roll data
  `actors/rece-dane.mjs` (`stanRak`: każda ręka pusta albo ze Sprzętem do wspinaczki; BN — dwie wolne). **Zabezpieczenie**
  — wiersz `czlowiekPajak` w `ULATWIENIA` (źródło RO „upadek”), RO zsuwania się na przejściach z `neuroKontekst`.
- **Tryb ruchu „Ciągnięcie”** (`drag`, D34, MG: tryb natywny): koszt odcinka + dystans, bez dopłaty przy chwytającym
  dwa rozmiary większym od pochwyconego (lokator ręki `grapple`), leżąc + czołganie; Szybkość z chodu (`Z_CHODU`).
- **Wsiadanie M4 w budżecie** (§4.4): `zaplacRuch` (ekonomia) i czyste `zadanieKosztuRuchu` — tylko we własnej turze
  albo w reakcji; kierowca „reszta” (co najmniej połowa w dół), wierzchowiec — połowa bez zaokrąglania (9 → 4,5,
  `kosztDosiadania`), Jeździec 1,5, przesiadka — koszt z karty, pasażer 0 + przycisk **Drzwi, fotel albo okno**
  (`pojazd.drzwi`, raz po id wiadomości; MG). Przesadzenie żetonu to `displace` — nie liczy się drugi raz.
- **Jednostki sceny** (§3.1, MG: ręcznie): ruch na scenie w ft/km zapisany z `jednostki`, poza `wydane`, opis w
  `reczne`; linijka bez koloru z „scena w ft — rozlicz ręcznie”.
- Paczki `sztuczki` i `zdolnosci-pochodzenia` przebudowane w repo i piaskownicy. Testy: Quench `teren-m8` 12/12
  (przyczyny, lustro odporności, jednostki, D34, wsiadanie „reszta”, Regiony z prawdziwymi zdolnościami z paczek,
  Alpinista z lalki, Zabezpieczenie, „Ciągnięcie”, preset, ledger M4); `ekonomia`, `skok`, `dogrywka-m7`,
  `zdolnosci-efekty`, `ulatwienia-testow`, `pojazdy`, `sztuczki-*`, `zdolnosci-dane`, `poziomy`, `woda` — zielone.
  Poligon: `ruch` (Kurier z Człowiekiem-pająkiem i Włóczykijem, Schody, Bagno, „Inne”; próby `teren-preset`,
  `odpornosci`, `alpinista`, `ciagniecie`, `jednostki`), `stajnia` (`dosiadanie-budzet`), `garaz` (`wsiadanie-budzet`).
  Dokumentacja: `docs/Ruch-i-teren.md`, `docs/Zdolnosci.md`.

### M8 — szablony paska i palety Ruch/Więcej (E7) (2026-11-15)

- **„Ułóż pasek”** w panelu Stan (w walce i poza nią — poza walką sam przycisk; decyzja MG: przycisk, nie pytanie
  przy przypisaniu postaci): podgląd slotów 1–0, potem jeden zapis paska (`user.update`, `diff: false, recursive:
  false`) — przesunięte makra zdolności zostają na pasku, więc synchronizator nie bierze ich za usunięte. Model i planer
  czysto w `config/pasek-data.mjs` (`SLOTY_SZABLONU`, `SZABLONY`, `decyzjeKlasowe`, `planPaska`): makra użytkownika
  nietknięte (konflikt — element za dziesiątką), makra modułu przesuwane, „jest” bez zmian. Wykonanie w
  `actors/pasek-szablony.mjs` (`ulozPasek`, `wpisySzablonu`, `tozsamoscMakra`; makra przedmiotów wołają
  `game.neuroshima.pasek.uzyj(uuid, aktywność)`). Ułożenie zdejmuje zdolności szablonu z listy usuniętych
  (`odblokujZdolnosci`) i zapisuje wersję na użytkowniku (`flags.<mod>.pasekSzablon[actorId]`).
- Sloty: broń w ręce/rozmieszczona (albo posiadana), zapasowa, obsługa broni (`neuroMagSwap` → `neuroReload` →
  `neuroLoadOne`), dwie decyzje klasowe (listy klas w `SZABLONY`, potem inne posiadane z akcją; Ulubiona broń i Szybkie
  nogi pominięte), ekwipunek (zużywalny z akcją), Unik, Odstąp, palety. Wygląd — istniejące ikony (M9 zmieni oprawę).
- **Palety** (`skrot:ruch`, `skrot:wiecej` → `paleta`/`opcjePalety` w `ekonomia-karta.mjs`): Ruch — Przyspiesz,
  Biegnij, Skok, Padnij/Powstań, Złodziej z Szybkimi nogami — Przyspiesz [B] (grant), Odstąp [B], Ukryj się [B]
  (Skradanie się); Więcej — Pomóż, Manewr, kalkulator skoku, w walce Wyczekaj, Reaguj, Zakończ reakcję. Poza walką
  tylko to, co bez budżetu.
- `ability-hotbar.mjs`: `makroZdolnosci` (wspólne z synchronizacją), `zdolnosciPaska`, `zdolnoscMakra`,
  `odblokujZdolnosci`; `SKROTY` przeniesione do `config/pasek-data.mjs`, makro skrótu przez `makroSkrotu` (też przy
  przeciąganiu przycisku). Szybkie nogi: plakietka w generatorze (paleta Ruch), paczka `zdolnosci-klasowe` w repo.
- Testy: Quench `pasek-m8` 6/6 (decyzje klasowe, planer — konflikt/przesunięcia/„jest”, prawdziwe ułożenie z makrem
  użytkownika na 7, drugi raz bez zmian, palety poza walką i Szybkie nogi za B w walce); e2e `ruch` 16 kroków (klik
  „Ułóż pasek”, podgląd, pasek gracza). Poligon `ruch`: próba `szablon-paska`. Dokumentacja: `docs/Ruch-i-teren.md`.

### M8 — reszta Atakowania: serie, manewry, Nożownik, korekta (E6) (2026-11-15)

- **Tryby ognia z Testem Ataku płacą przy rzucie** (`E.AKTYWNOSCI_ATAKU`: `attack`, `neuroKs`, `neuroDublet`):
  `postUseActivity` nie bierze już A za KS i Dublet przed oknem — zamknięte okno KS przestało kosztować. Dublet (s. 118)
  to zwykły atak w slocie. **Krótka seria** bez Gradu ołowiu to tryb całej akcji (§7.1 pkt 3): w „Sposobie ataku”
  jedyna opcja „Krótka seria [A] — osobna Akcja” (poza turą — R), `op.atak.tryb`, otwarte Atakowanie zostaje (D22).
  Z Gradem ołowiu KS ma zwykłe opcje i zajmuje slot.
- **„Raz w rundzie” ostrzega, nie blokuje** (T39, MG 2026-11-15): `E.naruszenieSerii` (KS/DS/MS wzajemnie i każda raz;
  Grad zdejmuje tylko KS po KS). KS — ostrzeżenie w oknie (rejestr `zarejestrujOstrzezenieAtaku`), na karcie i u MG;
  DS/MS — sygnał przy zapisie serii. Amunicja, zacięcie i uszkodzenie nadal blokują. **Historia serii na aktorze**
  (`flags.<mod>.lastBurstUse = {combatId, round, tryby}`); dawny zapis tej rundy na broni wliczony i zdjęty.
  Opis KS w aktywności broni (`chatFlavor`) celowo bez zmian — synchronizator przepisałby każdą broń z KS
  (do kroku migracji światów).
- **Manewr zamiast ataku** (`melee-maneuvers.mjs`): okno manewru ma „Sposób ataku” (`mozliwosciManewru`), próba płaci
  raz na cel po potwierdzeniu, przed RO celu (`zaplacManewr`; przegrana i wobec odpornego celu też), koszt na karcie
  wyniku. Przycisk z karty Z bara! — „koszt już zapłacony”. Skuteczny cios wywołuje manewr bez kosztu.
- **Nożownik** z okna: `przyZatwierdzeniu` zwraca skutek zamiast zapowiedzi na turę. Z celem — `dopiszAutoKrytyk` w
  opcjach rzutu (wcześniej krytyk tej próby przepadał, bo `preRollAttack` liczył TK przed wyborem w oknie); bez celu —
  `atakM8.krytyk` na karcie i `dnd5e.preRollDamage` z tej karty krytyczny (z celem — tylko rozstrzygacz trafienia).
- **Korekta po fakcie** (§7.1): klik w plakietkę kosztu (autor, MG) → `opcjeKorektyAtaku`/`zadanieKorektyAtaku`:
  różnica bazowego kosztu i przepięcie slotu (`atakKorekta` w `zastosuj`), dodatki zostają; próby, która otworzyła
  kontynuowane Atakowanie, nie poprawia. Karta: `ForcedReplacement` flagi (scalenie zostawiało dawny `koszt`).
- Opisy Gradu ołowiu i Nożownika w `sztuczki-data.mjs`, paczka `sztuczki` przebudowana w repo. Dokumentacja:
  `docs/TT-i-reakcje.md` (Ile kosztuje atak), `docs/Zdolnosci.md`. Poligon `ruch`: próby `ks-akcja`, `manewr`,
  `korekta-ataku`, Twardziel z B 93R (po przebudowie stanowiska).
- Testy: Quench `atakowanie` 15/15 (+6: KS/Dublet, raz w rundzie, korekta, Nożownik z celem i bez, manewr w slocie,
  KS z Gradem), `sztuczki-walka` 31/31 (Grad ołowiu — ostrzeżenie zamiast odmowy, historia na aktorze); e2e `ruch`
  15 kroków (korekta z plakietki, manewr z „Sposobem ataku”). Pełny Quench 1617/1617, bez ostrzeżeń zgodności modułu.
- Atak z okna i manewr dzielą jeden zapis próby (`_zapiszProbe`: wybór, ostrzeżenia, R, ledger, sygnał MG).
- e2e `combat` (krok KS z B 93R) przepisany na T39: druga KS w rundzie idzie, wydaje 3 naboje, karta ma ostrzeżenie
  „drugi raz w tej rundzie”, historia na aktorze liczy 2 (wcześniej krok oczekiwał odmowy i flagi na broni).
- Testy, poprawki: `walkaTestowa` nadaje inicjatywę wg kolejności aktorów, nie zwróconych żetonów (kolejność
  `createEmbeddedDocuments` bywa inna — `gotowosc` padał losowo w pełnym przebiegu); `pasek-m8` usuwa slot paska przez
  `_del` zamiast `-=` (skan dnd5e6 w `npm test` kończył się kodem 1).

### M8 — koszty oporządzenia w ledgerze (E4, lalka) (2026-11-15)

- Wykonane przeniesienie na lalce w walce zapisuje koszt z `moveCost` (`actors/doll.mjs`, dawniej tylko pokazywany):
  [I] — Darmowa interakcja, a gdy już zużyta w tej turze — Używanie [A] (`actions.interakcja`, pokrywa je ograniczony
  grant Szybkich rąk); plecak → Akcja (Używanie); pancerz — `donTime` Akcji naraz z sygnałem przekroczenia. Ciche
  (porządkowanie) i mimowolne (Wytrącenie) przenosiny nic nie kosztują.
- Testy: Quench `atakowanie` (dobycie [I], druga interakcja [A], plecak [A]), `lalka` 61/61 bez zmian.
- Końcowa weryfikacja M8 (2026-11-15): Quench 1610/1610; e2e `ruch`, `combat`, `aktywnosci`, `improwizacja`, `dron`,
  `sztuczki-ataki`, `sztuczki-8c`, `zdolnosci-walka`, `poligon` zielone. Utrwalone dwa kruche kroki e2e: `turaGracza`
  w `zdolnosci-walka` idzie zawsze do przodu (kolejność inicjatywy zależy od niestałej kolejności żetonów), `sztuczki-8c`
  czeka na przedmioty dodane przez MG po stronie gracza.

### M8 — pasek: skróty z panelu i trwałe usunięcia (E7, część) (2026-11-15)

- **Przyciski panelu Stan** (Przyspiesz, Biegnij, Unik, Odstąp, Padnij/Powstań, Skok, Pomóż, Wyczekaj, Reaguj) dają się
  przeciągnąć na pasek makr — makro `game.neuroshima.skroty.uzyj("…")` wykonuje tę samą operację dla przypisanej postaci.
- **Usunięte makro zdolności nie wraca samo** (`actors/ability-hotbar.mjs`): zdjęcie z paska albo skasowanie makra przez
  gracza zapisuje zdolność na liście użytkownika (w tej samej aktualizacji — `preUpdateUser`); przeniesienie na inne
  pole to nie usunięcie; nowo zdobyte zdolności nadal trafiają na pasek. Jawne przywrócenie: `api.hotbar.restore()`
  (zwraca, co wróciło i czemu zabrakło miejsca).
- Testy: Quench `pasek-m8` (T43). Sześć szablonów paska z onboardingiem — jeszcze nie.

### M8 — gotowość do tury: panel, dwa sygnały, zegar (E8) (2026-11-15)

Plan: `PLAN_m8_ruch_i_ekonomia_akcji.md` §8.4, §13; dla graczy — [docs/Ruch-i-teren.md](docs/Ruch-i-teren.md).
Testy: Quench `gotowosc` (T44, T45: pozycja w widocznej kolejności, sygnały raz na instancję, zegar minus pauzy, wyciszenie rdzenia, panel w prawdziwej walce).

Co zobaczy stół:
- **Pasek u góry ekranu** (gracz, podmiot — przypisana postać; inni własni bohaterowie — opcja klienta): „Twoja tura
  za X” w widocznej kolejności (ukryci nie liczą się, pokonani pomijani przy „pomijaj pokonanych”), „Gotuj się, jesteś
  następny” i „Twoja tura” z zegarem `m:ss.cc` (żółty po 30 s, czerwony po 60 s, bez syreny i kar).
- **Dwa sygnały raz na instancję tury** (rerender, efekty, ruch nic nie powtarzają); wejście w środku tury pokazuje
  zegar „od wejścia” bez fałszywego startu; po przeładowaniu w tej samej turze zegar wraca z pamięci sesji karty.
- **Pauza** zatrzymuje zegar i animację; w pauzie bez świeżych sygnałów, po wznowieniu najwyżej aktualny.
- **Dźwięki z motywu walki rdzenia**, ale M8 jest ich jedynym właścicielem: rdzeniowe „nextUp”/„yourTurn” są wyciszone
  przy włączonym panelu (MG z wszystkimi BN nie słyszy sygnału przy każdym). Ustawienia klienta: panel, dźwięki,
  głośność, animacja, inni bohaterowie.

### M8 — Atakowanie: instancje, „Sposób ataku”, koszt przy rzucie (E6, rdzeń) (2026-11-15)

Plan: `PLAN_m8_ruch_i_ekonomia_akcji.md` §7, §13; dla graczy — [docs/TT-i-reakcje.md](docs/TT-i-reakcje.md#ile-kosztuje-atak-atakowanie).
Testy: Quench 1610/1610 (nowa paczka `atakowanie`: wektory T30–T34, T36, T41 i prawdziwy rzut — nowa A, kontynuacja przy Drugim ataku, anulowanie bez kosztu, atak w R); e2e `ruch` (okno ataku gracza: „Sposób ataku”, plakietka kosztu), `combat`, `zdolnosci-*`, `sztuczki-ataki`, `sztuczki-8c`, `dron`, `towarzysz`.

Co zobaczy stół:
- **Atak kosztuje teraz akcję w liczniku**: jedna A to instancja Atakowania z tyloma atakami, ile daje Drugi/Trzeci atak
  (1/2/3, nie sumują się); kolejny atak w turze kontynuuje ją także po ruchu, zmianie celu albo innej A w środku (D22).
- **Pole „Sposób ataku”** w oknie Testu Ataku: kontynuacja, nowa A, posiadane źródła B (Nożownik, Promocja, Ulubiona
  broń — z weryfikacją; niespełniony warunek to opcja z ostrzeżeniem), R poza turą. Domyślny wybór (§7.2) ten sam
  w szybkim rzucie; Nożownik ma pierwszeństwo wśród sprawdzonych B; niedozwolonego B moduł nie podstawia.
- **Koszt liczy się przy rzucie**, po końcowej konfiguracji, przed oceną (opakowanie `D20Roll.buildEvaluate` dla
  ataków): zamknięte okno albo anulowanie przez inny hak nic nie kosztuje; Fuks i obrażenia — bez nowej akcji.
  Karta ataku ma plakietkę z kosztem i ostrzeżeniami.
- **Przyciski [B] pod kartą** (Ulubiona broń, Promocja, Nożownik) nie płacą już przed oknem: B liczy zapis ataku z
  jawnym zamiarem tej karty; aktywność [B] i Zamaszysty cios — „koszt już zapłacony”. Przycelowanie wybrane w oknie
  dolicza B do tej samej próby (A+B, 2B przy Nożowniku) zamiast osobnego zapisu po rzucie.
- Broń pojazdu i drona nie obciąża puli nośnika (to akcja strzelca/operatora).

### M8 — Pomaganie, Wyczekanie i Reakcja (E5) (2026-11-15)

Plan: `PLAN_m8_ruch_i_ekonomia_akcji.md` §4.3, §6.3–§6.4, §13; dla graczy — [docs/Ruch-i-teren.md](docs/Ruch-i-teren.md)
(„Ruch i akcje w turze”). Testy: Quench `wyczekanie` (nowa paczka, 11), e2e `ruch` (12 kroków — w tym [Wyczekaj],
[Pomóż], [Reaguj] → [Biegnij] w tej samej reakcji, zamknięcie reakcji ze zmianą tury).

Co zobaczy stół:
- **[Pomóż]** w panelu Stan (s. 30): test — biegłość pomagającego i sojusznik, test ST 10; sukces daje sojusznikowi
  Ułatwienie w następnym teście tej samej umiejętności/narzędzia (najpóźniej do początku następnej tury pomagającego),
  porażka — A przepada. Atak — wróg do 1,5 m od pomagającego (cel z celowania), Ułatwienie w następnym ataku sojusznika
  na niego, bez wymyślonego terminu. Słownie — sama A. Pomoc zużywa faktyczny zgodny rzut sojusznika (także gdy
  Utrudnienie ją znosi), nie otwarcie okna; plakietka „Pomaganie” w oknie testu i w silniku okoliczności ataku.
- **[Wyczekaj]** (A, notatka i czynność opcjonalne, bez akceptacji MG) i **[Reaguj]**: wykonanie przygotowania za R,
  uzbrojenie następnej akcji w R (także we własnej turze), reakcja zagrana słownie. Po wykonaniu przygotowania
  Biegnij/Przyspiesz/przedmiot/Pomóż należą do tej reakcji — bez drugiej R; dwa przygotowania dzielą jedną R;
  nowa tura kończy przygotowanie bez zwrotu A.
- **Akcja przedmiotu poza własną turą** to wykonanie wyczekanej akcji: R zamiast A (T41). B tak nie przechodzi.
- **Reakcja kończy się najpóźniej z końcem tury**, w której się wydarzyła (jeśli nikt nie kliknął [Zakończ reakcję]).
- **Bieganie w Reakcji** chroni przed ostrzałem do końca tej reakcji (D32 — **WKK, zasada 47**; bez Kobaltu uwaga
  „rozstrzygnij ręcznie” w oknie ataku). Własna tura biegnącego jak dotąd.
- **Zryw poza własną turą** — ostrzeżenie na karcie Zrywu (D23).

### M8 — skok (E3) (2026-11-15)

Plan: `PLAN_m8_ruch_i_ekonomia_akcji.md` §4.5, §13; dla graczy — [docs/Ruch-i-teren.md](docs/Ruch-i-teren.md) („Skok”).
Testy: Quench 1595/1595 (nowe paczki `skok` i `wyczekanie`), e2e `ruch` (krok skoku gracza, zrzut kalkulatora), `dron`, `poligon`.

Co zobaczy stół:
- **Jeden kalkulator skoku NOE** (s. 256, 70, 94) dla karty, Regionu, natywnego ruchu „Skok” i makr
  (`game.neuroshima.skok`): w dal 0,3 m × SIŁ po ≥ 3 m rozbiegu (z miejsca połowa), wzwyż (2 + mod. SIŁ) × 0,3 m,
  sięgnięcie z wzrostu; Skoczek — w dal z ZRC; Skok Gladiatora (Zew areny w Berserku) ×2. Bez zaokrąglania do pól.
  Istoty z Bestiariusza skaczą według opisu — bez ludzkiego wzoru.
- **[Skok] w panelu Stan**: tabela zasięgów i „Tryb Skok na żetonie” (wybór trybu nic nie kosztuje). Skok kosztuje
  1:1 (dnd5e), rozbieg liczy się z dystansu zwykłego ruchu tuż przed skokiem, także z kilku przeciągnięć. Skok dalej
  niż zasięg albo bez rozbiegu — trwałe ostrzeżenie w ledgerze i na karcie (poza walką wiadomość), ruch nieblokowany.
- **Lądowanie po skoku w dal na trudnym terenie** — karta z testem Akrobatyki ST 10, porażka — Powalenie.
- **Skok Gladiatora** na pole istoty (najwyżej o rozmiar większej) — karta MG: RO na Siłę ST 8 + SIŁ + PB, porażka:
  Powalenie i karta obrażeń; sam skok nie wydaje akcji. **WKK, zasada 46**: z Kobaltem 1k6 za każde pełne 3 m dłuższej
  składowej (D33); bez — RO i Powalenie, kości „rozstrzygnij ręcznie”.
- **Region `skok`** liczy tym samym kalkulatorem: bez dawnych ST 10/15 za brakujący zasięg i marginesu porażki; za
  krótki skok ląduje w tym polu wyrwy, do którego sięga (karta strefy i test lądowania), koszt skoku trafia do ruchu.
- Plakietki Zewu areny i Zwinności szczura opisują nową automatykę (paczka `zdolnosci-klasowe` przebudowana).

Przy okazji (e2e `dron`): OSD drona trzyma co najmniej 44 kolumny (w wąskim/pionowym oknie mniejszy znak zamiast
zgubionej nazwy i akcji nachodzących na PW) i zaczyna się pod nawigacją scen; runner e2e nie robi okien wyższych niż
4:3; `clickCanvas` czeka na koniec przewijania przy krawędzi (wskaźnik nowej karty stoi w rogu) — klik nie trafia już
o pole obok.

### M8 — ekonomia tury i ruch: etapy E1–E2, część E4 i E7 (2026-11-15)

Przebieg, odkryte pułapki i co zostaje: `PLAN_m8_ruch_i_ekonomia_akcji.md` §13; dla graczy — [docs/Ruch-i-teren.md](docs/Ruch-i-teren.md)
(„Ruch i akcje w turze”). Testy: Quench 1573/1573 (nowa paczka `ekonomia`), e2e `ruch` (nowa), `poligon` (wszystkie stanowiska) i regresja `combat`,
`zdolnosci-*`, `sztuczki-*`, `towarzysz`, `umieranie` zielone; stanowisko Poligonu `ruch` (15 prób).

Co zobaczy stół:
- **Panel ruchu i akcji na karcie** (Stan, w walce): pozostały ruch w bieżącym trybie i A/B/R/I jako pozostałe/pojemność
  (przekroczenie — wartość ujemna), przyciski Przyspiesz, Biegnij, Unik, Odstąp, Padnij/Powstań, [Skoryguj] i
  [Zakończ reakcję]; trwałe ostrzeżenia ruchu. Dawne przełączniki Unikanie/Bieganie zastąpione deklaracjami (koszt,
  grant, stan raz).
- **Linijka przy przeciąganiu** w swojej turze albo reakcji: zielone pola w znanej puli, czerwone poza nią, etykieta
  „zostaje X m” / „ponad pulę −X m”. Ruch nie jest skracany ani blokowany; ponad pulę — wiadomość u ruszającego.
- **Ruch liczony z natywnej historii** (teren, czołganie, dopłaty dnd5e), Ctrl+Z ruchu zwraca koszt w swojej turze;
  czyszczenie historii przez rdzeń na początku tury niczego nie odnawia. Poza własną turą zwykły ruch nie istnieje;
  Biegnij/Przyspiesz poza turą idą w Reakcji ze świeżym grantem.
- **Zryw:** najpierw wybór A albo B, potem zużycie (zamknięcie okna nic nie zużywa); **Szybkie ręce:** jedna A tylko do
  Używania; **Berserk** kończy się po 10. własnej turze i zakazuje A/B/I/R do końca następnej tury (ruch zostaje).
- **Znaczniki R/B** to widok ledgera; zdjęcie albo założenie ich w HUD-zie to korekta, nie nowa akcja. Teraz mają
  `_id` stanu, więc HUD je widzi (wcześniej kliknięcie w HUD zakładało drugi znacznik).
- **WKK, zasada 45** (Kolor Kobaltu): granty stałe i przypisane do Szybkości, wspólny koszt przy zmianie trybu, ruch w
  Reakcji tylko ze świeżego grantu; bez Kobaltu — „rozstrzygnij ręcznie” zamiast cichej interpretacji.
- Nowy rodzaj trudnego terenu „Schody” w Regionie dnd5e (obok gruzu itd.).

Dla MG — kopie zdolności na kartach (plakietki Zrywu i Szybkich rąk): `await game.neuroshima.zdolnosci.resync()`, potem
`resync({ commit: true })`.

### Dogrywka Sztuczek — krok 8c (2026-11-02)

Dziewięć Sztuczek z częściową albo żadną automatyką: Immunitet (zarażenie nie wchodzi — karta z plakietką; skażenie i dodanie ręczne — ostrzeżenie, decyzje MG 2026-11-02), Szturmowiec (KS bez Utrudnienia tylko w normalnym zasięgu), Grenadier (rzut granatem ×2), Pewna ręka (Pewny strzał [B], Stabilizacja), Wrestler (Chwyt zapaśnika, Duszenie, Rzut na matę), Ławnik (3k4, naturalna 1 niszczy, Rozbijanie czaszek, Przygniecenie), Rozróba (Młynek), Patriota (krok awansu tylko z własnego Pochodzenia), Mistrz broni białej (Fechmistrz: wybór zaraz po wzięciu, kość obrażeń, zmiana jako zajęcie Długiego odpoczynku — RAW; WKK zasada 44: 30 h). Sztuczki 53/53 — 34 pełne. `modelBroni` przeniesiony do `weapons/magazine-model.mjs`. Notatki: `PLAN_m7_zdolnosci.md` §8 „8c”. Quench `dogrywka-m7` (+8), e2e `sztuczki-8c`.

### TT bez ręcznych wartości — ocena PM1 (2026-11-02)

Ocena PM1: reguły TT zgodne z podręcznikiem (wszystkie metody, premie, reakcje, hełm, osłona), ~94 testy; błędne były dane kampanii — po wdrożeniu lalki pięć postaci nie nosiło swoich pancerzy, a Piekarz miał TT wpisaną ręcznie (18 zamiast Gołej klaty). Decyzja MG (D17 w `PLAN_tt.md`): postać nie ma ręcznej TT — strażnik zapisu, czyszczenie przy starcie świata, okno TT postaci pokazuje rozkład; tarcza sama TT nie podnosi (`ac.shield` z importu w „nie liczy się”). Sprzęt drużyny założony w Oporządzeniu (kopia przed). Kier (były BG z zaślepką klasy z Roll20) przebudowany w miejscu przez okna awansu: Cwaniak 2, Miami, Cechy z zakupu 27 pkt (SIŁ 9, ZRC 16, KON 13, INT 8, MDR 12, CHA 16 z Muzykiem), Oszustwo, Perswazja, Zwinne dłonie, Skradanie się, narzędzia szulera; TT 13. Pomarańczowa TT z „Napraw” przy nie założonym pancerzu — zrobiona i wycofana tego samego dnia (MG: nienoszenie to wybór; Brutal z Gołą klatą). PM1 (port na obliczenia KP dnd5e) odrzucony — nie łapie złych danych, a rozdziela logikę TT; PM7 nie dotyczy. Quench `tt-karta`.

### Sztuczki z atakami i przyciskami — krok 8b (2026-11-02)

Karateka i Barbarka — ataki naturalne na Sztuczce (Karateka z SIŁ albo ZRC); Nożownik — przycisk [B] i krytyk z zapowiedzi; Barbarka — Z baśki (krytyk), Wyjaśnić ci? (Powalenie przez MG); Robin Hood — Stalowe palce, Celowanie; Jest zajebiście — sporny test z kartą Intuicji i jednorazowe Ułatwienie; Benzyna zamiast krwi — TT pojazdu i Slalom; Plug & Play — podpowiedź. Rejestry silnika okoliczności (automatyczne TK, stany celu) i premii TT celu. Sztuczki 53/53 (29 pełnych). Notatki: `PLAN_m7_zdolnosci.md` §8 „8b”. Quench `dogrywka-m7` (23), e2e `sztuczki-ataki`.

### Dogrywka M7 — tanie reguły, plakietki, podanie leku (2026-11-02)

PLAN_beta §0 krok 8a; notatki i decyzje (D18, D19) — `PLAN_m7_zdolnosci.md` §8 „8a”. Plakietki zdolności-parasoli (Wyjadacz, Mój wróg); Trening w zbroi (Skradanie w pancerzu), Pancerny (Próg obrażeń), Miotacz i Siekierezada (rzut ×2, Miotacz +2), Ukryty cel (osłona ½ i ¾, Unikanie), Pierwotny instynkt, Padnij/Powstań, Człowiek-aligator; Ciszej niż cień — podpowiedź Utrudnienia w Percepcji BN; podanie leku innej postaci z oknem pacjenta i Pan Plaster z połówkami dawek; efekty ruchu na `movement.speeds.*`; efekty chorób synchronizuje tylko klient, który zapisał flagę (wcześniej MG i gracz kasowali ten sam efekt). Pokrycie: klasowe 103/133, Sztuczki 46/53, Pochodzenia 35/36. Quench 1526/1526, e2e `dawki`.

### M7 — zdolności poziomów 1–3, Sztuczki i Pochodzenia (2026-10-31 – 2026-11-01)

Przebieg, decyzje MG (D1–D17) i ustalenia: `PLAN_m7_zdolnosci.md`; dla graczy — [docs/Zdolnosci.md](docs/Zdolnosci.md).
Testy na koniec: Quench 1510/1510, e2e `zdolnosci-po-rzucie`, `zdolnosci-wsparcie`, `zdolnosci-walka`, `krwawienia`,
`zdolnosci-karty` i regresja zielone.

Co zobaczy stół:
- **Znaczniki akcji:** „Reakcja zużyta” i „Akcja bonusowa zużyta” z sygnałem dla MG przy drugim użyciu — oznaczają,
  nie blokują.
- **Po rzucie:** przyciski zdolności pod Testem k20 (Motywacja, Szczęście, Spieprzysz to!, Łeb jak sklep, Amen,
  Twardość, Dobra rada…), Fart sam; werdykt przelicza się od razu.
- **Atak:** Ułatwienia i premie ze zdolności i Sztuczek w oknie ataku, „Celuję w…” (Przycelowanie), przyciski pod
  trafieniem (Ulubiona broń, Bolesny i Podstępny atak, Skuteczny cios), Nie do zdarcia zdejmuje krytyki.
- **Karty MG:** Zryw, Kłusownik, Wierzę, Bez tajemnic, Słaby punkt, Coś mi tu śmierdzi, Strzelec, Łapiduch; Zawzięty
  sukinkot na karcie „Umiera”.
- **Krwawienia:** osobne efekty według ustaleń MG ([docs/Krwawienia.md](docs/Krwawienia.md)); piła Juggernauta
  wreszcie w kompendium.
- **Sztuczki:** Rozwój Cechy i biegłości jako awanse przy wyborze; uczciwe plakietki; Gunfight i Snajper w silniku
  okoliczności.
- **Pokrycie:** zdolności klasowe i profesji 100/133 (było 33), Pochodzenia 34/36 (było 4), Sztuczki 41/53 (było 19).

Dla MG — kopie na kartach postaci zrobionych wcześniej: `await game.neuroshima.zdolnosci.resync()` (na sucho, raport
w konsoli), potem `resync({ commit: true })` — plakietki, efekty z danych, liczniki i aktywności zdolności, Sztuczek i
zdolności Pochodzeń. Rozwoju Cechy i biegłości nie dosyła (awanse nie biegną drugi raz) — braki: hand-off biegłości M6.

### v0.21.0 — Pojazdy, pościgi i wierzchowce (M4), drobne zasady (M6), nowe grafiki (2026-10-31)

Wymaga **dnd5e 6.0.6** i Foundry **14.367+** (zweryfikowane na 14.369) — bez zmian względem v0.20.0. Przebieg i decyzje
MG: `PLAN_m4_pojazdy.md` §11, `PLAN_m6_drobne_zasady.md` §11; szczegóły — wpisy niżej. Testy przed wydaniem:
Quench 1385/1385, e2e pojazdów, pościgów, wierzchowców i grafik zielone w piaskownicy; bramka wydania — raport
`logs/release/0.21.0-*.json`.

Co zobaczy stół:
- **Pojazdy (M4 część 1 i 1b):** paczka 14 pojazdów z grafiką z góry, wnętrzami i wrakami; wsiadanie na miejsca,
  jadący jadą z pojazdem (kropki u obcych, prześwietlenie u jadących); silnik, światła, kluczyki; jazda w turze
  kierowcy ze skrętami, terenem i potrąceniami; awarie k20 z [Zastosuj], naprawy, wrak; broń montowana; Wojownik
  autostrady; Ctrl+X / Ctrl+V pojazdu z załogą między scenami.
- **Pościgi (M4 część 2):** plansza na złożonej drodze w prawdziwej skali, metryka drogi dla zasięgów i serii; Test
  Pościgu, budżet w znacznikach z zapasem, komplikacje k20, sześć manewrów w palecie kierowcy, atak na kierowcę, RO
  pojazdu, dryf drogi, koniec pościgu i meta.
- **Wierzchowce (M4 część 3):** koń z Bestiariusza wiezie widocznego jeźdźca; Inicjatywa jeźdźca, akcje wierzchowca,
  utrzymanie się w siodle, atak z grzbietu; Jeździec, Rodeo, Zawsze w siodle.
- **Skala grafiki istot:** nowe ustawienie świata (domyślnie 0,8) zmniejsza obraz postaci i potworów przy autach;
  pojazdy ×1,1. Same grafiki — pola, zasięgi i kratki bez zmian.
- **Drobne zasady (M6):** biegłości profesji i instrumenty, broń improwizowana i Łyżeczka, obiekty do zniszczenia,
  latanie, pływanie i wspinaczka.
- **Grafiki:** 23 pary portret/żeton (16 istot Bestiariusza, trzy konie, cztery towarzysze), 12 ikon instrumentów,
  ikony „Pod wodą” i „Tonie”; skale żetonów przeliczone dla nowych grafik.

### M4 — przejście końcowe: skala istot, paleta kierowcy, kotwica tury, pościg, wierzchowce (2026-10-30)

Plan: `PLAN_m4_pojazdy.md` §0.1 i §11. Bez wydania. Do weta MG na Poligonie: Garaż, Pościg (Start–meta), Stajnia.

- **Skala grafiki istot (S0–S1, D42, D45):** ustawienie świata „Skala grafiki istot” (domyślnie 0,8) zmniejsza
  obraz postaci, potworów i wierzchowców — pola, zasięgi i kratki bez zmian; pojazdy ×1,1 (obrys). Jadący rysuje
  się tak duży jak ta sama postać obok pojazdu. Na planszy pościgu istota stawiana z paska ma prawdziwą skalę.
- **Paleta kierowcy (K1, D41):** akcje cech (Gaz do dechy, Szósty bieg, Przerzutka, Akrobacja, Skok, Syrena, Działko
  wodne, Lemiesz, Uciąg, Ollie, Slalom) i bieg wsteczny — karta i efekt do następnej tury kierowcy, budżet jazdy je
  dolicza; Ale jazda! w źródle okoliczności.
- **Lalka a broń montowana (K2)** i **dym awarii 5 (K3):** ręce strzelca na broni stanowiska, upuszczenie i schowanie
  oznaczane; chmura dymu przypięta do pojazdu, Oślepienie jadących na zakrytych miejscach.
- **Kotwica tury (KT, D39):** jeden rejestr dla towarzysza, pasażera „Za kierowcą” i wierzchowca.
- **Mechanika pościgu (P5–P6, D34–D41):** Test Pościgu na początku tury kierowcy, budżet w znacznikach z zapasem,
  komplikacje k20 z [Zastosuj], sześć manewrów, atak na kierowcę, RO pojazdu ze Slalomem, wręcz na znaczniku, dryf
  drogi, koniec pościgu i meta. Poligon: plansza Start–meta i sondy D34–D41.
- **Wierzchowce (W0–W5, D43):** koń z Bestiariusza wiezie widocznego jeźdźca i pasażera, Inicjatywa jeźdźca, akcje
  wierzchowca, utrzymanie się w siodle, atak z grzbietu; Jeździec, Rodeo (ujeżdżanie, Kawalerzysta) i Zawsze w siodle.
  Poligon: stanowisko Stajnia; Obsada: persony `jezdziec` i `kowboj-zawsze-w-siodle`.
- **Testy:** Quench `pojazdy`, `poscig`, `towarzysze`, `lalka`; e2e `pojazd-paleta`, `poscig-p5`, `wierzchowiec` (nowe)
  oraz `pojazd`, `pojazd-prezentacja`, `poscig`, `poscig-jadacy`, `garaz-grafika`, `towarzysz`.

### Dokumentacja: pełna lista zasad WKK (2026-10-28)

Bez wydania. `docs/Kobalt.md` znał 22 zasady, a WKK w kodzie było prawie dwa razy tyle — Laska, Miecz, Złoty Desert
Eagle, dum-dum z Rozrywającą, Granat sygnałowy, Kamizelka taktyczna, Pistolero, Schizofrenia paranoidalna,
Mizoofobia, światło Mołotowa, Dziurawy hełm, nabój do wpiętego magazynka, kolejka naboi i nabój dominujący, naprawa
awarii drona, fabryczny kontroler, sześć zasad pojazdów, Żeton Luxor i gadżety.

- **`docs/Kobalt.md`** — zasady 23–42; nowe sekcje: trzy warstwy (NOE / RAI / WKK), przełączniki, **spis** (z
  Kobaltem / bez Kobaltu / który przełącznik — także „zawsze” dla treści bez odpowiednika w podręczniku) i „Czego
  Kobalt nie obejmuje” (rozstrzygnięcia autora i odczytania luk przez MG). README ma o tym osobną sekcję.
- **Podpowiedź ustawienia „Kolor Kobaltu”** wskazuje stronę na GitHubie zamiast ścieżki `docs/Kobalt.md`.
- **`dev/kobalt-doc-check.mjs`** w `npm test` i w bramce wydania: numeracja nagłówków i spisu, każdy plik
  `scripts/wkk/` i każda nazwa WKK z kodu (przedmioty, choroba, fobia, zdolność, cechy pojazdów, ustawienia) muszą
  być na stronie.

### M6 E0–E8 — biegłości profesji, broń improwizowana, obiekty, latanie, woda (2026-10-27)

Plan: `PLAN_m6_drobne_zasady.md` (§11 — notatki etapów). Bez wydania.

- **E1 — biegłości profesji:** wszystkie 18 profesji nadaje swoje biegłości awansem `Trait` (stałe + wybory), klasy
  — `primary`/`secondary` (wieloklasowość wg RAW); 12 instrumentów jako narzędzia; ostrzeżenie po awansie, gdy
  nadanie nic nie dało (D1, sygnał naruszenia), i audyt postaci. Kampania: `HANDOFF_bieglosci_retro.md`.
- **E2 — `długa`, `ciężka`, `jednorazowa`:** wiersze silnika okoliczności, „Oprzyj broń”, Ułatwienie RO przeciw serii
  z ciężkiej bez oparcia, LAW zostawia zużytą wyrzutnię w ręce.
- **E3 — broń improwizowana:** każdy przedmiot w ręce (rodzina lalki `wRece`) bije przez ukrytego bliźniaka (1k4,
  3/9 m, oburęczny od 2 kg, typ obrażeń do wyboru); kolbą i rękojeścią; „Działa jak…” MG do 1k6; Łyżeczka wg RAW
  i wyjaśnienia autora systemu — rozłączna z bronią improwizowaną.
- **E4 — obiekty:** „Ufizycznij” stawia licznik PW i TT na tym, co gracze chcą zniszczyć; RO −99, `burząca` ×2,
  `karczująca` ×2 w drewno; karta zniszczenia z X i pamięcią dla aktualizacji map; Próg Bestiariusza po odporności.
- **E5 — latanie:** lotnik spada przy Nieprzytomności i Szybkości 0, Powalony opada bez obrażeń, samo
  Obezwładnienie go nie strąca.
- **E6 — woda i wspinaczka:** Region `woda`, testy pływania w walce, Tonie i Pod wodą z oddechem, walka pod wodą
  (Utrudnienia, połowa obrażeń, zacięcie ≤ 5, Osłona ½ w płytkiej), karta wspinaczki; `docs/Ruch-i-teren.md`.
  Nowy typ zachowania Regionu — po restarcie serwera Foundry.

### v0.20.0 — dnd5e 6.0.6 i Foundry 14.369 (2026-10-18)

Wymaga **dnd5e 6.0.6** i Foundry **14.367+** (zweryfikowane na 14.369); na dnd5e 5.3 zostaje v0.19.1. Przebieg, decyzje
MG i każde znalezisko: `PLAN_migracja_dnd5e6.md` §11. Stan na 2026-10-18 (E10, bramka wydania na 14.369 +
dnd5e 6.0.6): Quench 1211/1211, e2e 21/21 w świecie gołym i 21/21 w zalecanym (nowa paczka `aktywnosci`), **0
ostrzeżeń zgodności z naszego kodu** — od E10 każde takie ostrzeżenie oblewa przebieg.

Co zobaczy stół:
- **Unikanie daje Ułatwienie w RO na Zręczność** (s. 30) — natywna reguła dnd5e; gaśnie przy Obezwładnieniu i
  Szybkości 0, także przy Udźwigu maksymalnym. W 5.3 tego Ułatwienia nie było wcale (decyzja MG 2026-10-18).
- **Spadanie** (s. 43): żeton zostawiony nad niższą powierzchnią dostaje stan Spadanie; MG klika jego ikonę na żetonie
  → żeton spada, a MG dostaje kartę obrażeń 1k6 za każde 1,5 m (bez limitu) z celem na tacce, Powalenie przy
  obrażeniach; Osteoporoza mnoży obrażenia na tacce jak w narzędziu MG. Kto ma szybkość lotu (drony latające), nie
  spada — chyba że leży albo jest Obezwładniony. Tylko na scenach z poziomami i powierzchniami (v14); wszędzie
  indziej i przy upadku do cieczy — narzędzie MG „Spadanie” jak dotąd.
- **Inicjatywa:** grupa identycznych przeciwników ma jeden rzut (s. 25) — wymuszone ustawienie dnd5e.
- **Palcożerca** (Bit-Boys) daje −1 tylko do Testów Cech na Zręczności, jak w RAW (wcześniej do wszystkich testów).
- Karty czatu dnd5e są ciemne i bardziej zwarte (wygląd — później, D8). Wyniki RO i testów zostają osobnymi kartami
  z paskiem Fuksa (podsumowania kart dnd5e wyłączone na każdym kliencie).
- Dozownik znowu ma przycisk „Rzuć RO” na karcie trucizny; serie DS/MS i Ogień zaporowy znowu wygasają i wyzwalają
  RO strefy; nazwy cech przedmiotów i ~230 napisów dnd5e po polsku (34 tłumaczenia wcześniej nie działały).
- **Ikony biegłości:** umiejętności oraz biegłości w pancerzach, broni i narzędziach mają własne glify NOE
  (`config/proficiency-icons.mjs`), na natywnym wyświetlaniu dnd5e 6.
- Nowy świat: okno powitalne dnd5e 6 może się pokazać, ale nie przestawia już jednostek na funty i stopy ani nie
  odsłania paczek fantasy — moduł przywraca swoje ustawienia, gdy cokolwiek je zmieni.

Aktualizacja świata z v0.19.x: kopia świata → dnd5e 6.0.6 → otwarcie świata (dnd5e migruje sam) → jako MG
`game.modules.get("neuroshima-2026-overrides").api.migration.migrateDnd5e6()` (raport w konsoli), potem
`migrateDnd5e6({ commit: true })`: stare klucze efektów, Palcożerca, TT towarzyszy (`docs/Instalacja.md`). Kampania
autora przeszła tę drogę 2026-10-18 (E11).

Pod spodem: wiadomości czatu jako typowane dane (`config/chat-message-data.mjs`), ścieżki 6.0 (`movement.speeds`,
`senses.ranges`, `rolls.*`), TT przez `calcs`/`formulas`, stany z poziomami jako efekty `condition`, tacka z grupami
celów, szablony jako Regiony, przyciski czatu jako deskryptory, okna DialogV2, plik ustawień dnd5e pilnowanych przez
NOE (`config/dnd5e-settings.mjs`), paczki zapisywane w kształcie 6.0, skaner `dev/migration/dnd5e6-scan.mjs` w
`npm test`.

### Po v0.19.1 — testy w oknach w tle (2026-10-17, narzędzia, bez wydania)

- **Domyślny sposób warstwy 6: okna w tle.** Chrome z launchera vaultu dostaje
  `--disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling`;
  `fvtt doctor` zgłasza problem, gdy ich brak (`chrome.noThrottle`). Z flagami klienci e2e nie wysuwają okien
  (fokus emulowany), więc działają za tym, nad czym pracuje MG, a jego mysz do nich nie dociera; bez flag — stary tryb
  z oknem na wierzchu. Paczki wołają `client.front()` zamiast `Page.bringToFront` (12 miejsc). TESTING.md, warstwa 6.

### v0.19.1 — Ikony, portrety Bestiariusza, Złomiarz; porządki przed migracją (2026-10-17)

Hand-off `HANDOFF_przed_migracja.md`; to wydanie jest punktem odniesienia migracji na Foundry 14.369 i dnd5e 6.0.x.

- **Ikony (sesja zakończona 2026-10-17).** Wszystkie 544 karty przeglądu rozstrzygnięte: 206 nowych i 200
  wymienionych plików w `icons/` od v0.19.0 — dwanaście godeł Pochodzeń, ikony 53 Sztuczek, Bestiariusza,
  towarzyszy, paliw, uzupełniania apteczki i stanu Wyłączony. Wszystkie 18 paczek przebudowane; zmieniło się 151
  rekordów, tylko pole `img`. Szczegóły i dowody: `dev/icons/FINAL_HANDOFF.md`.
- **e2e: okna klientów kaskadą.** Każdy klient e2e to osobne okno; zmaksymalizowane w jednym miejscu zasłaniały się
  całkiem, Chrome uznawał je za ukryte i dławił timery — kroki 3–30× wolniej, błędy rdzenia przy animacjach i
  powiadomieniach (to był „łańcuch paczek sypie się” z `PLAN_m5_postoj.md` §11). `cascadeWindows` układa je z
  przesunięciem, każde z widocznym paskiem; test `npm run test:agent` (`cascade.test.mjs`).

- **Złomiarz w szabrowaniu (błąd).** Ułatwienie szabrowania szukało zdolności `smieciarz` albo przedmiotu
  „Śmieciarz”, a Sztuczka w danych to **Złomiarz** (NOE s. 108; Śmieciarz i Antykwariusz to jej części) — postać
  ze Złomiarzem z paczki nie dostawała Ułatwienia. Teraz most zdolności: klucz `zlomiarz` (`actors/abilities.mjs`,
  `legacyAbilityKeys` w `sztuczki-data.mjs`), „Śmieciarz” zostaje dokładnym aliasem dla ręcznie wpisanych featów.
  Okno MG i prośba gracza mówią „Złomiarz”. Plakietka: szabrowanie — automatycznie; wycena (Antykwariusz) — MG
  (D4). Sztuczki 19/53. Quench `szabrowanie`: Sztuczka z paczki → Ułatwienie do obu testów. Poligon: Szczur (5)
  z Obsady niesie Złomiarza (stanowisko Złomowisko, sonda `szabrowanie`) — Obsada do przebudowy.
- **Portrety Bestiariusza w module, bez ścieżki świata.** Bramka v0.19.0 zgłosiła dwa 404 (Cywil, Gangus
  żołnierz); w paczce było ich **37 z 51** — `build-packs` brał portrety z folderów Roll20 świata kampanii, więc
  działały tylko w kampanii, a pozostałe 35 po prostu nie trafiły na ekran w tej próbie. Builder nie czyta już świata
  ani nie ma zaszytej ścieżki danych; portret to `tokens/portraits/<id>.webp`, a bez niego grafika żetonu. Decyzja MG:
  portrety idą do modułu — **35** (24 ilustracje z podręcznika, 11 grafik AI MG; WEBP ≤ 1536 px, 6 MB), źródła i
  warunki w `CREDITS.md`; dwie grafiki z sieci bez licencji (genotyp wilczy, gigantyczny pająk) zostają poza modułem
  (`PLAN_human_testing.md` §11).
- **`validate-packs`: obrazy.** Każdy obraz w paczkach (pola i `<img src>` w HTML) musi leżeć w module,
  `systems/dnd5e/` albo rdzennych `icons/`, nigdy w `worlds/`; plik musi istnieć (rdzeń i dnd5e — gdy są
  zainstalowane, czyli lokalnie, nie w CI).
- **Rdzenne ikony v14.** Dziewięć odwołań do plików, których v14 nie ma: `search.svg` (karta zamówienia → ikona
  akcji Handel modułu), `anvil.svg`, `clover.svg`, `gears.svg`, `wheel.svg` i cztery ikony umiejętności
  (`config/skills.mjs`) — zamienione na istniejące odpowiedniki.
- **CI:** akcje na Node 24 (`checkout@v7`, `setup-node@v7`, `setup-python@v7`, `action-gh-release@v3`), runner
  przypięty do `ubuntu-26.04` (etykieta `ubuntu-latest` przechodzi na 26.04 od 2026-10-19).
- Poligon: dwie uwagi Hangaru (2026-10-12) zamknięte odnośnikiem do `1d4cf2e`. Plany: `PLAN_beta.md` §0 — kolejność
  do bety; statusy i weto M3/M5 w `PLAN_m3_towarzysze.md`, `PLAN_m5_postoj.md`, `PLAN_human_testing.md`.

### v0.19.0 — Towarzysze, drony, handel i postój (2026-10-15)

- Towarzysze i drony (M3): tworzenie, wartości z właściciela, wspólna inicjatywa, sterowanie zdalne,
  obraz kamery i OSD, zasilanie, awarie, naprawy oraz Emiter EMP.
- Handel i postój (M5): punkty handlowe, wymiana, doba postoju i przeskok czasu, Fuksy ze źródłami,
  Fanty, szabrowanie, bebeszenie, rozbiórka i autodestrukcja maszyn; nowe kompendium tabel.
- Poprawki dronów: lot jako domyślny ruch, strojenie obrazu przy wejściu w tryb zdalny,
  zachowanie widoku postaci poza sterowaniem i wskazywanie miejsca drona bez przejęcia jego żetonu.
- Synchronizacja paska makr odbywa się kolejno dla całego klienta; kalibracja żetonów rozdziela
  garderobę postaci i Bestiariusz. Poligon dodaje 16 stanowisk i 42 postaci do prób MG.
- Zatwierdzone ikony, ilustracje i dźwięki produkcji oraz postoju; przeglądarka ikon pamięta uwagi
  o stylu. Szczegóły M3, M5 i Poligonu opisano w kolejnych wpisach.
- Poprawki z bramki wydania: synchronizacja uchwytu i zasilania drona oraz oddanie sterowania sprawdzają,
  czy dokument nadal istnieje, także w trakcie kasowania; Cichy krok zapisuje efekt tylko u aktywnego MG.
  Automatyczna Pieśń otuchy nie otwiera edytora aktywności w trakcie awansu. Regresje: Quench `drony`
  i `fuksy`, e2e `dron` (usunięcie drona i operatora) oraz `postac` (Cichy krok przy podłączonych graczach).
- Makra zdolności należą do użytkownika: pasek gracza zastępuje stare współdzielone makro bez zapisu
  do dokumentu MG, a synchronizacja MG nie usuwa makr gracza. Publiczne `hotbar.sync` korzysta z kolejki;
  e2e `postac` sprawdza własność, przejście ze starego makra i sprzątanie przy dwóch klientach.
- Weryfikacja przed bramką: wszystkie 44 paczki Quench, 1184/1184 testów; e2e `postac`, `dron`, `handel`;
  testy statyczne, agentów, przeglądarki ikon i pakowania ilustracji oraz walidatory kandydatów ikon.
- Bramka statyczna uruchamia również testy przeglądarki ikon i pakowania ilustracji; CI przygotowuje
  Python 3.13 oraz Pillow, wymagane przez walidację atlasu OSD i narzędzia grafik.
- Integracyjne próby wydania: wymuszone kości szabrowania pozostają aktywne do zakończenia rzutu,
  próba zagrożeń używa aktualnej listy Fuksów, a tworzenie towarzysza ma nazwy odrębne od Poligonu.
  Piaskownica inicjuje pustą kanwę u wszystkich klientów przed pierwszymi ścianami; z Sequencerem
  i Splatterem ich rysowanie mogło wyprzedzić powstanie kolejek renderowania. Raport e2e zapisuje
  postęp po każdej paczce, także gdy dalszy przebieg zostanie przerwany.

### Poligon — teren testów MG, warstwa 7 (2026-10-12)

Plan: `PLAN_human_testing.md` (§12 — co zbudowane, spike'i H0, odstępstwa). Narzędzie: `dev/poligon/README.md`.
Trzecia ścieżka danych (`fvtt poligon:init/start/stop/reset/obsada/findings`), świat `poligon` z MG i Graczami 1–5,
kod Poligonu tylko przez własny loader świata i połączenie `/agent-poligon/` — w kampanii go nie ma. 16 stanowisk
(Hangar z całym wetem M3, Magazyn, Plac, Strzelnica, Garderoba, Ciemnia, Lazaret, Bazar, Złomowisko, Arena,
Bestiariusz, Kuźnia, Kreator, Droga, Pościg, Galeria), panel (Karta prób z werdyktami, Wariant, Czas, Kości,
Widok gracza, Liczniki, Świeżość, Uwagi), Obsada 42 postaci zbudowanych prawdziwym awansem dnd5e (pokrywa każdą
zautomatyzowaną Sztuczkę, zdolność klasy/profesji i Pochodzenia), paczka e2e `poligon` jako strażnik. `fvtt doctor`
liczy testowe dokumenty w kampanii. W module jedna poprawka znaleziona przez Poligon: synchronizacja paska
makr (`actors/ability-hotbar.mjs`) ma jeden łańcuch na klienta zamiast na aktora — MG budujący kilka postaci po kolei
kasował to samo makro dwa razy. Dwa dalsze znaleziska (Cichy krok u gracza, zasilanie drona po skasowaniu)
zamknięto przy bramce v0.19.0; pierwotne zgłoszenia są w dzienniku „Poligon · Uwagi”.

### M5 E0–E11 — handel, postój, Fuksy i Fanty, szabrowanie, bebeszenie, autodestrukcja (2026-10-12)

Plan: `PLAN_m5_postoj.md` (decyzje MG D1–D45, ustalenia U1–U58, postęp §11).

- **Handel:** miejsce postoju na drużynie i scenie, portfel ukryty (barter), waluty lokalne, Cennik MG, punkty
  handlowe z towarem z danych RAW, stół wymiany dla obu stron (gracz widzi sumę z podręcznika, MG wycenę na miejscu),
  Wpływanie, przeróbki u fachowca, zamówienie specjalne z szeptem MG, limit transakcji z RO „Gambling”.
- **Doba postoju:** szkic gracza (sen, utrzymanie, towarzysze, zajęcia rejestru, towar na rachunek) i zatwierdzenie
  MG dla całej drużyny w kolejności jedzenie → odpoczynek → Zachód słońca → rachunek → zegar; zajęcia Praca,
  Trening („Wyszkolenie: X”), Budowa bazy, Rozrywka, Plotki, Hazard, koncert, szukanie towarzysza; przeskok
  narracyjny o N dób jednym zapisem. WKK: RO za krótki sen i odsypianie Bezsenności, jakość wody, Bogate życie.
- **Fuksy v2 i Fanty:** lista Fuksów ze źródłem i terminem (migracja z liczby), Fanty w paczce `sprzet` z aktywnością.
- **Wyprawy:** szabrowanie (komplikacja w ukryciu, prośba do szukających, rozliczenie u MG, pamięć ruin), losowe
  przedmioty z katalogu, paczka `tabele`; bebeszenie (HUD martwego żetonu, menu zestawów, pula na trupie, powtórki);
  rozbiórka na surowce; autodestrukcja maszyn z Bestiariusza (generator) i awarii 20 dronów.
- **Poprawki przy okazji:** uuid jako klucz obiektu w fladze rozwija się przy zapisie (poziom utrzymania ludzkiego
  towarzysza był ignorowany); zdjęcie flagi wybuchu z aktora syntetycznego stawiało drugi znacznik w (0, 0)
  oglądanej sceny (`grenade-inventory`).
- **Testy:** Quench `handel-zasady`, `postoj-zasady`, `fuksy-zasady`, `szabrowanie-zasady`, `bebeszenie-zasady`,
  `handel`, `fuksy`, `postoj-zajecia`, `postoj-przeskok`, `szabrowanie`, `autodestrukcja`, `bebeszenie` (pełny Quench
  1176/1176); e2e `handel`, `postoj`, `szabrowanie`, `autodestrukcja`, `bebeszenie`, `boot` z 18 paczkami.
- **Dokumentacja:** `docs/Handel-i-postoj.md`, `docs/Wyprawy.md`, Kobalt 17–22, Pytania do autora 3–16, errata Fantów.

### M3 E0–E10 — towarzysze i drony: czyste zasady, wartości z właściciela, walka, karty, tworzenie, migracja, dane z podręcznika, drony z produkcji, kontrolery i sterowanie, zasilanie, awarie, tryb zdalny, sygnał, obraz kamery, OSD, naprawy i Emiter EMP; Stopnie Zranienia wg s. 205 (2026-10-10)

Plan: `PLAN_m3_towarzysze.md` (decyzje MG D1–D39, postęp §11).

- **Czyste zasady** (`config/towarzysze-rules.mjs`, `config/towarzysze-data.mjs`, `wkk/config/naprawa-awarii-kobalt.mjs`):
  statystyki pochodne zwierząt, ludzkich towarzyszy i dronów ze ścisłą gramatyką wzorów roll data, kupowanie
  24 pkt, kolejność w walce, decyzja tury, zakres aktywacji drona [A]/[B]/[R], Stopnie Zranienia, Tabela awarii
  maszyn z pomijaniem niepasujących pozycji, naprawy (WKK: konkretne części), sygnał, RSSI, upadek drona,
  zasilanie, TT celu Emitera EMP. Dane rodzajów pisane ręcznie do czasu generatora (E6).
- **Towarzysz powiązany z właścicielem** (`actors/towarzysze.mjs`): jedna flaga, PW / KW / TT / premia ataku
  / biegłości liczone z właściciela na żywo — `reset()` po każdej jego zmianie, bez zapisu na towarzyszu;
  roll data `@wlasciciel`, `@tworca`, `@operator`; PB +2 ludzkiego towarzysza jako widoczny efekt. Towarzysz
  nie dostaje Fuksów ani PD i nie bierze udziału w nagrodzie drużyny (okno dnd5e).
- **Stopnie Zranienia wg s. 205:** jeden predykat dla maszyny umierania i dla krytyka. 20 istot
  Bestiariusza ze STOPNIEM ZRANIENIA przy 0 PW wchodzi teraz w umieranie zamiast ginąć; krytyk na istocie
  bez Stopnia (zwykły BN, maszyna) Stopnia już nie daje.
- **Walka** (`combat/towarzysze-walka.mjs`): towarzysz w jednej grupie inicjatywy z właścicielem (grupa
  należy do gracza — inaczej jego rzut nie dochodził do grupy), zawsze tuż po nim mimo remisu; Komenda [B]
  na zdolności Partner i Oswajanie zwierząt; bez Komendy tura towarzysza mija z Unikaniem i kartą
  [Cofnij — była komenda].
- **Karty i drużyna** (`actors/towarzysze-karta.mjs`): pasek towarzyszy pod panelem Stan na karcie właściciela
  (PW, Stopień, stany, [Karta], [Komenda], [Pokaż żeton]); plakietka „<rodzaj> · <właściciel>” w nagłówku
  karty towarzysza z rozkładem wartości w dymku; towarzysze pod właścicielem na karcie drużyny; ludzki
  towarzysz w puli medyków przy Długim odpoczynku; zwierzęta w dziennym zapotrzebowaniu z przypomnieniem o
  brudnej wodzie (s. 47).
- **Tworzenie** (`actors/towarzysze-tworzenie.mjs`, `dev/packs/build-towarzysze.mjs`): narzędzie MG „Nowy
  towarzysz” z paska właściciela (zwierzę z nowej paczki `towarzysze`, człowiek — czysta karta; własność gracza,
  folder, drużyna), kreator ludzkiego towarzysza w nagłówku karty (Cechy: zestaw albo 24 pkt; Pochodzenie;
  klasa „Towarzysz” — 2 RO, 2 umiejętności lub zestawy narzędzi, Sztuczka), poziomy klasy za właścicielem z
  przyrostem PW, potwierdzenie przed upuszczeniem klasy towarzysza na postać gracza, [Odłącz] dla MG.
- **Tiki tury raz na turę** (`combat/tiki.mjs`): krwawienie, podpalenie, regeneracja i szał z chemii,
  Uduszenie tykały przy każdej zmianie tury, także przy cofnięciu — cofnięcie tury płonącego zadawało drugie
  1k4, ponowne „naprzód” trzecie. Teraz tylko krok naprzód i każda tura najwyżej raz.
- **Migracja ręcznie zrobionego ludzkiego towarzysza** (`migration/migrate-towarzysze.mjs`): próba na sucho
  domyślnie, kopia aktora w folderze świata (nie w publicznym repozytorium), klasa „Towarzysz” z poziomem za
  właścicielem; Evie przeniesiona w kampanii.
- **Dane towarzyszy z podręcznika** (`dev/classes/extract_companions.py` → `companions.json` →
  `gen_companions.py`): `config/towarzysze-data.mjs` jest generowany, wzory ze ścisłą gramatyką (nieznana fraza
  = błąd budowy); plakietki pokrycia Partnera, Oswajania zwierząt i Mojej prawej ręki.
- **Drony z produkcji** (`actors/drony.mjs`): ukończona Robota drona Hakera tworzy aktora-maszynę ze stemplem
  twórcy (TT i PW z jego INT i PB w chwili budowy) i złożony uchwyt w ekwipunku (25 / 4 kg); Rozłóż [A] / Złóż
  [A] z podglądem żetonu, przez przekaźnik MG; uchwyt nie do sklonowania (jak Robota), własność drona za
  posiadaczem; wiersz drona na pasku i plakietka „twórca · System ruszył …”. Dwa szablony dronów w paczce
  `towarzysze`.
- **Kontrolery i sterowanie dronem** (`items/kontroler.mjs`, `actors/drony-sterowanie.mjs`, `actors/drony-bron.mjs`):
  dwa kontrolery w paczce Sprzęt — fabryczny (300 m, dostępność 30%, w WKK 10% i bez przepisu standardowego) i
  domowy ze schematu Hakera (100 m); Komenda [B], Steruj [A] i Reaguj [R] z kontrolerem w ręce (z plecaka — „Weź do
  ręki”), karta z dozwolonymi akcjami, operator na żywo, plakietki „druga aktywacja w rundzie” i „atak wymaga
  Steruj [A]”. Broń zamontowana na dronie: atak, obrażenia i ST obszarowe z twórcy i operatora; magazynek schodzi.
- **Maszyny i stan drona** (`combat/maszyny.mjs`, `actors/drony-stan.mjs`): nowy stan Wyłączony (dron na 0 PW,
  awaria 19, pusty akumulator — wraca, gdy zniknie ostatnia przyczyna); Tabela awarii maszyn z pominięciem
  niepasujących pozycji i przyciskiem MG [Zastosuj] — także dla maszyn Bestiariusza; Olbrzymie obrażenia drona i
  autodestrukcja → karta „Śmierć” do potwierdzenia; akumulator drona schodzi na zegarze świata, „Włóż akumulator”,
  agregat z paliwem; latający dron, który stanął w powietrzu, spada (karta MG z obrażeniami od upadku).
- **Tryb zdalny drona** (`actors/drony-zdalne.mjs`): Komenda, Steruj i nowe „Przejmij sterowanie” (poza walką) oddają
  graczowi kontrolę tylko nad dronem — widzi przez niego, kamera idzie za nim, rusza nim klawiszami WASD, Esc wraca.
  Sygnał z odległości do operatora (z wysokością), przez ścianę albo na scenie oznaczonej „Pod ziemią” (pole w
  konfiguracji sceny) — zasięg jak przez przeszkody; poza zasięgiem dron nie daje się wybrać, a utrata w trakcie to
  FAILSAFE i powrót widoku. Sterowanie kończy też wytrącony kontroler, nieprzytomny operator, Wyłączony dron, koniec
  tury operatora i przejęcie przez innego gracza z kontrolerem. Własność drona dostaje operator tylko na czas
  sterowania; poza trybem zdalnym nikt z graczy nie patrzy przez drona. Drony mają własne żetony z góry i portrety.
- **Obraz z kamery drona** (`actors/drony-obraz.mjs`): sterujący widzi obraz jak z analogowej kamery FPV — trochę
  rozmyty, z przeplotem i lekkim śniegiem; im dalej od zasięgu, tym więcej śniegu, potem znika kolor, obraz się rwie
  i toczy, a przy utracie sygnału, oślepionym albo wyłączonym dronie zostaje sam szum. W ciemności kamera widzi 18 m w
  czerni i bieli.
- **OSD kamery** (`actors/drony-osd.mjs`, `config/osd.mjs`): napisy w czcionce kontrolerów lotu Betaflight — siła
  sygnału (liczba celowo pływa), nazwa drona, pozostały czas akumulatora, tryb (ACRO, WALK) z Akcją albo Bonusem,
  ostrzeżenia FAILSAFE / RSSI LOW / BAT LOW / skróty awarii, dozwolone akcje w walce, ARMED z licznikiem naboi i PW;
  przy wejściu ekran „System ruszył …”. Czcionka to osobny zasób na licencji GPL-3 w `fonts/osd/` (reszta modułu MIT).
- **Naprawa drona** (`actors/drony-naprawa.mjs`): na uchwycie „Napraw PW (1 h)” — 2k6 + mod. INT, narzędzia hakera i
  elektronika (brak — ostrzeżenie, MG decyduje), MG przesuwa godzinę przyciskiem; w Postoju zajęcie „Naprawa dronów”.
  „Napraw awarię” — bez Kobaltu karta MG ([Naprawione] albo stopień naprawy), z Kobaltem naprawa z konkretnymi
  częściami według tego, co się zepsuło. Zniszczony dron to „Wrak drona” — da się go nieść, nie da się go naprawić.
- **Poprawka:** rzut na Tabelę awarii maszyn z przyciskiem [Zastosuj] jest znowu tylko dla MG.
- **Emiter EMP** (`weapons/emiter-emp.mjs`): broń Zabójcy Maszyn w paczce Broń i jako przepis zdolności (100 h). Biegły
  jest tylko Zabójca Maszyn; maszyna z pancerzem przy TT broni się przed emiterem TT 10 + ZRC; w tacce obrażeń istota żywa
  ma domyślnie ×0 z plakietką „EMP nie działa na istoty żywe”; Porażenie — RO na Kondycję ST 15 albo Obezwładnienie do
  końca następnej tury strzelca (tylko maszyny); „Naładuj (230 V)” — MG ładuje akumulator do 6 strzałów.
- **Poprawki:** rzuty obronne potworów z Bestiariusza z biegłym RO znowu działają (wcześniej kończyły się błędem) i
  liczą się z PB z podręcznika; awarie maszyn „do końca następnej tury” w walce naprawdę powstają.
- **Testy:** Quench `towarzysze-zasady`, `towarzysze` i `drony`; e2e `towarzysz`, `towarzysz-tworzenie` i `dron`
  (nowe; `dron` z produkcją, rozłożeniem, sterowaniem, awarią, zasilaniem i 0 PW), `combat` (krytyk w istotę ze Stopniem i bez); mutacje dla F1, F2, kolejności, własności grupy, F17,
  poziomów za właścicielem i U23. Harness: `clickCanvas` trafia po `canvas.pan` w karcie w tle i nie zamienia
  kliknięcia w przeciągnięcie; fixture odpauzowuje grę zawsze (samouczek rdzenia odpauzowywał tylko MG).

### v0.18.0 — Walka i zdrowie wg RAW, czysta instalacja (B6), ikony Bestiariusza (2026-10-08)

Pierwsze wydanie na GitHubie od v0.14.34 — wersje 0.15–0.17.1 nie dostały wydań, ich zmiany są tutaj
(wpisy niżej). Pierwsze wydanie przez bramkę `release:check` (`RELEASING.md`): moduł zainstalowany z
`module.zip` w osobnej ścieżce danych, wszystkie paczki e2e w świecie gołym (sam moduł) i zalecanym
(+ Quench, Sequencer, Splatter) i baterie Quench w tym drugim.

- **M1 — walka i powrót do zdrowia wg RAW** (`PLAN_m1_walka.md`, wpisy M1 niżej): umieranie przy 0 PW,
  Olbrzymie obrażenia, stabilizacja i Staza, jeden silnik okoliczności ataku (zwarcie, zasięg, stany,
  Unikanie, Bieganie, Udźwig), Wyczerpanie wg reguł zdejmowania, neutralizacja Stopnia Zranienia z
  kalendarzykiem zdrowia, zagrożenia (sen, uduszenie, mróz). Dla graczy: `docs/Umieranie-i-zdrowie.md`.
- **B6 — czysta instalacja** (`PLAN_beta.md` M0). Nowa paczka e2e `postac`: MG zakłada pustą kartę,
  gracz przeciąga klasę, Pochodzenie i Sztuczkę z kompendiów i przechodzi AdvancementManager; paczka
  `combat` strzela też krótką serią (B 93R). Pierwszy przebieg znalazł:
  - **PW przy awansie.** Postać od zera startowała z 8/16 PW: advancement `HitPoints` dnd5e dodaje do
    obecnych PW kość (k8 → 8), a moduł liczy maksimum płasko (16 + mod. KON). Teraz obecne PW rosną o
    przyrost maksimum PW — przy tworzeniu pełne, przy kolejnym poziomie +4/+3 + mod. KON, także u
    rannej postaci (`actors/pw.mjs`, `dnd5e.preAdvancementManagerComplete`; testy w `konfiguracja`).
  - **Szybkość 0.** dnd5e 5.3 bierze Szybkość postaci z gatunku; NOE gatunków nie ma („Każdy bohater
    rozpoczyna grę z Szybkością wynoszącą 9 metrów”, *Tworzenie postaci*). Postacie z importu Roll20
    mają 9 m z importowanego gatunku, nowe miały 0 — silnik okoliczności traktował je jak istoty, które
    nie chodzą. `actors/character-defaults.mjs` wpisuje 9 m przy tworzeniu postaci; jawna wartość
    (import, duplikat) zostaje. **Istniejących postaci bez gatunku i bez Szybkości moduł nie zmienia** —
    MG wpisuje 9 w Konfiguracji ruchu.
  - `dnd5e.advancementManagerComplete` w 5.3 podaje tylko menedżera, nie aktora: odświeżenie paska
    skrótów zdolności i Cichego kroku po awansie nie działało nigdy (gdy awans nie dodawał przedmiotów).
  - `docs/Pierwsze-kroki.md` kazał przeciągać profesję i pomijał Pochodzenie i startową Sztuczkę.
- **Ikony** — partie 51–53: 25 zdolności i 26 ataków Bestiariusza, pięć broni z ikoną zastępczą
  (kusze, łuk bloczkowy, nóż do rzucania, Pogromca).
- **Narzędzia agentów** (repozytorium, nie paczka): `fvtt eval`, wykrywanie tego samego użytkownika w
  kilku kartach, `window.__e2e` w klientach e2e, cisza między paczkami, `--trace-writes` —
  `PLAN_agentic_improvements.md` §9. Zadanie wydania na GitHubie (Linux) pomija test tabeli procesów Windows.
- **Testy:** Quench 897/897 (nowe: PW przy awansie, Szybkość startowa); e2e w piaskownicy — 11 paczek
  zielonych (`boot`, `combat` z KS, `postac`, `umieranie`, `rekonwalescencja`, `zagrozenia`, Pościg i
  sceneria). `umieranie` i `combat` stawiały BN obok BG aktualizacją x/y — w v14 to ruch zatrzymywany
  przez ściany, a slot BN zależy od kolejności `createEmbeddedDocuments`; z jednego slotu linia przecinała
  szopę i BN stawał przy ścianie, > 1,5 m od celu. Teraz `move({…, action: "displace"})`.

### M1 — poprawki po przeglądzie MG: czas gry, Gojenie, Skażenie (2026-10-07)

- **Zawsze czas gry.** Poziom Wyczerpania zapisuje `czas` = czas świata (`game.time.worldTime`); okno
  usuwania Wyczerpania i dymek pipki pokazują datę i godzinę świata („Od: …”), nie datę z zegara
  komputera. Wiek poziomu (kolejność U14) liczy się z czasu świata; wpisy sprzed zmiany (`addedAt` w
  czasie rzeczywistym) są najstarsze, w kolejności listy. Pozostałe znaczniki stanu gry pisane z
  zegara komputera, choć nikt ich nie czytał — dziennik PD, zacięcie / uszkodzenie / czyszczenie
  broni, wymagane przeładowanie — też piszą czas świata. Zegar komputera zostaje tylko tam, gdzie
  mierzy technikę, nie fikcję (okno „ten sam cios” w Zranieniu, przeciąganie, cache, migracje).
- **„Samo ciało” → „Gojenie”** — w oknie DO, na kartach i w kalendarzyku (w kodzie droga dalej `cialo`).
- **Skażenie w panelu Stan** wyciszone jak inne tory: bez pasów i zielonego napisu, póki postać nie
  jest w skażonym obszarze i nie ma oblanych RO. Każda kreska ma dymek jak pipki Zranienia i Upojenia
  (co znaczy, stan teraz, RadOff) — wcześniej kontener miał `pointer-events: none`, więc dymek nigdy
  się nie pokazywał.
- **Choroba z dziennym RO** (Choroba popromienna, Szczurza gorączka — s. 111), decyzje MG:
  - *Dzień bez korzyści:* Długi odpoczynek się **odbywa**, ale bez korzyści z listy s. 45 (PW, KW,
    Cechy, zdolności, −1 Wyczerpanie) — `actors/disease-effects.mjs` odbiera je w `preRestCompleted`.
    Neutralizowanie Stopnia to osobny podrozdział, nie „korzyść”: licznik Regeneracji i Pomoc medyczna
    liczą ten dzień. Wcześniej DO był odwoływany w całości (od E6 stawał też licznik i medyk). Krótki
    odpoczynek dalej odwołany (jego jedyna korzyść to KW wydawane w oknie). Okno DO ostrzega z góry.
  - *Dni chorób na zegarze świata:* „dziś” = dzień kalendarza świata; blokada odpoczynków po oblanym RO
    „na koniec dnia” to doba gry (`bezKorzysciDo`, czas świata) — odpoczynek tuż po Zachodzie słońca też
    jest bez korzyści, jak w starym liczniku. Dzienne limity chemii liczą ten sam dzień. Jednorazowa
    migracja (`migration/migrate-dni-swiata.mjs`, sama u aktywnego MG) przenosi dzisiejsze dawki i blokady.
  - *Kalendarzyk liczy chorobę:* dzienny RO choroby (ta sama reguła co Zachód słońca), dzień bez
    korzyści bez −1, poziom `choroba` za porażkę, szósty poziom to śmierć — wiersz „Ryzyko śmierci”
    i śmierć w dymkach dni. Popromienna (ST 20) przy RO +0 bez RadOff to ~95% śmierci — tak liczy RAW.
  - *Naprawione przy okazji:* RO Zachodu słońca (choroby przewlekłe i dzienny RO) liczono ręcznym `1d20`
    bez kary −2 za poziom Wyczerpania — teraz z karą (`_premiaRO`).
- **Testy:** Quench 890/890 (stempel czasu świata, wiek po czasie świata, choroba w prognozie, dzień bez
  korzyści na żywym aktorze, Zachód słońca z karą i blokadą na dobę gry, migracja na sucho); e2e
  `rekonwalescencja` sprawdza „Od:” w dymkach, wyciszony wiersz Skażenia, dymki kresek, notę choroby w
  oknie DO i chorobę z ryzykiem śmierci w kalendarzyku.

### M1 E5–E8 — Wyczerpanie wg reguł, neutralizacja Stopnia, kalendarzyk zdrowia, zagrożenia (2026-10-07)

`PLAN_m1_walka.md` etapy E5–E8, decyzje D3–D5, D7–D10. RAW s. 17, 32–35, 45–46, 140–142, 194, 258–259.

- **Wyczerpanie (E5):** odpoczynek czyta reguły zdejmowania (`regulaZdejmowania`, U10) zamiast
  `restClears` — pole usunięte z `EXHAUSTION_SOURCES`. Jeden poziom na DO w kolejności U14 (najpierw
  bez innego wyjścia, w grupie najstarszy); Odwodnienie i Niedożywienie uporczywe, dopóki aktor nosi
  znacznik `dehydration` / `malnutrition` (pełna racja go zdejmuje — potem schodzą zwykłymi DO; poziom
  dodany ręcznie zapala znacznik); WKK — Wyczerpanie z Krytycznego uporczywe (D5). Dodatkowe wyjścia
  jednym zapisem (`zdejmijWyjsciem`): zejście z Krytycznego każdą drogą (RAI, `setZranienie` i skasowany
  efekt), RadOff (`zdejmijZrodlo`), oddech, „W cieple” w oknie DO. Taurus nie zdejmuje uporczywego.
  **F15:** jeden lejek zapisu — poziom z `_source`, poziom = długość listy; rozjazd z danych (nadmiar
  źródeł) naprawia pierwszy zapis. **Widok (D10):** pipki w kolejności zdejmowania, uporczywe w
  kwadratowej ramce (`::before`), dymek „zejdzie przy następnym / drugim … Długim odpoczynku” albo
  warunek — panel Stan i karta drużyny.
- **Neutralizacja Stopnia (E6):** `actors/rekonwalescencja.mjs` — sekcja „Rekonwalescencja” w oknie DO
  (klient rejestru zajęć), droga zapamiętana na pacjencie jako plan na następny DO (także odpoczynek
  drużyny bez okna); Gojenie — licznik i karta [RO na Kondycję ST 15] dla właściciela; Pomoc medyczna —
  medyk drużyny albo BN, −1 Stopień bez testu, licznik stoi w dzień należnego RO; WKK — ładunek (poza
  Dnem torby; cudzy zestaw przez przekaźnik MG), cały DO obojga i jeden pacjent (rejestr zajęć umie teraz
  `blokuje` — reszta zajęć gaśnie na żywo i nie stosuje się po DO), samoleczenie Testem INT (Medycyna)
  ST 20. Fuks / Forsowanie, które zamieniają porażkę w sukces, przeliczają werdykt.
- **Kalendarzyk zdrowia (§7.8, D9):** okno tylko do odczytu z panelu Stan — dwa wiersze (Gojenie, medyk
  co DO), najszybciej / zwykle / 9 na 10 w DO i w datach kalendarza świata, dwa paski dni barwione
  szansą „zdrowy”, podział na tygodnie, znaczniki progów i zejść Stopni.
- **Zagrożenia (E7):** `actors/zagrozenia.mjs` — narzędzie MG „Zagrożenia” w kontrolkach żetonów:
  Przemarznięcie (temperatura, godziny; ciepło ubrany, śpiwór, koc), doba bez snu, Uduszenie (status
  `suffocation` z fazą, koniec tury w walce, karta RO ST 10 przy obrażeniach, „Złap oddech” w panelu
  Stan). Fuks gracza na RO zagrożenia rzuconym przez MG cofa skutek.
- **Naprawione przy okazji:** Fuks i Forsowanie na rzucie, którego autorem jest MG (zagrożenia, RO
  Niedożywienia z zapasów drużyny), rzucały wyjątek uprawnień przy oznaczaniu wiadomości — Fuks był
  zjedzony, `neuroshima.rerolled` nie odpalał, pasek wracał. Znacznik idzie teraz na aktora gracza
  (`combat/rerolls.mjs`, `_oznaczPrzerzucony`).
- **Testy:** Quench `wyczerpanie` (10), `rekonwalescencja-dzien` (14), `zagrozenia` (8), `rekonwalescencja`
  (+9), `umieranie` (+2) — 879/879 w piaskownicy; e2e `rekonwalescencja` (cała pętla w NOE i w WKK) i
  `zagrozenia` (przebieg MG narzędziem, Fuks gracza na rzucie MG — sprawdzony mutacją), razem z `boot`,
  `combat`, `umieranie` zielone, bez błędów konsoli.
- **Dokumentacja:** `docs/Umieranie-i-zdrowie.md` (nowa), `docs/TT-i-reakcje.md` (okoliczności Testu
  Ataku), `docs/Kobalt.md` (zasady 14–16), `scripts/wkk/README.md` (RAI i WKK).

### M1 E3–E4 — jeden silnik okoliczności Testu Ataku; Bieganie, Unikanie (2026-10-07)

`PLAN_m1_walka.md` etapy E3–E4, decyzja D6. RAW s. 27–28, 30, 35.

- **Silnik:** `config/okolicznosci-ataku.mjs` (czysty, tabela źródeł jak silnik TT) + `combat/okolicznosci.mjs`
  (migawka z żywej sceny, jeden hak `dnd5e.preRollAttack`, jedna grupa plakietek na karcie ataku z
  dymkiem rozkładu, rejestr źródeł spoza RAW). Domyślny tryb w oknie rzutu — gracz i MG zmieniają go
  przyciskiem (T3); dowolne Ułatwienie i dowolne Utrudnienie znoszą się (reguła 5e).
- **Źródła RAW:** zasięg daleki (Utrudnienie; poza dalekim — uwaga „chybia”), atak dystansowy w zwarciu
  (przeciwnik ≤ 1,5 m, który widzi i działa — U7), stany atakującego (Oślepienie, Przerażenie, Zatrucie,
  Unieruchomienie, Pochwycenie wobec nie-pochwytującego, Powalenie wręcz; Niewidoczność — Ułatwienie),
  stany celu (Nieprzytomność, Ogłuszenie, Oślepienie, Unieruchomienie, Powalenie ≤ 1,5 m — Ułatwienie;
  Powalenie dalej, Niewidoczność, Unikanie — Utrudnienie), Bieganie (własne ataki; dystansowe przeciw
  biegnącemu w jego turze). Sparaliżowanie w NOE nie daje Ułatwienia — tylko automatyczne TK.
- **Automatyczne Trafienie Krytyczne** (Nieprzytomny / Sparaliżowany cel ≤ 1,5 m) — stemplowane per cel na
  karcie ataku, wchodzi do werdyktu (`resolveHit`), rzut obrażeń dostaje krytyk z werdyktu (lustro
  Krytycznej ochrony), Stopień Zranienia płynie sam. Cios wręcz w leżącego BG: 2 porażki i Stopień.
- **Osłona przy ataku wręcz** (U9): wiersz osłony w oknie ataku wręcz, domyślnie „Brak”, bez przebijania.
- **Bieganie, Unikanie** (U8): status `bieganie` (nowy) i `dodging`, z HUD żetonu i z panelu Stan karty
  (w trwającej walce); zdejmuje je początek następnej tury właściciela (`actors/tt.mjs`).
- **D6 — migracja:** sześć wstrzyknięć trybu ataku to teraz źródła silnika: pancerz bez wyszkolenia,
  Udźwig, strzał jedną ręką, Współpraca, choroby, Upojenie 3. Obalająca (RO), ulepszenia broni i Samuraj
  (premie liczbowe) nie ustawiały trybu — zostały. **F1:** `conditionEffects.attackDisadvantage` pusty
  (dnd5e go nie czyta; Przerażenie i Zatrucie liczy silnik).
- **Naprawione przy okazji:** `actors/udzwig-slowdown.mjs` i `actors/bez-dna.mjs` — efekt zapisywały naraz
  MG i właściciel („_id already exists” / „does not exist”); teraz jeden zapisujący (aktywny MG, bez MG —
  właściciel). Fixture e2e `skirmish` kończy walki przed skasowaniem sceny (rdzeń czyścił historię ruchu
  żetonu na skasowanej scenie).
- **Testy:** Quench `okolicznosci` (23), `udzwig-atak` i `lalka` na źródłach; e2e `combat` (zasięg daleki,
  zwarcie, Unikanie celu, Bieganie z karty, Udźwig przez rejestr — jedna grupa plakietek) i `umieranie`
  (auto-TK → Stopień), sprawdzone mutacją. Quench 836/836 w piaskownicy.

### M1 E0–E2 — umieranie i stabilizacja wg NOE; czyste zasady rekonwalescencji (2026-10-07)

`PLAN_m1_walka.md` etapy E0–E2. RAW s. 32–35, 45, 135, 142.

- **Czyste zasady (E0):** `config/umieranie-rules.mjs` (porażki przy 0 PW, Olbrzymie obrażenia, maks.
  PW 0, Rzut Przeciw Śmierci, stan maszyny, zagrożenia) i `config/rekonwalescencja-rules.mjs`
  (reguły zdejmowania Wyczerpania U10/U14, licznik Regeneracji D3/D4, szansa RO, kalendarzyk
  `prognozaZdrowia` — dokładny rozkład DO po DO). Tabela §7.8 planu odtworzona co do dnia
  (8 wierszy NOE/WKK, medyk 4 DO, 99 na 100 w 23–53 DO). WKK: `wkk/config/rekonwalescencja-kobalt.mjs`.
  Paczki Quench `umieranie` (16) i `rekonwalescencja` (28). Konsumenci reguł Wyczerpania i
  kalendarzyka — E5, E6; odpoczynek nadal czyta `restClears` do E5.
- **Umieranie (E1), `combat/umieranie.mjs`:** jeden magazyn (natywne pola dnd5e + statusy), lejek u
  aktywnego MG, prośby graczy przez flagę na własnym aktorze. Zejście do 0 PW: BG — Stopień,
  Nieprzytomność ze znacznikiem pochodzenia (kończy się przy PW > 0 — F3), karta „Umiera” z torem
  i przyciskami per widz; BN — `dead` od razu i karta MG „BN pada” z [Rzuty przeciw śmierci] (to samo
  w panelu Stan BN). Obrażenia przy 0 PW → porażki (atak wręcz: 2, ze stempla karty ataku).
  Olbrzymie obrażenia, maks. PW 0, piąty Stopień, Wyczerpanie 6, trzy porażki → karta „Śmierć” tylko
  dla MG: [Potwierdź] / [Cofnij] (D1); dnd5e nie oznacza już śmierci sam przy 6. poziomie Wyczerpania.
  Rzut przeciw śmierci to czysta k20 — bez premii do RO, `death.bonuses`, Wyczerpania i trybu (U12);
  Fuks go nie obejmuje (typ `death`). Ostatnia akcja przeszła z `knockout.mjs` na kartę „Śmierć”.
- **Stabilizacja (E2):** status `stable` („Stabilny”) — trzy sukcesy (prośba jedzie w `details.updates`
  dnd5e), Pomaganie + Medycyna ST 10, mały medyk (automatycznie; `_stabilise` przez lejek — F4),
  **Staza** (nowy przedmiot w `sprzet`, `items/staza.mjs`). Stabilny nie rzuca; obrażenia wznawiają
  umieranie; ślepy rzut MG 1k8 h, 1 PW przy przesunięciu zegara świata. Długi odpoczynek przy 0 PW
  odmówiony z podpowiedzią (s. 45).
- **Testy:** e2e `umieranie` (14 kroków: MG + dwóch graczy, prawdziwy atak wręcz BN, kliknięcia kart
  w czacie graczy, przekaźnik MG, staza z kompendium) — sprawdzone mutacjami (bez wręcz → czerwone na
  kroku porażek; bez przekaźnika trzeciego sukcesu → czerwone na tym kroku). Quench 818/818 w świecie
  kampanii i w piaskownicy; e2e `boot`, `combat` zielone.
- **Znalezione przy okazji:** `addExhaustion` czyta pochodny poziom, który tuż po zapisie jest o 1 w
  tyle za źródłem — kilka szybkich wywołań gubi poziomy, a lista źródeł rośnie ponad poziom
  (`PLAN_m1_walka.md` F15, do E5).

### PLAN_tt — TT wg NOE, jeden rozstrzygacz trafienia, okno „Reakcje celu” (2026-10-03)

Cały plan [PLAN_tt.md](PLAN_tt.md), etapy E0–E6. Paczki `bestiariusz`, `zdolnosci-klasowe`, `sztuczki`, `pancerze`
przebudowane 2026-10-04; kopie zdolności na kartach dosyła `game.neuroshima.zdolnosci.resync()`.

- **TT na karcie liczy moduł.** Metoda „NOE (automatycznie)” (dawniej „Domyślna”; metody 5e Maga,
  Mnicha itd. usunięte — nikt ich nie używał): metody konkurują — TT podstawowa, pancerz, Goła klata,
  Tarcza wiary — a premie się sumują: Obłęd, Kuloodporność, Obsługa pancerza, Zasłona, Tańczący
  z siekierkami, Roszada, Trening w zbroi (limit ZRC +1, także ciężki 0 → 1). Dymek TT pokazuje rozkład
  i to, co nie liczy się, z powodem. ~~„Stała” / „Własna formuła” zostają jako furtka MG.~~ Od 2026-11-02 bez furtki (D17).
- **Ochraniacze to pancerz** w warunkach zdolności — rozstrzygnięcie autora systemu: gaszą Gołą klatę,
  Tarczę wiary, Obłęd i Kuloodporność, włączają Obsługę pancerza. Hełm gasi tylko to, co go wymienia.
- Obłęd i Zasłona nie są już Efektami Aktywnymi (Obłęd był liczony raz, przy włączeniu Berserka);
  stare efekty sprząta MG przy starcie świata. Unikanie trwa do początku następnej tury.
- **Test Ataku i obrażenia osobno.** Auto-obrażenia strzału pojedynczego usunięte razem z własnym
  przyciskiem „Obrażenia”: wraca natywny rzut — kości naboju bez modyfikatora cechy, krytyk podwaja,
  okno z „Redukcją osłony” — a obrażenia nakłada MG tacką. Werdykt (TT, osłona, naturalna 1/20) jest
  na karcie ataku; dźwięki, smugacz, Dozownik i olejek czytają go zamiast gołej TT. Dozownik i olejek
  działają przy rzucie obrażeń trafionego celu, trucizna idzie przez tackę.
- **Okno „Reakcje celu”** pod Testem Ataku: Inteligentna obrona, Koci odskok, Bullet time, Parowanie,
  Parowanie tarczą, Unik łowcy, Empiryk, Krytyczna ochrona hełmu (Kobalt: Dziurawy hełm), reakcje BN
  z Bestiariusza (Gladiator), przypomnienia o Reakcjach BN bez automatyki. Prośba gracza → MG wykonuje;
  ⏳ przy „Obrażeniach”; „Ustaw cel” dla celu zapowiedzianego słownie; Fuks przenosi werdykt.
  Inteligentna obrona z paska działa (dawniej zużywała użycie bez skutku).
- **Znalezione po drodze:** właściwości naboju (`rozrywajaca`, `hollowpoint`, `ppanc`) wycinane z każdej
  serii przez filtr `isPhysical` — naprawione; hollow-point pod osłoną nie widział naboju z magazynka
  i przegrywał z oknem obrażeń — naprawione.
- **Stopień Zranienia z Trafienia Krytycznego działa** (nie działał nigdy: `combat/zranienie.mjs` słuchał
  `dnd5e.rollDamage` w sygnaturze, której żadna wersja dnd5e nie miała). Nadawany przy **nakładaniu**
  obrażeń tacką MG, z krytykiem z żywego werdyktu karty ataku (`isCriticalHitOn`, `combat/trafienie.mjs`):
  Krytyczna ochrona użyta po rzucie obrażeń go gasi; ponowne „Zastosuj” nie dokłada drugiego Stopnia;
  krytyk, który zbija PW do 0, daje jeden Stopień (s. 32: „albo”); krytyk, który nie zadał obrażeń, nie
  rani (interpretacja MG 2026-10-04, czeka na potwierdzenie autora — PLAN_tt D15). Ten sam odczyt krytyka mają teraz
  wytrzymałość pancerza i Próg awarii Bestiariusza — ten drugi czytał nieistniejące `roll.critical`.
- Rejestry: zdolności klasowe 28/133 (10 pełnych), Sztuczki 17/53 (5 pełnych). Dokumentacja graczy:
  [docs/TT-i-reakcje.md](docs/TT-i-reakcje.md); ARCHITECTURE §14.
- Testy: nowe paczki `tt-zasady`, `tt-karta`, `obrona`; całość zielona.

### PLAN_tt — TT, rozstrzyganie trafienia i reakcje: projekt zamknięty (2026-10-03)

Sam projekt, bez kodu. [PLAN_tt.md](PLAN_tt.md) przepisany: wszystkie decyzje MG zamknięte (D1–D14,
plus P1–P10 ustalone w projekcie), następny krok E0. Rozmiar urósł z M do L.

- **Pełny inwentarz NOE:** 4 metody TT, limit Treningu w zbroi, 10 premii i kar, 9 reakcji po trafieniu
  (wcześniej plan nie znał Inteligentnej obrony, Bullet time, obu Parowań, Empiryka, Krytycznej ochrony
  hełmu i Tańczącego z siekierkami). Tarcza w NOE nie podnosi TT — zgodne z katalogiem (`ac: 0`).
- **Rozstrzygnięcia:** metody konkurują, premie się sumują (RAI — Tarcza wiary jest metodą, Obłęd stoi
  obok Gołej klaty); „pancerz” = lekki / średni / ciężki (hełm i tarcza tylko tam, gdzie wymienione,
  ochraniacze nigdzie); Trening w zbroi także w ciężkim (0 → 1); zawsze najwyższa metoda, furtka MG
  w oknie TT; Dziurawy hełm po Krytycznej ochronie — WKK.
- **Rzut ataku i obrażeń zawsze osobno** (D8): auto-obrażenia z `weapons/ammo.mjs` to nasza implementacja
  z maja, nie dnd5e — gracz tracił rzut, a reakcje RAW były niemożliwe. Do usunięcia w E2; obrażenia
  rzuca atakujący natywnym przyciskiem, nakłada MG tacką dnd5e. Okno „Reakcje celu” na karcie ataku
  niczego nie blokuje.
- **Znalezione przy okazji** (naprawa w etapach planu): trafienie liczone z gołej TT bez osłony
  i naturalnej 1/20 (`ammo.mjs`, `dozownik.mjs`, `olejek.mjs`, `sounds.mjs`, `magazine.mjs`); własny
  przycisk „Obrażenia” nie podwaja kości przy krytyku; `isUnarmoured()` nie widzi hełmu; Obłęd
  liczony raz przy włączeniu Berserka; stan Unikanie bez czasu trwania; Osłona tylko przy atakach
  dystansowych (→ M1). Macierz u góry poprawiona.

### M1: `ppanc` i przebijająca przebijają pancerz BG i odporności (2026-10-03)

NOE s. 117–118: obie właściwości „ignorują odporność na obrażenia i Próg obrażeń”. Dotąd sprawdzał je
tylko Próg obrażeń Bestiariusza — i to wyłącznie `ppanc`, z broni.

- Nowe `combat/armour-piercing.mjs`: w `dnd5e.preCalculateDamage` trafienie z właściwością (z broni
  aktywności **albo** z naboju — `weapons/ammo.mjs` kładzie właściwości naboju na `damages[].properties`)
  dostaje natywne `options.ignore.resistance` i `.threshold`. Ustępują: próg pancerza BG
  (`actors/armor-rules.mjs`), odporność kinetyczna pancerza i każda inna odporność, Próg obrażeń
  Bestiariusza (który przy okazji poznał `przebijajaca` i amunicję). Niewrażliwość zostaje.
- Zamyka `PLAN_weapon_properties.md` §3.2. Testy: nowa paczka `przebicie` (6, aktorzy w pamięci).
  Całość 662/664 (czerwone tylko dwa testy kompendium czekające na przebudowę paczek).

### M0: rejestr pokrycia zdolności klasowych, Kondycha leczy, nabój do magazynka (WKK) (2026-10-03)

PLAN_beta M0, bramka B5. Paczka `zdolnosci-klasowe` **czeka na przebudowę** (`npm run build:packs`
przy zamkniętym Foundry), potem `game.neuroshima.zdolnosci.resync()` dosyła zmiany do kart.

- **Rejestr pokrycia dla 133 zdolności klasowych i profesji** — ten sam kontrakt co Sztuczki
  i Pochodzenia: `auto: [{what, where}]` + `manual`, pisane w tabeli `COVERAGE` generatora
  (`dev/classes/gen_features.py`; generator przerywa build przy literówce w kluczu albo w `where`),
  dla WKK — w `wkk/config/class-features-data.mjs` (Pistolero). Odczyt: nowy
  `config/class-features-coverage.mjs`, `game.neuroshima.zdolnosci.report()`. Plakietka wypiekana
  w opis przez `buildFeature`, flaga `coverage` na przedmiocie, CSS `neuro-zdolnosc-*`.
  Stan: **22/133** (6 pełnych, 16 częściowych) + Pistolero częściowo. Licznik użyć i makro na
  pasku nie liczą się jako automatyka. Rejestr ujawnił, że Goła klata i Tarcza wiary **nie
  nakładają TT** (moduł tylko wyszarza słabszą z grupy) — wpisane w `manual`, nie poprawiane
  (naprawa: `PLAN_tt.md`).
- **Kondycha leczy.** Była przełącznikiem stanu bez żadnych zmian: zużywała użycie, wieszała pusty
  efekt „Kondycha" bez czasu trwania i nie leczyła. Teraz aktywność dnd5e `heal` (jak Second Wind):
  1k8 + poziom Twardziela, Akcja Bonusowa, mod. KON razy na DO (`heal` w danych, `buildFeature`).
  Wpis `neuro-kondycha` zniknął z `class-state.mjs`. Kopie na kartach (Lorentz, Góra) — przez
  `resync()`.
- **Karta kości obrażeń przechwytywała cudze zdolności.** `class-resource-dice.mjs` łapał każdą
  zdolność z `resource`, więc Motywacja (Laffitte), Łeb jak sklep (Raynald), Twardość i Kocie kości
  zamiast swojej aktywności wystawiały kartę Wściekłego ciosu z rzutem `@scale…` jako obrażeń.
  Teraz tylko `resource.damage: true` (`isDamageDiceFeature`); Wściekły cios ma też limit
  **3 kości na atak** (`perAttack`, RAW), a przyciski pokazują właściwą kość.
- **`resyncClassFeatures()`** (`migration/resync-class-features.mjs`, `game.neuroshima.zdolnosci.resync`)
  — porównuje kopie zdolności na aktorach z paczką i dosyła mechanikę: aktywność innego typu
  (kasowana i zakładana od nowa), `uses.max/recovery` (bez `spent`), flagi zachowania, plakietkę
  (stara wycinana po klasie, dopiski MG zostają), osierocone stany klasowe. Na sucho domyślnie.
- **WKK: nabój do wpiętego magazynka w walce** (`TODO_mechanika.md`, decyzje MG 2026-10-03) —
  przycisk „+1 nabój" na broni z wpiętym magazynkiem, tylko w walce i z Kobaltem. Test Zwinnych
  dłoni, ST wg kategorii kalibru (12 / 14 / 15, .50 BMG 18); Akcja przepada zawsze; porażka —
  nabój na ziemi (nowe `dropLoosePiece()` w `actors/ground-items.mjs`, bo lalka odmawia przedmiotów,
  których nie nosi), pechowa jedynka — zacięcie (broń odporna na zacięcia: zwykła porażka).
  Reguła: `wkk/config/pojedynczy-naboj.mjs`; `loadSingleRound(…, { intoMagazine })` w modelu.
- **Laska** zatwierdzona bez zmian; `TODO_mechanika.md` zamknięte poza jednym drobiazgiem.
- **Wydanie (B6, przed instalacją):** `release.yml` pakował paczki bez `*.log` — a świeży build trzyma
  w nich wszystkie rekordy (10/16 paczek), więc następne wydanie miałoby puste kompendia; `vfx/`
  nie trafiał do zipa wcale. Poprawione w workflow i `RELEASING.md` (bez wypychania).
- **Podziękowania** dla autora mechaniki (Marcin „Nicram” Kubiesa) raz, na stronie głównej README —
  za wszystkie rozstrzygnięcia; komentarze w kodzie mówią „autor mechaniki”, bez nazwiska.
- Nowy `PLAN_tt.md` — TT wg NOE (jedna metoda, premie obok, dymek z rozkładem); decyzje zamknięte
  tego samego dnia — wpis „PLAN_tt” wyżej.
- Testy: nowa paczka `zdolnosci-dane` (13), 4 nowe w `magazynki`. Całość 652/654 przed
  przebudową paczek — czerwone tylko dwa testy kompendium `zdolnosci-klasowe` (plakietki
  i aktywność Kondychy), które czekają na build.

### Ikony batches 42–44 — broń WKK i wyposażenie produkcji (2026-10-03)

- MG zatwierdził wszystkie dziewięć ikon batch 42. PNG oraz
  maski SVG z kolorem motywu trafiły odpowiednio do `icons/weapons/` i
  `icons/items/loot/`; builder broni wskazuje nowe ścieżki.
- Agregat, Akumulator, Alternator i Defibrylator przestały być wyłącznie wynikami zastępczymi `raw:`.
  Wspólny builder `items/production-gear.mjs` tworzy ich właściwe prototypy z
  ceną i wagą katalogu RAW; paczka `sprzet` ma teraz 13 wpisów. Produkcja
  rozwiązuje dotychczasowe referencje `raw:` do deterministycznych UUID paczki,
  a przed przebudową paczki używa tego samego buildera jako fallbacku.
- Na żywo przez API Foundry przepięto łącznie 5 wpisów paczki `bron`, utworzono
  4 prototypy `sprzet` i odświeżono je wspólnym builderem; blokady paczek
  przywrócono. Plany sprzed zapisów: `dev/backup/batch-42-icon-repoint-2026-10-03.json`
  i `dev/backup/batch-42-final-icon-repoint-2026-10-03.json`.
- Maczuga, Kamienny nóż, Akumulator i Defibrylator po uwagach o drobnych
  konturach powstały ponownie jako jeden atlas 2×2. Zatwierdzone wersje mają
  masywniejsze sylwetki i wyraźniejsze cechy rozpoznawcze.
- Z batches 43–44 MG zatwierdził 13 ikon. Wszystkie trafiły do
  `icons/items/loot/`, `RAW_IKONY` i wspólnego buildera; obsługuje on teraz
  zarówno wyniki `raw:`, jak i `tabela:`. Paczka `sprzet` ma 26 wpisów.
  Prototypy odświeżono przez API Foundry według planu
  `dev/backup/production-gear-approved-2026-10-03.json`.
- Z batch 45 zatwierdzono Wytrychy elektroniczne, Kompas, Truciznę, Turbinę,
  Zegarek, Berdysz, Scyzoryk i Skalpel. Pięć wyników produkcji dostało prototypy;
  `sprzet` ma 31 wpisów. Trzy bronie przepięto w świecie i aktorach syntetycznych.
- Przy tej samej migracji poprawiono oczywiste zapożyczenia istniejącej grafiki:
  Bejsbol, Rura stalowa i Raca drogowa. Plan i stan sprzed zapisu zachowuje
  `dev/backup/world-icon-repoints-batch45-2026-10-03.json`.
- Z batch 46 zatwierdzono Laptop, otwarty Odtwarzacz CD, Walther PPK, Ruger LCP
  II, Pięść wspomaganą hydraulicznie i Łopatkę kuchenną. Dwa wyniki produkcji
  dostały prototypy; `sprzet` ma 33 wpisy. Cztery ikony świata przepięto na 17
  dokumentach aktorów bazowych i syntetycznych.
- Z batch 47 zatwierdzono Klucz francuski, wspólną ikonę ataku bez broni,
  Pazury oraz Żądło / Ukłucie. Zapis świata i aktorów syntetycznych wykonano
  przez API Foundry; kopia planu jest w
  `dev/backup/world-icon-repoints-batch47-2026-10-03.json`.
- Z batch 48 zatwierdzono Buzdygan śmieciowy, Tulipan, Ugryzienie, Zęby, Mackę
  oraz List od Gordona do Samanthy Smith. Przy okazji przepięto istniejące ikony
  Bejzbola, Konserwy, Piąchopiryny, trybów ognia, Gazrurki, paszczy Aligatora,
  Browninga M2 i Paralizatora. Kopie planów są w plikach
  `dev/backup/world-icon-repoints-batch48-*-2026-10-03.json` i
  `dev/backup/world-icon-repoints-batch49-data-fixes-2026-10-03.json`.
- Z batch 49 zatwierdzono Pałkę, ogon Aligatora, atak głową, dwa ataki
  robotów, dwa rodzaje odnóży i Pokwitowanie Luxor. Wszystkie przepięto przez
  API Foundry; Atak tacką wrócił do korekty. Dodatkowy przebieg wykorzystał
  istniejące białe ikony dla wody, odznaki, butów, teczek, plecaka i małych
  zestawów narzędzi. Kolizję wspólnej nazwy „Odnóże” naprawiono regułą zależną
  od aktora, przywracając koniowi skażonemu poprzednią ikonę do czasu recenzji.
- Z batch 50 zatwierdzono i podpięto korektę tacy, Kieł jadowy, Paliwo,
  uzupełnienie narzędzi medyka, metalową walizkę oraz części ciężkiego karabinu.
  Komponenty amunicji, Pogromca i atak kopytem otrzymały poprawki w batch 51.
- Batch 51 zawiera 27 kandydatów w trzech atlasach 3×3: trzy poprawki, sześć
  brakujących ikon wyposażenia i broni oraz osiemnaście współdzielonych ikon
  zdolności stworzeń i maszyn. Wszystkie warianty konia użyją jednej neutralnej
  ikony ataku kopytem. FN Scar L przepięto od razu na istniejącą ikonę SCAR.
  Pierwszy przebieg odrzucono za grunge i nadmiar detalu; wszystkie 27 ikon
  wygenerowano ponownie jako czyste, płaskie sylwetki przeznaczone do 16 px.
- Z czystej korekty batch 51 zatwierdzono 14 ikon. Przepięto 2 przedmioty świata
  i 31 osadzonych przedmiotów przez API Foundry, z kopią planu w
  `dev/backup/world-icon-repoints-batch51-approved-2026-10-07.json`. Dwanaście
  ikon wymaga dalszych poprawek, a kusza pistoletowa pozostaje bez decyzji.
- Batch 52 przygotowuje 27 kart do recenzji: 12 kierunkowych poprawek, oczekującą
  kuszę pistoletową, Stazę i 13 nowych zdolności stworzeń lub maszyn. Wszystkie
  kandydaty zachowują płaską, bezteksturalną formę czytelną w 16 px.
- Pełny build do osobnego katalogu: OK (`bron` 86, `sprzet` 33). Walidacja
  przepisów, CSS i warstwy testowej: OK. Walidator produkcyjnych paczek poprawnie
  odmówił bezpośredniego odczytu LevelDB przy uruchomionym Foundry; zapisy na
  żywo wykonano wyłącznie przez API dokumentów Foundry.

### Ikony batch 41 — detonatory, Kwas, Schematy, Robota, Radio (2026-10-03)

- **9 nowych glifów** w `icons/items/loot/` (PNG 256×256 z alfą + SVG z
  `var(--icon-fill, #fff)`): Detonator radiowy, Kwas, Zapalnik radiowy,
  Zapalnik elektryczny, Schemat Notatka / Instrukcja / Dokumentacja,
  nakładka Robota i Radio. Wygenerowane wbudowanym narzędziem Codex;
  atlas `dev/icons/in/Batch_41.png`, dokładny prompt `batch_41_prompt.md`.
- **Pipeline**: `process_grid_41.py` dzieli atlas, wywołuje
  `normalize_icons.normalize_icon`, zapisuje PNG + maski SVG i instaluje wynik.
  Wspólny obszar glifu 216×216 zachowuje proporcje i co najmniej 20 px marginesu.
  Podgląd: `dev/icons/out/batch_41/preview.png`.
- Przepięte buildere Detonatora, obu zapalników i Kwasu; trzy rozmiary
  `IKONY_SCHEMATU`; `RAW_IKONY.radio`. Robota zachowuje ikonę wyniku —
  `production/zakladka.mjs` dodaje nakładkę 12×12 w Ekwipunku wspólnym hakiem
  `renderActorSheetV2` (również pojazdy i Miejsca).
- **Na żywo przez API Foundry**: 247 Schematów i 3 przedmioty paczki `sprzet`,
  1 Kwas na aktorze. Zmieniono wyłącznie `img`; blokady paczek przywrócone.
  Kopia poprzednich ścieżek: `dev/backup/batch-41-icon-repoint-2026-10-03.json`.
  Ponowny audyt nie znalazł pozostałych przepięć.
- Walidacja CSS, `npm test` (17 paczek), build paczek w osobnym katalogu
  i walidator paczek: OK. Quench dla zmiany: **262/262**
  (konfiguracja 28, dane ekwipunku 146, produkcja 88). Pełny Quench:
  **633/636**, 3 błędy poza tą dostawą: nieaktualny coverage Pulp Fiction /
  Siekierezada w paczce Sztuczek oraz dwa testy Samuraja (timeout i stan topora).
- W działającym UI sprawdzono pojedynczą nakładkę 12×12, zachowaną ikonę wyniku
  i ładowanie wszystkich 9 SVG z obsługą koloru motywu.
- **Korekta po przeglądzie MG:** odrzucone glify małego i średniego Schematów
  z wielkimi kołami zębatymi zastąpione zatwierdzonymi wariantami: pojedynczą
  notatką z obwodem (`schemat_notatka`) i płaską instrukcją serwisową
  (`schemat_instrukcja`). Ścieżki PNG/SVG zostały zachowane, więc wszystkie
  istniejące dokumenty korzystają z nowych plików bez migracji danych.
  Kolejka A: batch 41 zakończony, następny **42 (5/9)**; B/C bez zmian.
  Uwagi o konfiguracji harnessu: `dev/icons/CODEX_TODO.md`.

### Lalka — ręce, kabury, pas, noszone; przedmioty na ziemi (2026-10-03)

Wdrożenie `PLAN_paper_doll.md` P1–P5 (grafika manekina od MG, zaakceptowana).
Szczegóły i odstępstwa: plan, §17.

- **Model** (`actors/doll-model.mjs`, czysty): 20 slotów (2 ręce, pas 3+, pochwy 4+, kabury 3+,
  pancerz, strój, hełm, Głowa, Twarz, Ramię, ochraniacze rąk/nóg), rodziny przedmiotów (nieznane
  → furtka, nigdy zgadywanie), wielosłotowość (ciężki pancerz blokuje ochraniacze; WKK: pancerz
  wspomagany także Hełm/Głowę/Twarz/Strój — `wkk/config/doll-kobalt.mjs`), `resolve()` z zamianą
  zamiast odmowy (D5), łańcuchem wypierania (D11), zasadami „Dobądź z pełnymi rękami", jednym
  potwierdzeniem (D27), wysypem nadmiaru przy utracie pojemności. Koszty ruchów pokazywane,
  nigdy liczone (D7).
- **Lejek** (`actors/doll.mjs`): jedna flaga `slots` na przedmiocie; `system.equipped` = aktywny
  (ręka albo noszone) — gogle, latarki, Nomex, Samuraj, tarcza i pancerze działają tylko aktywne bez
  zmian w ich plikach. Natywne zapisy `equipped` przekierowane (`preUpdateItem`), kopie bez slotów
  (`preCreateItem`), kolejka per aktor i nakładka niezapisanych slotów (partia zapisów nie obsadza
  dwa razy tej samej ręki). Pas przeszedł z `atHand` na `slots` (`belt.N`).
- **Użycie** (D8): z plecaka — załóż, z kabury — dobądź, z ręki — atak (`Item#use` w
  `config/validation.mjs` + `dnd5e.preUseActivity` tylko dla ataków i trybów ognia).
- **Chwyt** (`combat/grip.mjs`): broń palna jedną ręką → domyślne Utrudnienie (wyjątki: poręczna,
  Jednoręki, Stalowy nadgarstek, Pulp Fiction); oburęczna — chwyt z wolnej ręki; dwuręczna jedną
  ręką — ostrzeżenie; atak drugą ręką tylko z dwiema lekkimi; długa seria jedną ręką → Ułatwienie
  w RO celów (`fire-modes.mjs`). Pigułki „brak wolnej ręki": pas, szybkoładowarka, opatrywanie.
- **Manewry**: Wytrącenie wybiera z rąk celu, Ułatwienie wstępnie z chwytu (D2), przedmiot ląduje
  u stóp celu; Pochwycenie zajmuje rękę atakującego, zwalnia ją zdjęcie stanu.
- **Panel** (`actors/doll-panel.mjs`): bezramkowa ApplicationV2 przy karcie, przycisk
  w nagłówku (po przeglądzie: zakładka „Oporządzenie" pod paskiem zakładek), manekin-maska (grafika MG, `icons/doll/mannequin.webp`; punkty zmierzone z maski),
  linie do części ciała, duch chwytu, gesty
  (przeciąganie, zamiana, zdejmowanie, klik = główne działanie, PPM = jawne cele), FLIP.
  Wskaźnik miejsca w wierszu Ekwipunku (`actors/doll-rows.mjs`). Ikona pasa w wierszach: ✋ → sakwa.
- **Ziemia** (`actors/ground-items.mjs`): upuszczenie = Kafelek z paczką (broń + wpięty magazynek),
  przekaźnik MG; „Na ziemi obok" i Podnieś [I]; BN przy 0 PW upuszczają broń (ustawienie świata,
  domyślnie wł.), z Bestiariusza przez tabelę `dropsAs` w generatorze, nabite wg D37. Broń rzucana
  ląduje u celu — przy okazji koniec podwójnego zdejmowania sztuki (dnd5e + stary `thrown.mjs`).
- **WKK**: „śmieci sprzedawcy" (Maczuga, Pałka policyjna, Kamienny nóż, Sztylet, Młotek —
  `wkk/config/weapons-data.mjs`, ikony w MISSING.md §A, partia 42), Darmowe upuszczanie (ustawienie,
  widoczne tylko z Kobaltem).
- Dane: Oszczep w świecie `miotana` → `biala` (D30; kopia świata i Zbrojownia). Pancerze dostały
  flagę `armorId`.
- Testy: nowa paczka `lalka` (55), porty paczek `magazynki` (pas) i `sztuczki-walka` (Samuraj).
- **Przegląd MG, ten sam dzień** (plan §17, „GM review round"): dla graczy **Oporządzenie**, nie
  „Lalka" (kod bez zmian); plakietka stosu = ikona plecaka + ile zostało w plecaku (pas w
  nagłówku i panel); kolumny wg wysokości części ciała, bez krzyżowania linii (`spreadCells`),
  ręce wyróżnione; podpowiedź upuszczenia z pełnym sprzątaniem; klik `sounds/misc/equip.ogg`
  (CC0) dla przekładającego i graczy-właścicieli; wysuwanie/chowanie i zwijanie z kartą;
  przełącznik — pionowa zakładka pod paskiem zakładek karty (przycisk w nagłówku usunięty);
  karta odłączona do osobnego okna zabiera panel ze sobą (`renderChild`, okno się poszerza).
  Migracja D9 zastosowana (40 zmian, 14 postaci) — pomija przedmioty, które mają już sloty.
  Testy `lalka`: 60.

### Pistolero (WKK) i Niezawodny Rewolwerowca (2026-10-01)

Lorentz strzela z Desert Eagle, a Rewolwerowiec (Kowboj, NOE s. 88) mówi tylko o rewolwerach —
dotąd łatane umową przy stole (`TODO_mechanika.md` §2).

- **Pistolero** — nowa zdolność Kowboja, treść WKK (`scripts/wkk/config/class-features-data.mjs`):
  Dobywanie, Niezawodny, Jednoręki, Strzał z biodra jak u Rewolwerowca, ale dla pistoletów;
  Szybkoładowacz zastąpiony przez „Powąchaj to” (Zastraszanie z Ułatwieniem, SIŁ lub CHA).
  Osobna zdolność, nie zamiennik — można wziąć obie. Generator (`dev/classes/gen_features.py`)
  dokleja wpisy WKK na koniec `CLASS_FEATURES`; pula Kowboja w `classes-data.mjs` dobiera je
  po `owner`. W paczce `source.custom` „Neuroshima RPG — Kolor Kobaltu” i flaga `kobalt`.
- **Pula awansu bez Kobaltu** — `actors/kobalt-advancement.mjs` obudowuje
  `ItemChoiceFlow#_prepareContentContext` i chowa przedmioty z flagą `kobalt`, gdy przełącznik
  jest wyłączony. Wybranych już nie zabiera.
- **Niezawodny** (Rewolwerowiec i Pistolero) — `actors/rewolwerowiec.mjs`: rewolwer = broń palna
  krótka z `beb`, pistolet = bez `beb` i `wmag`. `weapons/jams.mjs` pomija test zacięcia dla
  „swojej” broni (jak przy Jak dbasz, tak masz). Rodzaj broni deklaruje pole `handgunKind`.
  Pozostałe klauzule jeszcze ręcznie.
- Lorentz: usunięty omyłkowy Clint (Twardziel 3 = jedna zdolność z profesji).

### Zasoby: każdy panel ma „DODAJ …”, także pusty (2026-09-30)

Test gracza na Piekarzu: nie dało się dodać surowców z karty, a panel Leków nie miał przycisku.

- **Jedna reguła dla wszystkich sześciu paneli Zasobów:** panel widać także przy pustym
  ekwipunku (inaczej nie ma skąd dodać pierwszej sztuki — zasada, którą Prowiant i Magazynki
  stosowały już wcześniej), a stopka to szeroki „DODAJ …” + cena i waga łącznie. Okno: pozycja
  z cennika, ilość, cena i waga na żywo; ta sama pozycja trafia do istniejącego stosu.
- **Leki:** nowe „DODAJ LEK” (`oknoDodajLek` / `addLekToActor` w `actors/leki-inventory.mjs`) —
  katalog chemii pogrupowany jak w arkuszu przedmiotu, bez materiałów z grupy „inne”; stos po
  `chemiaKey`.
- **Surowce:** nowe „DODAJ SUROWCE” (`oknoDodajSurowce` w `actors/surowce-inventory.mjs`) —
  mieszanka pięciu typów w jednym oknie, w gamblach, przez lejek `giveManySurowce`. To samo
  okno pod przyciskiem „Dodaj” w sekcji Surowce zakładki Produkcja. „Przekaż do pojazdu” znika,
  gdy nie ma czego przekazać.
- **Prowiant:** mały przycisk z lewej zamieniony na stopkę jak w pozostałych panelach.
- Quench 576/576 (nowe: wszystkie panele z DODAJ przy pustej postaci, scalanie stosu leków).

### v0.17.1 — Produkcja: papieros z niczego, „Od ręki”; polskie litery w krojach nagłówków (2026-09-30)

Pierwsze obejrzenie zakładki Produkcja w świecie kampanii.

- **Nic z niczego (D37, L19).** Wzór ⌊cena / 2⌋ dawał 0 gb surowców dla ośmiu przedmiotów za 1 gb
  (papieros, strzała, kulka stalowa, igła do dmuchawki, nabój .38 SPL, desmopresyna, preparaty
  krwiopochodne, wapniak) — papieros nie wymaga narzędzi, więc każdy robił je za darmo, bez końca.
  Przepis standardowy (i Robota ad hoc) robi teraz najmniejszą partię z ≥ 1 gb surowców:
  `partiaMinimalna()` w `config/production-rules.mjs` — przy 1 gb dwie sztuki za 1 gb, 1 h, ST 5.
  `validate:recipes` i test Quench odrzucają każdy przepis bez surowców.
- **„Od ręki” zamiast „Gotowe”** — nazwa pierwszej grupy w „Co umiesz zrobić” czytała się jak
  „już zrobione”.
- **Polskie litery w krojach nagłówków — w całym module.** Modesto Condensed (nagłówki rdzenia
  i dnd5e) i Amiri (szeryf rdzenia) nie mają ą ć ę ł ń ś ź ż — sprawdzone w tablicach cmap
  wszystkich czcionek rdzenia i dnd5e. Wychodziło „BRAK NARZęDZI” w zakładce, a to samo czekało
  w nazwach pojazdów, tytułach okien i nagłówkach stron dziennika. `neuroshima.css` podmienia
  zmienne, nie selektory: `--dnd5e-font-modesto` i `--font-h1` → Roboto Condensed (nim moduł
  pisze już imiona na kartach postaci i BN), `--font-serif` / `--font-h2` → Roboto Slab. Motyw
  sci-fi rdzenia zostaje przy Bruno Ace (ma polskie litery); napis pauzy „CZAS STOP” celowo
  zostaje w Modesto. Skan wszystkich elementów z tekstem na otwartych kartach postaci, BN,
  pojazdu, drużyny, przedmiotu i dziennika: poza pauzą i podglądem kroju w menu edytora — zero
  trafień w Modesto/Amiri.
- **Ikony w „Co umiesz zrobić”.** Cache ikon rozbierał UUID kompendium ręcznie, o jedno pole
  za daleko — żadna paczka nie trafiała i każdy wiersz dostawał worek zastępczy. Teraz
  `foundry.utils.parseUuid`; test pilnuje ikony papierosa.
- Quench 574/574.

### v0.17.0 — Produkcja: Roboty, Schematy, Wprawa, Naprawa (2026-09-28)

Cały [PLAN_produkcja.md](PLAN_produkcja.md), etapy E0–E8 (decyzje D1–D36). Dla graczy:
[docs/Produkcja.md](docs/Produkcja.md). Rozdział *Produkcja przedmiotów* (NOE s. 144–146) z macierzy
przechodzi z ❌ na ✅.

- **Dane i reguły (E0)** — czyste, importowalne w Node: `config/production-rules.mjs`,
  `config/tool-expr.mjs`, `config/recipes-data.mjs` (katalog ~344 pozycji, przepisy standardowe,
  profesji, elaboracji i Pogromcy). `npm run validate:recipes` odtwarza audyt
  `docs/Errata-produkcja.md`. Surowce mają przelicznik `gbPerKg`, a każde pobranie idzie przez
  `actors/surowce-store.mjs` (panel Surowców i paliwo pochodni też).
- **Robota (E1)** — przedmiot `loot` z zamrożonymi surowcami i migawką przepisu; postęp w minutach,
  mnożnik czasu i ST liczone w chwili pracy / Testu. Test końcowy to `rollToolCheck` z ST; porażka —
  od nowa, surowce zostają (D2). Nowy hak `neuroshima.rerolled` w `combat/rerolls.mjs` domyka
  Fuks i Forsowanie na tym Teście. Kategoria udźwigu „Roboty”.
- **Zakładka Produkcja (E2)** — Na warsztacie (+ lista „Do naprawy”), Surowce z nakładką potrzeb,
  Co umiesz zrobić w czterech grupach wykonalności, Wprawa i Schematy; „Mimo braków” z plakietką ⚠
  i przyciskami MG (D23); plakietka z liczbą Robót na zakładce.
- **Schematy (E3)** — nowa paczka `schematy` (247 dokumentów, tylko MG), waga wg WKK w danych
  pochodnych, „Utwórz schemat” w nagłówku przedmiotu, plakietka „umiesz / brak narzędzi” w Ekwipunku.
- **Pula i Miejsca (E4)** — pojazd drużyny, pojazdy-członkowie i Miejsca jako źródło przenoszenia;
  Robota zawsze w jednym egzemplarzu (strażnicy `preCreateItem`, ilość, duplikacja aktora, owijki
  upuszczania, audyt); przejęcie przez inną postać zmienia kierownika.
- **Odpoczynki (E5)** — `actors/rest-activities.mjs`: sekcja „Zajęcia”, budżet KO 1 h / DO 10 h,
  zastosowanie w `dnd5e.restCompleted`. Klienci: produkcja i naprawa, czyszczenie broni (KO),
  Truciciel (Olejek trujący z ST twórcy, D36), naboje Pogromcy (D35).
- **Szybka produkcja (E6)** — „iskra” bez Roboty i bez Testu: koszyk do 25 / 50 gb, ładunek 1/KO.
- **Naprawa (E7)** — trzy stopnie z tabeli; Drobnostka od ręki, reszta jako Robota `naprawa`.
  Naprawy z `weapons/jams.mjs`, `melee-degradation.mjs` i `items/toolkit-kowal.mjs` otwierają
  teraz okno naprawy (wcześniej sam Test bez kosztu i czasu). **Wytrzymałość pancerzy** (s. 115) —
  ustawienie świata, domyślnie wył.; w świecie kampanii włączone (D18). „Napraw…” w nagłówku
  przedmiotu i lista „Do naprawy” — ścieżka dla pancerza, który nie ma własnego panelu.
- **Oprawa (E8)** — sloty dźwięków (`production/oprawa.mjs`, na razie tylko pliki już obecne
  w repo — brakujące w `dev/icons/MISSING.md`, sekcja C), `scrollingText` Sequencera nad żetonem,
  ustawienie klienta „Głośność produkcji”. Rejestry automatyki: Fabrykator, Przydasie (Sztuczki
  11/53), Nano-Tech, „Jeśli ma silnik” (Pochodzenia 3/36).
- **WKK** — reguły 9 (profesja przyspiesza, D26–D28, D32) i 10 (porzucenie, waga Roboty i Schematu)
  w `docs/Kobalt.md`; liczby w `wkk/config/production-kobalt.mjs`; D22 w tabeli RAI.
- **Odstępstwa od planu:** limit 10 h na dobę liczy dobę z `worldTime`, nie z licznika dni
  (ostrzeżenie, nie blokada); Pogromca ma jawny podział z NOE (10 MK / 10 CE / 80 CZ); Woda pitna
  i .22 LR nie mają przepisów standardowych.
- **Znalezione po drodze:** Kwas (fiolka) był liczony jako surowiec CH (ikona `chemia.svg`) —
  wykluczony flagą; doładowanie pochodni zapisywało ułamkowe ilości — teraz przez lejek surowców.
  **Niezmienione, do decyzji MG:** Latarka w module 15 gb (dynamo 60), w NOE 20 (dynamo 50).
- **Paczki:** `schematy` pojawia się po restarcie świata. Pogromca (broń i trzy naboje) oraz
  plakietki pokrycia Fabrykatora / Przydasie wymagają `npm run build:packs` przy zamkniętym
  Foundry — do tego czasu wynik Pogromcy robi builder, a test pokrycia `sztuczki-dane` jest czerwony.
- **Testy:** nowa paczka `produkcja` (83), w tym każdy przypadek z §5.1c planu. Całość 570/571 —
  jedyna czerwona to `sztuczki-dane` (przebudowa paczek, wyżej).

### Dane wg NOE: regeneracja bestiariusza i zdolności, Przekucie, „cięte” (2026-09-26)

Wykonany hand-off `HANDOFF_noe_pazdziernik.md` (usunięty — historia w `git log`). Packi przebudowane,
`validate:packs` zielone.

- **Bestiariusz** zregenerowany z NOE: Obrońca PB +5 i wyzwolenie z Chwytaka ST 17, Grubas SP 16,
  Zombie (nakładka) z odpornością zamiast niewrażliwości na cięte/kłute/obuchowe, uzupełnione
  odsyłacze. Przy okazji naprawione błędy starej ręcznej transkrypcji: Cyngiel ma Stopień Zranienia,
  Gigamut atak *Rogi* i Udźwig jako `carry`, pełne *Taktyka*/*Informacje* Tarana i Cywila. Nazwy
  mutantów „GENERACJA I – …” (id bez zmian).
- **RAI:** Widły Cywila zadają kłute — październikowy druk zgubił typ; autor potwierdził pomyłkę
  (`AUTOMATION["cywil.widly-tylko-farmer"].damageType`, wpis w tabeli RAI `scripts/wkk/README.md`).
- **Zdolności klasowe i profesje** zregenerowane z NOE: zniknęły śmieci z numeracji stron („000 81”),
  treści sąsiednich zdolności i opisy archetypów wklejone w cudze zdolności; „str. XXX” → numery stron.
  Progresja bez zmian.
- **Przekucie** (NOE s. 128): tylko broń jednoręczna — nowe pole `forbidsProperties` w
  `AddonDef` (`["two"]`), sprawdzane w `isAddonCompatible()`; Przekucie już nie zdejmuje `two`.
  Test Quench: odmowa dla Crash, zgoda dla Kastetu.
- **Teksty:** Muzyk — Fuks dla 1 + mod. CHA sojuszników; typ obrażeń `slashing` to „Cięte”
  (`damage-types.mjs`, `lang/pl.json`, parser granatów), opis Samuraja w brzmieniu NOE;
  surowiec CZ to „Części zapasowe”.
- **Samuraj — Zasłona** (NOE s. 107): TT +1 tylko z **finezyjną bronią białą** zadającą obrażenia
  cięte (`isZaslonaWeapon()` w `actors/samuraj.mjs`); wcześniej każda założona broń cięta.
  Osełka (+1 atak/obrażenia) bez zmian. Opis Samuraja u Victora odświeżony w świecie.
  Quench 488/488.
- **Brak churnu paczek potwierdzony** (dowód zapowiedziany w „Paczki: builder emituje kształty v14”):
  po starcie świata 0 różnic w rekordach wszystkich 15 paczek. Nowe `dev/packs/diff-packs.mjs`
  porównuje dwa drzewa paczek rekord po rekordzie (działa przy uruchomionym Foundry).

### Jedno źródło RAW: podręcznik z października (`NOE/`) (2026-09-26)

Cytowania, komentarze i narzędzia — **zero zmian w danych i w zachowaniu**. Lista tego, co było
nieaktualne, trafiła do hand-offu wykonanego w następnym wpisie.

- **Źródło.** PDF z października przekonwertowany w vaulcie do `Podrecznik/NOE/` (plik na
  rozdział/sekcję/istotę, znaczniki `<!-- s. N -->`, cytuj „NOE s. N”). Marcowy PDF i wszystkie
  wcześniejsze zrzuty usunięte. Różnice wydań: `Podrecznik/CHANGELOG.md` w vaulcie.
- **Cytowania** `source.txt:L####` / `str. N` przepięte na strony NOE w `PLAN_beta.md`,
  `PLAN_party_sheet.md`, `PLAN_classes.md`, `DEV_GUIDE.md`, tym pliku i komentarzach skryptów
  (zdrowie, krwawienie, podpalenie, chemia, choroby, fobie, sprzęt, udźwig, testy).
- **Ekstraktory** `dev/classes/extract_{classes,professions}.py` (nowy wspólny
  `dev/classes/noe_source.py`) i `dev/bestiary/extract_bestiary.py` czytają NOE; wszystkie mają
  `--out`. Bestiariusz: nowy `dev/bestiary/lore-extras.json` (tagi krwi Splattera), id = slug
  nagłówka + `ID_ALIASES`; parser toleruje usterki interpunkcji podręcznika i zgłasza je jako
  ostrzeżenia źródła. Wynik: 52 istoty, 0 błędów; commitowane JSON-y nietknięte.
- **Porównanie automatyczne** broni i pancerzy z tabelami NOE: brak rozbieżności liczbowych.

### Przegląd pokrycia RAW, plan bety, porządki w trackerze (2026-09-26)

Tylko dokumentacja — zero zmian w kodzie. Nowe: [PLAN_beta.md](PLAN_beta.md). Dotknięte:
ten plik, `PLAN_weapon_properties.md`, `README.md`, `docs/FAQ.md`, `docs/Zmiany-wzgledem-dnd5e.md`,
`DEV_GUIDE.md`, `ARCHITECTURE.md`.

- **Werdykt: alfa.** Walka, ekwipunek, stany i przetrwanie grają się w całości; nie istnieją
  produkcja przedmiotów, towarzysze i drony, szabrowanie/bebeszenie, gambling i aktywności postoju,
  większość rozdziału o pojazdach. Modele danych wciąż się zmieniały (magazynki 09-22, pas
  podręczny 09-25). Automatyka zdolności: ~13/133 klasowych, 9/53 Sztuczek, 1/36 Pochodzeń,
  89/261 Bestiariusza.
- **Nowa sekcja [Stan projektu](#stan-projektu)** na górze pliku — macierz pokrycia wg rozdziałów
  podręcznika. Od teraz status zmienia się tam; fazy 1–5 zostają jako historia.
- **Luki potwierdzone w kodzie** (grep, nie domysł), wszystkie w `PLAN_beta.md`: neutralizacja
  Stopnia Zranienia, porażki rzutów przeciw śmierci przy obrażeniach na 0 PW, Olbrzymie obrażenia,
  akcja Bieganie, Utrudnienie w zwarciu i na zasięgu dalekim, `ppanc` przeciw pancerzowi BG
  (sprawdzane tylko w `bestiary-thresholds.mjs`), wyzwalacze Snu, Uduszenia i Przemarznięcia.
- **Nieaktualne wpisy poprawione:** magazynki kwantowe (usunięte w (36), a tracker wciąż je
  odhaczał), `sheet-position-stability.mjs` (usunięty 09-23), Udźwig i przedmioty podręczne (stały
  jako `[ ]`), ikony pancerzy (36 plików), efekt wybuchu granatu, Sztuczki 6/53 → 9/53, czyszczenie
  broni jako „do zrobienia", plansza pościgu „gridless", CSS 1365 → 3603 linii, tłumaczenia 553 → 617,
  ścieżka Pochodni (`wkk/items/`), `migrate-health.mjs` (usunięty w `62dfd4c`).
- **Tabela plików:** dopisane ~95 brakujących skryptów (party-*, gogle, latarka, światło, pościgi,
  mapy, WKK, migracje zbiorczo).
- **Dwa zrzuty podręcznika.** `Neuro 5e/podrecznik.md` (luty 2026) jest starszy niż
  `Podrecznik/source.txt` (kwiecień, z PDF-a z marca) i ma inne liczby — np. upadek do cieczy: ST 15
  i połowa obrażeń przy sukcesie w starym, ST 10 i brak obrażeń w nowym. `falling.mjs` idzie za
  nowym — poprawnie. Porównując z RAW, używaj `source.txt`. *(Nieaktualne od 2026-09-26: oba zrzuty
  usunięte, jedynym źródłem jest `Podrecznik/NOE/`.)*

### Podkładanie min i ładunków, Detonator radiowy, zwarty nagłówek karty (2026-09-25)

Nowe: `actors/charge-rules.mjs` (czyste zasady, testowane), `actors/placed-charges.mjs` (przepływ),
`items/detonator.mjs` (przedmioty). Dotknięte: `grenade-inventory.mjs`, `config/ammo-data.mjs`,
`world-clock.mjs`, `main.mjs`, `dev/packs/build-packs.mjs`, `styles/neuroshima.css`.
Decyzje MG: `HANDOFF_materialy_wybuchowe.md` §2.3.

- **Podkładanie** (RAW, *Sprzęt* → „Miny i ładunki wybuchowe"): miny, C4 i IED mają w katalogu
  `placed` + `detonation`; przycisk wiersza/kafelek pasa = „Podłóż" zamiast „Rzuć". Dialog:
  sposób detonacji (niedostępne wyszarzone z powodem), czas zapalnika (rundy/minuty/godziny,
  ≤ 24 h), czym Test (Zwinne dłonie / narzędzia ślusarza lub rusznikarza, jeśli są / Survival;
  domyślnie najlepszy). Punkt w 3 m (przekroczenie oznaczane, nie blokowane). Test ST 10:
  ≥ 10 uzbrojony, 6–9 niewypał (leży, nie wybucha), ≤ 5 wybuch przy zakładaniu. Zużywa ładunek
  i zapalnik. Tile przez ten sam przekaźnik MG co rzut; ładunek BN — Tile ukryty, obrys i podpis
  tylko dla MG, karta „Podłożono" szeptem.
- **Sposoby**: czasowy (zegar świata, `_anchorPassed` zna `anchor.type`), wyzwalacz/nacisk (MG),
  radiowy (zapalnik z zestawu; pilot tego zestawu, 200 m), elektryczny (zapalnik elektryczny;
  podkładający, 10 m kabla). C4 wg RAW tylko elektryczny albo radiowy — bez zapalnika się nie da.
- **Detonacja**: gracz — pilot (aktywność „Detonuj", także z pasa) albo „DETONUJ (n)" w stopce
  Materiałów wybuchowych → lista ładunków z odległością. Ta sama scena i w zasięgu → od razu;
  dalej → zablokowane; brak żetonu na tamtej scenie → prośba do MG z przyciskiem. MG — każdy
  ładunek: przycisk na karcie „Podłożono", w HUD-zie Tile'a i lista „Podłożone ładunki" na pasku
  żetonów (wszystkie sceny). Ręka MG odpala też niewypał; zegar, pilot i kabel — nie.
- **Wybuch bez graczy** (MG): jeśli na scenie nie ma żadnego gracza, efekty zostają na mapie, ale
  bez dźwięku, a karta idzie tylko do MG z notą „czy coś słyszą — decyduje MG". Rzucony granat
  po staremu.
- **Detonator radiowy = pilot + stos „Zapalnik radiowy" ×10**, łączone `kitId` (nazwa z
  czterema znakami zestawu). Pilot z paczki (`kitNew`) na karcie aktora sam dokłada zapalniki;
  przeniesiony między kartami — nie. Podział RAW-owych 50 gb / 1 kg: pilot 50 gb / 0,8 kg,
  zapalniki 0 gb / 0,02 kg. **Zapalnik elektryczny** (RAW, 5 gb, 0,5 kg, 20%). Oba w paczce
  `sprzet` (zbudowana do katalogu tymczasowego — prawdziwa czeka na zamknięte Foundry);
  `game.neuroshima.detonator`, `game.neuroshima.charges`. Ikony: MISSING.md A #1, #3, #4.
- **Nagłówek karty postaci**: 170 → 128 px. Imię 32 px w jednej linii (długie, jak „Raynald of
  Châtillon", zawijały się i wypychały pas pod nagłówek), plakietka poziomu 78 → 58 px,
  odpoczynki i Fuks obok niej. Kafelki pasa 34 → 44 px. Fuks: zamiast zielonych świecących
  koniczyn pigułka w stylu pasa, złote koniczyny.
- Na żywo (Piekarz, scena Start): zestaw → 10 zapalników; przeniesiony pilot bez zapalników; IED
  radiowy przez prośbę gracza (2 m, karta tylko MG — brak graczy); IED czasowy 2 rundy (po 6 s
  leży, po 12 s wybuch); niewypał czasowy — jedna wiadomość, potem cisza; prawdziwy niewypał C4
  (rzut 9) na kablu nie wybucha; ręka MG odpala niewypał; ładunek BN ukryty; HUD i lista MG.
- Testy 484/484 (+9).

### Ikony batch 40, Kwas (RAW), czystka alfa Jazdy Próbnej (2026-09-25)

- **Batch 40** (`dev/icons/process_grid_40.py`, `in/Weapons_Resize_40.jpg`): Kamizelka taktyczna
  (`icons/armor/`, podpięta po id), .44 Mag dum-dum i Breneka (`icons/ammo/`, pola `icon`
  w katalogach), Mięso suszone / Chleb / Owoce i warzywa / MRE (`icons/items/loot/`,
  `PROWIANT_CATALOG`), Zużyty LAW (`icons/weapons/law_spent`) i Magazynek bębnowy
  (`icons/magazines/mag_drum`) — te dwa czekają na przedmioty, których jeszcze nie ma.
  Przepięte rozdane kopie: Lorentz (.44 dum-dum), Piekarz, Zbrojownia i katalog Items (breneka).
  Kolejka A w MISSING.md wyczyszczona, następny batch 41 (w kolejce: Detonator radiowy, Kwas).
- **Kwas (fiolka)** — nowy `items/kwas.mjs`, RAW z Różności: natywna aktywność dnd5e `save`
  (cel w 6 m, RO na ZR, ST 8 + mod. ZR + PB przez `dc.calculation: "dex"`, 4k6 od kwasu,
  sukces = brak obrażeń), `uses.max 1` + `autoDestroy`, przedmiot podręczny (`handy: true`).
  W paczce `sprzet`; `game.neuroshima.kwas`. Raynald: 10 ręcznie zrobionych „Fiolek Kwasu"
  (surowiec bez aktywności) → 1 Kwas, jak w oryginalnym świecie Roll20. Na żywo: ST 10 przy
  mod. ZR +0 i PB +2.
- **Czystka Jazdy Próbnej** (decyzja MG): Buźka, Carson, Dante, Góra, Iris, Kluczyk to pre-geny
  z publicznej alfy NOE (`Postacie/BG/Domyślne`). Usunięte 71 przedmiotów bez tożsamości
  modułu: lootowy ekwipunek z Roll20 z ceną w nazwie, zdublowane „(NN)" bronie, alfowe cechy
  (w tym stare wersje Sztuczek: Jest zajebiście, Kuloodporność, Szturmowiec, Ćwiczenie czyni
  mistrza, Ciszej niż cień) i klasa-zaślepka „Wybierz" Kluczyka. Zostały: klasy, zdolności,
  pochodzenia, narzędzia, amunicja, leki, latarki, broń oraz rekwizyt fabularny (list do
  Samanthy Smith). Kopia pełnych dokumentów: `Neuro 5e/Integracje/backups/
  jazda-probna-alpha-items-2026-09-25.json` (przywracanie: `createEmbeddedDocuments` z `keepId`).
- Testy 475/475.

### Przedmioty podręczne v2: pas w nagłówku karty (2026-09-25)

Nowy `actors/handy-belt.mjs` (widok), przebudowany `actors/handy-items.mjs` (model); dotknięte
`magazine.mjs`, `magazine-inventory.mjs`, `grenade-inventory.mjs`, `leki-inventory.mjs`,
`config/armor-data.mjs`, nowy `wkk/config/armor-data.mjs`. Projekt, pomiary i decyzje MG:
`PLAN_przedmioty_podreczne_v2.md` (§13 — co weszło, co otwarte).

- **Pas w nagłówku** pod nazwą/klasą: kafelek na **sztukę**, podpis (naboje, rundy płonącej
  butelki, dawki), `+N` = zapas w plecaku, karta przedmiotu dnd5e w dymku, nadmiar na czerwono.
  Nagłówek, bo pasek boczny dnd5e przewija się z treścią (Ulubione startują pod krawędzią okna).
- **Gesty**: wiersz (Zasoby i natywny Ekwipunek) → slot; kafelek → inny slot = przestawienie
  (zamiana); kafelek poza pas albo × = do plecaka; klik = główne działanie (granat, lek,
  wpięcie magazynka / przelanie szybkoładowarki, aktywności narzędzi); Shift = karta; PPM = menu.
- **Dane**: `atHand` to lista pozycji slotów na itemie (kolejność ustawia gracz). Zużycie z
  klikniętego kafelka zdejmuje ten slot (`withConsumeHint`). Stara postać (liczba/`true`) czytana.
- **Co wolno nosić przy pasie** (MG: to, czego RAW każe używać w akcji): magazynki, materiały
  wybuchowe, leki, **wszystkie zestawy narzędzi**, Kolczatki, Flara, Sprzęt do wspinaczki +
  flaga opt-in `handy: true`. Przegląd rozdziału Ekwipunek zapisany w planie §13.
- **Kamizelka taktyczna (WKK)**: lekki pancerz, baza Plate carrier I, TT 12, 6 kg, 90 gb, 30 %,
  +1 slot gdy założona (`handySlots`, `handyLimit()`). Ikona w kolejce MISSING.md (A1).
- **Magazynki**: wpięty schodzi z pasa, wpiętego nie da się położyć na pas, wyjęty idzie do
  plecaka (decyzja MG); wybór magazynka pokazuje najpierw te przy pasie; pigułka na karcie
  wymiany liczona przed wpięciem.
- Opis materiałów wybuchowych: „RO: RO Zręczność…" → „RO: Zręczność…" (nowe itemy i paczka;
  rozdane kopie przy najbliższej synchronizacji).
- Testy 474/474 (+6). Na żywo (Piekarz, Carson; 800 px; tryb gry i edycji): każdy gest,
  dymek, Medpak użyty z kafelka (slot pusty, „podręczny" na karcie). Stan przywrócony.

### Sloty podręczne liczą sztuki, nie stosy (2026-09-24)

`actors/handy-items.mjs`, `items/chemia.mjs`, `actors/grenade-inventory.mjs`, `main.mjs`.
Decyzja MG: „maksymalnie trzy przedmioty podręczne" to trzy fizyczne rzeczy. Do dziś 7× Relanium
przy pasie zajmowało 1 slot z 3.

- Flaga `atHand` to teraz **liczba sztuk ze stosu przy pasie** (reszta w plecaku) — stos nie jest
  dzielony na dokumenty. Stara wartość `true` czytana jako 1. Magazynek ma zawsze ilość 1, więc
  dla niego nic się nie zmienia.
- Ręka w wierszu: klik dokłada sztukę na pas (gdy się nie da — odkłada wszystko), PPM odkłada
  jedną; przy stosie > 1 obok ręki stoi liczba. Limit dalej egzekwowany na wejściu.
- **Zużycie schodzi najpierw z pasa** — `preUpdateItem` zdejmuje licznik razem z ilością
  (`beltAfterQuantityChange`). Dlatego pigułka „podręczny / z plecaka" jest liczona **przed**
  zużyciem: granat w `_throwExplosive`, lek w `dnd5e.preUseActivity` (stan niesiony na
  `usageConfig.neuroAtHand` do `postUseActivity` — ten sam obiekt). Bez tego ostatnia sztuka
  z pasa pokazywała się jako wyjęta z plecaka.
- Poprawka tekstu: RAW **mówi**, ile trwa sięgnięcie do plecaka — „zabiera zazwyczaj jedną akcję"
  (*Tworzenie postaci*, **Plecak**). Nagłówek pliku i dymek pigułki twierdziły, że nie mówi.
  Dalej oznaczane, nie blokowane („zazwyczaj").

Zweryfikowane na żywo (Piekarz w walce): 2 klik → pas 2/2, PPM → 1, licznik 1/3; zażycie
Relanium przy pasie 1 → ilość 2→1, pas 1→0, karta „podręczny". Stan przywrócony.

### Materiały wybuchowe wg RAW; „burzące"; wiersz w jednej linii (2026-09-24)

`config/ammo-data.mjs`, `wkk/config/ammo-data.mjs`, `actors/grenade-inventory.mjs`,
`config/inventory-audit.mjs`, `weapons/sounds.mjs`, `dev/packs/build-packs.mjs`. Decyzje MG.

- **Miny, C4, dynamit przepisane z RAW** (*Sprzęt* → „Granaty i im podobne", „Miny i ładunki
  wybuchowe"). Mina przeciwpojazdowa → **przeciwpancerna**; „Ładunek C4 (det. zdalny)" →
  **Plastik C4 (kostka 100 g)**; „Pęk dynamitu (det. zdalny)" → **Dynamit (laska)**, id
  `grenade-dynamite-remote` → `grenade-dynamite`. Pipebomb (nie ma go w RAW) zastąpiony RAW-owym
  **IED**, id `grenade-pipebomb-fuze` → `grenade-ied`. Nowe pole `note` (detonacja, rozbrojenie,
  łączenie) — **poza** `effect`, bo „+5k6 za 100 g" parser dodałby do każdego wybuchu.
- **Granat sygnałowy → WKK** (nie ma go w RAW), liczby bez zmian.
- **„(burzące)"** = RAW „Burząca: podwójne obrażenia obiektom" — `_parseDamageSpec` zwraca
  `demolition`, karta pisze „×2 obiektom (dolicza MG)". Bez automatu.
- **Błąd parsera naprawiony:** „…; pojazdy: +4k6" wchodziło do sumy (mina ppanc. rzucała 12k6
  każdemu). Teraz `conditional`, poza `formula`/`parts`, tylko w etykiecie. Po przepisaniu
  katalogu żaden wpis tego nie używa, ale parser zostaje odporny.
- `grenadeDescription()`/`grenadeItemFields()` — jedno źródło opisu dla paczki, „Dodaj ładunek"
  i synchronizacji. **Zsynchronizowane w świecie:** 5 itemów Zbrojowni + 5 w katalogu Items
  (tylko tam te pozycje były). **Paczka `granaty` czeka na `npm run build:packs` przy
  zamkniętym Foundry.**
- Wiersz „Materiały wybuchowe": Obszar · RO i Działanie w podpisie pod nazwą (jak dawki w Lekach).
  Przy 800 px jedna linia (wiersz 75/87 px zamiast 93/119, bez zawijania kolumn).
- Alias audytu „ładunek improwizowany" wskazywał na **granat** improwizowany — teraz IED.
- **Tekstura leżącego ładunku per podtyp**: `_pendingTileTexture()` bierze `vfx/<subtype>.webp`,
  jeśli plik istnieje (`foundry.utils.srcExists`), proporcje z samego obrazu (`loadTexture`),
  inaczej `grenade-thrown.webp`. Grafika przychodzi kolejką `dev/icons/MISSING.md` — nowa
  **klasa B** (kolorowe obiekty z góry, WEBP, natywne proporcje) obok dotychczasowych białych
  ikon; obróbka `dev/icons/normalize_world_assets.py` (siatka 3×3, klucz `#00FF00`, przycięcie,
  dłuższy bok 128 px). Wiersz 1 kolejki A (Granat sygnałowy) był nieaktualny — ikona istnieje od
  sierpnia; zastąpiony Kamizelką taktyczną.

### Paczki: builder emituje kształty v14 (2026-09-24)

`dev/packs/build-packs.mjs`, `dev/packs/validate-packs.mjs`. Churn `.log` przy każdym starcie
Foundry: serwer migruje rekord, gdy `_stats.coreVersion` brak albo jest starszy niż
`schemaVersion` dokumentu (`dist/database/backend/server-document.mjs`, `_migrateRecord`), i zapisuje
oczyszczony rekord. Builder stempluje teraz `coreVersion` (z `package.json` instalacji Foundry)
**razem** z kształtami v14 — sam stempel byłby gorszy od niczego, bo migracje poniżej stempla się
nie wykonują (`duration.seconds` zostałoby nieprzekonwertowane). Wypełnia też domyślne pola
`clean` (`folder/sort/ownership`, pola `prototypeToken`, `depth = min(w, h)`, `showIcon` 2 przy
statusach). Weryfikacja: `build-packs.mjs --out=<tmp>` porównany rekord po rekordzie z paczkami
zmigrowanymi przez Foundry — **zero różnic**. Nowe `--out=` w builderze i walidatorze. Pełny
dowód (brak churnu po starcie) przy najbliższym `build:packs`.

### Granaty wybuchają na końcu tury; Koktajl Mołotowa wg RAW (2026-09-23)

Nowy `actors/molotov.mjs`; `actors/grenade-inventory.mjs`, `combat/podpalenie.mjs`,
`config/ammo-data.mjs`, `vfx/grenade-thrown.webp`. Zgłoszone: granat wybucha w chwili
upadku, a RAW mówi „Granat eksploduje natychmiast po zakończeniu twojej tury".

**Wybuch na końcu tury.** W walce każdy rzucony ładunek (poza minami) ląduje jako Tile z
grafiką granatu (~0,3 pola, ok. 4× naturalnej wielkości) i czeka. Tile jest trwałym zapisem —
cały stan w jego fladze `pendingCharge`, przeżywa F5 (sprawdzone). Nad nim Sequencer:
pulsujący obrys rzeczywistego obszaru wybuchu i podpis „wybuch po turze: X", przypięte do
Tile'a, więc znikają razem z nim. Aktywny MG odpala ładunek przy pierwszym z sygnałów:
tura/runda przeszła (także wstecz), walka skasowana lub zatrzymana, aktywny uczestnik
zmieniony (usunięty w trakcie swojej tury), czas świata +6 s; plus przegląd przy `ready`.
Decyzje MG: rzut poza własną turą (np. sługa na rozkaz) wybucha na końcu **bieżącej** tury,
czyjakolwiek jest; poza walką — od razu, jak dotąd. Dźwięk i pełna karta RO/obrażeń
przeniesione na chwilę wybuchu; w chwili rzutu tylko krótka karta z odległością.

**Koktajl Mołotowa — dane wg RAW** (`8 SZTUCZKI/czesc-01.md`): 1,5 m, RO Zręczność ST 15,
1k6 ogień + 1k6 obuchowe + Podpalenie na 1 minutę, sukces — brak obrażeń, 1 kg, 10 gb. Było:
3 m / ST 12 / 2k6 ogień / „obszar pali się 1 rundę" / 0,8 kg / 15 — nic z podręcznika. Karta
czyta obszar/RO/efekt z katalogu na żywo; waga, cena i opis są kopiowane do itemu, więc trzy
istniejące kopie (Buźka, Raynald, Zbrojownia) zsynchronizowane ręcznie. **Paczka `granaty`
wymaga przebudowania** (`npm run build:packs` przy zamkniętym Foundry).

**Podpalanie butelki — dwie akcje, dwa kliknięcia** (poprawione 2026-09-24, decyzja MG).
Jeden przycisk w wierszu koktajlu zmienia się ze stanem: niezapalona → „Podpal" (tylko
podpala), zapalona → „Rzuć" z odliczaniem rund. Pierwsza wersja łączyła oba w jednym
kliknięciu („Podpalić i rzucić?") — wycofane: koszt w ekonomii akcji ma być widoczny, gracz,
który zapali i zapomni, ma za to zapłacić, a żeton świeci między podpaleniem a rzutem choćby
przez kilka sekund prawdziwego czasu. Niezapalonej rzucić się nie da; druga zapalona butelka
naraz — odmowa. Zgasić się nie da („to koktajl, nie lampa"). Karta podaje koszt (Akcja
Bonusowa lub Używanie) i **oznacza** brak źródła ognia w ekwipunku — nie blokuje. Zapalona butelka świeci (provider
`light-sources.mjs`, 1,5/4,5 m, ta sama szarpana animacja co Flara) — celowo bez
`enforceSingleLightSource`, bo koktajl podpala się często od pochodni. **Światło to reguła WKK**
(RAW go nie zna): wartości w `wkk/config/molotov-light.mjs`, żywe tylko przy
`isKobaltEnabled()`; bez Kobaltu butelka nie świeci ani w ręku, ani na ziemi. Wariant wzorca
override'ów bez wartości RAW — opisany w `wkk/README.md` (decyzja MG 2026-09-24). Rzucona zabiera
światło ze sobą: leży z własnym AmbientLight i płomykiem do chwili wybuchu. Po 3 pełnych
rundach od zapalenia (co do tury; poza walką 18 s) butelka pęka — **w całości automatycznie**,
łącznie z Podpaleniem trzymającego na minutę, bez RO i bez obrażeń (RAW: „pęka i podpala
trzymającego"). Świadomy wyjątek od doktryny „wykrycie, nie zastosowanie": RAW nie zostawia tu
MG żadnej decyzji, więc przycisk byłby formalnością (decyzja MG 2026-09-24).

**Obrażenia z typami.** `_parseDamageSpec` zwraca `parts` — każdy człon z własnym typem.
Wcześniej cała formuła szła jednym typem: koktajl 2k6 od ognia, odłamkowy/improwizowany/
miny/pipebomb — wszystko „wybuchowe" zamiast wybuchowe + sieczne. Rzut z karty to teraz
kilka `DamageRoll` w jednej wiadomości; panel Apply Damage dnd5e widzi je osobno
(sprawdzone: 4 ogień + 3 obuchowe, Camel 17 → 10).

**Podpalenie z karty — doktryna „wykrycie, nie zastosowanie".** Karta ma „Podpal
zaznaczonych"; po „Rzuć RO" osobna karta wymienia, kto nie zdał, z przyciskiem „Podpal ich".
Czas z opisu efektu — „Podpalenie (1 min)" = 10 rund przez nowe `igniteFor()` w
`podpalenie.mjs` (domyślne 2 rundy stanu zostają dla innych źródeł; już płonący tylko dostaje
dołożone rundy, ogień się nie restartuje). Tyknięcie 1k4 na początku tury płonącego — bez zmian.

Zweryfikowane na żywo (Piekarz vs Camel, w walce): zapalenie → światło na żetonie; rzut →
Tile + światło na ziemi, zero wybuchu; koniec tury Piekarza → wybuch, karta, marker; RO 8 vs 15
→ karta „nie zdali"; obrażenia dwoma typami; Podpalenie 10 rund; tyknięcie 1k4 na początku tury
Camela; butelka zapalona w R2 pęka dokładnie w R5 na tej samej turze; rzut poza turą czeka na
koniec tury Camela; ładunek przeżywa F5; poza walką wybuch natychmiast. Dwa błędy znalezione
po drodze i poprawione: podpis Sequencera ~2× za duży (mnożnik `150 / grid.size`), prostokąt
obrysu rysowany od rogu (`anchor` kształtu nie działa — środek przez `offset`). Nowe testy:
`anchorPassed`, `burstDue`, `parseDamageSpec.parts`, `parseIgniteSpec`, katalog koktajlu.
Cały zestaw: **459/459**.

**Zostaje:** grafika leżącej butelki (koktajl leży dziś z grafiką granatu), zdalny C4/dynamit i
pipebomb z lontem (ta sama infrastruktura, inny warunek wybuchu), audyt reszty katalogu
materiałów wybuchowych względem RAW.


### Zasięg rzutu granatem: 9 + max(9, 9 × mod. SIŁ) — min. 18 m (RAI), bez żółtego pasma (2026-09-23)

`actors/grenade-inventory.mjs`, `wkk/items/flara.mjs`. Zgłoszone przy podglądzie celowania:
Alan (mod. SIŁ +0) miał zasięg 40 m, a RAW (*Sztuczki* → „Granaty i im podobne",
`8 SZTUCZKI/czesc-01.md`) mówi: „9 + (9 x modyfikator Siły) metrów (minimum 9)".

**RAI.** Podręcznik sam sobie przeczy: przykład tuż pod regułą daje Specowi (−1) „odległość
minimalną, czyli 18 metrów". Zgodne z konsultacją z autorem: minimum to 18 m — „minimum 9"
dotyczy członu `9 × mod`, więc zasięg = `9 + max(9, 9 × mod)`. Jedyne czytanie, które godzi
regułę z oboma przykładami (Brutal +4 → 45 m, Spec −1 → 18 m). Alan (+0) → **18 m**. Wpisane
do tabeli RAI w `wkk/README.md`.

Zasięg pochodził z wymyślonego „prostego modelu" `wartość SIŁ × 2 / waga ładunku` (od
pierwszego commita broni, 2026-05-28, bez źródła), plus żółte pasmo od połowy zasięgu, które
nic nie robiło — ani kary, ani reguły, sam kolor na karcie czatu. Teraz `_throwRangeMeters`
liczy wprost RAW, pasma są dwa (w zasięgu / poza), karta czatu pokazuje wzór zamiast SIŁ i
wagi. Przekroczenie dalej jest **oznaczane, nie blokowane** (doktryna modułu; okno/pojazd i
tak rozstrzyga MG wg tego samego akapitu). Flara dostała ten sam wzór — rzucana flara to
właśnie „im podobne". Raca z pistoletu zostaje przy zasięgu broni (krótki/długi — tam żółty
coś znaczy: utrudnienie na dalekim zasięgu).

Test `getThrowBandClass` przepisany na dwa stany, nowy `throwRangeMeters` (oba przykłady z
podręcznika: +4 → 45, −1 → 18; oraz 0 → 18, +1 → 18, +2 → 27). Cały zestaw: **454/454**. Na żywo: Alan — „maks. 18.0 m".

### Celowanie granatem/flarą/kolczatką: podgląd obszaru zamiast pustego kursora (2026-09-23)

Nowy `scenes/area-picker.mjs`; `actors/grenade-inventory.mjs`, `items/kolczatka.mjs`,
`wkk/items/flara.mjs`, `wkk/items/pistolet-na-race.mjs`. Zgłoszone: po wybraniu granatu
jest tylko komunikat „kliknij na mapie" — bez szablonu, bez zmiany kursora.

**Nie było powodu.** Cztery identyczne kopie `_pickCanvasPoint` to goły `pointerdown` —
podglądu nigdy nie napisano. Uzasadnienie kopii („kilka linijek, nie warto wiązać plików")
dotyczyło struktury kodu, nie celowego braku podglądu; z podglądem to już nie kilka linijek,
więc jest jeden wspólny picker. Natywna ścieżka dnd5e (`AbilityTemplate.drawPreview` —
Thumper, MGL1S, Moździerz, DS/MS/OZ) **działa** na v14, sprawdzone na żywo; LAW i Bazooka nie
mają obszaru także w RAW (tylko `ppanc`; `burząca` ma Thumper).

Podczas celowania: rzeczywisty ślad pod kursorem (sześcian/koło z `_resolveAreaSpec`, pole
miny 1,5 m, kolczatka 3×1 pola, pierścienie światła flary jasne/słabe), środek bez
przyciągania do siatki — tak jak kładzie go kod umieszczający; linia od rzucającego z
dystansem w kolorze pasm, których używa karta czatu (granat/flara: w zasięgu zielony, dalej
czerwony — patrz wpis niżej o zasięgu RAW; raca: zasięg krótki/długi broni); kursor krzyżyk. LPM kładzie, **PPM lub ESC
anuluje** — wcześniej PPM *rzucał*, bo `once("pointerdown")` nie patrzył na przycisk. Oba
zdarzenia zjadane w fazie capture: klik nie zaznacza przy okazji żetonu pod kursorem, ESC nie
zamyka przy okazji karty postaci.

**Przy okazji: rzut granatem bez zaznaczonego własnego żetonu nie działał wcale.**
`_getActorThrowToken` spadał na `getActiveTokens(true, true)` → `TokenDocument` bez `.center`
→ wyjątek po kliknięciu, zero komunikatu (granat na szczęście nie znikał). Flara znalazła i
obeszła ten sam błąd lokalnie (`_centerOf`); granaty nie. Teraz `getActiveTokens(true)` —
placeable.

Zweryfikowane na żywo (Alan, Granat hukowy, bez zaznaczonego żetonu): podgląd 3 m, podgląd
zmienia kolor na granicy zasięgu, ESC — ilość bez zmian, zero markerów, karta otwarta;
LPM na żetonie zwraca punkt bez zaznaczania żetonu, PPM zwraca `null`.

### Leki: ±Ilość jak w Prowiancie, jeden wiersz przy minimalnej szerokości (2026-09-23)

`actors/leki-inventory.mjs`. Zgłoszone: (1) przy minimalnej szerokości karty przyciski
Leków spadały do drugiej linii, (2) nie da się dodać/odjąć sztuki, choć leki to — w
przeciwieństwie do broni czy magazynków — przedmioty bez własnych właściwości.

**Brak ±Ilość nie miał uzasadnienia.** Sztuki są wymienne: flagi na itemie (`chemiaKey`,
`doses`, `availability`, `treats`) to dane katalogowe, a cały stan dawkowania (dawki
dzienne, tolerancja Painkillera, efekty odroczone) żyje na **aktorze**. Natywny `autoDestroy`
i tak traktuje `quantity` jak stos. Kolumnę Ilość zajął po prostu przycisk „Zażyj" z pełną etykietą.
Przy okazji wyszedł drugi błąd: dla opakowań wielodawkowych wiersz pokazywał tylko dawki,
a liczba opakowań znikała (Painkiller ×4 u Alana wyglądał jak „10/10 dawek").

Wiersz ma teraz układ Prowiantu: Cena | Waga | −Ilość+ | pas/Zażyj/edytuj/usuń; „Zażyj"
jako sama ikona z podpowiedzią (jak „Rzuć" w Materiałach wybuchowych), dawki w otwartym
opakowaniu jako podpis pod nazwą — tylko dla wielodawkowych. Zmierzone przy 800 px
(minimum karty, wiersz 522 px): wysokość 42 px, bez zawijania, nagłówek równo z kolumnami.

### Karta postaci: koniec skakania przewijania po kliknięciu +/- (2026-09-23)

`actors/sheet-shell.mjs`. Zgłoszone: każde +/- w ekwipunku (woda, amunicja, cokolwiek)
przewijało kartę o kilkaset pikseli w górę, więc drugi i trzeci klik trafiał w inny wiersz.
**Błąd był nasz, nie dnd5e ani Foundry** — aktualizacja nic by nie dała.

Zmierzone na żywo (Piekarz, Zasoby, `scrollTop` 422): tuż po podmianie partów
`scrollHeight` `.main-content` spada z 1108 do 686 (= wysokość okna), przeglądarka przycina
`scrollTop` do 0, a hooki `render*` dokładają panele z powrotem — ale przewinięcia już nikt
nie przywraca. Przyczyna: w dnd5e przewija się **kontener** partów (`.main-content`), a
`scrollable: [""]` z rdzenia pamięta tylko korzenie partów. Stockowi to nie szkodzi, bo jego
szablony od razu mają pełną wysokość; nasz `tab-zasoby.hbs` jest pusty, dopóki nie wypełnią
go hooki.

Naprawa w podklasie arkusza: `_preRender` zapisuje przewinięcie `.main-content`,
`_postRender` (w v14 wołany **po** wszystkich hookach `render*`) je przywraca. Działa dla
każdego przycisku — naszego i natywnego — bez wiedzy, co kliknięto. Zweryfikowane: po trzy
szybkie kliki (co 150 ms) na Litr Wody, 9 mm, manierce (Zasoby) i Żetonie Luxor (Ekwipunek)
— `scrollTop` stoi w miejscu.

**Usunięte `actors/sheet-position-stability.mjs`** — stara łatka tego samego objawu.
Łapała tylko kliki w amunicji/magazynkach/granatach i natywne `system.quantity`, więc
Prowiant/Leki/Surowce skakały dalej; `PLAN_sheet_shell.md` przewidywał, że po przejściu na
własną klasę arkusza trzeba ją będzie zweryfikować. Bez testu Quench — `TESTING.md` §4
wyłącza `ApplicationV2` z zakresu.

### Pościgi — przyciąganie do torów i recentrowanie pola (2026-09-12)

`scenes/poscig-snap.mjs`. Zgłoszone przez MG po wydaniu: „I see no snapping at all. Perhaps
this feature is simply not suited for FVTT?" — i słusznie, bo przyciąganie faktycznie nie
działało. Nie z winy Foundry'ego: **plansza była generowana jako GRIDLESS**, a to wyłącza
przyciąganie na twardo (`Token#_updateDragDestination`:
`if (canvas.grid.isGridless) snap = false;` plus cztery inne miejsca), więc nadpisany
`TokenDocument#getSnappedPosition` nigdy nie był wołany. Założenie „bez siatki nic nie
przyciąga, więc dołożymy własne przyciąganie" jest odwrotne do prawdy.

Plansza ma teraz siatkę **kwadratową o boku równym torowi, z `alpha: 0`** — niewidoczną,
ale prawdziwą. Zweryfikowane realnym przeciągnięciem tokenu (syntetyczne zdarzenia
wskaźnika, nie wywołanie metody): 437 px w poziomie → pojazd ląduje 400 px dalej, równo na
środku toru, a 96 px w pionie zostaje nietknięte. Pionowa swoboda w torze przeżywa
kwadratową siatkę, bo o Y decyduje nadpisanie, nie siatka.

Reszta warstwy: przyciąganie przez `getSnappedPosition` (obsługuje przeciąganie, strzałki,
linijkę i podgląd trasy naraz; Shift omija je za darmo, bo Foundry woła je tylko przy
`snap === true`), recentrowanie pola z haka `moveToken` (w `updateToken` `doc.x` to jeszcze
pozycja sprzed ruchu — zmierzone: `changes.x` 1800 przy `doc.x` 1200), odmowa recentrowania
przy rozstawie szerszym niż plansza (inaczej pionki dygoczą w nieskończoność, bo każde
przesunięcie odpala hak od nowa), numer toru liczony z pozycji zamiast trzymany we fladze.

**Czego nauczył ten błąd o testach.** Test wołał `getSnappedPosition` wprost i przechodził —
metoda działała, tylko nikt jej nie pytał. Test czystej funkcji nie mówi nic o tym, czy silnik
w ogóle po nią sięga. Regresja pilnuje teraz **konfiguracji sceny**
(`daneSceny().grid.type !== GRIDLESS`), bo to tam był błąd. Zestaw: **318/318**.

### Pościgi — plansza, dane pojazdów, interfejs MG (2026-09-11)

Zgłoszone: „design the Pościgi mechanic implementation" → projekt w
[PLAN_poscigi.md](PLAN_poscigi.md), a następnie pierwsza działająca plansza do testów.
Osiem decyzji projektowych (D1–D8) rozstrzygniętych z MG przed pisaniem kodu i zapisanych
w §0 planu — najważniejsza: **plansza to prawdziwa scena FVTT, nie własne okno**, bo RAW
każe do pojazdów na niej strzelać, a pionek narysowany we własnym canvasie nie jest celem
(nie da się go otargetować, nie przyjmie karty obrażeń, nie policzy Progu obrażeń).

**1. `config/vehicles-data.mjs` — 14 podwozi z tabeli s. 262** plus środowiska pościgu
(ST 5/10/15) i stałe zasad. Odnotowane, nie „naprawione", dwie rozbieżności w samym
podręczniku: Motocykl ma 56 m w tabeli zbiorczej i 54 m we własnym statbloku (przyjęte 54),
Autobus ma „cofanie 12 m" w nagłówku i „jedną czwartą" w cesze. `ttBezruchu()` zwraca
wartość razem z jej pochodzeniem (`podrecznik` / `ekstrapolacja` wzorcem −5), zamiast
udawać, że podręcznik podaje ją dla każdego podwozia.

**2. `scenes/poscig.mjs` + `scenes/poscig-canvas.mjs` — generowana plansza.**
Jedna stała niesie całą geometrię: 1 znacznik = 36 m = 200 px = szerokość toru.
Scena jest **gridless** celowo — Foundry nie przyciąga wtedy niczego, więc swoboda jest
stanem wyjściowym, a przyciąganie do torów tylko dołożymy (§2.4 planu). Pustynia jest
proceduralna: trzy warstwy paralaksy (0,25× / 1× / 2×) pieczone w runtime do `PIXI.Texture`,
tym samym wzorcem co `weapons/tracer-vfx.mjs`, ze ścieżkami na autorską grafikę zostawionymi
jako stałe. Mierzone na żywo: 60 FPS, stosunek przewijania dokładnie 1:4:8.

**3. `scenes/poscig-ui.mjs` — wejście dla MG.** Kontekstowy przycisk w narzędziach sceny:
na zwykłej mapie „Nowy pościg", na planszy „Ustawienia planszy". Okno tworzenia (nazwa,
tory, środowisko, wybór ściganych i ścigających, aktywacja dla stołu) i okno ustawień
(stan planszy, tory, środowisko/ST, runda, tempo tła, dostawianie pojazdów). Zwężenie
planszy poniżej zajętego toru jest **odrzucane z komunikatem**, a nie po cichu przycinane —
przycięcie byłoby utratą informacji o pozycji pojazdu.

**4. GMT400 doprowadzony do podwozia Hammer.** Wóz był w praktyce jeżdżącym bagażnikiem:
`Szybkość 9 m` (pieszy — nie ruszyłby się o ani jeden znacznik), `details.type: "air"`,
rozmiar `lg`, puste `crew`/`capacity`/`weight`, waga w funtach. Ustawione: 36 m, TT 17,
Próg obrażeń 10, Próg awarii 25, załoga 5, ładownia 500 kg, `land`, `huge`, niewrażliwości.
**PW 180 zostaje** — decyzja MG (wóz przebudowany przez Raynalda w Bunkerville), mimo że
podwozie daje 100. Paliwo (80 l @ 20 l/100 km) nienaruszone: handout z Roll20 mówi
112 l @ 50 l/100 km, co zmieniłoby zasięg z 400 na 224 km i przestawiło planowanie podróży
na karcie drużyny — to decyzja przy stole, nie sprzątanie danych.
Nowy aktor **„Hammer Posterunku"** (podwozie prosto z tabeli, PW 100) jako ścigający.

**5. Testy.** Nowa paczka `neuroshima-2026-overrides.poscig` — 26 testów warstwy 1
(integralność tabeli podwozi, ST-y środowisk, stałe zasad, odwracalność `torX`↔`xNaTor`,
`znacznikiZDystansu` jako reguła RAW, a nie zaokrąglanie). Cały zestaw: **302/302**.

**6. Cztery ciche pułapki v14** — opisane w [ARCHITECTURE.md §11](ARCHITECTURE.md), bo żadna
nie dotyczy wyłącznie pościgów: id poziomu sceny warunkujące istnienie tokenów, kolor tła
malowany jako obiekt, rejestracja przycisku sceny wyłącznie w `init`, `wrapMode` dla
`TilingSprite`. Każda kosztowała czas i żadna nie zgłosiła się błędem w konsoli.

**Nie zrobione (świadomie, PLAN §10):** karta pojazdu, przyciąganie do torów
i recentrowanie pola, paleta manewrów, tabele k20 Awarii i Komplikacji.

### v0.14.20 — Kompletność ekwipunku: brakujące aliasy broni, duplikaty, nowy audyt wagi/ceny/źródła (2026-08-29)

Zgłoszone: „Make sure all items have a weight, value in gabels and are somewhere in the
compendium" + w trakcie, mimochodem: „Lorentz has a 338 and bejsbol as łup and as
weapons — duplication. Why is the weapons baseball without an icon?"

**1. `auditWeapons()` miał martwe pole. Cztery bronie były dla niego niewidzialne.**
Dopasowanie po nazwie (case-insensitive + `WEAPON_NAME_ALIASES`) nie miało wpisu dla
kilku realnych kopii, więc `diffWeaponItem` nigdy nie dochodził do porównania —
`auditWeapons()` po prostu je pomijał, bez ostrzeżenia. Skutek nie ograniczał się do
wagi/ceny: **brakująca właściwość `tryb_p` = ZERO aktywności strzeleckich — broń nie
dawała się w ogóle wystrzelić**, po cichu. Znalezione i naprawione:
- Alan „H&K G3" → katalogowe „HK G3" (waga 1→4, cena 0→130, zasięg daleki, dostępność,
  magazynek 30 naboi, właściwości `amm/tryb_p/tryb_ks/tryb_ds` — bez tego pola broń nie
  miała żadnej aktywności ataku).
- Alan i Victor „M1 Garand" → katalogowe „M1 US Rifle" (ta sama drużyna kopii miała ten
  sam problem niezależnie u dwóch graczy — waga 1→4, cena 0→80, magazynek 8, ustalone
  obrażenia kalibru).
- Lorentz „38-ka" → katalogowe „Trzydziestka ósemka" (cena 0→35, zasięg, magazynek 6
  naboi bębenkowych).
- GMT400 „Browning M2 (z trójnogiem)" → katalogowe „Browning", Richard Craddock (x2)
  „FN Minimi (taśma XXL)" → katalogowe „Minimi" — ten sam kształt bugu na ciężkiej broni
  pojazdowej.

Dodano 5 wpisów do `WEAPON_NAME_ALIASES` (`weapons-data.mjs`). `game.neuroshima.repairWeapons()`
naprawił wszystkie 7 kopii jedną komendą; pełny zestaw testów (140/140) przeszedł bez zmian.

**2. Lorentz: prawdziwa duplikacja, nie tylko brakująca ikona.** „38-ka" i „bejsbol"
istniały u niego DWA razy — raz jako właściwa broń (`type: weapon`, z aktywnościami),
raz jako martwy `loot`-owy relikt z importu (ten sam kształt co Alanowy zduplikowany
H&K G3 z 2026-08-29 wcześniej). Oba duplikaty usunięte. Ikona broni „Bejsbol" była na
avatarze Lorentza (nigdy nie ustawiona) — katalogowe „Bejsbol/Rurka" wskazuje na
`iron_pipe_club.svg` (RAW łączy oba warianty w jeden wpis), ale osobna
`icons/weapons/baseball_bat.svg` już istniała na dysku i pasuje dokładnie do nazwy
tego konkretnego egzemplarza — podpięta bezpośrednio, katalog zostawiony bez zmian
(nie każe wszystkim „Bejsbolom" nosić kij, tylko domyślny wpis łączony).

**3. Nowy audyt: `auditItemCompleteness()`.** Read-only, na zawsze — nie ma bezpiecznej
automatycznej naprawy dla „wymyśl wagę i cenę przedmiotu, którego nikt nie skatalogował",
to decyzja MG. Zgłasza fizyczny przedmiot (weapon/equipment/consumable/loot/tool) tylko
gdy ma **jednocześnie zerową/brakującą wagę I cenę I** nie da się go dopasować do
żadnego katalogu/flagi modułu (broń, pancerz, addon, chemia, granat/amunicja po
subtype, toolkit, gear-placeholder, surowiec). Pomija cechy/klasy/podklasy/pochodzenia
(nie mają wagi z definicji), aktorów `TEST*` (fixtures QA) i naturalne ataki potworów
SRD (`system.type.value === "natural"` — nikt nie kupuje kłów dzika).

Pierwszy przebieg na całej drużynie: 56 trafień → po odsianiu ataków SRD i fixture'ów
QA, **30 realnych**. Naprawione ręcznie (GM-owe wartości, nie zgaduje ich audyt):
- Alanowe resztki flavorowe (Pendrive Rodzinny, okulary, długopis, identyfikator,
  żeton kasyna — którego nazwa dosłownie podaje wartość: 10 gb) dostały realną wagę i cenę.
- „Latarka czołówka" i „Zapałki" — wspólna zawartość Plecaka turysty/żołnierza/
  naukowca (`Podrecznik` §5 Tworzenie postaci: RAW wymienia je jako *Zawartość*
  plecaka, nigdy nie wycenia osobno) — dostały realną wagę, cena została na 0
  świadomie, zgodnie ze źródłem, nie przez zaniedbanie. Naprawione na 8 aktorach
  (Alan, Victor, Buźka, Carson, Dante, Góra, Iris, Kluczyk).
- Zapalniczka Zippo, Talia kart (Buźka), Odznaka (Evie — pasuje do już podpiętej
  ikony `odznaka.svg`), Nabicie tytoniu (Piekarz) — osobiste przedmioty z realną
  wartością handlową, dostały wagę i cenę.
- Raynald: „Konserwa" była **zdublowana** (dwa identyczne stosy po 2 sztuki) —
  scalone do jednego stosu ×4, waga naprawiona do 1 kg (reszta drużyny miała 1 kg,
  jego kopia miała 0 — dryf, nie wybór).

Pozostałe 4 z pierwotnych 56 to świadome wyjątki, nietknięte: dwa czysto narracyjne
pamiątki bez wartości handlowej (Piekarzowe zdjęcie, Dantego list od Gordona), jeden
fixture QA („Latarnik" trzyma testowy miecz), jeden SRD-owy loot potwora (Priest
Acolyte's Holy Symbol — nie treść Neuroshimy).

**Nowe API:** `game.neuroshima.inventoryAudit.auditItemCompleteness()`.

---

### v0.14.19 — Icon sweep: skoroszyt 37, ostatnie braki Alana + wspólny starter-kit (2026-08-29)

`process_grid_37.py` — 9 nowych ikon, `icons/items/loot/`:

- Alanowe 5 czysto flavorowych drobiazgów, wcześniej na `hazard.svg`: Nomeksowy
  kombinezon, ceramiczny kubek, okulary, długopis, identyfikator.
- 4 pozycje wspólnego „starter-kitu" wykryte przy okazji audytu ikon lootu: Śpiwór,
  Menażka, Ubranie (generyczne — pokrywa też warianty „Ubranie Pustynne"/„Ubranie
  wojskowe" tym samym rysunkiem) na Buźce/Carsonie/Dantem/Górze/Iris/Kluczyku (19
  przedmiotów na 6 aktorach), plus Zestaw Żołnierza na Lorentzu.

Zero przedmiotów na `hazard.svg` czy `icons/svg/item-bag.svg` u Alana i tej szóstki NPC.

---

### v0.14.18 — Kolimator: prawdziwy addon, nie luźny loot; reużycie ikon na 6 NPC (2026-08-29)

Zgłoszone: „Kolimator is not an attachment that can be mounted." Słusznie — batch 36
potraktował Alanowe „kolimator" jak zwykły flavor-loot i wygenerował mu nową ikonę w
`icons/items/loot/`, ale to przeoczenie: `kolimator` to od dawna prawdziwa, w pełni
zaimplementowana pozycja w katalogu addonów broni (`ADDON_DEFS.kolimator`,
`weapons/addons.mjs`) z **już istniejącą** grafiką pod `icons/addons/kolimator.svg` —
tylko Alanowy przedmiot nie miał flagi `flags.neuroshima-2026-overrides.ulepszenie`,
więc `installAddon()` go nie rozpoznawał. Naprawiono: przedmiot przemianowany na
„Kolimator + baterie" (etykieta z katalogu), ikona przepięta na `icons/addons/kolimator.svg`,
cena/waga zrównane z definicją (50 gb / 0,15 kg), dodana flaga `ulepszenie: "kolimator"`.
Osierocone `items/loot/kolimator.{png,svg}` z batcha 36 usunięte; `process_grid_36.py`
oznaczony, żeby nie regenerować tego slotu ponownie.

Zastrzeżenie dla gracza: kolimator wymaga właściwości `sm` (Szyna) na broni
(`requiresProperties`), a katalogowy H&K G3 (`weapons-data.mjs`, `hk-g3`) jej nie ma —
to zgodne z RAW, nie bug, więc montaż na obecnym karabinie Alana nie zadziała, dopóki
broń nie dostanie szyny (inna decyzja, nieruszona tutaj).

Przy okazji: audyt całej drużyny pod kątem ikon lootu ujawnił, że sześciu NPC ze
wspólnym „stater-kitem" (Buźka, Carson, Dante, Góra, Iris, Kluczyk) nosiło Manierkę i
Zapałki na generycznym `icons/svg/item-bag.svg`, mimo że pasujące ikony (`manierka.svg`,
`zapalki_sztormowe.svg`) już istnieją w `icons/items/loot/`. Przepięte bez nowej grafiki —
11 przedmiotów na 6 aktorach.

---

### v0.14.17 — Chemia: cała paleta ikon, sprzątanie Alana (2026-08-29)

Zgłoszone wprost, cztery osobne rzeczy dotyczące Alana:

**1. Ikony chemii, party-wide.** Skan `chemia-data.mjs` wykrył, że 28 z 35 pozycji
katalogu Chemii renderowało się na generycznych ikonach rdzenia Foundry
(`icons/svg/pill.svg`, `stoned.svg`, `tankard.svg`, `aura.svg`, `heal.svg`, `blood.svg`,
`radiation.svg`, `barrel.svg`...), mimo że dedykowana grafika (`icons/items/drugs/*.svg`,
26 plików) leżała nieużywana na dysku od poprzednich skoroszytów — `def.img` po prostu
nigdy nie wskazał na nią. Naprawiono katalog (28 wpisów przepięte na realną ikonę; 7 bez
odpowiednika — `desmopresyna`, `aspirynaK`, `dracophen`, `reminex`, `psychotropy`,
`actinix`, `nitrogliceryna` — dostały jawny `TODO_ICON` zamiast cichego fallbacku).
Ponieważ edycja katalogu nie cofa się na przedmioty już stworzone na kartach, dodano
`auditChemiaIcons`/`repairChemiaIcons` do `inventory-audit.mjs` (zwykły `update()`, nie
delete+create — `img` to zwykłe pole, nie `type`) i wpięto jako czwartą kategorię
`auditInventory`/`repairInventory`. Uruchomione: **13 przedmiotów na całej drużynie**
miało przestarzałą ikonę — teraz 0.

**2. „Bestiariusz" — fałszywy wpis w ekwipunku Alana.** Okazał się ręczną notatką gracza
(`feat` z `requirements: "spotkane bestie"`, treść: „Wielki pająk / Gladiator (maszyna
molocha)"), nie prawdziwą mechaniką — „Pierwsze spotkanie" (RO na Mądrość przy pierwszym
starciu z danym typem wroga) już istnieje, ale po stronie potwora: to metadana
automatyzacji w `bestiary-data.mjs`/`gen_bestiary.py` (`rule_pierwsze_spotkanie`),
odpalana ręcznie przez MG, gdy drużyna faktycznie zobaczy stwora — nie coś, co powinno
siedzieć jako przedmiot na karcie gracza. Skonsumowane: przedmiot usunięty, żaden
odpowiednik po stronie PC nie jest potrzebny.

**3. „Mój Biom Ruiny, Lasy" — sprzeczny z prawdziwym systemem.** Alan miał martwy,
zaszyty na sztywno przedmiot z importu (identifier `moj-biom-ruiny-lasy`, tekst
przerobiony z Ulubionego Terenu Rangera 5e), niezależny od właściwego systemu wyboru
biomów (`podroz-data.mjs`/`party-travel.mjs`, flaga `biomy` + picker na pasku karty).
Flaga tymczasem stała na `["ruiny","tereny-maszyn"]` — inny biom niż to, co mówił
przedmiot. Skan całej drużyny: to jedyny taki hardkodowany przedmiot (Victor korzysta
z samej flagi, bez duplikatu). Naprawiono: przedmiot usunięty, flaga poprawiona na
`["ruiny","las"]` zgodnie z tym, co mówił stary tekst.

**4. „Multiple missing item icons and definitions" — pełny przegląd ekwipunku Alana.**
Poza duplikatem H&K G3 (typu `loot`, obok prawdziwej broni — usunięty) i trzema
przedmiotami z ikonami pożyczonymi od zupełnie innych rzeczy (Plecak Turysty na
`ak_47.svg`, Latarka czołówka na `armalite_carbine.svg`, żeton kasyna na avatarze)
naprawionymi przez podpięcie już istniejącej, poprawnej ikony — trzy przedmioty
awansowały do prawdziwych systemowych odpowiedników zamiast luźnego lootu:
„pain kilery" (x4) → prawdziwy `chemiaItemData("painkiller")` (dawkowanie, przycisk
Zażyj), „Komponenty Amunicji" (x27) → prawdziwy surowiec Chemia (CH) (zgodnie z notatką
w `surowce-data.mjs`, że zapłonniki amunicji ciągną z puli CH), „Kamizelka kuloodporna"
→ prawdziwy pancerz `equipment` (Plate carrier typ I — najbliższy RAW odpowiednik,
„Kamizelka nośna z lekkimi płytami"; nie założony automatycznie). Dziewięć przedmiotów
bez odpowiednika w żadnym katalogu (7 pozycji Chemii bez grafiki w ogóle — Desmopresyna,
Aspiryna K, Dracophen, Reminex, Psychotropy, Actinix, Nitrogliceryna — plus Alanowe
kolimator i Pendrive Rodzinny) dostało tymczasowo uczciwy `icons/svg/hazard.svg`
zamiast mylącego avatara postaci albo cichego fallbacku, do czasu zamówienia grafiki
(skoroszyt 36).

**Nowe API:** `game.neuroshima.inventoryAudit.auditChemiaIcons()` /
`.repairChemiaIcons()`.

**Uzupełnienie tego samego dnia — skoroszyt 36 przetworzony.** Wszystkie 9 pozycji
z listy wyżej ma teraz docelową grafikę: `process_grid_36.py`,
`icons/items/drugs/{desmopresyna,aspiryna_k,dracophen,reminex,psychotropy,actinix}.svg`
i `icons/items/loot/{nitrogliceryna,kolimator,pendrive}.svg`. Katalog Chemii przepięty
z `hazard.svg` na docelowe ikony (`TODO_ICON` stał się martwym kodem i został usunięty
z `chemia-data.mjs` — cała trzydziestopięcio-pozycyjna paleta ma teraz realną grafikę);
`repairInventory()` przeniósł zmianę na 4 już istniejące egzemplarze na kartach; Alanowe
kolimator i Pendrive Rodzinny przepięte bezpośrednio. Zero nierozwiązanych placeholderów
w Chemii; z siedmiu czysto flavorowych drobiazgów Alana zostały cztery bez dedykowanej
grafiki (nomeksowy lombinezon, ceramiczny kubek, okulary, długopis, identyfikator) —
świadomie, to czysty flavor bez wagi mechanicznej.

**Nadal otwarte, nie ruszone w tym przebiegu:** trzy puste `<no name>` śmieciowe
przedmioty (Victor, Lorentz, Laffitte) — czeka na decyzję, usuwać czy nie; konwersja
Cobbler's Tools / Bagpipes / Alchemist's Supplies na lokalne toolkity — czeka na
potwierdzenie.

---

### v0.14.16 — Ekwipunek całej drużyny: audyt kategorii, Leki/Prowiant w Zasobach, legenda + segmentowany pasek (2026-08-29)

Zgłoszone wprost: „pirotechnika into pirotechnika" — Raynaldowi poprzedniego dnia poprawiono
ikonę „Litry chemii" na `chemia.svg`, ale przedmiot dalej był `type:"loot"`, więc panel Surowce
(`getSurowiecType()`) w ogóle nie dochodził do sprawdzania ikony — wymaga `type==="consumable"`
jako pierwszego warunku. Ten sam kształt błędu miał panel Pirotechniki (potrzebuje
`consumable`+`ammo`+`grenade-*`, nie tylko wybuchowo brzmiącej nazwy) i cały system Chemii
(prawdziwy typ `lekarstwo` z działającym dawkowaniem, którego zwykły `loot` nigdy nie dostaje).

- **`config/inventory-audit.mjs` (nowy)** — trzy pary audit/repair (Surowce, Pirotechnika,
  Chemia) w tym samym kształcie co `auditWeapons()`/`repairWeapons()`: najpierw czytelny
  raport, naprawa dopiero na wyraźne wywołanie. `game.neuroshima.inventoryAudit.*`.
  Przeskanowano **całą drużynę** (nie tylko 6 postaci z sesji ikon) — 11 aktorów, 25
  przedmiotów z rozjazdem, wszystkie naprawione i zweryfikowane live.
  - Pirotechnika: dopasowanie po polskich aliasach nazw (deklinacja/liczba mnoga psuje
    prosty substring-match z Chemii — „granaty dymne" nie zawiera „granat dymny"), z
    wyciąganiem wiodącej liczby z nazwy jako `quantity` („3 granaty dymne" → ×3).
    Dodano brakujący `grenade-signal` do `GRENADE_TYPES` (`ammo-data.mjs`) — realny,
    powtarzający się przedmiot bez katalogowego odpowiednika. Tymczasowo dzieli ikonę
    z `grenade-smoke` (`smoke_grenade.svg`) — TODO w komentarzu, prawdziwa grafika nie
    zamówiona.
  - Chemia: użyto istniejącego `chemiaKeyByName()` (już tolerował „Wapniak (20)" w
    dawkowaniu) do podniesienia luźnego lootu do prawdziwych itemów `lekarstwo` —
    Relanium/Trybiotyl/Medpak/Taurus itd. dostają teraz realny przycisk „Zażyj"/
    „Posmaruj ranę" z efektami, zamiast fallbackowego liczenia `quantity`.
  - **Bugfix po drodze**: `updateEmbeddedDocuments` z kluczem `type` w payloadzie nie
    rzuca błędu, tylko cicho zwraca pustą tablicę wyników — Foundry nie pozwala zmienić
    `type` dokumentu przez zwykły update. Wszystkie trzy repairy robią delete+create,
    nie update; złapane live dopiero po tym, jak pierwsza wersja repairSurowce/
    repairPirotechnika nic nie zmieniła mimo `total: 25` z audytu.
- **`actors/leki-inventory.mjs` (nowy)** — panel „Leki" w Zasobach, lista `lekarstwo`
  z przyciskiem używającym natywnej aktywności itemu (`activity.use()`, nie
  `neuroSilent` — to jest świeże kliknięcie, nie duplikat). Zweryfikowane live: Relanium
  3→2 szt. po kliknięciu, karta czatu `neuro-chemia-card` na czacie, brak błędów.
- **`config/prowiant-data.mjs` + `actors/prowiant-inventory.mjs` (nowe)** — panel
  „Prowiant" (jedzenie/woda), informacyjny z założenia (decyzja 2026-08-29: żadnej
  automatycznej kary). Dopasowanie po luźnym regexie nazwy zamiast sztywnego katalogu —
  live-skan całej drużyny pokazał, że w praktyce liczą się właściwie tylko „Konserwa"
  i „Litr Wody"; wagi produktu nigdy nie są zgadywane, panel sumuje to, co item i tak
  już ma w `system.weight × quantity`. Licznik dni zapasu wprost z progów RAW
  (`Tabele/Zywnosc.md`: 0,5 kg jedzenia / 2 l wody dziennie).
- **`actors/encumbrance-breakdown.mjs` (nowy)** — pasek udźwigu (`.encumbrance .meter.progress`)
  podniesiony do 22px i nakładka z 4 kolorowymi segmentami (Broń/Pancerz/Zasoby/Reszta,
  proporcjonalnie do wagi względem `max`), plus legenda pod paskiem: te same 4 kolory,
  5 kolorów akcentu Surowców (`SUROWCE_TYPES`) i jednozdaniowy opis każdej sekcji Zasobów.
  „Zasoby" na pasku to ścisły nadzbiór tego, co pokazują panele w zakładce Zasoby —
  liczone tymi samymi funkcjami (`getSurowiecType`/`getProwiantCategory`/`chemiaKey`/
  `ammo`), więc pasek i zakładka fizycznie nie mogą się rozjechać.
- Zdecydowane wprost (2026-08-29): Prowiant wyłącznie informacyjny (bez automatycznej kary
  Wyczerpania), legacy leki podniesione do prawdziwych itemów `lekarstwo` (nie zostawione
  jako luźny loot).

### v0.14.15 — Icon sweep: pancerze w komplecie, część placeholderów craftingu z realną grafiką (2026-08-29)

Wieloetapowa akcja domalowywania ikon (batch 29-35, `dev/icons/process_grid_*.py`), część
skupiona na sprzęcie sześciu postaci (Piekarz/Victor/Lorentz/Laffitte/Raynald/Evie — bronie,
plecaki, drobiazgi fabularne), część na lukach systemowych:

- **`icons/armor/` — było puste, teraz 17/17.** Cały katalog pancerzy (`armor-data.mjs`)
  renderował się jako broken image od początku istnienia modułu; nikt tego nie zauważył, bo
  żaden gracz nie miał jeszcze pancerza z tej listy w ekwipunku. Samowiążące — nazwa pliku =
  dokładne `id` z `ARMOR_MAP`, `buildArmorItemData()` już tam wskazywał, więc zero zmian w
  kodzie / zero per-aktor wiring.
- **`gear-data.mjs` (`GEAR_PLACEHOLDERS`)** — `buildGearItemData()` miał `img: TODO_ICON`
  zahardkodowane bez wyjątku dla wszystkich 12 stubów craftingowych. Dodano opcjonalne pole
  `icon` per wpis; 8/12 (Bełty\*, Igły, Kłódka, Kolczatki, Łom, Łopata, Podkowy, Płyty
  pancerne) ma teraz realną grafikę zamiast trójkąta z wykrzyknikiem, reszta (Sidła, Sprzęt
  wspinaczkowy, Strzały, Wózek) świadomie zostaje na `TODO_ICON` do czasu domalowania. Nie
  zmienia statusu „placeholder" tych itemów — patrz nagłówek pliku, wciąż brak wagi/ceny/ST,
  zmieniła się wyłącznie ikona.
  \* „Bełty" okazały się martwym wpisem — prawdziwe groty kuszy już istnieją jako oddzielny
  item „Bełt" (`ammo_bolt.svg`) w amunicji; nowa ikona `belty.svg` zostaje nieużywana.
- Testowanie `createGearPlaceholders()` po edycji ujawniło ten sam gotchas co przy naprawie
  Cichego kroku: dynamiczny `import()` tego samego URL-a w tej samej sesji zwraca modułowy
  cache sprzed edycji, nie świeży plik — trzeba pełnego przeładowania klienta, żeby zobaczyć
  zmianę z dysku. Po przeładowaniu `game.neuroshima.createGearPlaceholders()` (publiczne API)
  poprawnie zaktualizował 7 już istniejących stubów na Zbrojowni + potwierdził 4 zostają na
  starej ikonie.
- Przy okazji naprawiono ~30 itemów na sześciu postaciach, które wskazywały na zły, ale już
  istniejący plik (np. Uzi → `machine_pistol.svg` zamiast własnego `uzi.svg`, „combat knife"
  → `baseball_bat.svg` zamiast `combat_knife.svg`) — bez generowania nowej grafiki, czysty
  data-fix.

### v0.14.14 — Bugfix: notatki Długiego odpoczynku 8px w prawo względem reszty okna (2026-08-28)

Zgłoszone wprost po zrzucie ekranu: `.neuro-rest-note` miało `margin: 0 0 8px 8px` — zbędny
lewy margines (relikt myślenia o miejscu na wystający znacznik-kółko, które i tak korzysta
z paddingu `.window-content`, nie z marginesu notatki). Zmierzone `getBoundingClientRect`
przed poprawką: notatki na 835,5px, natywny box i fieldset PW na 827,5px — dokładnie 8px
różnicy. Poprawka: `margin: 0 0 8px`. Zweryfikowane na żywo po przeładowaniu: wszystkie
cztery bloki (dwie notatki, natywny `.note.info`, fieldset) na tym samym `left`

### v0.14.13 — Notatka Długiego odpoczynku: dwie, w stylu natywnych `.note` z dnd5e (2026-08-28)

Dopracowanie v0.14.12 na żądanie: jedna gęsta notatka rozbita na dwie — niebieska `info`
(same triggery zakłócenia) i bursztynowa `warn` (konsekwencje: próg 1 PW, próg 4h, wznowienie
+1h). Obie stylizowane na wzór natywnego pudełka `.note.info` z dnd5e (`less/v2/apps.less`),
które i tak stoi tuż pod nimi w tym samym oknie — bordered box, kółko-znacznik z ikoną,
przyciemnione tło koloru obwódki (`color-mix`), `--dnd5e-color-note-warn` dla wariantu warn.
Własna klasa `.neuro-rest-note` zamiast bezpośredniego użycia `.note` dnd5e, bo tamten selektor
wymaga bycia bezpośrednim dzieckiem `section`/`fieldset` pod `.window-content` — nowe notatki są
wstrzykiwane luźno na początku okna i nie spełniają tego wymogu. Rozmiar czcionki i odstęp
wierszy (był 14px/16px, ledwo mieszczący litery) poprawione na 12px/18px — dokładnie to, na czym
stoi natywny box obok. CSS w `styles/neuroshima.css` (nowa sekcja „OKNO DŁUGIEGO ODPOCZYNKU"),
zweryfikowane `npm run validate:css` i na żywo (zrzut ekranu, `getComputedStyle`)

### v0.14.12 — Zakłócenie Długiego odpoczynku: pole zamienione na notatkę referencyjną (2026-08-28)

Na żądanie: usunięcie pola „Przerwany po (godz.)" z okna Długiego odpoczynku (`config/rest.mjs`)
— dotąd trzeba było ręcznie wpisać liczbę godzin, a hook `dnd5e.longRest` sam przeliczał próg
≥4h i przekierowywał na `actor.shortRest()`. Zastąpione statyczną notatką (RAW z Podręcznika,
„Zakłócenie Długiego odpoczynku"): triggery przerwania (Inicjatywa/obrażenia/podróż >1h), próg
1 PW do rozpoczęcia, próg 4h do korzyści Krótkiego (rozliczane już ręcznie przez GM), możliwość
wznowienia z +1h za przerwę — żadna z tych czterech klauzul nie miała wcześniej odpowiednika
w polu, które liczyło tylko próg 4h. Wstrzyknięta przez `_onRender` na podklasie
`restTypes.long.dialogClass` (ta sama ścieżka rozszerzenia co usunięte pole), nie przez hook
renderowania — jedna odpowiedzialność, jedna klasa. `onLongRest`/`resolveInterruptedLongRest`
i stała `INTERRUPT_THRESHOLD_HOURS` usunięte w całości, nieużywane nigdzie indziej. Zweryfikowane
na żywo: notatka renderuje się raz, na górze okna „Długi odpoczynek", zamknięcie okna bez
potwierdzenia odpoczynku nie rusza stanu postaci

### v0.14.11 — Bugfix: odpoczynek nie kończył aktywnego Berserku (2026-08-28)

Zgłoszenie: „Długi odpoczynek z jakiegoś powodu nie skończył berserku". Potwierdzone na żywo:
włączony Berserk na Piekarzu, odpoczynek, efekt został aktywny dalej. Przyczyna: jedyny kod
kasujący stan po czasie to hook `updateCombat` (sprawdza `duration.remaining <= 0` przy zmianie
rundy/tury) — odpoczynek (4h/24h w tych zasadach, oba dużo dłuższe niż 10 rund Berserku) nigdy
nie odpala `updateCombat`, więc nic nie pilnowało „to zostało włączone przez odpoczynek". Efekt
siedziałby aktywny bezterminowo, dopóki nie wystartowałaby walka albo ktoś nie zauważył i nie
wyłączył ręcznie

**Naprawa**: hook `dnd5e.restCompleted` w `registerClassState()` — kasuje każdy aktywny efekt
oznaczony `classState` na odpoczywającym aktorze, przez ten sam `_announceEnd()` co każda inna
ścieżka zejścia (scrollText + karta „Koniec Berserku", świadomie **bez** kary „bez akcji" — ta
żyje wyłącznie w gałęzi `updateCombat` i po odpoczynku byłaby bez sensu). Bez blokady `isGM` —
w przeciwieństwie do `updateCombat` (odpala się na każdym podłączonym kliencie śledzącym tracker
walki), `dnd5e.restCompleted` odpala się raz, lokalnie, tylko u tego, kto faktycznie wywołał
odpoczynek. Zweryfikowane end-to-end: włączony Berserk, `actor.longRest()` wprost, efekt zniknął
natychmiast, poprawna karta, użycia poprawnie zresetowane do 0/2 przez natywną regenerację
(niepowiązane, bez zmian). Utknięty efekt sprzed poprawki skasowany ręcznie, żeby nie zostawić
martwego stanu. Pełne rozpoznanie: `PLAN_berserk.md` §5b

### v0.14.10 — Bugfix: karta postaci paliła realny użytek Berserku bez żadnego efektu (2026-08-28)

Zgłoszenie: „nic się nie zmienia, gdy używam Berserku na Piekarzu" / „czy muszę być w trybie
tury?". Nie tura — `toggleClassState` nigdy nie sprawdzał walki/tury. Prawdziwa przyczyna,
znaleziona na żywo: `build-packs.mjs` (`buildFeature()`) generuje domyślną, klikalną aktywność
`"utility"` dla **każdej** zdolności z akcją lub użyciami — bez pojęcia o zdolnościach `toggle`.
Pasek skrótów (`ability-hotbar.mjs`) już wcześniej omijał ten problem (`toggle` → wprost
`toggleClassState`, z pominięciem `item.use()`), ale **natywny przycisk „użyj" wprost na karcie
postaci** — najbardziej naturalny sposób kliknięcia — szedł przez tę domyślną aktywność: zużywał
realne, ograniczone Długim odpoczynkiem użycie, wysyłał gołą kartę z samym opisem, i **nie
nakładał żadnej mechaniki** (zero AE, zero automatyki), bo cała logika `class-state.mjs` siedziała
wyłącznie na ścieżce paska skrótów. Nie hipotetyczne: Piekarz miał już 1 z 2 dziennych Berserków
zużyte, zanim ta sesja czegokolwiek dotknęła — niemal na pewno spalone dokładnie w ten sposób,
w realnej rozgrywce, bez żadnego efektu. Odtworzone celowo (`berserkItem.use()`, ta sama ścieżka
co klik na karcie): licznik użyć poszedł 1→2, poszła goła karta `activation-card`, żaden AE się nie
pojawił — natychmiast cofnięte do 1, żeby własna diagnostyka nie pogłębiła problemu

**Naprawa**: hook `dnd5e.preUseActivity` w `registerClassState()` — dla przedmiotu oznaczonego
jako zdolność `toggle`, anuluje natywną aktywność (`return false`, przed jakąkolwiek konsumpcją
czy kartą) i woła `toggleClassState()` — tę samą funkcję, której pasek skrótów już używał. Każde
wejście zbiega się teraz do jednej ścieżki mechaniki. Zweryfikowane end-to-end na Piekarzu
prawdziwym wywołaniem natywnym: pojedyncza konsumpcja (1→2, nie 1→3), właściwa stylizowana
karta „🩸 BERSERK", realny AE; wyłączenie tą samą drogą — czysto; stan końcowy cofnięty do
nietkniętego 1/2. Generalizuje się na Kondychę (jedyną drugą zdolność `toggle`) za darmo — hook
bramkuje po `feature.toggle`, nie po konkretnej zdolności. Pełne rozpoznanie: `PLAN_berserk.md` §5a

### v0.14.9 — Dlaczego Rage widać w Efektach a Berserka nie; VFX wypróbowane i cofnięte (2026-08-28)

- **„Stany" to nie to, o co pytał użytkownik** — to natywna paleta stanów (Nieprzytomność,
  Ogłuszenie…), osobna od sekcji Efekty (Tymczasowe/Pasywne/Nieaktywne). Rzeczywiste pytanie:
  dlaczego Rage siedzi pod „Nieaktywne efekty" nawet bez użycia, a Berserk nigdy. Odpowiedź,
  sprawdzona wprost na Piekarzu (miał oba przedmioty): przedmiot Rage niesie własny, trwały,
  domyślnie wyłączony efekt (`disabled:true`, `transfer:true`) — samo posiadanie przedmiotu
  wystarcza, by był widoczny. Przedmiot Berserka nie niesie żadnego efektu (`effects.size === 0`
  na obu postaciach) — `class-state.mjs` tworzy prawdziwy dokument dopiero przy włączeniu
  i kasuje go przy wyłączeniu, więc w stanie wyłączonym nie ma czego wylistować. **Decyzja:
  zostaje bez zmian** — atrapa efektu wyłącznie dla parytetu widoczności w zakładce Efekty była
  rozważona i odrzucona (więcej ruchomych części, zero realnej korzyści)
- **Scrolling text już działał** — sprawdzone wprost (dłuższy czas trwania, złapane na ekranie),
  nie był to brakujący feature. Wyglądał na nieobecny, bo testy szły na Dantem, który nie ma
  żadnego pionka na żadnej realnej scenie (`seqScrollText` cicho nic nie robi bez pionka do
  wycelowania — poprawne zachowanie, nie błąd)
- **Trwała aura VFX (JB2A `on_token_buff.001.001.purplered`) wypróbowana i cofnięta tej samej
  sesji** — zbudowana z jawną zgodą użytkownika („trwała aura na czas trwania" — wybrana opcja),
  zweryfikowana na żywo (`Sequencer.EffectManager`, poprawne sprzątanie na wszystkich trzech
  ścieżkach zejścia stanu przez współdzielony `_announceEnd()`), odrzucona na miejscu po
  zobaczeniu w akcji („fioletowe gwiazdki i pulsy" — zbyt dużo). Usunięta w całości (config `vfx`,
  oba miejsca wywołania, martwy import) zamiast zostawiona wyłączona. **Stan obecny: sam
  scrollText, zero VFX na płótnie**
- **SFX świadomie pominięte** — brak jakiegokolwiek assetu ryku/okrzyku w module (wszystko
  w `sounds/` to broń palna/przeładowania/wybuchy); odłożone do czasu realnego pliku audio
- Pełne rozpoznanie i uzasadnienia: `PLAN_berserk.md` §2b

### v0.14.8 — Karta Berserku: porównana z realną kartą Rage, zły kontrast naprawiony (2026-08-28)

Kontynuacja v0.14.7, tego samego dnia, po bezpośrednim sprawdzeniu na żywo (chrome-devtools MCP,
dane testowe cofnięte) zamiast czytania samego źródła:

- **Karta Rage rzeczywiście wyzwolona** na jednorazowym aktorze: header ze zwijaną sekcją, opis
  z akapitów (jedna lista `<ul>` tylko dla sposobów przedłużenia Rage, nie dla przyznawanych
  korzyści), stopka z pigułkami (`pills`) — jedna z nich to **czas trwania** ("10 minutes" na
  przedmiocie 2024; starszy przedmiot 2014 `classfeatures.Rage` ma "1 min" i pojedynczy,
  domyślnie wyłączony efekt widoczny w karcie przedmiotu pod „Nieaktywne efekty" — stąd
  „Rage Inactive, 1 minute" z pytania). Do tego zasobnik „Efekty" (`<effect-application>`,
  wstrzykiwany po stronie klienta — nieobecny w zapisanej treści wiadomości, więc niewidoczny
  przy samym czytaniu źródła) z przyciskiem „Zastosuj do wycelowanych/zaznaczonych". **Użycie
  przedmiotu samo w sobie NIE włącza efektu** — sprawdzone wprost: aktywność zużyła użycie
  i wysłała kartę, ale efekt `Rage` na przedmiocie został `disabled: true`, dopóki ktoś nie
  kliknie „Zastosuj". Berserk jest więc de facto **bardziej** zautomatyzowany niż stockowy Rage:
  włącza się natychmiast i bezwarunkowo na rzucającym, bez osobnego kliknięcia i bez
  dwuznaczności celu
- **Karta Berserku dobita do tego, co Rage faktycznie komunikuje** (decyzja użytkownika: styl
  modułu, nie natywna otoczka kart dnd5e) — `class-state.mjs`: linia wprowadzająca, wypunktowany
  rozkład czterech korzyści (Siła/Obrażenia/Obłęd/Szarża Berserkera, z żywymi wartościami kości
  obrażeń i premii do TT), stopka-pigułka `Akcja Bonusowa · 10 rund · Cel: Ty`
- **Zgłoszony i naprawiony błąd kontrastu**: „ekstremalnie niski kontrast tekstu z tłem". Przyczyna
  źródłowa, potwierdzona odczytem `getComputedStyle` na żywo: dziennik czatu tego świata niesie
  własną klasę `theme-light`, niezależną od ciemnego motywu reszty UI — tło wiadomości to
  `rgb(241, 235, 232)` (prawie białe). Karty modułu (Berserk i Forsowanie/Fuks w `rerolls.mjs`)
  używały na sztywno jasnoszarych kolorów tekstu (`#aaa`/`#ccc`/`#888`) zakładających ciemne tło —
  prawie niewidocznych na jasnym. Naprawa: zamiana na tokeny motywu dnd5e/Foundry
  (`var(--color-text-primary, ...)`/`var(--color-text-secondary, ...)`), które poprawnie
  przełączają się z motywem danego dziennika czatu (potwierdzone: `--color-text-primary` to
  `#191813` pod `theme-light`, `#efe6d8` pod `theme-dark`). Zweryfikowane ponownie na żywo po
  poprawce: tekst listy `rgb(25, 24, 19)` na tym samym jasnym tle karty — czytelny. Ten sam wzorzec
  (nienaprawiony, tylko oznaczony) istnieje też w `knockout.mjs`, `exhaustion.mjs`, `magazine.mjs`

### v0.14.7 — Berserk dobity do parytetu z Rage (2026-08-28)

Porównanie z górnej półki: stock D&D 5e (2024) Barbarian Rage vs. Brutal Berserk. Pełne
rozpoznanie w `PLAN_berserk.md`. `actors/class-state.mjs`:

- **Obrażenia Berserkera** i **Siła Berserkera** dobite jako Active Effect zmiany na tym samym
  przełączniku, który już dawał premię do TT (Obłęd Berserkera) — tekst zdolności je obiecywał
  od zawsze, kod tego nie liczył. Te same ścieżki dnd5e co oficjalny efekt Rage
  (`bonuses.mwak.damage`, `abilities.str.check/save.roll.mode`), ta sama skala co dnd5e's
  `@scale.barbarian.rage-damage` (tu: `@scale.brutal.obrazeniaBerserkera`, już istniejący w
  `classes-data.mjs`, tylko nieużywany)
- **Karta czatu na każde zejście stanu** — wcześniej tylko naturalny koniec po 10 rundach dostawał
  cokolwiek (scrollText + osobna karta „bez akcji"); ręczne wyłączenie i przerwanie przez stan
  (Nieprzytomność/Obezwładnienie/Zauroczenie) nie dawały żadnego sygnału na stole. Teraz wszystkie
  trzy ścieżki przechodzą przez jeden `_announceEnd()`, w tym samym stylu co karty
  Forsowania/Fuksa (`combat/rerolls.mjs`) — kolorowy border-left, pogrubiony tytuł, szary opis
- Świadomie **nie** dobite: odporność na obrażenia (Rage ją ma, tekst Berserka jej nigdy nie
  obiecywał — różnica reguł, nie luka), przerwanie stanu przy założeniu ciężkiego pancerza (też
  nie w tekście), rozszerzenie kary „bez akcji" na ręczne/przerwane zejście (zapytane wprost,
  decyzja: zostaje tylko po naturalnym końcu)
- Cztery zdolności z `requiresState: "neuro-berserk"` (Z bara!, Ja i mój gang!, Zew areny, Maszyna
  do zabijania) zostają bez bramkowania stanem — flaga deklarowana, nigdzie nieczytana, i tak
  zostaje. Sprawdzone wprost na źródle `fvtt-dnd5e`: nawet oficjalna Ścieżka Berserkera nie
  bramkuje swoich odpowiedników (Frenzy — zero warunku aktywacji mimo tekstu „if your Rage is
  active"; Mindless Rage — AE na odporność istnieje, ale wysyłany `disabled: true` i **nie**
  włączany automatycznie z Rage, wprost w komentarzu producenta)

### v0.14.6 — Karta Drużyny: blokada łupu, upływ czasu podróży, poprawki uprawnień (2026-08-26)

Ekwipunek grupy (aktor-grupa, nie pojazd) był wolną wagą za darmo — nic go nie liczyło do
niczyjego udźwigu, nic nie wymuszało podziału. Nowy `actors/party-loot-lock.mjs`: dopóki worek
coś zawiera, gra jest zapauzowana (`game.togglePause`, natywny mechanizm — blokuje ruch tokenów
każdemu poza MG za darmo). Gracze rozdzielają zawartość przeciąganiem na swoje karty; zamknięcie
karty drużyny przez wymaganego gracza to commitment („biorę, co wzięłam", z potwierdzeniem);
gdy zamkną wszyscy (albo worek naturalnie opustoszeje) — reszta przepada, pauza znika.
Baner + pulsująca poświata w zakładce Ekwipunek, link do karty w wiadomości czatu, przyjazny
komunikat zamiast technicznego błędu uprawnień przy próbie wciśnięcia itemu komuś innemu.

`postTravelSummary()` zyskał guzik **„Zatwierdź upływ czasu"** w karcie czatu — MG jednym
kliknięciem przesuwa `game.time.advance()` o realny czas przejazdu (był to od zawsze
kosmetyczny opis, zero wpływu na `game.time`). Wyruszenie odmawia, gdy łup zablokowany albo gra
zapauzowana z dowolnego innego powodu (wcześniej pauza nie blokowała nic poza canvasem).
Naprawiony też realny bug w selektorze tempa: trudny teren wymuszał Powolne w wyliczeniach, ale
selektor nadal pokazywał Normalne/Szybkie jako wybieralne — teraz są `niedostępne`.

**Dwa realne, cichutkie bugi znalezione przy okazji** (opisane szerzej w ARCHITECTURE.md §9):

- `makeDefault: game.user.isGM` przy rejestracji karty drużyny **i** powłoki kart postaci/BN
  (`sheet-shell.mjs`) — `DocumentSheetConfig#registerSheet` liczy „domyślność" osobno na każdym
  kliencie, nie zapisuje ustawienia świata wbrew komentarzowi w starym kodzie. Efekt: gracze od
  nieznanej liczby sesji dostawali **stockową kartę dnd5e** zamiast naszej powłoki — bez błędu,
  bez ostrzeżenia. Naprawione na `makeDefault: true` w obu miejscach.
- `Hooks.on("renderActorSheet", …)` nigdy nie odpala się dla karty grupy (inny łańcuch klas,
  kończy się na `ActorSheetV2`, nie na `ActorSheet`) — zweryfikowane instrumentacją
  `Hooks.callAll` na żywo. Naprawione przez rejestrację na `renderGroupActorSheet` wprost.

Nowa paczka testów Quench `druzyna` (`tests/party.test.mjs`, 12 testów) pokrywa cykl życia
blokady i regresję selektora tempa. `DialogV2.confirm`/`ChatMessage.create`/`game.paused` są
podstawiane przez `stub()` — zero prawdziwych dialogów, zero pauzowania żywego stołu w teście.

### v0.14.5 — Podpalenie: ogień, który sam się liczy (2026-08-25)

Podpalenie było stanem-atrapą: pełny opis w `conditions.mjs`, ikona na żetonie i trzy pozycje
treści (miotacz ognia, dwa naboje zapalające, smok z bestiariusza) mówiące wprost „nakładany
ręcznie". Teraz `combat/podpalenie.mjs` egzekwuje RAW: **1k4 obrażeń od ognia na początku
każdej tury płonącego**, przez dwie rundy, plus akcja na ugaszenie się.

**Czas trwania jedzie schematem FVTT, nie własnym licznikiem.** Kuszące było dopisać flagę
z licznikiem tur i odejmować ją ręcznie — i byłby to trzeci taki licznik w module. Zamiast
tego wpis stanu deklaruje `duration: { value: 2, units: "rounds", expiry: "turnStart" }`,
a `ActiveEffect.fromStatusEffect` kopiuje **cały** wpis z `CONFIG.statusEffects` do efektu.
Dzięki temu odliczanie, przeliczanie przy zmianie rundy i etykieta „2 rundy" w karcie efektów
są już napisane przez rdzeń — czytamy tylko `effect.updateDuration().remaining`.

Jednego rdzeń nie zrobi: **nie skasuje wygasłego efektu.** `CONFIG.ActiveEffect.expiryAction`
domyślnie wynosi `"update"`, więc `ActiveEffectRegistry` tylko stawia `duration.expired = true`
i zostawia ikonę na żetonie. Przełączenie tego na `"delete"` jest ustawieniem **globalnym** —
dotknęłoby każdego efektu w świecie, łącznie z cudzymi. Dlatego kasowanie jest po naszej
stronie, w haku `updateCombat`, i to jedyny fragment systemu, który tu zastępujemy (ARCHITECTURE §8).

**Ile realnie tyknięć.** Rdzeń liczy `remaining = value - (runda_bieżąca - runda_startu)`,
więc wynik zależy od tego, kiedy w rundzie zapalił się ogień:

| Zapalony | Obrażenia | Gaśnie |
|---|---|---|
| przed swoją turą w rundzie R | tury R i R+1 → **2×1k4** | początek tury w R+2 |
| w swojej turze w rundzie R | tura R+1 → **1×1k4** | początek tury w R+2 |

To ta sama arytmetyka, którą 5e stosuje do każdego efektu na rundy, i zgadza się z językiem
podręcznika („płonie przez dwie rundy"). Gdyby MG chciał zawsze dokładnie dwa tyknięcia,
trzeba by liczyć **własne tury ofiary**, a tego `duration.units` nie wyraża — `"turns"` liczy
tury wszystkich w inicjatywie.

**Poza walką nic nie tyka.** Nie ma rund, więc nie ma początku tury. Płonący NPC pali się,
dopóki ktoś nie zdejmie stanu — człowiek pochodnia jest sceną, nie błędem.

**Widać, że się pali.** Zapalenie to jednorazowy `jb2a.flames.02.orange` plus doczepiony,
trwały `jb2a.flames.01.orange` przez Sequencera i scrolling text „PŁONIE!" w kolorze
`--neuro-color-podpalenie` (`#e8590c`, piąty wpis w palecie z v0.14.4). Ugaszenie ręczne daje
plusk wody i dym; **wypalenie się z czasu daje sam dym** — rozróżnia je opcja `neuroBurnout`
przepuszczana przez `effect.delete()` i odczytywana w haku `deleteActiveEffect`.
JB2A i Sequencer są miękkimi zależnościami: `seqEffect()` sprawdza `Sequencer.Database.entryExists`
i po cichu odpuszcza, bo brak wtyczki ma kosztować płomień, a nie zasadę.
Hak `canvasReady` dosynchronizowuje płomienie po przeładowaniu.

**Gaszenie się akcją** (`Ugaś się` w panelu STAN, widoczne tylko gdy postać płonie):
Powalenie leci **zawsze** — to nie kara za porażkę, tylko sposób, w jaki się gasi — a test
decyduje wyłącznie o tym, czy ogień zszedł. Sukces gasi od razu, bez drugiego kliknięcia.

> **Interpretacja domowa.** RAW mówi tylko „używając akcji, może spróbować się ugasić,
> przewracając się i turlając po ziemi" — bez ST i bez nazwania Powalenia. Moduł przyjmuje
> **Test Zręczności (Akrobatyka) ST 10**. Próg siedzi w `PODPALENIE.douseDC`, umiejętność
> w `PODPALENIE.douseSkill` (klucz `akr`, nie dnd5e-owe `acr`).

Nowe w `weapons/sequencer.mjs`: `seqEffect()` / `seqEndEffect()` / `seqEffectRunning()` —
ogólne API do efektów na kanwie, dotąd moduł umiał przez Sequencera tylko dźwięk i tekst.

### v0.14.4 — Jedna paleta stanów (2026-08-25)

Kolory stanów stopniowanych były rozsiane po czterech miejscach jako hexy i zdążyły się
rozjechać: Upojenie miało pipkę fioletową, a scrolling text złoty; Zranienie i Wyczerpanie
nosiły na żetonie **tę samą** czerwoną cyfrę dnd5e, więc dwie białe sylwetki różniło tylko
to, jaki mają kształt. Teraz tabela `config/state-colors.mjs` jest jedynym źródłem:

| Stan | kolor |
|---|---|
| Zranienie | `#c0392b` |
| Wyczerpanie | `#3498db` |
| Upojenie | `#9b59b6` |
| Skażenie | `#7fff3f` |

Tabela musi żyć w JS, a nie w arkuszu, bo ma dwóch konsumentów, których CSS nie obsłuży.
Ikona żetonu idzie do PIXI jako tekstura, więc `var(--icon-fill)` w SVG nigdy się nie
rozwinie — kolor jest **wpalany w plik** przez generator, który importuje tę samą stałą w
Node. Drugim jest `EXHAUSTION_SOURCES`, gdzie barwa jedzie inline stylem na pipkę. Runtime
publikuje tabelę jako `--neuro-color-*` na `:root` w `init`, więc arkusz tylko ją *stosuje*
i nie powtarza już żadnego hexa.

**Wyczerpanie dostało własny komplet ikon bez nadpisywania czegokolwiek.**
`ActiveEffect5e._getExhaustionImage()` buduje ścieżkę poziomu z
`CONFIG.DND5E.conditionTypes.exhaustion.img`, więc wystarczyło wskazać tam
`icons/statuses/wyczerpanie.svg`, a dnd5e samo poszło po `wyczerpanie-1..6.svg`. Generator
(`dev/icons/gen_status_numerals.mjs`, `npm run build:status-icons` — dawne
`gen_zranienie_levels.mjs` / `build:zranienie-icons` z wpisu niżej) kopiuje pliki systemu i
przemalowuje w nich tylko cyfrę, z twardym sprawdzeniem obecności `#c70000` — cicha porażka
dałaby ikony w barwie dnd5e i nikt by tego nie zauważył.

**Token HUD mówi jednym językiem.** Zranienie ma teraz komplet ikon z cyfrą, więc pokazuje
poziom podmianą tła kontrolki — tą samą sztuczką, którą dnd5e stosuje dla Wyczerpania w
`onTokenHUDRender` — zamiast doklejanego badge'a. Badge zostaje dla Upojenia i Skażenia,
które są rysowane ręcznie i cyfr w plikach nie mają, ale bierze barwę swojego toru zamiast
uniwersalnego złota. Rozstrzyga o tym opcjonalne `img` w `registerHudLevelled`.

### v0.14.3 — Poziom Zranienia na żetonie, koniec z przewlekłym znacznikiem (2026-08-25)

**Zranienie pokazuje teraz stopień tak samo jak Wyczerpanie: czerwoną cyfrą rzymską.**
dnd5e nie robi tego runtime'owo — `ActiveEffect5e._getExhaustionImage()` po prostu dokłada
`-N` do ścieżki ikony, a cyfra jest wrysowana w plik jako druga ścieżka (`id="Numeral"`,
`fill="#c70000"`). Rdzeń rysuje na żetonie sam `effect.img` (`Token#_drawEffect`), więc nie
ma innej drogi niż własny komplet plików. `dev/icons/gen_zranienie_levels.mjs` skleja
`icons/statuses/zranienie-1..4.svg` z sylwetki `bloodied.svg` i cyfr wyciętych z
`exhaustion-N.svg` — cyfry są kopiowane, nie rysowane od nowa, żeby oba stany wyglądały
identycznie. `npm run build:zranienie-icons`. Backfill przy `ready` odtwarza teraz efekt
także wtedy, gdy niesie starą, bezpoziomową ikonę.

**Choroba przewlekła w stanie bazowym schodzi z żetonu.** Znacznik `diseased` na stanie,
którego gracz nigdy nie zdejmie, nie niesie informacji — jest szumem, tym bardziej że
żeton ma skończoną liczbę czytelnych ikon. Zostaje dla chorób nabytych i dla przewlekłych
podbitych na Ostry/Krytyczny, bo te są odwracalne zachodem słońca i wtedy znacznik znaczy
„coś się pogorszyło". Rozstrzyga `isBaselineChronic()` w `config/diseases-data.mjs`.

Sam efekt nie znika: choroba bazowa z mechaniką (np. Niewydolność krążenia — Utrudnienie
w Testach Siły i Kondycji) dalej ma Active Effect i dalej płaci. Zmienia się `showIcon` na
`NEVER`, bo `Token#_drawEffects` filtruje po tym polu **niezależnie od `statuses`** — samo
odebranie znacznika zostawiłoby ikonę na żetonie. Choroba bazowa bez mechaniki (Hemofilia)
nie ma już po co istnieć jako efekt i nie jest tworzona.

### v0.14.2 — Odpoczynek: martwy hak, który zabierał PW (2026-08-25)

**Przechwycenie regeneracji Wyczerpania nie działało od pierwszego commita.**
`onPreRestCompleted` czytało `result.exhaustionDelta`, a dnd5e trzyma tę liczbę w
**`config`** — `initiateRest` (`actor.mjs:2170`) przepisuje ją z `restTypes` do konfiguracji,
`result` jej nigdy nie niesie. `git log -S "result.exhaustionDelta"` wskazuje jeden commit:
`7f3252b`, czyli wersję początkową. Hak odpalał się poprawnie i za każdym razem wychodził
w pierwszej linii.

Kaskada, która z tego wyszła, ma trzy piętra:

1. Ryczałtowe `-1` z dnd5e trafiało do `result.updateData` nietknięte — bez oglądania się
   na źródła Wyczerpania.
2. Nasz własny `onPreUpdateActor` widział surowy zapis poziomu bez towarzyszącej flagi
   `exhaustionSources`, uznawał go za zapis „z zewnątrz" i zwracał `false`.
3. `false` z `preUpdateActor` kasuje w rdzeniu **cały** update dokumentu
   (`client/data/client-backend.mjs:240` robi `continue`, nie usuwa pojedynczej ścieżki).
   Czyli długi odpoczynek postaci z Wyczerpaniem nie przywracał ani PW, ani Kości
   Wytrzymałości, ani zasobów — do tego wyskakiwało niezamówione okienko „które źródło
   ustępuje?". `updateItems`/`deleteItems` idą osobnymi wywołaniami, więc ładunki i użycia
   wracały normalnie; to dodatkowo maskowało objaw.

Nikt tego nie zauważył, bo przy zerowym Wyczerpaniu `Math.max(0, 0 - 1) === 0`, więc
`newExhaustion === currentLevel` i strażnik przepuszczał zapis. Błąd gryzł wyłącznie postacie,
które faktycznie coś dźwigały.

Poprawka trzyma się szkieletu dnd5e (ARCHITECTURE §8): hak nadal tylko **podmienia liczbę**
w `result.updateData`, zamiast wyzerować `restTypes.long.exhaustionDelta` i pisać poziom
samodzielnie. Dzięki temu zostaje jedno `actor.update(…, {isRest: true})`, karta odpoczynku
liczy delty z tego samego obiektu (`ActorDeltasField.getDeltas`), a `_onUpdateExhaustion`
dalej synchronizuje natywny efekt Wyczerpania. Poziom zawsze jedzie razem z `exhaustionSources`
w tym samym zapisie — inaczej strażnik z punktu 2 znów zabrałby aktorowi PW. Ostatnie źródło
kasujemy kluczem `-=exhaustionSources`, tak jak `removeExhaustion`, bo pusta tablica bywa
gubiona przez diff; strażnik rozpoznaje teraz obie pisownie.

**Świadome odstępstwo od dnd5e.** System przy `malnourished`/`dehydrated` nie redukuje
Wyczerpania **wcale**. Neuroshima blokuje tylko ten poziom, który z tych stanów pochodzi
(`restClears: false`), a Forsowanie czy Kac mają ustąpić normalnie. Nasz model jest drobniejszy,
więc rozstrzyga — uzasadnienie stoi przy `onPreRestCompleted` i w ARCHITECTURE §8.

Notatka na czat przeniesiona z dwóch `setTimeout(…, 500)` na hak `dnd5e.restCompleted`:
`result` to ten sam obiekt w obu hakach, więc wiadomość odkłada się w `result.neuroExhaustionNote`
i wychodzi dopiero wtedy, gdy odpoczynek naprawdę się odbył.

**Osobno: manifest z BOM-em wyłączał cały moduł.** `module.json` został przy v0.14.1 przepisany
przez PowerShell i dostał `EF BB BF` na początku oraz podwójnie zakodowane myślniki. Foundry
czyta manifesty przez `fs.readFileSync(…, "utf8")`, które BOM-a nie zdejmuje, więc `JSON.parse`
wywalał się na pierwszym znaku i pakiet wypadał z listy. W UI nie widać nic: `core.moduleConfiguration`
dalej mówi `true`, moduł po prostu nie istnieje. Ślad jest wyłącznie w logu serwera
(`Logs/debug.*.log`: `Error loading module … is not valid JSON`). Manifest odtworzony bajt
w bajt z gita, a numer wersji podbija teraz `npm run bump:version` (`dev/bump-version.mjs`) —
Node, UTF-8 bez BOM, z twardą asercją na BOM. **Nie edytuj `module.json` przez PowerShell.**

### v0.14.1 — `showIcon`: stany, które przestały być widoczne na żetonie (2026-08-24)

**FVTT v14 dołożył `ActiveEffectData.showIcon` i przedefiniował `isTemporary`.** `isTemporary`
to teraz wyłącznie „ma czas trwania" — status na efekcie już się nie liczy. `Token#_drawEffects`
rysuje ikonę tylko dla `showIcon === ALWAYS` albo `CONDITIONAL && isTemporary`, a schemat daje
domyślnie `CONDITIONAL`. Efekty budowane ręcznie przez moduł — bezterminowe, bo Zranienie ani
Upojenie nie mają czasu trwania — wypadły z żetonu bez śladu w konsoli. `toggleStatusEffect`
było odporne: `ActiveEffect.fromStatusEffect` ustawia `showIcon ??= ALWAYS`. Migracja rdzenia
`migrateTemporary` też podnosi `showIcon`, ale tylko dla danych **wczytywanych z dysku** —
nowo tworzone dokumenty przechodzą obok niej.

Doszło `showIcon: ALWAYS` w trzech miejscach: `combat/zranienie.mjs`, `actors/levelled-conditions.mjs`,
`actors/disease-effects.mjs`. Obie synchronizacje porównują teraz `showIcon` przy wykrywaniu
zmian, a backfill Zranienia odtwarza efekt także wtedy, gdy efekt *jest*, ale bez ikony —
inaczej naprawa nie dosięgłaby aktorów, którzy już mają stan.

**Przy okazji wyszły trzy stany, które nie wchodziły na żeton z zupełnie innych powodów:**

- **Upojenie i Skażenie** nie niosły własnego `id` w `statuses`, więc nawet z poprawnym
  `showIcon` żeton i przycisk w HUD były dwiema osobnymi rzeczami. Skażenia w ogóle nie było:
  `_buildEffect` zwracało `null`, bo ten stan nie ma `changes` — jego konsekwencje przychodzą
  jako Wyczerpanie. Ale znacznik na żetonie **jest** całą treścią tego stanu, więc dostaje efekt.
- **Choroba** (`diseased`) — `syncDiseaseEffects` pomijało wpisy bez mechaniki (`effectsFor`
  zwraca `null` np. dla Hemofilii), więc chory bohater wyglądał na zdrowego. Teraz każda choroba
  dostaje efekt ze znacznikiem, a mechanika jest opcjonalnym dodatkiem.
- **Niedożywienie i Odwodnienie** (`actors/party-supplies.mjs`) naliczały Wyczerpanie
  z oznaczonym źródłem, ale nie stawiały znacznika. To nie jest ozdoba: dnd5e czyta
  `hasConditionEffect("malnourished" / "dehydrated")` w długim odpoczynku i przy nich nie
  redukuje Wyczerpania. Zdejmuje je wyłącznie pełna racja — pół racji zostawia stan, zgodnie
  z „nie da się usunąć, dopóki nie zje pełnej dziennej porcji".

Świadomie bez zmian: **Podpalenie** zostaje ręczne (`weapons-data.mjs` mówi to wprost — moduł
nie wie, kiedy ogień gaśnie), a `falling` to zdarzenie chwilowe, nie stan — `combat/falling.mjs`
nakłada z niego Powalenie i to jest cały jego ślad.

### v0.14.0 — Manewry wręcz, inicjatywa, przerwany odpoczynek (2026-08-24)

Domknięcie czterech otwartych pozycji Fazy 1 (§1.12–§1.14).

**Zaskoczenie działało od zawsze i nie jest naszym kodem.** `prepareInitiative()` w dnd5e czyta
`hasConditionEffect("initiativeDisadvantage")`, a `surprised` siedzi w tej tablicy natywnie —
sprawdzone na żywo, `1d20 + 0` → `1d20dis + 0`. Warto było sprawdzić, bo tablica sama w sobie
niczego nie gwarantuje (patrz historia `skills.ste`), a `applyLegacyRules()` wycina z niej
`surprised` przy `rulesVersion: "legacy"`. Świat jedzie na `modern`.

**Niespodziewany atak to nowy stan `ambush`, nakładany ręcznie.** Lustrzane odbicie `surprised`,
dopisane do `conditionEffects.initiativeAdvantage`. Nie ma jak tego wyliczyć: to rozstrzygnięcie
MG o tym, kto w chwili wybuchu walki trzymał broń w garści. Świadomie **bez** przycisku
w trackerze walki — paleta stanów na żetonie jest już gestem używanym dla Zaskoczenia,
a cała wartość tego stanu leży w symetrii z nim. Ikona po skasowanym `marked`.

**`combat/melee-maneuvers.mjs` (nowy) — brat, nie potomek `weapon-save-properties.mjs`.**
Tam wyzwalaczem jest cecha broni na karcie czatu i to cecha narzuca, czym cel się broni;
tutaj wyzwalaczem jest akcja w turze, cechę RO wybiera cel, a ST bywa podmieniane wprost
(nocny ghul ma Pochwycenie ST 13 zamiast 8 + SIŁ + PB). Wspólne zostawało jedno wywołanie
`rollSavingThrow`, więc `SAVE_PROPERTIES` musiałby dostać trzy nowe tryby na trzy wyjątki.

- **ST edytowalne w oknie manewru** — to jest cała obsługa istot ze stałym ST z Bestiariusza,
  bez dotykania generowanego `bestiary-data.mjs` i bez przebudowy packa.
- **Cechę RO wybiera cel** → bierzemy tę z wyższą premią (`abilities.<ab>.save.value`).
  Pytanie gracza o wybór bez alternatywy byłoby klikaniem dla klikania.
- **Rozmiar**: idziemy za „ZASADY SZCZEGÓŁOWE" (cel maksymalnie o jeden rozmiar większy),
  nie za tabelą akcji w „WALKA" (cel twojego rozmiaru lub mniejszy) — te dwa miejsca
  w podręczniku się różnią, a szczegółowe mówi o sobie, że jest wspólne dla wszystkich.
  Przekroczenie limitu to pytanie do MG, nie blokada.
- **Odepchnięcie** liczy wektor atakujący→cel, przesuwa o 1,5 m i **przerywa ruch o ścianę**
  (`polygonBackends.move.testCollision`); alternatywa to `prone`.
- **Wytrącenie** zdejmuje `system.equipped` z wybranej broni — dnd5e nie modeluje rąk,
  więc „wypadło z ręki" nie ma lepszego odpowiednika. Ułatwienie za trzymanie oburącz
  to checkbox, bo przedmiot wybiera się dopiero po nieudanym RO.
- **Brak uprawnień do celu** kończy się kartą w czacie z gotowym ST zamiast wyjątku —
  gracz może zainicjować manewr na cudzym żetonie, rozstrzyga MG.
- Wejścia: przycisk w pasku narzędzi Żetonu, `game.neuroshima.manewry.*`, oraz przycisk
  na karcie czatu **„Z bara!"** (Brutal 2), którego cała mechanika to Odepchnięcie.
- **Aramis** dostał realne pokrycie: posiadanie Sztuczki domyślnie zaznacza Utrudnienie w RO
  celu przy Wytrąceniu. Ekonomia Akcji Bonusowej zostaje `manual` — moduł jej nie liczy.

**Przy okazji: przyciski `obalajaca` i `weapon-save-properties` nie wyświetlały się wcale.**
Oba wisiały na `renderChatMessageHTML`, które leci **przed** `ChatMessageDataModel#getHTML`,
a to nadpisuje całe `.message-content` przez `innerHTML`. Wstrzyknięcie znikało w tym samym
tiku. Poprawny hak to `dnd5e.renderChatMessage` — moduł znał tę pułapkę (komentarz
w `disease-effects.mjs`), ale te dwa pliki jej nie uwzględniały.

**Przerwany Długi odpoczynek** (`config/rest.mjs`): pole „Przerwany po (godz.)" w oknie
Długiego odpoczynku, podklasa `restTypes.long.dialogClass` zamiast dłubania w DOM. Wartość
wraca do `config` przez `mergeObject` w `BaseRestDialog`, a hak `dnd5e.longRest` zwraca `false`
— odpoczynek nigdy się nie liczy, zamiast liczyć się i być cofanym. ≥ 4 h uruchamia Krótki
odpoczynek, mniej daje wpis w czacie i nic więcej. Zegar świata zostaje nietknięty: żaden
z `restTypes` w tym świecie nie ma `advanceTime`, więc dnd5e i tak nie przesuwa czasu przy
odpoczynku. Pułapka przy rozszerzaniu: `BaseRestDialog._prepareContext` składa `formSections`
**zanim** wróci do podklasy, więc przy pustym `fields` trzeba najpierw dołożyć sekcję.

### v0.13.0 — Pochodzenia w komplecie (2026-08-23)

Pack `zdolnosci-pochodzenia` startował w v0.12.0 z jedną pozycją, bo tylko `Wychuchana spluwa`
miała kod. Teraz ma **wszystkie 36 zdolności z 12 Pochodzeń** (`config/pochodzenia-data.mjs`,
źródło: `Tabele/Pochodzenie.md`), a obok stanął drugi pack — **`pochodzenia`, 12 itemów typu
`background`**.

**Pochodzenie to `background`, nie własny typ.** Reguły dnd5e 2024 dają backgroundowi dokładnie
to, czego Neuroshima chce od Pochodzenia: podbicie Cech Bazowych i jedną zdolność z zamkniętej
listy. Slot jest na karcie, Advancement Manager go prowadzi, zdjęcie przedmiotu cofa premie —
wszystko natywne, zero linii kodu w module. Rozważana alternatywa (feat + Active Effect
+ własny panel) wymagałaby własnego UI i własnej obsługi cofania.

**Automatyzacja: 1 z 36, i tak jest napisane.** Pochodzenia dostały ten sam rejestr co Sztuczki
— pola `auto: [{what, where}]` i `manual`, badge w opisie przedmiotu, `game.neuroshima.pochodzenia.report()`.
Trzydzieści pięć wpisów mówi wprost „bez automatyki — efekt rozstrzyga MG przy stole", zamiast
udawać, że system je pilnuje. Sporo z nich to zwykłe biegłości i Ułatwienia — te dostaną
`Trait` advancement na przedmiocie zdolności, gdy przyjdzie na nie kolej; część (`Fart`,
`Telepata`, `Wierzę`) to rzeczy narracyjne, które automatyki nie dostaną nigdy.

**CSS bez przebudowy packa.** Badge'y Pochodzeń nie dostały własnych reguł — istniejące selektory
`.neuro-sztuczka-*` przyjęły aliasy `.neuro-pochodzenie-*` przecinkiem. Alternatywą było
przemianowanie klas na wspólną nazwę, ale to wymusiłoby przebudowę packa `sztuczki` (53 opisy
mają te klasy wpisane w HTML), a LevelDB jest single-writer — czyli zamknięcie gry przy każdej
kosmetycznej zmianie. Nagłówek sekcji w `styles/neuroshima.css` mówi teraz, że obsługuje oba.

**Premie cech: `AbilityScoreImprovement` z `fixed`, nie Active Effect.** Advancement zna górny
limit 20, sam się cofa przy zdejmowaniu Pochodzenia i pokazuje się w Advancement Managerze jako
krok tworzenia postaci. Active Effect na przedmiocie zrobiłby to samo liczbowo, ale byłby modyfikatorem
doklejonym do wyniku, nie zmianą Cechy Bazowej — a od Cech Bazowych zależy u nas m.in. wymaganie
wstępne klasy (`requirement.value`). `points: 0`, żeby gracz nie dostał do rozdania nic ponad
te dwa punkty (dnd5e domyślnie daje `points: 3` backgroundom w regułach 2024 — tu wyłączone).

**Pula zdolności: `allowDrops: true`, świadomie.** Spec na poz. 5 dobiera **drugą** zdolność
ze swojego Pochodzenia, a Sztuczka `Patriota` **kolejną**. Spec dostał własny `ItemChoice`
(`classes-data.mjs` miał stałą `POCHODZENIE` od v0.6.0, ale `buildClass` ją pomijał z komentarzem
„origins are out of scope this pass" — teraz nie jest), tyle że z pulą **wszystkich 36** zdolności:
dnd5e nie potrafi uzależnić puli advancementu od tego, jaki background nosi postać. `Patriota`
idzie przez zwykłe przeciągnięcie z kompendium. Alternatywą był hook filtrujący pulę po
`system.details.background` — odrzucone, bo to kod pilnujący czegoś, co MG i tak widzi na karcie.

**Slot na karcie był zarezerwowany od v0.9.0.** `config/srd-cleanup.mjs` ukrywa pigułkę
„Dodaj gatunek" (ras w Neuroshimie nie ma), ale „Dodaj Pochodzenie" zostawia — z komentarzem,
że czeka na origins. Teraz doczekała.

**Walidator: druga awaria tej samej klasy.** Wykrywanie zajętej bazy sprawdzało `err.code`,
a `classic-level` opakowuje błąd blokady — `code` to `LEVEL_DATABASE_NOT_OPEN`, a `LEVEL_LOCKED`
siedzi na `err.cause`. Zamiast czytelnego „zamknij FoundryVTT" leciał surowy stack trace.
Poprawione; `dev/packs/build-packs.mjs` miał to dobrze od początku.

**Migracja postaci wykonana — `migration/migrate-pochodzenia.mjs`.** 13 postaci dostało Pochodzenie
w slocie: 10 wywnioskowanych z ręcznie zrobionych feat'ów przeniesionych z Roll20 (`Fart` → Vegas,
`Doktor Quinn` → Teksas, …), 3 wylosowane k12, bo nie było czego wnioskować (Kier, Raynald, Victor).
Duplikaty feat'ów skasowane — na żadnej postaci nie został już ręczny odpowiednik pozycji z packa.

Kluczowe: **MG miał premie +1/+1 już wliczone w spisane Cechy Bazowe.** Nałożenie Pochodzenia
podwoiłoby je, więc migracja odejmuje premię tuż przed uruchomieniem Advancement Managera, a ten
dokłada ją z powrotem. Na karcie zero zmian (zweryfikowane co do punktu na wszystkich 13), ale +1/+1
siedzi teraz w `value` advancementu — czyli zdjęcie Pochodzenia je poprawnie cofnie. Manifest
cofania migracji: `dev/backup/pochodzenia-migracja-2026-08-23.json`.

Pominięte świadomie: 6 pustych szablonów po imporcie (jeden placeholder klasy, wszystkie cechy 10)
i 3 aktorów technicznych bez klasy (`Zbrojownia`, `TESTCHAR`, `TESTER`). Skrypt jest idempotentny —
przy ponownym uruchomieniu raportuje tylko pominięcia.

**Migracji nie da się napisać bez UI.** `AdvancementManager` trzyma `#forward` i `#complete` jako
pola prywatne, a `advancement.apply()` pisze przez `actor.updateSource()`, czyli do *klona* managera,
i dodatkowo czyta `configuration.fixed` wyłącznie przy `{ initial: true }`. Wywołane wprost nie
zmienia niczego, co przetrwa — pierwsze podejście do testów wyglądało na sukces, a nie zapisało nic.
Jedyne publiczne wejście to handler `data-action`, więc skrypt klika przyciski własnego managera.
Skutek uboczny tej samej zasady: **`actor.deleteEmbeddedDocuments("Item", …)` nie cofa advancementów** —
cofanie żyje w `Item5e#deleteDialog()`, czyli w ścieżce UI. Skrypt kasujący Pochodzenia hurtem
zostawiłby postacie z zawyżonymi cechami.

**`scripts/weapons/icons.js` skasowany.** Domknięcie sprawy otwartej 2026-08-21. Plik nie był
importowany przez nic od czasu usunięcia martwego `scripts/main.js`, a jego zadanie przejęły
dwa lepsze mechanizmy: hook `preCreateItem` w `config/weapons.mjs` (nazwa kanoniczna → ikona,
plus aliasy i fallback per typ broni) oraz pole `icon` przy każdej z 34 pozycji
w `config/ammo-data.mjs`. Rozmyte dopasowanie po słowach kluczowych, jedyne czego tam nie ma,
i tak było wadliwe: reguła `"bolt"` (karabin powtarzalny) stała przed regułą amunicji i zjadała
bełty do kuszy, klucz `"ar"` łapał *Barrett*, a hook nadpisywał ikony ustawione ręcznie przez MG.

### v0.12.0 — Koniec panelu prototypowego zdolności (2026-08-22)

Na górze zakładki „Szczegóły" każdej karty aktora siedział rozwijany panel
**„Prototyp: zdolności aktora / pionka"** — siedem zdolności wpływających na broń, każda
z parą list rozwijanych (aktor / pionek: *dziedzicz / włącz / wyłącz*). Powstał, zanim
w module istniały jakiekolwiek packi ze zdolnościami: skoro nie było czego posiadać,
zdolność trzeba było zadeklarować flagą.

Dziś każda z tych siedmiu ma realny przedmiot, więc panel dublował informację, którą i tak
widać na karcie — i mógł jej zaprzeczyć. Usunięty w całości: panel, obie warstwy flag
(`flags.<mod>.abilities` na aktorze i na pionku), settery, blok CSS i połowa
`mod.api.abilities`.

**Co zostało w `actors/abilities.mjs`** — sam most. `hasAbility(actor, KEY)` odpytuje teraz
wyłącznie przedmioty na karcie, a mapowanie deklarują same dane, nie resolver:

| Klucz | Realny przedmiot | Pack | Deklaracja |
|---|---|---|---|
| `jakDbaszTakMasz` | zdolność klasowa | `zdolnosci-klasowe` | `legacyAbilityKey` |
| `gradOlowiu`, `ruchomeGniazdoCkm`, `szturmowiec` | Sztuczka o tej samej nazwie | `sztuczki` | `legacyAbilityKeys` |
| `szybkaWymiana` + `szybkiePrzeladowanie` | Sztuczka `Szybkie palce` — obie naraz | `sztuczki` | `legacyAbilityKeys` |
| `wychuchanaSpluwa` | zdolność z Pochodzenia | `zdolnosci-pochodzenia` | `legacyAbilityKey` |

**Nowy pack `zdolnosci-pochodzenia`** (`config/pochodzenia-data.mjs`, 1 pozycja).
`Wychuchana spluwa` to zdolność z Pochodzenia (Federacja Appalachów, k6: 3–4), a Pochodzenia
jako całość czekają na własny przebieg. Pack startuje z tą jedną, bo tylko ona spoza klas
i Sztuczek jest realnie egzekwowana przez kod (`weapons/jams.mjs` — odporność wybranej broni
na zacięcia). Kształt wpisu jest taki sam jak u Sztuczek, więc dopisanie pozostałych 35
zdolności to uzupełnienie tablicy. *(Zrobione w v0.13.0 — patrz wyżej.)*

**Przy okazji**: cztery Sztuczki dostały niepuste `auto: [{what, where}]`, więc
`game.neuroshima.sztuczki.report()` przestaje je liczyć jako „bez automatyki", a badge
w opisie przedmiotu mówi prawdę.

**Utracona możliwość**: jawne *wyłączenie* zdolności, którą postać posiada (tri-state dawał
„Wyłącz" nadpisujące realny przedmiot, osobno per pionek). Nikt tego nie używał — w świecie
były 3 aktorzy z flagami, wszyscy testowi, i 0 flag na pionkach.

**Sprzątanie po stronie wywołań**: argument `{ tokenDocument }` przy `hasAbility()` był
resztką po nadpisaniach per pionek i nic już nie robił — usunięty z 12 wywołań w
`fire-modes.mjs` / `jams.mjs` / `magazine.mjs`, razem z trzema osieroconymi helperami
`_getItemToken()` / `_getActorToken()`.

**Walidator packów naprawiony przy okazji.** `dev/packs/validate-packs.mjs` nie ruszał się od
czasu, gdy pack `sztuczki` był pusty: `byId` budował się wyłącznie z zdolności klasowych i profesji,
więc **każde** UUID Sztuczki w puli klasy raportował jako `dangling`, a pule poziomów
„Zdolność z profesji / Sztuczka" mierzył wobec samych zdolności profesji (`pool 57, expected 4`).
Kilkaset fałszywych błędów, `exit 1` od v0.10.0 — czyli walidacja packów nie działała od trzech
wersji. Teraz liczy też Sztuczki i nowe Pochodzenia: `all checks passed`.

**Audyt trackera.** Skoro walidator zamarł w przeszłości, ten sam test przeszedł cały
`IMPLEMENTATION.md`. Pięć wpisów opisywało nieistniejący stan: *Compendia broń i pancerze*
i *Armor handling* stały jako `[ ]` mimo zamknięcia w v0.11.0, *PD thresholds* mimo v0.6.0,
*Pasywna Percepcja* jest natywna w dnd5e i nigdy nie wymagała kodu, a licznik automatyki
Sztuczek mówił 2/53 zamiast 6/53. Doszła też legenda znaczników — `[—]` oznacza teraz
**świadomą decyzję, że czegoś nie robimy**, wcześniej nieodróżnialną od zaległości
(sześć takich wpisów udawało `[ ]`).

### v0.11.0 — Broń i pancerze jako kompendia (2026-08-23)

Dwa ostatnie brakujące kompendia. Do tej pory broń istniała wyłącznie jako 75 itemów na
aktorze **Zbrojownia**, a pancerzy nie było w świecie w ogóle — sześć sztuk typu `equipment`
to były resztki SRD na demo-aktorach.

**Broń** (`config/weapons-data.mjs` → pack `bron`, 74 pozycje)

- Złożone z **dwóch** źródeł, bo żadne nie było kompletne: tabele
  (`BronPalna.md`, `BronBiala.md`, `BronMiotana.md`) dały wagi i ceny — na Zbrojowni 49/75
  pozycji miało `weight: 0`, a 28/75 `price: 0` — a Zbrojownia dała ikony i kalibry.
  Rozstrzygające są tabele; Zbrojownia służyła wyłącznie do kontroli krzyżowej.
- **Zbrojownia przestaje być źródłem prawdy, ale zostaje jako aktor.**
  `zbrojownia-sync.mjs` stoi na niej i działa bez zmian; `game.neuroshima.createWeapons(aktor)`
  zasiewa ją z tego samego pliku danych, co pack — dopisuje i aktualizuje po nazwie,
  **nigdy nie kasuje**, więc ręczne dopiski MG przeżywają ponowne zasianie.
- **Trybów ognia nie ma w danych.** Buduje je na żywo `weapons/fire-modes.mjs`
  z właściwości broni; zapisanie ich do packa zamroziłoby wynik i podwoiło aktywności
  po pierwszym przeliczeniu. `system.activities` w packu jest celowo puste.
- `WEAPON_ICON_MAP` w `config/weapons.mjs` nie jest już drugą listą 85 nazw do ręcznego
  utrzymania — wyprowadza się z `WEAPON_ICONS` plus aliasy nazw ze świata.
- Zestawy dozwolonych właściwości per kategoria były węźsze niż tabele: broń miotana
  nie miała `wmag` ani cech RO-przy-trafieniu, żadna broń palna nie miała `amm`,
  długa nie miała `dublet`. Poszerzone.
- **Zmiana zachowania w `weapons/ammo.mjs`:** flaga `fixedDamage` blokuje nadpisanie
  formuły obrażeń przez formułę kalibru. Bez tego wybór .12 Ga sprowadzał Pompę (4k4)
  i Dwurówkę (3k4) do wspólnych 2k4. Dotyczy 9 sztuk broni, które w tabelach mają
  własne kostki niezależne od naboju.

**Pancerze** (`config/armor-data.mjs` + `config/armor.mjs` + `actors/armor-rules.mjs` → pack `pancerze`, 17 pozycji)

- **Override `CONFIG.DND5E` bez zawężania schematu.** `equipmentTypes` w dnd5e 5.3 to
  **płaska kopia** `miscEquipmentTypes` + `armorTypes` robiona raz przy ładowaniu
  (`config.mjs:1657`) — mutowanie samych źródeł nie wystarcza, trzeba przebudować wszystkie trzy.
  Kluczy `light`/`medium`/`heavy`/`natural`/`shield` **nie usuwamy**, tylko zmieniamy etykiety:
  `equipment.mjs:150` liczy `isArmor` przez `type.value in CONFIG.DND5E.armorTypes`,
  więc usunięcie ich zabiłoby liczenie KP. Zawężenie jest bezpieczne, bo
  `equipment.mjs:66` używa `ItemTypeField` **bez `choices`** — sprawdzone na żywo:
  wszystkie 6 przedmiotów SRD na demo-aktorach dalej się ładują z poprawnym KP
  (ARCHITECTURE.md §2).
- `armorIds` i `shieldIds` wyczyszczone — SRD-owa lista „Leather/Chain Shirt/Plate" nie ma
  czego szukać w Neuroshimie.
- **Cztery reguły, których moduł nie miał:**
  - **Próg obrażeń** — hak `dnd5e.calculateDamage`. Natywne `attributes.hp.dt` odpada
    z dwóch powodów: jest zdefiniowane tylko dla NPC/pojazdów, nie dla postaci, i dotyczy
    **wszystkich** typów obrażeń, a neuroshimowy próg łapi tylko obrażenia kinetyczne.
    Sumuje cięte + kłute + obuchowe **po** odpornościach.
  - **Odporność kinetyczna** — zwykły Efekt Aktywny przedmiotu na `system.traits.dr.value`,
    żeby położyło się na karcie tam, gdzie gracz tego szuka.
  - **Kara za brak wyszkolenia** — Utrudnienie na `abilities.str|dex.check|save.roll.mode`
    w danych pochodnych (łapi też Umiejętności i Narzędzia, bo `#rollSkillTool` składa
    tryb Cechy z trybem Umiejętności) plus hak `dnd5e.preRollAttack` na Testy Ataku.
    Świadomie **nie** `postBuildAttackRollConfig` — ten odpala się wyłącznie przez okno
    dialogowe, więc makro z `configure:false` przepuściłoby karę.
  - **Kara prędkości za zbyt niską SIŁĘ** — −4,5 m. Pole `system.strength` istnieje
    w schemacie dnd5e 5.3, ale system nic z nim nie robi.
- **Naprawiony martwy `stealthDisadvantage`.** dnd5e ma na sztywno wpisane
  `skills.ste.roll.mode`, a `config/skills.mjs` dawno przemianował Skradanie się na `skr` —
  natywna reguła pisała więc do pola, którego nie ma w `CONFIG.DND5E.skills` i którego nic
  nie czyta. W świecie **żadna** zbroja nigdy nie dała Utrudnienia do Skradania.
  Przepięte na `skr`.
- **Konsekwencja dla Cichego kroku** (`actors/cichy-krok.mjs`): klauzula „nie otrzymujesz
  Utrudnienia do Skradania się za noszenie pancerza" miała dotąd puste pole do działania.
  Teraz jest realizowana przez `registerStealthExemption()` w danych pochodnych, a nie
  w haku rzutu — `dnd5e.postBuildSkillRollConfig` odpala się wyłącznie przez okno dialogowe,
  więc anulowanie zrobione tam przeciekałoby przy każdym rzucie z pominięciem dialogu.
- **Czego świadomie nie automatyzujemy** (§5 — reguła wypisywana graczowi, nie milcząca):
  szczelność i zapas tlenu, „Skradanie niemożliwe" w pancerzach wspomaganych
  (moduł nakłada tylko Utrudnienie, resztę rozstrzyga MG), Krytyczna ochrona hełmu,
  trzy akcje tarczy, wytrzymałość pancerzy, sen w pancerzu, pływanie, czas zakładania
  i zdejmowania oraz mnożniki ceny pancerza dla zwierząt. Wszystko ląduje w polu `manual`,
  jest drukowane w opisie przedmiotu, wyskakuje jako ostrzeżenie przy zakładaniu
  i da się zebrać przez `game.neuroshima.pancerze.report()`.
- **Ikony pancerzy to na razie ścieżki bez plików** (`icons/armor/<id>.svg`) — przepuszczenie
  ich przez `dev/icons/process_grid_N.py` jest odsunięte na osobne zadanie.

**Znane rozjazdy do decyzji MG** — nazewnictwo w świecie vs tabele: `Bejsbol` i `Rurka`
to w tabelach jedna pozycja `Bejsbol/Rurka`; `Trzydziestka` → `Trzydziestka ósemka`;
`AK` → `AK (Kałach)`; obie kusze mają w tabeli dłuższe nazwy. Aliasy w
`WEAPON_NAME_ALIASES` pilnują, żeby `createWeapons()` nie zrobiło duplikatów, ale samą
zmianę nazw na istniejących itemach zostawiam MG. Osobno: **Oszczep** jest w tabeli bronią
białą z właściwością „rzucana", a w świecie ma typ `miotana`.

### v0.10.0 — Chemia, Sztuczki i trzy nowe kompendia (2026-08-23)

**Chemia, leki i narkotyki** (`config/chemia-data.mjs` + `items/chemia.mjs`)

- 35 pozycji z `ChemiaIDrugi.md` w jednym pliku danych: leki przewlekłe, bojowe, popromienne,
  antybiotyki, narkotyki, używki i materiały pirotechniczne. Zastępuje `medicine-data.mjs` (12 pozycji,
  skasowany). Jedno źródło prawdy dla kompendium `lekarstwa`, panelu zdrowia i runtime'u.
- Każda pozycja to `consumable` typu `lekarstwo` z podtypem, `uses` + `autoDestroy`, aktywnością
  „Zażyj" i item-level Active Effects — dokładnie tak, jak SRD robi mikstury i trucizny.
- **Efekty odroczone bez hooka od wygaśnięcia.** dnd5e 5.3 samo w sobie nie ma czegoś takiego
  jak „zrób coś, gdy ten efekt się skończy" (`grep expir` po `module/` daje zero trafień) — ⚠️
  ale to zły katalog: Foundry v13+ ma taki mechanizm w **rdzeniu** (`ActiveEffectRegistry`,
  patrz `podpalenie.mjs` i DEV_GUIDE.md §10e). Nie zmienia to wniosku poniżej — rejestr rdzenia
  domyślnie tylko oznacza `duration.expired = true`, nie odpala żadnej naszej logiki — więc
  „po zejściu z Anestixu" nadal jest złożone z czterech kawałków, z których każdy sam w sobie
  jest natywny: (1) prawdziwe `duration` na AE, żeby HUD odliczał; (2) rekord w
  `flags.<mod>.chemiaPending`; (3) obserwator `updateWorldTime` — uzasadniony tym, że
  `Combat#nextRound` przesuwa czas świata, więc walka rozlicza się sama; (4) przycisk
  **Rozlicz teraz** na karcie czatu, na wypadek gdy czas nie idzie. Przetestowane na żywo:
  Anestix rozlicza się i przez upływ czasu, i przyciskiem.
- **Painkiller** — kara skalowana dawką: jeden efekt przebudowywany przy każdej tabletce
  (nigdy stos efektów), −1 do testów MDR za dawkę, `unconscious` gdy liczba dawek przekroczy
  wartość Mądrości, kasowane na odpoczynku. Zweryfikowane na 9 dawkach przy MDR 8.
- **Limity dobowe** (Medpak 2/dobę, AR-35 1/dobę) na fladze `chemiaDoses = {klucz: {day, count}}`
  spiętej ze światowym licznikiem `dayCounter`, tym samym, co obsługuje Zachód słońca.
- **Przedawkowanie AR-35** — rzut k100 vs 75% jest zautomatyzowany, ale *uśmiercenie postaci
  nie*: przy porażce karta pokazuje przycisk **Potwierdź śmierć** dla MG. Automat, który sam
  zabija BG, to nie jest automat, którego się chce.
- **Szał bojowy** — osobny AE ze stanem, RO Mądrość ST 20 **na końcu tury** przez
  `combatTurnChange` (nie `updateCombat`: tam `combat.combatant` jest już przesunięty i rzut
  spadłby na następną postać), a po ustaniu szału `incapacitated` + Wyczerpanie.
- **Wyczerpanie z własnym kolorem**: nowe źródło `deadline` w `config/exhaustion.mjs`
  (czerwony pik), tak jak `choroba` dostała swój w v0.9.6.
- **Zasada domowa: mechanika, która działa po cichu, to błąd.** Wszystko, czego moduł nie
  egzekwuje, siedzi w polu `mech.manual` i ląduje na karcie czatu pod nagłówkiem
  „Nie automatyzujemy" — np. przymus atakowania w szale albo regeneracja Deadline'u poza walką
  (10 minut to 100 tur, tury istnieją tylko w inicjatywie).
- Podwójne karty rozwiązane markerem `neuroSilent` w konfiguracji użycia aktywności
  (przetrwa `deepClone` w `_prepareUsageConfig`), a nie ślepym wyciszeniem — lek na chorobę
  przewlekły wzięty wprost z ekwipunku dalej dostaje własną kartę.

**Sztuczki** (`config/sztuczki-data.mjs`, kompendium `sztuczki`)

- 53 Sztuczki przepisane z `Tabele/Sztuczki.md`, w 9 kategoriach, wpięte w pulę `ItemChoice`
  po obu stronach (klasy i profesje). Pack przestał być pusty.
- **Rejestr pokrycia**: każdy wpis deklaruje `auto: [{co, gdzie}]` i opcjonalne `manual`.
  Z tego wychodzi status `auto`/`partial`/`none`, kolorowa plakietka w opisie przedmiotu
  i raport `game.neuroshima.sztuczki.report()`. Dziś: 1 auto, 1 partial, 51 bez mechaniki —
  i to jest widoczne, zamiast udawać, że działa. Bonusy do cech („+1 ZRC lub MDR”) **nie**
  liczą się jako automatyzacja.

**Nowe kompendia**

- `amunicja` (20, z `ammo-data.mjs`), `granaty` (12, z `GRENADE_TYPES`),
  `narzedzia` (22, z `toolkits-data.mjs` — każde z aktywnościami typu `check` per zastosowanie).
  Wszystkie budowane z tych samych plików danych, których używa runtime.
- Granaty zostają typem `ammo`, żeby `grenade-inventory.mjs` dalej je znajdował.
- Brakujące kompendia (**broń**, **pancerze**) mają teraz jawne TODO w `build-packs.mjs`
  z opisem, czego brakuje: nowych `weapons-data.mjs` / `armor-data.mjs` z `podrecznik.md`.

**Poprawki**

- **Kompendium `lekarstwa` było puste.** Winne było gołe `*.log` w `.gitignore`, które łapało
  WAL LevelDB. Wzorzec zawężony do `logs/*.log`. W repo wendorującym LevelDB gołe `*.log`
  nigdy nie jest bezpieczne.
- **Item-level Active Effects nie trafiały do packa.** `effects` to pole *hierarchiczne*
  (`EmbeddedCollectionField.hierarchical === true`), więc Foundry trzyma je pod własnym
  prefiksem klucza — `!items.effects!<itemId>.<effectId>` — a w samym przedmiocie zostają
  tylko identyfikatory. Wpisana inline tablica `effects` czyta się z powrotem jako pusta,
  po cichu. `writePack` rozbija je tak samo, jak `writeActorPack` rozbija `!actors.items!`.
- `dnd5e.preUseActivity` przekazuje **cztery** argumenty (`activity, usageConfig, dialogConfig,
  messageConfig`). Uchwyt chemii deklarował trzy i wyciszał kartę na złym obiekcie.
- Panel Surowców nie wypisuje już stosów o zerowej ilości — „masz 0 kg nitrogliceryny" to nie
  jest informacja. Gdy nic nie zostało, panel znika w całości.

**Porządki**

- Skasowane trzy martwe pliki: `add-weights.mjs` (jednorazowa migracja wag amunicji, dawno
  zastosowana), `main.mjs` w katalogu głównym (pusty, `module.json` ładuje `scripts/main.mjs`)
  oraz `scripts/combat/forsowanie.mjs` (zastąpiony przez `rerolls.mjs`, nieimportowany od dawna
  i oznaczony jako DEPRECATED w tabeli plików).
- `ARCHITECTURE.md` dostał dwa brakujące niezmienniki: „packi to artefakty builda" (z pułapką
  pól hierarchicznych) i „automatyzacja jest deklarowana, nigdy cicha".
- TODO na brakujące kompendia w `build-packs.mjs` przepisane z rozpoznaniem w ręku — z liczbami,
  ścieżkami do tabel źródłowych i wskazaniem, czego naprawdę brakuje (patrz
  `HANDOFF_bron_pancerze.md`).

### v0.9.6 — Przegląd wszystkich chorób (2026-08-22)

**Gorszy stan nie może być łagodniejszy od poprzedniego.** W danym momencie aktywny jest
tylko jeden Active Effect na chorobę, więc każdy stan opisuje **sumę**, a nie przyrost.
Podręcznik tak nie pisze — wymienia nowy objaw i milczy o poprzednich, co czytane
dosłownie leczyło ból pleców w chwili, gdy zaczynał się krwotok. Brakujące kary są teraz
wypisane wprost w każdym stanie:

| Choroba | Stan | Było | Jest |
|---|---|---|---|
| Szaleństwo bostońskie | 2 | **żadnych kar** — najgorszy stan łagodniejszy niż średni | Utrudnienie do Testu Intelektu i Charyzmy |
| Osteoporoza | 2 | tylko pół szybkości | + Test/RO Siły, Ataki Siłą |
| Paranoja | 2 | tylko `frightened` | + kary Intelektu/Roztropności i Wpływania ze stanu 1 |
| Syndrom Thurmana | 2 | tylko Intelekt = 2 | + Test Charyzmy |
| Niewydolność krążenia | 2 | same Testy Cech | + wszystkie RO i Ataki („wszystkie Testy”) |
| Zaburzenia błędnika | 1 | gubił warunek pasażera | warunek wrócił |
| Zaburzenia błędnika | 2 | same Testy Cech | + wszystkie RO i Ataki |

Utrata *premii* przy pogorszeniu (Ułatwienie Paranoi, Ułatwienie w Zastraszaniu przy
Szaleństwie) nie jest złamaniem tej zasady — to właśnie choroba postępuje.

**Syndrom Draculi parzy światłem.** `tick` miał typ `bludgeoning`; poparzenia słoneczne
zadają teraz obrażenia typu `light` („Od światła”), który i tak był już w konfiguracji.

**Choroby nabyte wreszcie coś robią.** `saveDC` przy chorobie popromiennej i szczurzej
gorączce było martwą daną — nie czytał go żaden kod, a Zachód słońca pomijał te wpisy,
bo nie mają drabinki stanów. Zastąpiło je `dailySave: { dc, success }` i Zachód słońca
rzuca za nie RO na Kondycję:

- **zdane** — szczurza gorączka mija; choroba popromienna przechodzi w losową chorobę
  przewlekłą (k8), zachowując to samo `id` wpisu, żeby wiersz na karcie nie skakał;
- **oblane** — poziom Wyczerpania ze źródła **Choroba** (nowy klucz, fioletowy pips)
  i utrata korzyści z odpoczynku na następny dzień.

**Odpoczynek naprawdę nie działa.** Flaga `noRestDay` trzyma numer dnia, a haki
`dnd5e.preShortRest` / `dnd5e.preLongRest` anulują odpoczynek z komunikatem. dnd5e nie
ma trybu „odpoczynek, który nic nie leczy”, a odpoczynek cicho nic nie robiący byłby
gorszy niż taki, który mówi dlaczego. Flaga starzeje się sama — licznik dni idzie tylko
do przodu.

**Świadomie bez automatyki:** choroba zakaźna (RO to test zarażenia od kogoś innego)
i Death Breath (jednorazowa przemiana w zombie). Oba mają kadencję, której system nie
widzi; `saveNote` zostaje jako proza na panelu, żeby było widać, że to robota MG.

### v0.9.5 — Jedno wejście do wszystkich torów (2026-08-22)

`game.neuroshima.conditions.set(actor, "zranienie", n)` **nie robiło nic** — `setLevel`
sięgało wyłącznie do magazynu flagowego `levelled-conditions.mjs`, a Zranienie ma swój
własny w `combat/zranienie.mjs`. Zwracało 0, co przy stanie 0 wygląda dokładnie jak
sukces. Kosztowało to osierocony Efekt „Zranienie: Krytyczny" na Piekarzu przy
Szybkości 3 m i poziomie rany 0.

- `get`/`set`/`adjust` idą teraz przez rejestr `HUD_CYCLE`, czyli przez writer
  właściciela toru — ta sama ścieżka co klik w HUD i klik w pips. Efekt, czat i VFX
  odpalają się tak samo bez względu na to, skąd przyszło wywołanie.
- **Nieznane id rzuca wyjątkiem** z listą dostępnych. Cicha zerowa odpowiedź była tu
  gorsza niż błąd, bo nie da się jej odróżnić od stanu czystego.
- Nowe `C.tracks()` zwraca cały rejestr — to, z czego panel Stan i tak już korzystał
  przez `getLevelledRegistry()`.
- Flagowe `getLevel`/`setLevel`/`adjustLevel` przestały być eksportowane: to magazyn
  dwóch konkretnych stanów, nie API ogólne. Granica jest teraz widoczna w kodzie.
- `LevelledTrack` jako typedef; `registerHudLevelled` i `getLevelledRegistry` na niego
  wskazują, więc `summary` przestało ginąć w opisach.

Dokumentacja: `DEV_GUIDE.md` §10a.

Pliki: `scripts/actors/levelled-conditions.mjs`, `scripts/main.mjs`.

### v0.9.4 — Choroba mówi, kiedy zadziałała (2026-08-22)

Utrudnienie z Efektu Aktywnego jest przy stole niewidzialne: okienko rzutu wstaje już
ustawione i nikt nie pamięta dlaczego. Ułatwienie oczywiście pamiętają wszyscy.

- Pod każdym k20, który choroba nagięła, pojawia się tag z jej nazwą i kierunkiem
  (`Szaleństwo bostońskie: Utrudnienie`). Widzą go wszyscy, nie tylko MG — to gracz
  potrzebuje przypomnienia.
- Atrybucja czyta klucze `roll.mode` Efektów, więc działa dla Testów Umiejętności, Cech
  i RO bez osobnej tabeli. Ataki korzystają z `neuroDiseasePenalty` zapisanego już wcześniej
  przez `_onPostBuildAttackRollConfig` — flaga, która do tej pory nie miała odbiorcy.
- Choroba dająca do tego samego rzutu i Utrudnienie, i Ułatwienie sumuje się do zera
  i nie dostaje tagu, bo faktycznie niczego nie zmieniła.
- Wpisy chorób i fobii w panelu Stan dostały ten sam tooltip co pipsy: pogrubiony
  nagłówek `Nazwa 1/3 — Przewlekły` i tekst etapu rozbity na punkty. Fobia dokłada
  licznik zdanych RO.

Pliki: `scripts/actors/disease-effects.mjs`, `scripts/actors/health-panel.mjs`,
`styles/neuroshima.css`.

### v0.9.3 — Tooltipy pipsów liczą sumę kar (2026-08-22)

Tor wypełnia się ciągle od lewej, więc pips *n* nigdy nie znaczy „ten jeden poziom” — znaczy
„tyle, ile masz, stojąc na *n*”. Tooltipy mówią to wprost, jak wpisy chorób.

- `registerHudLevelled` przyjmuje teraz opcjonalne `summary(level) → { title?, lines[] }`.
  Właściciel toru zna swoje kary, panel Stan tylko je wyświetla — ta sama inwersja zależności
  co przy `get`/`set`.
- **Upojenie** (kumulatywne) zwraca wiersze 1..*n* z `UPOJENIE_LEVELS`, verbatim z podręcznika.
- **Zranienie** zwraca kary z `ZRANIENIE_LEVELS` plus nazwę stopnia w nagłówku
  (`Zranienie 2/4 — Znaczny`). `_buildZranieniDescription()` korzysta teraz z tego samego
  źródła, więc opis w czacie i tooltip nie mogą się rozjechać.
- **Wyczerpanie** liczy arytmetycznie z `CONFIG.DND5E.conditionTypes.exhaustion.reduction`
  (−2/poziom do k20, −1,5 m Szybkości), więc zmiana nadpisania w `config/exhaustion.mjs`
  automatycznie przechodzi do tooltipów. Na 6/6 dochodzi „Śmierć”.
- **Skażenie** świadomie bez `summary` — jego poziomy to pasma ST, nie kary. Generyczna
  implementacja daje pustą listę sama z siebie (wiersze `SKAZENIE_LEVELS` nie mają `text`),
  więc nie ma tu żadnego wyjątku do utrzymania.
- Tooltipy przeszły z `data-tooltip` na `data-tooltip-html` + `data-tooltip-class`, bo lista
  wypunktowana nie mieści się w zwykłym tekście.

Pliki: `scripts/actors/levelled-conditions.mjs`, `scripts/actors/sheet-shell.mjs`,
`scripts/combat/zranienie.mjs`, `styles/neuroshima.css`.

### v0.9.2 — Panel Stan jako jedyne miejsce na stan (2026-08-22)

Sprzątanie po v0.9.1: skoro panel Stan istnieje, wszystko inne rozsypane po arkuszu jest
dublem. Górna część paska bocznego wraca do dnd5e.

- Pasek skrótu `WY n/6` / `ZR n/4` spod punktów wytrzymałości **usunięty** — powtarzał to,
  co panel mówi dokładniej dwa cale niżej (`_buildGlance` skasowane).
- Odczyt `WY n/6` z nagłówka panelu **usunięty** — pipsy już to pokazują.
- Listwa aktywnych chorób/fobii przeniesiona z `.sidebar .stats` na dół panelu Stan, pod
  przycisk Skażenia. `health-panel.mjs` eksportuje teraz `buildHealthStrip()`, a `_injectStrip()`
  zniknęło — panel Stan składa ją sam. Osobna stylistyka (kursywa, listwa z lewej, tło),
  żeby czytała się jako raport, nie kontrolka; rozmiar pisma bez zmian (9 px).
- Nagłówek `♥ STAN` przeniesiony na środek górnej krawędzi ramki, w stylu `legend` — panel
  i nagłówek dzielą `--neuro-stan-bg`, więc tło przykrywa obramowanie bez dobierania koloru
  do tła arkusza. Zwolniony cały wiersz wysokości panelu.

Pliki: `scripts/actors/sheet-shell.mjs`, `scripts/actors/health-panel.mjs`, `styles/neuroshima.css`.

### v0.9.1 — Skażenie jako rzut, Wyczerpanie ze źródłem (2026-08-22)

Rewizja panelu Stan po pierwszym kontakcie z nim. Skażenie było w nim czwartym torem pipsów,
ale jego cztery poziomy to **pasma natężenia** — ST godzinowego RO na Kondycję, cecha miejsca,
nie postaci. Kliknięcie trzeciego pipsa nic nie robiło i nic nie znaczyło, a prawdziwy licznik
(oblane RO, trzy do choroby popromiennej) był w ogóle niewidoczny. Przy okazji wyszły dwa błędy.

- **Skażenie przestaje być torem.** Rząd `neuro-stan-rad`: etykieta jest przyciskiem
  (`☢ SKAŻENIE`, taśma ostrzegawcza w tle), a obok trzy nieklikalne znaczniki = oblane rzuty.
  Kliknięcie otwiera `promptRadiationSave()` — MG wybiera pasmo (`Niski ST 10` … `Zabójczy ST 25`),
  leci RO na Kondycję, `seqScrollText` pokazuje `ODPORNY` albo `+1 WYCZERPANIE`.
  **ST jest podawany per rzut** — zapisany poziom `skazenie` nie jest już przez to dotykany
  (nadal żyje: karmi HUD tokena i ikonę stanu, ale nie udaje toru na arkuszu).
- **Poprawka: trzecia porażka nagradzała chorobę w kółko.** Warunek `failures >= 3` nigdy nie
  zerował licznika, więc przy 4., 5., 6. porażce znów ogłaszał chorobę popromienną. Teraz choroba
  jest przyznawana raz (ze sprawdzeniem `getChoroby`), a licznik wraca do zera.
- **Poprawka: martwy hook tooltipów Wyczerpania.** `config/exhaustion.mjs` dopisywał źródła do
  tooltipów **natywnych** pipsów — tych, które §1.15 ukryło CSS-em. Funkcja `onRenderActorSheet`
  i jej rejestracja usunięte; źródła prezentuje teraz panel Stan.
- **Wyczerpanie niesie źródło.** `EXHAUSTION_SOURCES` dostało pole `color`; panel maluje nim pipsy,
  więc rzut oka na tor mówi, *na co* postać cierpi, a nie tylko ile tego ma.
- Suma Wyczerpania przeniesiona do nagłówka panelu; kolumna `n/max` z rzędów zniknęła.

Pliki: `scripts/actors/sheet-shell.mjs`, `scripts/actors/levelled-conditions.mjs`,
`scripts/config/exhaustion.mjs`, `styles/neuroshima.css`.

### v0.9.0 — Własna powłoka arkusza (2026-08-22)

Domknięcie §1.15. Do tej pory arkusz był stockowym `dnd5e` z piętnastoma wstrzykiwaczami
doklejającymi treść po renderze — działało, ale nikt nie kontrolował samej ramy: zakładka czarów
zostawała, Zranienie i Wyczerpanie siedziały w dwóch osobnych rogach paska bocznego (etykieta
`WYCZERPANIE` opisywała w praktyce pipsy Zranienia poniżej), a cztery panele zasobów tłoczyły się
na dole Ekwipunku. Ten wpis dokłada cienką podklasę, która przejmuje `PARTS` i `TABS`, i nic więcej
— **wariant (C) Hybryda** z `PLAN_sheet_shell.md` §2. Cała treść nadal powstaje z hooków `render*`,
więc żaden z piętnastu istniejących wstrzykiwaczy nie wymagał zmiany.

- **`actors/sheet-shell.mjs`** (nowy) — `NeuroshimaCharacterSheet` / `NeuroshimaNPCSheet` nad
  klasami zarejestrowanymi aktualnie przez system (czytane z `CONFIG.Actor.sheetClasses`, nie
  z globala `dnd5e`). `PARTS` kopiowane klucz po kluczu, nie przepisywane — część dodana przez
  przyszłą aktualizację dnd5e przeżyje. Rejestracja w `ready`: `registerSheet` kolejkuje wszystko
  zgłoszone przed `game.ready`, a dnd5e rejestruje własne arkusze w `init`, więc w `setup` rejestr
  jest jeszcze pusty i klasa bazowa nie istnieje.
- **Zakładka Zasoby** (`templates/tab-zasoby.hbs`) — amunicja, magazynki, ładunki wybuchowe
  i surowce przenoszone po renderze z Ekwipunku do własnej zakładki. Ekwipunek wraca do bycia
  listą przedmiotów.
- **Panel Stan** — Zranienie, Wyczerpanie, Upojenie i Skażenie w jednej karcie paska bocznego,
  na karcie postaci i BN. Poziomy przez `getLevelledRegistry()` (nowy eksport
  `actors/levelled-conditions.mjs`), więc panel nie zna mechaniki żadnego toru. Natywne pipsy
  Wyczerpania rozbite 3+3 wokół odznaki KP ukryte; zapis idzie w `system.attributes.exhaustion`,
  czyli przez ten sam guard `preUpdateActor` co natywny klik.
- **Skrót `ZR`/`WY`** pod punktami wytrzymałości — stan czyta się razem z PW, nie po scrollu.
- **Fantasy UI na kartach BN** — reguły ukrywające czary były do tej pory scope'owane
  `.dnd5e2.character`, więc wszystkie 69 BN-ów miało w pełni widoczną zakładkę czarów, sloty
  i koncentrację. Przepięte na `.dnd5e2.actor`; sama zakładka wypada już z `PARTS`.
- **Sprzątanie**: usunięty stary wstrzykiwacz Zranienia z `combat/zranienie.mjs` (2 hooki
  i 6 funkcji budujących inline'owe style) — panel Stan go zastępuje. Naprawiony `wrapper` bez
  `className` w `actors/magazine-inventory.mjs`, przez który kotwica `.neuro-magazine-wrapper`
  w `actors/surowce-inventory.mjs` była martwa od początku.

### v0.8.0 — Bestiariusz, Cichy krok, porządki repo (2026-08-21)

Skonsolidowana dostawa dwóch tygodni pracy, która nigdy nie dostała changelogu ani bumpa
`module.json` (był zamrożony na 0.2.0 od dawna przed tym wpisem — patrz notatka o porządkach
niżej). Zakres realny, nie w kolejności chronologicznej co do godziny.

- **Bestiariusz** (51 istot, kompendium `neuroshima.bestiariusz`) — pełny pipeline
  `Podrecznik/Bestiariusz/` → `dev/bestiary/` → `bestiary-data.mjs` → pack. 89/261 zdolności
  zautomatyzowane, doktryna MG-w-pętli (`crit-riders.mjs` czeka na klik, `pack-tactics.mjs`
  stosuje się sam). Nowe statystyki, których dnd5e nie ma: SP≠PB (`sp.mjs`), próg
  obrażeń/awarii maszyn (`bestiary-thresholds.mjs`), 5 kategorii typów istot
  (`creature-types.mjs`), Termowizja jako `DetectionMode` (`detection-termowizja.mjs`).
  Żetony top-down: 21/51 alias, 30/51 placeholder. Szczegóły: nowa podsekcja „Bestiariusz"
  pod Phase 3 w tym pliku, oraz `DEV_GUIDE.md` §11.
- **Cichy krok** (`actors/cichy-krok.mjs`, Zwiadowca poz. 3) — pierwsza z 133 zdolności
  klasowych/profesji z realną mechaniką zamiast samego tekstu. Patrz Phase 3 wyżej.
- **Porządki repo (2026-08-21)**: 314 zmienionych plików (299 nigdy niezacommitowanych — cały
  ten wpis siedział tylko w working tree) rozdzielone na commity per warstwa. Naprawione przy
  okazji: zduplikowane nagłówki §8/§9 w `DEV_GUIDE.md`, martwy `scripts/main.js` (duplikat
  entry pointu — jedyny prawdziwy jest `scripts/main.mjs` z `module.json`), dwa martwe stany w
  tym pliku (Upojenie i Skażenie oznaczone `[ ]` mimo że gotowe od §1.5b), stary wpis
  „Enemy sheets + bestiary imports" `[ ]` mimo gotowej warstwy Bestiariusza, opis
  nigdy-nieprzyjętego build pipeline'u (Vite/TS/ESLint) w `DEV_GUIDE.md` §4/§6 zastąpiony
  opisem realnego stanu (NO BUILD). `module.json` `version` doszlusowany do tego wpisu.

### v0.7.1 — Egzekwowanie stanów chorób, Krwawienie, Spadanie (2026-08-02)

Domknięcie luki z v0.7.0 („stany chorób nie nakładają efektów"). **22 z 24 stanów** ma teraz
egzekwowaną część mechaniczną; reszta jest jawnie oznaczona na karcie jako „Poza automatyką".

- **`disease-effects.mjs`** (dane + egzekwowanie): mechanika trzymana osobno od cytatu
  z podręcznika, bo to osobna klasa decyzji. Active Effects są **widoczne** w zakładce Efekty —
  gracz z Utrudnieniem ma gdzie pokazać powód. Moduł rusza wyłącznie własne efekty.
- **Odkrycie, które zdecydowało o kształcie tabeli**: rzut umiejętności w dnd5e 5.3 łączy
  `abilities.<x>.check.roll.mode` z `skills.<id>.roll.mode`, więc „Utrudnienie w Testach Cech
  opartych na Charyzmie" to jedna zmiana obejmująca też testy CHA-umiejętności — dokładnie tak,
  jak Neuroshima rozumie „Test Cechy".
- **Ataki**: `postBuildAttackRollConfig` z zakresem per cecha. Pułapka kolejności: `applyKeybindings`
  rozwiązuje `options.disadvantage` **przed** hookiem, więc ustawianie booleana jest no-opem —
  kod pisze `advantageMode`, a Ułatwienie znosi się do normalnego zamiast zniknąć.
- **Przełączniki sytuacyjne**: „w świetle dziennym" / „jako pasażer pojazdu" jako chip na wierszu
  choroby; Draculi dokłada przycisk ekspozycji 1k4/1k6 na minutę.
- **Szał**: przycisk pod nieudanym rzutem, GM-only, k100 dopiero po kliknięciu. Zasada domowa —
  każdy nieudany k20 poza RO (dosłowne „każda porażka" z krytycznego odpalałoby prompt co rundę).
- **Krwawienie (Hemofilia)**: pełna pętla — wyzwalacz na obrażeniach ciętych/kłutych czytany
  z `dnd5e.calculateDamage` (`preApplyDamage` dostaje już tylko sumę, bez typów), RO ST 10 na koniec
  swojej tury, 1k4 przy porażce, i trzy drogi wyjścia z RAW: lek, Medycyna ST 15 z narzędziami
  małego medyka, albo trzy zdane RO pod rząd.
- **Spadanie**: dnd5e ma tylko ikonę statusu `falling` i zero mechaniki, więc zagrożenie
  zaimplementowane wg RAW (1k6 za 1,5 m, Powalenie, Reakcja Atletyka/Akrobatyka ST 10 przy upadku
  do cieczy). Mnożnik Osteoporozy ×2/×4 czytany z tabeli efektów; mnożniki nie kumulują się.
- **Walidacja live**: wszystkie 22 stany przebadane na aktorze testowym (wartości cech, Szybkość,
  widzenie w ciemności, stany, odporności, tryby rzutów), 6 scenariuszy Utrudnienia do ataków,
  7 przypadków bramkowania Szału, pełna pętla krwawienia z dwiema drogami zatrzymania,
  ×1/×2/×4 dla Spadania. Zero błędów w konsoli; aktor testowy i 39 wiadomości posprzątane.

### v0.7.0 — Choroby, Fobie, Lekarstwa, Fuks na karcie (2026-08-01)

- **Choroby i Fobie** (`health-panel.mjs`, `diseases-data.mjs`, `phobias-data.mjs`): panel na
  zakładce Biografia + pasek statusu w sidebarze. Postać może mieć dowolnie wiele chorób i fobii;
  pusty blok kosztuje jedną linię, każdy wpis jeden wiersz, kontrolki nie powtarzają się per wpis.
  Wybór z tabeli k8 prefilluje tekst RAW, ale każde pole zostaje edytowalne, a wpis „własna…"
  pozwala napisać schorzenie od zera (z własną drabinką stanów).
- **Lekarstwa jako Używki** (`medicine-data.mjs`, kompendium `lekarstwa`): 12 leków jako
  `consumable` z aktywnością „Zażyj dawkę". Przycisk na karcie zużywa dawkę **natywną ścieżką
  aktywności**, więc lek działa identycznie z panelu i z listy Używek. Stary loot (`Wapniak (20)`)
  nadal działa dzięki fallbackowi na `quantity` — nie było potrzeby migrować ekwipunku.
  Karta czatu opisuje, jak postać *widocznie* bierze leki (losowa linia per lek).
- **Zachód słońca**: przycisk MG wykonuje RO na Kondycję ST 10 dla każdego, kto nie wziął dawki
  (nat 20 → powrót do przewlekłego, nat 1 → dwa stany w dół) i przesuwa licznik dnia.
  Świadomie oparte o własny licznik, nie o `game.time.worldTime` — czas świata przy tym stole stoi.
- **Fuks** (`fuks-pips.mjs`): natywna gwiazdka Inspiration w nagłówku była binarna i nie była
  podpięta pod nic — realny zasób 0–3 od zawsze żył w `flags.<mod>.fuksy` i tam sięgał przycisk
  przerzutu. Gwiazdka usunięta, w jej miejsce trzy klikalne koniczyny zgodne z RAW.
- **Migracja 11 postaci** (`migrate-health.mjs`): choroby/fobie/Fuksy/Zranienie ściągnięte
  z pól `biography` / `bond` / `ideal` / `flaw` do flag. Plan to jawna tabela per aktor, nie regex.
  Reptiliofobia Carsona (spoza tabeli) przelosowana na Pirofobię (k8 = 6), przełamania wyrównane
  do RAW. Pięć zestawów narzędzi udających loot zamienionych na realne przedmioty `tool`.
  Homebrew (tabela k20 „Lekarz i Farmaceuta" Raynalda) zachowany w notatkach choroby.
### v0.6.0 — Warstwa Klas: 6 klas, 18 profesji, 133 zdolności, kompendia, pasek skrótów (2026-07-31)
Plan: `PLAN_classes.md`. Zastępuje w całości klasy dnd5e (nie ma klerykа).

- **Ekstrakcja z podręcznika** (`dev/classes/`): 76 zdolności klasowych + 61 z profesji wyciągniętych
  z `Podrecznik/source.txt` wraz z tagami akcji `[A]/[B]/[R]`, odmyślnikowane, zweryfikowane
  względem listy nazw (0 niedopasowań). Pipeline jest odtwarzalny: `npm run build:classes`.
- **⚠ `Tabele/Klasy.md` zawierał realne błędy mechaniczne** — poprawione w repozytorium vaulta:
  kolumna *Berserki* Brutala (było 1,1,2… zamiast 2,2,2,3,3,3,4,4,4,5,5,5), *Mój wróg* i *Mój biom*
  Zwiadowcy, poziomy profesji Twardziela (3/**7**/11, nie 3/6/11), pula umiejętności Cwaniaka (4 z **8**),
  lista *Wyjadacza* Zwiadowcy. Dodatkowo **9 zdolności** oznaczonych `(?)`/`—` faktycznie istnieje
  (Szósty zmysł, Brutalny cios, Szaleńcza szarża, Solówa, Paranoja, Zabójczy cios, Sportowiec,
  Wyczulone zmysły, Pogoń). Źródłem prawdy jest teraz `config/classes-data.mjs`.
  Znany błąd podręcznika: **Samouk** ma nagłówek „POZIOM 7", tabela podaje 9 — przyjęto 9.
- **Kompendia** (`dev/packs/build-packs.mjs`, `classic-level` z instalacji Foundry, bez `npm install`):
  `klasy` (6), `profesje` (18), `zdolnosci-klasowe` (133), `sztuczki` (pusty, ale podpięty).
  Deterministyczne ID z hasha slugu, więc przebudowa nie psuje UUID-ów w advancementach.
  ⚠ Przebudowa wymaga **zamkniętego Foundry** (LevelDB trzyma blokadę) — skrypt to wykrywa i podpowiada.
- **`pw.mjs`**: PW liczone płasko per poziom. dnd5e `HitPoints` advancement jest przywiązany do
  średniej z kości (k8→5), więc **nie potrafi** dać 16 na 1. poziomie. Wieloklasowość: pierwsza klasa
  postaci wnosi wartość „poz. 1", pozostałe poziomy swoją wartość „kolejne". Zweryfikowane 1→12.
- **`class-state.mjs`**: Berserk jako realny przełącznik — zużywa użycie, nakłada AE na 10 rund,
  przerywa się na Nieprzytomności/Obezwładnieniu/Zauroczeniu, ogłasza „brak akcji w następnej turze".
  *Obłęd Berserkera* zeruje swoją premię do TT gdy postać założy pancerz, zamiast znikać.
- **`ability-hotbar.mjs`**: makra tworzone/usuwane automatycznie wraz z poziomami; na slocie rysowany
  licznik ładunków (`●●○○`, wyszarzenie przy 0) i podmiana grafiki + pulsująca ramka przy aktywnym stanie.
  **Bugfix**: `createEmbeddedDocuments` odpala `createItem` raz na dokument — równoległe synchronizacje
  tworzyły duplikaty makr (5× na zdolność). Naprawione debounce + szeregowanie per aktor + reuse istniejącego makra.
- **Odpoczynki**: potwierdzone empirycznie, że **nie trzeba własnego kodu** — `rest.mjs` zmienia tylko
  czas trwania, więc natywne `uses.recovery {period:"lr"}` odnawia Berserki po Długim, a nie po Krótkim.
- **`migrate-classes.mjs`**: 11 z 22 postaci rozpoznanych i zmigrowanych (klasa + profesja + zdolności
  z kompendium). **Zdolności niepasujące NIE są usuwane** — świat zawiera dużo homebrew
  (`Urodzony Morderca`, `Młynek`, `Telepata`, `Fart`, `Patriota`), które ma realną historię gry.
  Cztery pod-zdolności Berserka scalane w jeden przedmiot. Pozostałe 8 postaci nie ma żadnych
  rozpoznawalnych zdolności — raport wskazuje je MG do ręcznego przypisania.
- **`srd-cleanup.mjs`**: kompendia klas/zaklęć/ras/pochodzeń D&D ukryte i zablokowane (przełącznik w
  ustawieniach świata). Bestiariusze i ekwipunek zostają jako materiał źródłowy. Ukryty natywny pasek XP
  i slot „Add Species". **Wsparcie potworów nietknięte** — BN-i używają `feat`, mogą teraz odwoływać się
  do prawdziwych zdolności z kompendium.
- **`pd-panel.mjs`**: progi PD 0…3400 (poz. 1–12), osobiste kategorie (Pierwsze Spotkanie / Nowy obszar
  z notatką, Stopień Zranienia auto-przyznawane w walce), Przechwałki, Nagroda publiczności, PD grupowe MG.
  Pasek postępu do następnego poziomu + log wpisów z możliwością cofnięcia.
- **`abilities.mjs`**: prototypowa warstwa flag dostaje nowe, najwyższe źródło — realny przedmiot
  zdolności klasowej (`source: "feature"`). `fire-modes.mjs` / `jams.mjs` / `magazine.mjs` bez zmian.
  *(Warstwa flag i jej panel zostały usunięte w v0.12.0 — patrz niżej.)*
- **Assety**: 159 zastępczych SVG (`dev/icons/gen_class_placeholders.mjs`), kolorowane per klasa,
  z wariantami `_active` dla zdolności przełączanych. Podmiana po nazwie pliku, bez zmian w kodzie.

### v0.5.0 — Tracer VFX Engine, Sound Banks, Sequencer Audio/Scrolling-Text (2026-07-29)
- **`sequencer.mjs`**: Sequencer jako soft dependency w pełni działa dla audio (`seqPlayAudio`, globalne + pozycyjne z `SOUND_RADIUS`/`distanceEasing`/`panSound`/`muffledEffect`), scrolling text (`seqScrollText` — ZACIĘCIE/PUSTE/ZAŁADOWANO/ZRANIONY/KRYTYCZNE ZRANIENIE/WYCZERPANIE/FUKS, plus tekst stabilizacji w `toolkit-medyk.mjs`) i nowe pętle audio (`seqStartLoop`/`seqStopLoop`, poza pierwotnym planem) dla silnika (`engine.mjs`, `spalinowa`). Legacy socket fallback (`sounds.mjs`) **celowo** zachowany, nie usunięty.
- **Pozycyjność serii (2026-07-29)**: KS/DS/MS/OZ w `fire-modes.mjs` przełączone z `playWeaponSound(WeaponSound.BURST_*)` na `playBurstSound(liveItem, mode, { caliberId, token })` — serie ogniowe grają się teraz pozycyjnie z tokena strzelca i rozwiązują bank audio, tak samo jak strzał pojedynczy.
- **`tracer-vfx.mjs`** (nowy, 916 linii): zastępuje pierwotny plan Sequencer `.effect()` + webm/JB2A z `PLAN_shooting_vfx.md` (nie skalował się do Minigunu) własnym silnikiem PIXI z wypiekanymi teksturami smug/błysków lufy, per-caliber/per-broń wariantami (`caliber-vfx.mjs` × 14, `weapon-vfx.mjs` × 5 broni sygnaturowych), pulą obiektów i licznikiem FPS. `tracerFire()` (pojedynczy cel) jest **żywe w produkcji** dla strzału pojedynczego (`magazine.mjs`) i KS (`fire-modes.mjs`). **(2026-07-29)** `tracerFireArea()` (linia/szablon) podłączone do DS/MS przez nowy helper `_playAreaBurstVfx()` — serie obszarowe mają teraz tracer na stole (zawsze pełny impakt na próbkowanych punktach, bez per-tokenowego trafienie/pudło — RAW: każdy nabój serii ląduje gdzieś w szablonie). OZ świadomie bez tracera (poza zakresem §2 planu). Impact spark/blood + błysk tokena z pierwotnego planu **porzucone** (nie tylko odłożone) — trafienie ma dziś wyłącznie warstwę dźwiękową. Screen shake dla serii **nie zaimplementowany**.
- **`sound-banks.mjs`** (nowy, 637 linii) + `sound-bank-manifest.mjs`: redakcyjne mapowanie kaliber/broń → bank → slot → losowy take, w tym syntezowane banki serii (`smg-synth`/`ar-synth`/`fnfal-synth`) tam, gdzie nie istniało nagranie. **Żywe dla wszystkich trybów ognia** (P/KS/DS/MS/OZ) po podłączeniu `playBurstSound()` do `fire-modes.mjs` (patrz wyżej). Dźwięki trafienia serią pozostają nieosiągalne strukturalnie (obrażenia serii idą przez `Activity.rollDamage` + ręczny Apply Damage, z pominięciem `ammo.mjs`, jedynego miejsca, które zna kaliber+broń w momencie trafienia).
- **Panele debug** (`tracer-debug-panel.mjs`, `sound-debug-panel.mjs`): rejestrowane w hooku `init`, przyciski na pasku scenoombardowym widoczne tylko dla GM. Tracer panel: 22 suwaki/kolory tuningu, testowe salwy wszystkich 6 trybów (w tym obszarowych — jedyny sposób na przetestowanie DS/MS/OZ), eksport configu. Sound panel: 3 zakładki (BANKI/KALIBRY/NIEZNANE), audyt rzeczywistego rozwiązania kaliber→bank.
- **Nowe assety audio**: dziesiątki nowych `.wav` (firearms/melee/energy/weapon-adjacent) + `dev/audio/*` (build_sound_banks.ps1, build_synth_bursts.ps1, build_audition_set.ps1, process_f2_caliber_sfx.ps1) do budowy/przetwarzania/odsłuchu banków.
- **Poza zakresem tego commita, ale dodane przy okazji**: `surowce-inventory.mjs`, `tool-availability.mjs`, `tool-proficiency.mjs`, `toolkits-data.mjs`, `toolkit-check.mjs`, `toolkit-medyk.mjs` — szkielet warstwy narzędzi/surowców (`PLAN_tool_proficiency.md`, `PLAN_toolkits.md`), nie broń — nieopisane szczegółowo tutaj.

### v0.4.1 — Cechy „RO przy trafieniu": Porażająca/Powalająca/Unieruchamiająca (2026-06-18)
- **weapon-save-properties.mjs** (nowy): generyczny system trzech cech broni wymuszających Rzut Obronny i stan przy trafieniu, uogólnienie wzorca `obalajaca.mjs`. Jeden słownik `SAVE_PROPERTIES` + jeden hook wstrzykujący przycisk (`renderChatMessageHTML`) + jeden handler kliknięcia (`renderChatLog`).
  - **Porażająca** → RO Kondycja (`con`) ST 10 albo Powalenie (`prone`); każdy rozmiar.
  - **Powalająca** → RO Siła (`str`) ST `8+SIŁ+PB` napastnika albo Powalenie; cel ≤ Duży (poza zakresem dialog potwierdzenia MG).
  - **Unieruchamiająca** → RO Zręczność (`dex`) ST `8+SIŁ+PB` albo Unieruchomienie (`restrained`); cel Średni/Duży.
- **Odporności na stany**: `_isImmuneToCondition` czyta `system.traits.ci.value`; cel odporny nie wykonuje RO i otrzymuje komunikat o odporności (zgodnie z dnd5e `prepareResistImmune`, które i tak usuwa stan odporny).
- **ST**: `target` (nie `targetValue`) — zweryfikowany klucz dnd5e 5.3 `rollSavingThrow`. Czyta właściwość z broni i z amunicji.
- **Walidacja live** (Foundry 14.361 / dnd5e 5.3): wszystkie 3 cechy — ścieżka zdanego i oblanego RO (np. con 9<10→prone, str 2<9→prone, dex 5<9→restrained), poprawne ST i cecha. Odporność: stworzono testowego NPC (ci = prone+restrained) — RO pominięty, raport odporności, brak stanu. Testowy aktor/token i spam czatu posprzątane.

### v0.4.0 — System Ulepszeń Broni + Naostrzenie RAW (2026-06-18)
- **addons.mjs / addons-inventory.mjs / addons-data.mjs** (nowe): pełny system Ulepszeń Broni. Ulepszenie = loot item z flagą `ulepszenie:ID`; instalacja zużywa przedmiot, deinstalacja zwraca. Cztery tryby: `direct` (statyczne bonusy), `property` (właściwości broni), `conditional` (bonusy zależne od kontekstu rzutu), `activity` (bagnet/granatnik/śrutówka jako osobna aktywność).
- **System delta**: każda zmiana zapisana jako odwracalny delta (`_computeDelta`/`_applyDelta`/`_reverseDelta`); rollback przy błędzie instalacji; kaskadowe usuwanie zależnych ulepszeń.
- **Attack-bonus fix**: dnd5e 5.3 nie ma pola `system.attack.bonus` na broni — statyczne +TA wstrzykiwane w hooku `dnd5e.postBuildAttackRollConfig` do `config.parts` (zamiast zapisu na broni). Bonusy warunkowe liczone tym samym hookiem.
- **Szyna montażowa (SM)**: sloty (max 3), walidacja kompatybilności; toggle setup (Kolba składana, laser, dwójnóg) przez `flags.setup` + checkbox w dialogu ataku.
- **Naostrzenie wg RAW**: bonus „+1 TA i obrażeń, do czasu uszkodzenia broni" — przy degradacji broni (`degradeWeapon`) Naostrzenie jest **trwale niszczone** przez `removeAddon(item,"naostrzenie",{refund:false})`: cofnięty efekt, usunięty wpis, bez zwrotu przedmiotu. `repairWeapon` przywraca tylko kość obrażeń, NIE Naostrzenie. Usunięto wcześniejszy, niezgodny z RAW mechanizm „blunted/stępione" (funkcje `bluntAddon`/`unbluntAddon`/`removeAddonEffects`, klasa CSS `--blunted`, martwe referencje).
- **Walidacja live**: install → +1 dmg / +1 TA; degrade → kość spada, Naostrzenie znika, brak zwrotu lootu; repair → kość wraca, Naostrzenie pozostaje usunięte. Brak błędów w konsoli.
- **PLAN_weapon_properties.md** (nowy): inwentaryzacja egzekwowania właściwości broni (zrobione / do zrobienia / poza zakresem).

### v0.1.0 — Phase 1 Foundation (2026-04-26)
- **CONFIG overrides**: 18 skilli, 22 narzędzia, 11 typów obrażeń, polskie cechy
- **Spellcasting**: wyzerowane spell schools/levels/preparation modes
- **Terminology**: TT, PW, KW, Gamble, metry, level cap 12
- **Localization**: 553 tłumaczeń w `lang/pl.json` (nested JSON)
  - TYPES (Actor/Item), EFFECT.DND5E (28 statusów), DND5E.* (pełny UI)
  - Registered for both "en" and "pl" languages
  - Async fallback in `localization.mjs` with sentinel verification
- **Direct Polish labels**: all CONFIG entries use literal strings (bypass preLocalize timing issue)

### v0.2.1 — Ammo / Caliber System (2026-05-08)
- **ammo-data.mjs**: 20 kalibru w 5 grupach (Pistoletowa / Karabinowa / Śrutowa / Granatnikowa / Miotana); każdy z formułą, typem obrażeń, właściwościami broni, notatką reguł, ceną, dostępnością
- **magazine.mjs refactor**: pole tekstowe `kaliber:` → grupowany `<select>` z `buildCaliberSelect()`; miotana dodana do warunku wyświetlania wiersza mag; `_getCaliberNote()` wyświetla notatki reguł kalibru; `rawAmmoType` czytany z flagi bezpośrednio (działa też gdy brak `max`)
- **ammo.mjs** (nowy): `registerAmmoSystem()` rejestruje trzy hooki:
  - `updateItem` → sync `system.damage.base.{number,denomination,types}` + `system.properties` przy zmianie kalibru
  - `dnd5e.postRollAttack` → auto-apply obrażeń do trafionych zacelowanych tokenów (tylko w walce)
  - `renderChatMessage` → przycisk „Obrażenia" na wiadomościach rzutu ataku: zielony (auto zadziałał) / czerwony (brak celu — ręczne nałożenie przez GM)
- **main.mjs**: `registerAmmoSystem()` dodane do hooka `init`
- **migrate-weapon-ammo.js** (nowy): regex-based mapowanie nazwy broni → kaliber; używa `number`/`denomination` (dnd5e v5.3 `formula` to computed getter, nie pole); 101 broni skalibrowanych w świecie
- **neuroshima.css**: `.neuro-damage-btn` (zielony / czerwony), `.neuro-auto-damage-msg` i subklasy

### v0.3.0 — Weapon Types & Obalająca (2026-05-10)
- **Kategorie Broni**: Usunięto podziały simple/martial z D&D 5e na rzecz kategorii z Neuroshimy: Broń biała, miotana, palna krótka, palna pośrednia, palna długa, palna ciężka, specjalna. Implementacja dokonana bezpiecznie z pominięciem strict validation uderzających wcześniej w standard UI z DataModelami, wpinając się bezpośrednio w hook `i18nInit`.
- **Właściwości Broni - Obalająca**: Wyodrębniona automatyzacja. Jeżeli broń lub podpięta amunicja posiada opis z frazą "Obalająca", rzut udostępnia interaktywny przycisk na kartach czatu. Przycisk sprawdza rozmiar i dla istot >= Dużych zwraca ostrzeżenie z możliwością wymuszenia RO na Siłę.
- **Skrypty i Migracje**: W module pojawił się skrypt `migrate-weapon-types.js` masowo łatający typ broni u 100+ przedmiotów. Mechanika omija wyjątki środowiska D&D 5e (jak naturalne ataki u mobów).

### v0.1.1 — Phase 1 Combat & Mechanics (2026-04-26)
- **Wyczerpanie**: speed penalty 1.5m/level, rolls -2/level (modern rules), EXHAUSTION_SOURCES enum, full source tracking (flags, dialogs, tooltips, rest integration)
- **Odpoczynki**: KO=4h, DO=24h, polskie etykiety
- **Nokautowanie**: melee bludgeoning attack at 0 PW → attacker chooses: knockout (1 PW + Unconscious) or normal damage, purple styled chat
- **Ostatnia Akcja**: 3 death save failures → prominent red chat announcement with narrative text, persistent notification to player
- **Przerzuty (Forsowanie + Fuks)**: unified reroll bar under d20 results, confirmation dialogs, styled chat messages, Fuks resource tracking (max 3)
- **Spellcasting CSS**: hide Spellbook tab, spell slots, spell DC, pact magic, concentration
- **CSS cleanup**: reduced post-apo filter intensity, removed forced background/color overrides

## Zmiany z 17 maja 2026 - Tłumaczenia UI w DND5e v3
- Naprawiono parser JSON pliku \pl.json\ (usunięto BOM oraz duplikaty/ucięte klamry), co blokowało natywne wczytywanie języków przez Foundry.
- Zaktualizowano klucze lokalizacyjne specyficzne dla nowej architektury ApplicationV2 (np. \DND5E.ItemWeaponType\, \DND5E.WEAPON.FIELDS.ammunition.type.label\).
- Dodano obsługę dymków informacyjnych dla właściwości broni w \scripts/config/weapons.mjs\. Przystosowano skrypt do wstrzykiwania do \<dnd5e-checkbox>\ właściwych dla DND5e v3.

## Zmiany z 17 maja 2026 - System Zapasowych Magazynków
- **magazine-inventory.mjs** (nowy): sekcja „Zapasowe Magazynki" wstrzykiwana ponad sekcją Amunicja; 6 typów (short/medium/long/heavy/quiver/speedloader); kolumny Ilość i Gotowych z ± przyciskami; dialog DODAJ MAGAZYNEK; zawsze widoczna.
- **ammo-inventory.mjs**: filtr `!subtype?.startsWith("magazine-")` — magazynki nie trafiają do sekcji Amunicja; wrapper dostał klasę `neuro-ammo-wrapper` dla precyzyjnego pozycjonowania.
- **main.mjs**: `registerMagazineInventory()` dodane obok `registerAmmoInventory()`.
- **neuroshima.css**: reguły `.neuro-magazine-list` (input borderless, glow, adjustment buttons).
- **Ikony**: `Weapons_Resize_12.png` → 9 ikon (process_grid_12.py); `speedloader.svg` → `icons/magazines/`. Dodano `process_single.py`.
- **PLAN_magazine_system.md** (nowy): architektura, model danych, mapowanie typ broni→magazynek, algorytm przeładowania.

## Zmiany z 17 maja 2026 - Bugfixy Fire Modes
- **fire-modes.mjs**: `_canUseBurstMode` i `_canUseSuppressiveFire` — dodano `|| !item.actor?.inCombat`; ostrzeżenie o serii nie odpala się gdy `game.combat` wskazuje na zakończony dokument.
- **fire-modes.mjs** (DS/MS damage multiplier): root cause = `syncLongBurstActivity`/`syncCrushingBurstActivity` resetowało `damage.parts` i flagi do `DS_THRESHOLDS[0]` przy każdym `updateItem`. Fix: dodano `_burstSelectionCache` (module-level Map) — `use()` zapisuje selekcję in-memory bez DB write; `rollDamage()` czyta z cache i patchuje `this.updateSource()`. Funkcje sync teraz zachowują istniejący `burstBullets/Multiplier` zamiast resetować; `liveItem.update()` (tylko flagi) przywrócone dla cross-session persistence.

## Zmiany z 27 maja 2026 — Stopień Zranienia na karcie BN
- **zranienie.mjs — wsparcie NPC**: dodano hook `renderNPCActorSheet`; piki zranienia wyświetlają się teraz na kartach BN, nie tylko BG.
- **Refaktoryzacja Sheet Display**: logika DOM wydzielona w osobne funkcje:
  - `_buildZranieniRow(actor)` — buduje 4 piki + etykietę (współdzielone BG/BN)
  - `_buildExhaustionSectionLabel()` — etykieta „Wyczerpanie" tylko dla karty BG
  - `_injectIntoCharacterSheet(el, actor)` — wstrzyknięcie w `.stats .lozenges` (BG)
  - `_injectIntoNPCSheet(el, actor)` — wstrzyknięcie w `.sheet-header .left` za `.vitals` (BN); header rozszerza się naturalnie, sidebar przesuwa się w dół
- **Konsolidacja duplikacji**: `applyZranienie` używa `_buildZranieniDescription()` zamiast własnej listy kar.
- **Pozycjonowanie BN**: piki lądują tuż pod paskiem AC+HP w kolumnie portretu, w pustej przestrzeni między portretem a paskiem bocznym.

## Zmiany z 25 maja 2026 - Ikony Aktywności
- **process_grid_13.py** (nowy): przetwarza `Weapons_Resize_13.png` → 9 SVG ikon aktywności.
- **icons/activities/** (nowy folder): `activity_single_fire`, `activity_short_burst`, `activity_long_burst`, `activity_crushing_burst`, `activity_suppressive_fire`, `activity_reload`, `activity_load_one`, `activity_melee`, `activity_throw`.
- **fire-modes.mjs**: dodano `img` do `static metadata` dla KS, DS, OZ, MS; `syncBaseAttackActivityName` ustawia też `img: activity_single_fire.svg`.
- **magazine.mjs**: dodano `img` do `static metadata` dla neuroReload i neuroLoadOne.

## Zmiany z 27 maja 2026 — Dźwięki Eksplozji + Bronie Obszarowe

### Dźwięki (sounds.mjs, ammo.mjs)
- **sounds/firearms/**: pobrano 3 nowe pliki OGG:
  - `explosion_large.ogg` — "BOOMING PUNCHY EXPLOSION" (misosound #251759, CC0, 3s)
  - `explosion_small.ogg` — "Small Explosion" (ryansnook #110115, CC BY-NC 4.0, 1.2s)
  - `shot_grenade.ogg` — "Grenade Launcher M203" (LeMudCrab #163458, CC0, 0.4s)
- **WeaponSound enum**: dodano `SHOT_GRENADE`, `EXPLOSION_LARGE`, `EXPLOSION_SMALL`
- **getShotSoundKey()**: `palnaCiezka + burzaca` → `SHOT_GRENADE` (MGL1S, Thumper)
- **_isRocketLauncher()**: teraz wymaga `type === "palnaCiezka"` — wyklucza Light Fifty (`palnaDluga + ppanc`)
- **_isGrenadeLauncher()**: nowy helper — `palnaCiezka + burzaca`
- **_getExplosionSoundKey()**: nowy helper — failsafe detekcja eksplozji:
  - `palnaCiezka + ppanc` → `EXPLOSION_LARGE` (Bazooka, LAW)
  - `specjalna + burzaca` → `EXPLOSION_LARGE` (Moździerz)
  - `palnaCiezka + burzaca` → `EXPLOSION_SMALL` (MGL1S, Thumper)
- **playExplosionSoundForItem(item)**: nowy eksport — wywołuje `_getExplosionSoundKey` + `playWeaponSound`
- **Root cause bugfix** (`dnd5e.rollDamage` nie działało): strzał z Bazooki/MGL1S jest obsługiwany przez `ammo.mjs` (`_applyDamageFromButton`, `_onPostRollAttackAutoApply`), które robią własny `DamageRoll.evaluate()` z pominięciem `Activity.rollDamage()`. Hook `dnd5e.rollDamage` nigdy nie odpala dla tych broni.
- **ammo.mjs**: import `playExplosionSoundForItem`; wywołanie po `roll.evaluate()` w `_onPostRollAttackAutoApply` i `_applyDamageFromButton`

### Konfiguracja właściwości broni (weapons.mjs)
- `palnaCiezka`: dodano `burzaca` do dozwolonych właściwości (MGL1S, Thumper są burząca)
- `specjalna`: dodano `burzaca` do dozwolonych właściwości (Moździerz jest burząca)

### TESTER — Bronie obszarowe
Dodano dwie bronie testowe do aktora „TESTER - Bez sztuczek":
- **MGL1S** (`id: rE3K8YLyRvAix6Ev`): `palnaCiezka`, `beb/tryb_p/burzaca/przeladowanie`, kaliber `40mm` (6d6 explosive), bębenek 6, szablon `cube 3m`, aktywności: attack + neuroLoadOne
- **Moździerz** (`id: CbSx1PSxkpYf27ti`): `specjalna`, `wmag/tryb_p/ladowanie/ciezka/burzaca`, kaliber `120mm` (10d6 slashing), wmag 1, szablon `cube 9m`, aktywności: attack + neuroLoadOne

## Zmiany z 27-28 maja 2026 — Materiały wybuchowe, chat i stabilizacja arkusza

### Explosives inventory / UX (`grenade-inventory.mjs`, `ammo-data.mjs`)
- Dodano osobną sekcję „Materiały wybuchowe" na karcie aktora; granaty nie są już mieszane z amunicją.
- `GRENADE_TYPES` rozszerzono o miny, ładunki zdalne, pipebomb, Mołotow i granat zapalający.
- Klik na ładunek otwiera flow rzutu: wybór punktu na scenie, pomiar dystansu, oznaczenie obszaru i redukcja ilości.
- Dla sześcianów używany jest `Drawing`, co usuwa wcześniejsze artefakty renderu/cleanup template'ów.
- Miny stawiają uzbrojony marker na scenie zamiast klasycznego template'a wybuchu.

### Chat granatów / Apply Damage (`grenade-inventory.mjs`, `damage-reduction.mjs`)
- Karta czatu po rzucie ładunkiem pokazuje akcje `Rzuć RO na zaznaczonych` oraz `Rzuć obrażenia`.
- `Rzuć RO` wykonuje natychmiastowe rzuty obronne (`configure: false`) dla zaznaczonych lub wycelowanych pionków.
- `Rzuć obrażenia` nie aplikuje już obrażeń ręcznie; tworzy standardowy roll `damage`, dzięki czemu stopień i osłona są ustawiane w natywnym panelu Apply Damage dnd5e.
- Wykorzystano istniejące rozszerzenie `damage-reduction.mjs`, które dodaje materiałową redukcję obrażeń do panelu Apply Damage.

### Dźwięki materiałów wybuchowych (`sounds.mjs`, `dev/audio/*`, `sounds/explosives/*`)
- Dodano dedykowane mapowanie SFX dla subtype `grenade-*`.
- Mołotow i granat zapalający korzystają z tego samego profilu dźwięku ognia.
- Miny dostały krótki dźwięk uzbrajania; C4 i dynamit używają skróconego blastu bez długiego overlay detonatora.
- Pipeline `process_explosive_sfx.ps1` i dokument źródeł FreeSound zaktualizowano o nowe sample.

### Stabilność arkusza (`sheet-position-stability.mjs`)
- Dodano lekki mechanizm blokady pozycji arkusza po klikach +/- w custom inventory.
- Fix eliminuje mikro-przesunięcie karty aktora w dół po aktualizacji ilości podczas rerenderu.

## Zmiany z 5 września 2026 — Gogle NVG/termowizyjne + porządki Kolor Kobaltu

Zobacz `PLAN_nvg_thermal.md` — pełne uzasadnienie architektury.

### Kolor Kobaltu — jasność i zasięg latarki, jedno źródło światła, ładunki (`light-sources.mjs`, `latarka.mjs`, `pochodnia.mjs`, `power-source.mjs`, `inventory-audit.mjs`)
- Stożki latarki nie prześwietlają się już na biało: `luminosity`/`attenuation` ustawiane jawnie zamiast domyślnych 0.5/0.5 (potwierdzone bezpośrednim próbkowaniem pikseli renderowanej sceny).
- Słabe światło latarki skrócone z 60 m do 22 m (jasne zostaje przy 1/3 = 15 m) — 60-80 m dominowało całą mapę silosu, niwelując sens dłuższych latarek.
- Tylko jedno aktywne źródło światła na aktora: zapalenie latarki/pochodni gasi każde inne (`enforceSingleLightSource`).
- Naprawiono „Pochodnia Smołowa" pokazującą ładunki 0/0 zamiast „-" (stary `system.uses.max: "0"` sprzed konwersji na własne flagi paliwa) — Latarka i Pochodnia jawnie czyszczą `uses` przy inicjalizacji.
- Ilość przedmiotów zasilanych bateryjnie/paliwem zablokowana na 1 (twardy guard `preUpdateItem`/`preCreateItem` + zablokowane +/- na karcie) — jeden dokument, jeden stan wł/wył, nie da się „sztaplować".
- `game.neuroshima.inventoryAudit`: dwie nowe kategorie (ilość, ładunki) wykrywają i naprawiają powyższe na już wydanych kopiach.
- Latarka i Baterie przeniesione z paczki „Broń" do nowej paczki „Sprzęt" — latarka to sprzęt, nie broń; Pochodnia zostaje w Broni (naprawdę jest bronią).

### Gogle noktowizyjne/termowizyjne (`gogle.mjs`, `vision-sources.mjs`, `detection-termowizja.mjs`)
- Nowy przedmiot „Gogle" (dwa warianty: noktowizyjne/termowizyjne) w paczce „Sprzęt" — brak zasady RAW, w pełni domowa mechanika (`PLAN_nvg_thermal.md`).
- Noktowizor: `lightAmplification` (zielony odcień, wzmacniacz obrazu) **plus** realny `sightRange` (30 m) nadpisujący `token.sight.range` — dopiero to drugie faktycznie realizuje RAW „widzi w ciemnościach niemal jak w dzień"; sam VisionMode to tylko „malowanie", zasięg wzroku w ciemności steruje osobne pole (`vision-sources.mjs`, sekcja „sightRange is the mechanic").
- Analogowy szum na obrazie Noktowizora: `NoktowizjaGrainVisionShader`, podklasa `AmplificationBackgroundVisionShader` (warstwa `vision.background`, nie `canvas.shader` — ta pierwsza próba lądowała w przesłanianej warstwie i była niewidoczna mimo poprawnego podłączenia; zob. `gogle.mjs`'s „Analog grain" i skasowany `HANDOFF_nvg_grain.md`). Animowany przez natywny hak `{animated: true}`/`time` (ten sam co `tremorsense`), zero własnego tickera.
- Termowizor: nowy VisionMode `neuroshimaTermowizjaVision` (płaskie, odbarwione tło, działa w totalnej ciemności) + istniejący DetectionMode `neuroshimaTermowizja` (ten sam, którego już używają bestiariuszowe potwory z Termowizją) dodany na token noszącego — przenika kamuflaż/Niewidoczność, blokowany przez ściany, gaśnie przy Oślepieniu.
- `vision-sources.mjs`: nowy rejestr providerów/wyłączników na wzór `light-sources.mjs`, ale niezależny od niego (własny slot „jedno urządzenie wizyjne na aktora" — noszenie gogli NVG podczas świecenia latarką nie koliduje, decyzja GM na v1).
- Model baterii identyczny jak w Latarce (2k4h, „Włóż baterie"), pełne wsparcie shared power-source paradigmatu (`power-source.mjs`) — blokada ilości, badge wł/wył na karcie.
- Przetestowane na żywo (Piekarz): wymuszanie jednego aktywnego urządzenia wizyjnego, poprawny zapis/kasowanie wpisu w `detectionModes` (potwierdzone, że to `TypedObjectField` — obiekt kluczowany id, nie tablica — bez naruszania `lightPerception`/`basicSight`), niezależność od slotu latarki, blokada ilości.

### Bugfixy Gogli + wspólny bazowy zasięg wzroku całej obsady (`gogle.mjs`, `vision-sources.mjs`, `normalize-sight-range.mjs`)
- Włączenie zdjętych Gogli (`turnOn`) nie sprawdzało `system.equipped` — aktywność radośnie zapalała flagę, drenowała baterię i wypisywała „Włączone", podczas gdy `_gogleVisionProvider` po cichu ignoruje nieużywany przedmiot. Efekt: włącz-i-nic-się-nie-dzieje, zero komunikatu. Dodano ostrzeżenie + odmowę w `turnOn()` i w `onPreUseActivity`'s ON_ID. `latarka.mjs` miała identyczną lukę w swoim providerze światła — ten sam guard dodany tam też, dla symetrii (zob. też MIDI-QOL sanity-check w planach na później: sensowny limit "ile urządzeń na głowie na raz").
- `_doSyncActorVision` czerpała tokeny z `actor.getActiveTokens(true)`, co (potwierdzone w `client/documents/actor.mjs`) jest przycięte do `canvas.scene` — do sceny, którą **akurat ogląda klient wykonujący akcję**, nie do sceny, na której faktycznie stoi token. Konsola GM-a stojąca na innej scenie niż token = zapis ląduje donikąd, bez błędu. Naprawione przez `actor.getDependentTokens({linked: true})` bez filtra scen — ta funkcja i tak dotyka wyłącznie dokumentu tokena, canvas nigdy nie był potrzebny.
- Audyt zgłoszonego „Kier widzi dużo więcej niż Piekarz mimo identycznych oczu": cała partia zaimportowana jednym batchem (18 postaci, ten sam `_stats.createdTime` co do sekundy) miała `prototypeToken.sight.range` rozrzucony 0–9 m bez żadnej korelacji z WIS/Percepcją/czymkolwiek — czysty odpad po starym (przed-Foundry) ustawieniu per-token, nigdy nieznormalizowany, bo żadna scena nie wymuszała `tokenVision` aż do niedawnych lochów NVG/termowizji. Nowa migracja `normalize-sight-range.mjs` (`game.neuroshima`-style: `api.migration.normalizeSightRange({commit:true})`, dry-run domyślnie) sprowadza **każdą** postać z tej obsady — i `prototypeToken`, i już postawione tokeny na każdej scenie — do jednego celowego `BASELINE_SIGHT_RANGE = 1.5 m` (jedna jednostka siatki poza własnym polem): decyzja GM, nie czyste RAW-0 — token zawsze widzi samego siebie i „czuje" bezpośrednie otoczenie (sąsiad staje się częściowo widoczny), bez ogólnego widzenia w ciemności. Uwzględnia tokeny z aktywnym urządzeniem wizyjnym (nadpisuje `visionRangeBackup`, nie żywy `sight.range`, żeby nie zepsuć trwającej sesji NVG/termowizji).

### Pole widzenia 220° — wszyscy poza Ślepowidzeniem i maszynami Molocha (`config/fov.mjs`, `normalize-fov-angle.mjs`, `dev/packs/build-packs.mjs`)
- Podręcznik („Zmysły"): „Wszystkie istoty, oprócz tych posiadających Ślepowidzenie i maszyn Molocha (które używają kamer), są w stanie widzieć tylko to, co znajduje się mniej więcej przed nimi (…). Wszystko, co znajduje się za plecami, jest niewidoczne." — czyli domyślny stożek 220° (uczciwe ludzkie FOV), nie pełne 360°, dla niemal każdego, PC-ów włącznie (wszyscy grywalni to ludzie, RAW nie robi dla nich wyjątku).
- Nowy `config/fov.mjs`: `computeFovAngle`/`computeFovAngleForActor` — 360° tylko gdy `senses.ranges.blindsight > 0` (Ślepowidzenie, pole liczbowe, ufne nawet na zaśmieconych starych aktorach) **lub** gdy tekst typu (`details.type.value`/`.subtype`/`.custom` razem) pasuje jednocześnie do „maszyn(a)" i „moloch" (dopasowanie podciągiem, celowo luźne — `creature-types.mjs` dokumentuje 57 żywych NPC-ów z wolnym tekstem w `details.type.value` sprzed czystego pipeline'u Bestiariusza, np. „Maszyna (Molocha)"). Wszyscy inni (PC-e, zwykłe potwory, maszyny Smarta) dostają 220°.
- `token.sight.angle` jest zupełnie niezależne od `visionMode`/`sight.range` (`vision-sources.mjs` nigdy go nie rusza) i od zasięgu jakiegokolwiek `DetectionMode` zarejestrowanego z `angle: true` (w tym własna `neuroshimaTermowizja`) — Foundry buduje jeden stożek FOV z `sight.angle` + `token.rotation` i testuje względem niego każdy zmysł na raz. Ustawienie tego pola raz wystarcza więc, żeby stożek 220° nadpisywał **i** Noktowizor, **i** Termowizor, dokładnie jak proszono.
- `dev/packs/build-packs.mjs`: `sight.angle` bestiariuszowych NPC-ów liczone tym samym `computeFovAngle` zamiast twardego `360` — obowiązuje dopiero po `npm run build:packs` (Foundry zamknięte, krok jeszcze niewykonany).
- Dwie migracje w `normalize-fov-angle.mjs` (ten sam wzorzec dry-run/`{commit:true}` co reszta folderu): `normalizePcFov` (bez warunków — cała obsada PC jest ludzka) i `auditNpcFov` (przemiata każdy postawiony token NPC na każdej scenie, liczy wyjątek z własnych `senses`/`type` aktora). Uruchomione i zacommitowane na żywo: 18 PC-ów + 93 wpisy NPC znormalizowane do 220°, z wyjątkiem potwierdzonych żywcem maszyn Molocha (Spawacz, Łowca, Kurczak, Mobsprzęt, Pająk, Gladiator) i jednego stworzenia ze Ślepowidzeniem (Crab, 30m) — wszystkie poprawnie zostały na 360°. Zweryfikowane wizualnie na Piekarzu (`Silos Poziom Górny`): stożek 220° renderuje się poprawnie i obraca się z `token.rotation`.

### Termowizor jako fuzja sensorów, nie „gorsza Noktowizja" (`detection-termowizja.mjs`, `gogle.mjs`, `light-sources.mjs`, `vision-sources.mjs`)
- Autor mechaniki, po pokazaniu mu żywej Termowizji: „nowoczesne cele termowizyjne mają wbudowane NVG" (fuzja sensorów) — pierwszy strzał tego przedmiotu dawał zero ogólnego widzenia terenu (RAW-wiernie: kamery widzą ciepło, nie teren), co technicznie oznaczało ślepotę na wszystko poza gorącymi celami. Naprawione jako prawdziwa konstrukcja dwukanałowa, nie „Noktowizja, tylko gorsza":
  - **Kanał detekcji** (bez zmian mechanicznie, tylko liczba): `TERMOWIZJA_ID`, zawsze aktywny, niezależny od światła, teraz **500 m** (zamiast 24 m) — świadomie liczba-RAW-flavour, o której wiadomo, że silnik nigdy jej realnie nie wyrenderuje na mapie lochu; to sufit, nie dystans. Uzasadnienie GM-a: detekcja ciepła w oddali mówi tylko „coś tam jest" (bez etykiety, kształtu, rozmiaru — bez widocznej krawędzi zasięgu, w przeciwieństwie do stożka latarki) — tania do rozdania, bo niesie prawie żadnej informacji względem tego, co faktycznie pokazuje.
  - **Kanał fuzji** (nowy): `sightRange` = **16 m** („niska rozdzielczość kamery termowizyjnej — FLIR-y nie są 4k"), ale **warunkowy** — aktywny tylko, gdy nosiciel ma realnie zapalone źródło światła. Sprawdzane raz, na poziomie `sightRange`, nie per-piksel w shaderze: próba czytania per-piksel „czy akurat to miejsce jest oświetlone" z `perceivedBrightness(baseColor)`/`computedDarknessLevel` została zmierzona bezpośrednio (kontrolowany test: ta sama pozycja, world światło włącz/wyłącz, odczyt pikseli przez Pythona/Pillow) i porzucona — żaden z tych sygnałów nie odróżniał realnie „blisko zapalonej lampy" od „daleko od wszystkiego" w tej wersji silnika.
  - Nowa funkcja `hasActiveLight(actor)` w `light-sources.mjs` (czyta istniejący rejestr providerów światła, nic nowego nie duplikuje) plus nowy rejestr `registerLightChangeListener` (ten sam wzorzec co provider/off-switch) — `vision-sources.mjs` subskrybuje nim `syncActorVision`, więc zapalenie/zgaszenie latarki lub pochodni od razu przelicza Termowizor na nowo, mimo że `light-sources.mjs` nadal nic nie wie o Termowizji ani nawet o `vision-sources.mjs`. Znaleziony i naprawiony przy okazji realny bug wyścigu: listener nie był awaitowany, więc `await extinguishTorch(...)` wracał, zanim kaskadowy resync widzenia faktycznie się zakończył — złapane żywcem (odczyt `sight.range` zaraz po `await` pokazywał starą wartość).
  - Shader (`vision.background`, nie `canvas.shader` — ta sama zasada co poprawka Noktowizji) już nie próbuje niczego mieszać per-piksel: skoro `sightRange` samo w sobie jest bramką „czy w ogóle coś tu jest do narysowania", shader po prostu zawsze pokazuje odbarwiony, „gotujący się" obraz (gruboziarnisty szum blokowy + delikatne skanlinie — celowo inny wzór niż drobny szum Noktowizji, żeby oba gogle czytały się jak różne sensory). `linkedToDarknessLevel: false`, żeby osobny, regionowy mechanizm ciemności silnika nie podmieniał cichcem tego wyglądu z powrotem na zwykły kolor.
  - Zweryfikowane na żywo na Piekarzu: pochodnia zgaszona → `sight.range` 1.5 m (baza), brak ogólnego widzenia terenu poza zasięgiem ręki, ale hot-orange kontur na „Kitchin Prawy" w totalnej ciemności dalej działa (kanał detekcji, niezależny). Pochodnia zapalona → `sight.range` natychmiast 16 m, teren widoczny w promieniu, szum potwierdzony jako realnie animowany (porównanie pikseli dwóch zrzutów ekranu w tym samym miejscu, nie tylko odczyt `time` z uniformu).

## Zmiany z 6 września 2026 — Flara, Pistolet na Race i Raca sygnałowa

Zobacz `docs/Kobalt.md` reguły 7-8 dla wersji „co się zmienia" dla graczy/MG.

### Flara — ręczna raca rzucana, prawdziwe światło w punkcie upadku (`items/flara.mjs`)
- RAW (`toolkits-data.mjs`, Mały Rusznikarz): „flara świecąca przez 1 minutę (ST 15)" była już poprawnie wpisana jako akcja narzędzia, ale nie istniał żaden przedmiot, który ten efekt faktycznie realizuje — to jest ten przedmiot.
- Cztery decyzje zablokowane przez GM-a na żywo: (1) prawdziwe, samodzielne światło w punkcie upadku, nie sam opisowy sygnał jak istniejący `grenade-signal` (`ammo-data.mjs`); (2) zasięg = podwojony zasięg Pochodni Smołowej (6/12 m → 12/24 m), nie Improwizowanej; (3) czas palenia = 1 minuta, identycznie jak RAW, bez rozróżnienia na flarę zrobioną w polu i kupioną; (4) kolor/animacja („czerwone, mocno migoczące/trzeszczące") zostawione mnie do dobrania i przetestowania — czerwień `#ff1a1a`, animacja `torch` (ta sama prymitywa co Pochodnia) z obydwoma suwakami (prędkość/intensywność) na maksimum 10/10 zamiast Pochodni 5/5, żeby czytało się jako wyraźnie bardziej agresywny płomień, nie tylko przefarbowana pochodnia.
- Architektura celowo inna niż Latarka/Pochodnia: te dwie świecą **nosicielowi** (`light-sources.mjs`, rozwiązywacz per-aktor). Flara świeci **w miejscu, gdzie wylądowała**, niezależnie od tego, dokąd potem pójdzie rzucający — to zupełnie inny problem, więc dostaje osobny, mały mechanizm zamiast wpinania się w `light-sources.mjs`.
- Tworzenie/kasowanie `AmbientLight` na scenie jest domyślnie zarezerwowane dla MG — dokładnie ten sam problem, który `light-sources.mjs` już rozwiązał dla wąskiego stożka latarki. Ten sam, już sprawdzony wzorzec: rzucający klient wykonuje tylko zapisy, do których ma prawo (zużywa sztukę z zapasu, dopisuje kartę czatu, ustawia flagę na **aktorze** — nie na przedmiocie, bo ten mógł się właśnie skasować, jeśli to była ostatnia sztuka), każdy podłączony klient reaguje na `updateActor`, a ten, który akurat jest `game.user.isActiveGM`, faktycznie tworzy światło i wpisuje je do `scene.flags.activeFlares`.
- Czas wygaśnięcia liczony w czasie gry (`game.time.worldTime`), zamiatany na `updateWorldTime` — dokładnie ten sam mechanizm co wypalanie paliwa Pochodni, z tym samym uczciwie udokumentowanym ograniczeniem: jeśli nikt nie przesuwa zegara (walka, odpoczynek, ręcznie), flara nigdy nie zgaśnie sama.
- Zweryfikowane na żywo (Piekarz, aktor testowy): pełny cykl przez prawdziwą aktywność „Rzuć i zapal flarę" — zużycie sztuki z zapasu, karta czatu, flaga na aktorze, utworzenie `AmbientLight` z dokładnymi zadanymi parametrami (`bright:12, dim:24, color:"#ff1a1a"`, animacja torch 10/10), wpis w `scene.flags.activeFlares` z `expiresAt` dokładnie 60 s później, i poprawne skasowanie światła oraz wyczyszczenie flagi po `game.time.advance(70)`. Po drodze złapany i naprawiony realny bug: fallback `_getActorThrowToken` (`actor.getActiveTokens(true, true)`, używany gdy rzucający nie ma akurat zaznaczonego własnego tokena) potrafi oddać `TokenDocument` zamiast placeable `Token` — pierwszy nie ma `.center`, co wywalało `_throwFlara` cichym odrzuceniem obietnicy (widocznym tylko jako „Uncaught (in promise)" w konsoli, żadnego efektu w grze). Naprawione `_centerOf()`, normalizującym oba możliwe kształty.

### Pistolet na Race + Raca sygnałowa (`config/weapons-data.mjs`, `config/ammo-data.mjs`, `migration/migrate-pistolet-race.mjs`)
- Homebrew W Kolorze Kobaltu (nie z podręcznika) — jednostrzałowa broń (Wmag. 1, właściwość `ladowanie`, ten sam kształt co Samoróbka) strzelająca racami sygnałowymi. Trafienie bezpośrednie: 1k4 od ognia + RO Zręczność ST 12 albo Podpalenie — RO rozstrzyga MG ręcznie, tak samo jak przy Koktajlu Mołotowa (to samo „nie automatyzujemy" co przy Miotaczu ognia).
- Nowy kaliber `race` (kategoria „Sygnałowa") w `ammo-data.mjs` — pusta `formula` (broń niesie własne obrażenia, jak przy łukach/kuszach). Lżejszy i szybszy w locie niż Flara, ale bezużyteczny bez samego pistoletu — odwrotnie niż Flara, która nie wymaga żadnej broni.
- Znaleziony na Raynaldzie (2026-09-06): „Pistolet na Race" istniał jako pusty placeholder typu `loot` (waga 1 kg, cena 0, zero mechaniki) — dokładnie ta sama klasa błędu co dawne placeholdery Latarki/Pochodni sprzed ich mechanik. Nowa migracja `migratePistoletRace()` (ten sam wzorzec dry-run / `{commit:true}` co reszta folderu) zamienia taki placeholder w prawdziwą broń — usuń-i-stwórz-na-nowo, bo pojedynczy `.update({type: "weapon", ...})` na przedmiocie innego typu cicho odrzuca całą zmianę (ten sam limit silnika już udokumentowany przy konwersji Latarki). W odwrotnej kolejności niż tamten precedens: najpierw tworzy nową broń, dopiero potem kasuje placeholder — bezpieczniejsze przy nieoczekiwanym błędzie w trakcie migracji odpalanej masowo po całym świecie (stary placeholder przeżywa zamiast zniknąć bez zamiennika).
- Uruchomione i zacommitowane na żywo: przekonwertowany na Raynaldzie, magazynek startuje **pusty** (`current: 0`) — jawnie nadpisane, bo domyślne zachowanie `buildWeaponItemData` ładuje świeżą broń „pod korek" (słuszne dla wystawki Zbrojowni, tutaj podarowałoby darmową racę znikąd, oprócz trzech wydanych osobno). Wydano mu też 3 sztuki Racy sygnałowej jako luźną amunicję do samodzielnego załadowania przez zwykły system przeładowania.
- Przy okazji: `actors/ammo-inventory.mjs`'s `_addAmmoToActor` miał własną, ręcznie utrzymywaną kopię mapy ikon kalibrów (`fileMap`) — dokładny duplikat tego, co już jest w `AMMO_CALIBERS[].icon`, dla każdego istniejącego kalibru. Każdy nowy kaliber, którego ktoś zapomniałby tam dopisać (jak `race`, gdyby nikt tego nie zauważył), cicho dostawałby ikonę 9 mm zamiast własnej. Usunięty na rzecz czytania `caliber.icon` wprost z katalogu — jedno źródło prawdy zamiast dwóch ręcznie synchronizowanych.

## Zmiany z 6 września 2026 (2) — Czytelność paska udźwigu w Ekwipunku

Zobacz doc comment na górze `actors/encumbrance-breakdown.mjs` dla pełnego uzasadnienia.

- **Układ**: „1/3 pasek, 2/3 legenda" na wąskim arkuszu okazało się realnym bugiem, nie tylko kwestią wąskiej szerokości — legenda była wstawiana jako kolejne rodzeństwo `.encumbrance` w DOM, co wsadzało ją w TEN SAM natywny wiersz flex (`.top`) co kartę udźwigu, ściskając ją do wąskiej, natywnie stałej szerokości. Naprawione: legenda ląduje jako pełnoszerokościowy blok PO całym wierszu `.top`, a `.encumbrance` dostaje `flex:1 1 auto`, żeby wypełnić miejsce, którego już nie musi dzielić.
- **Legenda tylko z tego, co się faktycznie niesie**: usunięte wpisy o zerowej wadze — charakter bez żadnych Materiałów organicznych nie widzi już martwego wpisu „Materiały organiczne (MO)" w legendzie.
- **Czytelność tekstu wagi**: naturalny nakładający się na siebie kolor tła paska sprawiał, że „60.3 / 75" ginęło pod overlayem (kolejność w DOM malowała overlay NAD tekstem). Naprawione: `.label` dostaje `z-index:2` + ciemny text-shadow (obrys/poświata) — czytelne niezależnie od koloru segmentu pod spodem.
- **Mniej pustej przestrzeni**: usunięty cały blok opisowy „Amunicja — luźna amunicja do przeładowania" / „Pirotechnika — granaty, miny, ładunki wybuchowe" / itd. — sekcja miała sens, dopóki pasek nie pokazywał tych kategorii wprost; teraz są prawdziwymi, kolorowymi segmentami paska (patrz niżej), więc opisowy akapit był czystym szumem. Przy okazji ścieśnione marginesy/gapy legendy.
- **Kolory „nie mają sensu" → rozbicie „Zasobów" na realne kategorie**: stary podział (Broń/Pancerz/Zasoby/Reszta) chował AMUNICJĘ, MAGAZYNKI, PIROTECHNIKĘ, LEKI, PROWIANT i wszystkie 5 Surowców pod jednym zielonym „Zasoby" — a legenda i tak osobno obiecywała 5 kolorów Surowców, których pasek nigdy realnie nie pokazywał. Naprawione: każda z tych kategorii dostaje własny, prawdziwy segment paska + wpis legendy (`config/fov.mjs`-owy wzorzec „jedna funkcja, jedno źródło prawdy" — tu `_categoryOf(item)` w `encumbrance-breakdown.mjs`). To też odkryło dwie realne kolizje kolorów: szary Materiałów konstrukcyjnych (MK) był prawie identyczny z szarym „Reszty", a czerwony Materiałów organicznych (MO) — z czerwonym „Broni" (`config/surowce-data.mjs`, komentarz przy akcentach). Nowy zestaw 13 kolorów dobrany matematycznie (rozstaw barw + celowe różnice nasycenia/jasności dla kategorii bojowych stłoczonych w ciepłej części koła) i zweryfikowany wizualnie — wyrenderowane próbki kolorów obok siebie, nie tylko liczby na papierze.
- Zweryfikowane na żywo na Raynaldzie: pasek poprawnie pokazuje Broń 2,6 kg / Chemia (CH) 3,0 kg / Części elektroniczne (CE) 2,0 kg / Części zamienne (CZ) 1,0 kg / Amunicja 150 g / Pirotechnika 2,1 kg / Leki 200 g / Prowiant 8,0 kg / Reszta 46,0 kg jako osobne, poprawnie pokolorowane segmenty — dokładna zgodność z jego realnym ekwipunkiem, sprawdzona pozycja po pozycji.

### Surowce: Chemia/Części elektroniczne/Części zamienne w jednostkach 100 g, nie 1 kg (`migration/rescale-surowce-units.mjs`)

- Decyzja GM-a: prawdziwa konwersja danych, nie tylko zmiana wyświetlania — dla CH/CE/CZ (MK i MO celowo nietknięte). Migracja `rescaleSurowceUnits()` (ten sam wzorzec dry-run/`{commit:true}` co reszta folderu) mnoży `quantity` razy 10 i dzieli `weight.value` przez 10 dla każdego pasującego stosu — czysty przelicznik zachowujący łączną wagę (kg), nie próg „napraw tylko to, co akurat jest równe 1 kg".
- **Złapane pierwszym dry-runem, zanim cokolwiek zacommitowano**: aktor z flagą `isZbrojownia` (ten sam wzorcowy aktor, którego `createWeapons()`/`createLatarkaStock()`/`createFlaraStock()` też celują) już miał w katalogu „Chemia (CH) 100 g" przy `weight.value: 0.1` — ktoś już dawno ustawił WZORZEC na konwencję 100 g, tej samej, którą ta migracja miała wprowadzić gdzie indziej. Ślepy przelicznik ×10/÷10 „poprawiłby" ten już poprawny wzorzec do 10 g/jednostkę. To dokładnie ten sam problem co `project_catalog_drift_distributed_copies`, tylko w drugą stronę — tym razem to katalog miał rację, a wydane kopie (Raynalda „Litry chemii", Victora „pół kilo elektroniki" — obie na pełnym 1 kg/jednostkę mimo tej drugiej nazwy) się rozjechały. Naprawione: aktorzy z flagą `isZbrojownia` są bezwarunkowo wykluczeni z tej migracji, nawet jeśli podani wprost po nazwie.
- Idempotencja: w przeciwieństwie do reszty migracji w tym folderze (które zbiegają do stałej wartości, więc ponowne uruchomienie samo w sobie nic nie robi), „podziel przez 10" nie ma stałego celu do sprawdzenia — powtórne uruchomienie bez zabezpieczenia podzieliłoby przez 100 łącznie. Każdy przeliczony przedmiot dostaje flagę `surowceRescaled100g` i jest pomijany przy każdym kolejnym uruchomieniu.
- Uruchomione i zacommitowane na żywo: 5 stosów (4 na Raynaldzie, 1 na Victorze von Blitz) przeliczonych; potwierdzona idempotencja (drugi dry-run: 0 wpisów); potwierdzone na pasku udźwigu Raynalda, że łączna waga CH/CE/CZ jest identyczna przed i po (3,0/2,0/1,0 kg — bez zmian, jak powinno być przy czystym przeliczniku).

## Zmiany z 6 września 2026 (3) — Pancerz/Narzędzia/Sprzęt na pasku, naprawa "zablokowanego" Pistoletu na Race

### Pasek udźwigu: trzy nowe kategorie wydzielone z „Reszty" (`actors/encumbrance-breakdown.mjs`)

Żywy przegląd całej drużyny (nie tylko Raynalda) pokazał, że „Reszta" wciąż robiła większość roboty:
prawie każdy ręcznie dodany przedmiot — plecaki, zestawy, manierki, baterie, a co ważniejsze,
kilka prawdziwych pancerzy — ma typ zwykłego `loot`, a nie `equipment`/`tool`. Konkretnie:
Raynalda „Kamizelka Kuloodporna" (6 kg) i Victora „Kurtka ćwiekowana" (prawdziwa nazwa z katalogu
`armor-data.mjs`!) są typu `loot`, więc dotychczasowy warunek `item.type === "equipment"` ich nie
widział — ten sam wzorzec rozjazdu co `project_ammo_wrong_item_type`, tylko dla pancerzy zamiast
amunicji. To zmiana WYŁĄCZNIE na pasku — nie nadaje żadnego realnego bonusu do TT, bo typ
przedmiotu wciąż jest zły; samą naprawę typu (przepisanie na `equipment`) świadomie zostawiono na
później, tylko zaznaczono w kodzie jako coś do zrobienia.

Bez katalogu do dopasowania nazw (inaczej niż Surowce/Prowiant) użyto tego samego, sprawdzonego
wzorca co `prowiant-data.mjs`: luźne dopasowanie po słowach kluczowych w nazwie, nie enumerowana
lista. `type: "tool"` (prawdziwe narzędzia) i konwencja nazewnicza RAW „Mały X" (potwierdzona na
żywej drużynie: „Mały Medyk", „Mały Kłusownik", „Narzędzia małego ślusarza"...) trafiają do
**Narzędzia**. Słowa typu „kamizelka"/"pancerz"/"zbroja"/"kask"/"kurtka ćwiekowana" trafiają do
**Pancerz**. Każdy pozostały `loot` — czyli faktyczna większość dawnej „Reszty" — trafia teraz do
nowego **Sprzęt**, zostawiając „Resztę" jako prawdziwie ostateczny wariant, który na normalnym
arkuszu praktycznie nigdy nie powinien się pojawić.

Dwa nowe kolory (`#7a5230` Narzędzia — ciemny brąz, `#4a5f73` Sprzęt — ciemny błękitno-szary)
dobrane i zweryfikowane tak samo jak poprzednia rewizja palety — wyrenderowane próbki obok
wszystkich 13 istniejących kolorów, nie tylko liczenie odległości barw na papierze.

Zweryfikowane na żywo na Raynaldzie, zgodność pozycja-po-pozycji z jego ekwipunkiem: Pancerz 6,0 kg
(Kamizelka Kuloodporna), Narzędzia 13,0 kg (Mały Medyk 10 kg + laptop wojskowy „narzedzi hackera"
3 kg), Sprzęt 19,0 kg (Plecak Naukowca, Kolczatka ×2, Puszka Coli, urządzenie do hakowania kart,
Balclava, 5 żetonów). Suma wszystkich kategorii (57,05 kg) zgadza się z `system.attributes.
encumbrance.value` (57,1 kg) co do grosza — potwierdza to, że rozbicie jest kompletne, nic nie
"zniknęło" ani nie zostało policzone podwójnie.

### Pistolet na Race wreszcie strzela flarą, nie tylko w ludzi (`weapons/pistolet-na-race.mjs`, nowy plik)

Zgłoszenie: „zrobiłem ATAK, ale nie ma jak zrzucić flary, która daje efekt". Przyczyna: komentarz
w `config/weapons-data.mjs` przy tej broni od początku mówił, że „główne zastosowanie to
sygnalizacja i oświetlenie punktu trafienia (patrz `items/flara.mjs`)" — ale ten link nigdy nie
został zbudowany, wysłana została tylko strona bojowa (ATAK + OBRAŻENIA, jak każda inna broń
palna). Broń miała więc dokładnie jedną aktywność, i to niewłaściwą do sygnalizacji.

Naprawione dodaniem drugiej, niezależnej aktywności **„Wystrzel flarę"** (typ `utility`, jak własna
aktywność rzutu Flary) — wybierasz punkt na mapie zamiast celu, broń zużywa załadowaną Racę
sygnałową i tworzy DOKŁADNIE to samo samodzielne światło co rzucona Flara (ten sam kolor, promień,
czas palenia — `items/flara.mjs` eksportuje teraz `requestFlareLight`/`FLARE_LIGHT`/`BURN_SECONDS`
właśnie po to, żeby to drugie miejsce nie musiało kopiować mechanizmu GM-przekaźnika/wygasania,
tylko go wywołać). Zasięg strzału to zasięg broni (12/30 m) zamiast przelicznika z SIŁy jak przy
rzucie ręcznym — pistolet nie zależy od tego, jak silny jest strzelec, i faktycznie lata dalej niż
ręczna Flara, zgodnie z pierwotnym zamysłem. Aktywność ATAK zostaje bez zmian — strzał w cel to
wciąż osobna opcja (1k4 od ognia, RO na Podpalenie).

Ponieważ broń już istniała u Raynalda przed tą zmianą (katalogowa broń, nie własny plik jak
Latarka/Pochodnia/Flara — nie miała gdzie dostać aktywności przy tworzeniu), doszedł ten sam
mechanizm doszczepiania co przy Flarze: `createItem` + zamiatanie wszystkich istniejących kopii
przy starcie. Potwierdzone na żywo — Raynaldowa kopia dostała aktywność retroaktywnie, bez migracji.

### Prawdziwa przyczyna „zablokowania": bug w przeładowaniu pojedynczej sztuki (`weapons/magazine.mjs`)

Właściwe źródło problemu „broń nie chce strzelać mimo przeładowania": `_performLoadOneAction`
(przycisk „Doładuj 1 nabój"/„+1 nabój" — jedyny sposób przeładowania broni jednostrzałowej typu
Pistolet na Race czy Samoróbka) nigdy nie czyściła stanu komory/przeładowania po włożeniu naboju —
robi to tylko `_performReloadAction` (ścieżka cyklicznego przeładowania dla broni „przeładowanie").
Skutek: po pierwszym strzale flaga komory zostaje `{loaded:false}`, a `reloadState.required` —
`true`; kolejne doładowanie podnosi `mag.current` z powrotem do 1, ale OBIE te flagi zostają
martwe na starych wartościach, więc `_requiresManualReloadBeforeUse` dalej twierdzi, że broń wymaga
przeładowania — mimo że nabój faktycznie jest załadowany. Zweryfikowane na żywo dokładnie na
Pistolecie na Race Raynalda: `mag.current: 1`, ale `chamber.loaded: false` i
`reloadState.required: true` — broń była realnie zablokowana dla KAŻDEJ aktywności (ATAK i nowe
Wystrzel flarę jednakowo), nie tylko dla tej nowej.

Naprawa: `_performLoadOneAction` teraz ustawia `chamber.loaded = true` i czyści `reloadState` po
udanym doładowaniu, tak jak od dawna robi to `_performReloadAction`. Dotyczy każdej broni z
magazynkiem wewnętrznym/bębenkiem i właściwością „ładowanie"/"przeładowanie" ładowaną po jednej
sztuce — czyli też Deer Hunter, R700, Lewar M95, Field 03, Pompka, MGL1S, Moździerz, nie tylko
Pistoletu na Race — więc naprawia ten sam ukryty problem dla każdej takiej broni w drużynie, nie
tylko dla Raynalda. Raynaldowa broń odblokowana ręcznie na żywo (test-strzał przywrócony do 1/1,
żeby nic mu nie ubyło).

Zweryfikowane end-to-end na żywo: synthetic point-pick → „Wystrzel flarę" → karta na czacie →
prawdziwy `AmbientLight` na scenie (te same wartości co Flara: jasne 12 m / słabe 24 m / kolor
`#ff1a1a` / animacja torch 10/10) → po 70 s czasu gry światło poprawnie zamiatane przez istniejący
mechanizm wygasania. Wszystkie 152 istniejące testy nadal przechodzą.

## Zmiany z 6 września 2026 (4) — Podwójne "Doładuj 1 nabój" (`weapons/magazine.mjs`)

Zgłoszenie: Raynaldowy Pistolet na Race miał na karcie DWIE identyczne aktywności „Doładuj 1
nabój". Sprawdzone na żywo na całym świecie: to samo dotknęło trzy bezwłaścicielskie bronie (AK,
Light Fifty, UZI — u nich podwójna „Wymiana magazynka"). Wspólna przyczyna: `syncWeaponMagazine
Activities` (dopisuje aktywności reload/loadOne/magSwap, jeśli ich jeszcze nie ma) była jedynym
mechanizmem „upewnij się, że X istnieje" w całym module BEZ bramki `game.user.isGM` — każdy
podłączony klient (GM i gracz jednakowo) niezależnie decydował „nic jeszcze nie ma, stwórzmy", a
skoro gracz ma prawo zapisu do własnych, osadzonych przedmiotów, oba `item.createActivity(...)`
się udawały. Realny wyścig między dwoma osobnymi przeglądarkami, którego lokalna blokada
(`syncingManagedActivities`) nie mogła złapać — ona chroni tylko przed dwoma wywołaniami NA TYM
SAMYM kliencie w tym samym ticku.

Naprawione dodaniem `if (game.user.isGM)` do obu hooków (`createItem`/`updateItem`) i do
startowego przemiatania `syncAllWeaponMagazineActivities()` przy `ready` — dokładnie ten sam wzorzec,
którego już używają Flara/Latarka/Pochodnia/Pistolet na Race dla własnych aktywności. Sync
magazynek↔uses (`syncAllMagazineUses`) zostaje bez bramki celowo — to deterministyczna funkcja
`mag → uses`, więc nawet gdyby dwóch klientów policzyło ją "jednocześnie", zapiszą ten sam wynik;
tylko tworzenie aktywności jest nie-idempotentne między klientami.

Cztery już istniejące duplikaty skasowane ręcznie na żywo (Raynald/Pistolet na Race „Doładuj 1
nabój"; świat/AK, Light Fifty, UZI „Wymiana magazynka") — zachowany zawsze pierwszy wpis (ten,
który `_findManagedMagazineActivity` faktycznie od zawsze aktualizował), usunięty osierocony drugi.
Pełne przemiecenie całego świata po naprawie: zero pozostałych duplikatów. Wszystkie 152 testy
nadal przechodzą.

## Zmiany z 6 września 2026 (5) — Odzyskane, już narysowane ikony

Zgłoszenie: „chyba brakuje nam ikon, przynajmniej dla ręcznej flary". Sprawdzone systematycznie
(każdy `icon:`/`img:` w `scripts/` porównany z rzeczywistą zawartością `icons/`) — okazało się, że
w większości NIE brakuje ikon, tylko nie były podpięte, dokładnie ten sam wzorzec, który
`chemia-data.mjs`'s własny komentarz z 29 sierpnia już raz opisał i naprawił dla leków/narkotyków.

- **`items/flara.mjs`**: Flara używała `pochodnia_smolowa.svg` jako tymczasowego zastępstwa —
  `icons/weapons/raca_oswietleniowa.svg` (płonący kaganek sygnałowy, dokładnie ten przedmiot) leżał
  nieużywany w tym samym folderze od wcześniejszej paczki ikon. Podpięte.
- **`config/ammo-data.mjs`** („Granat sygnałowy"): reużywał `smoke_grenade.svg`; dedykowany
  `granat_sygnalowy.svg` też już istniał, nieużywany. Podpięte; istniejący egzemplarz u Victora von
  Blitza spatchowany ręcznie na żywo (nowe przedmioty tworzone od teraz dostają go automatycznie).
- **`weapons/addons.mjs`** (aktywności dodatków Bagnet/Granatnik 40mm/Śrutówka .12 Ga): wszystkie
  trzy wskazywały na `icons/activities/...` — folder, który nigdy nie zawierał tych plików (tylko
  generyczne ikony typu akcji). Prawdziwe pliki od dawna czekały w `icons/addons/` (a Śrutówka
  dodatkowo pod inną nazwą: `srutowka-podlufowa.svg`, nie `srutowka.svg`). Podpięte pod właściwe
  ścieżki; żaden gracz nie miał jeszcze zainstalowanego żadnego z tych dodatków, więc nie było
  czego poprawiać na żywo.

Weryfikacja: wszystkie pięć poprawionych ścieżek zwraca HTTP 200 na żywo; 152/152 testów nadal
przechodzi. Prawdziwie brakujące ikony (Raca sygnałowa jako nabój do Pistoletu na Race, cztery
zaślepki craftingowe Narzędzi, opcjonalnie ikona aktywności „Wystrzel flarę" i ~11 generycznych
ikon efektów Chemii) zostały GM-owi przekazane do narysowania — nie skrócone tu, GM prowadzi
własną listę.

## Zmiany z 6 września 2026 (6) — ATAK Pistoletu na Race: pięć zgłoszeń na żywo

Test na żywo ATAK-iem zgłosił pięć rzeczy naraz. Trzy okazały się prawdziwymi lukami, jedna to
osobny, poważniejszy bug w całym systemie amunicji (nie tylko tej broni), jedna to nieporozumienie.

### To jednak nie bug: „karta jest niezwykle rozwlekła"

`_description(w)` w `config/weapons-data.mjs` to jeden, wspólny szablon dla KAŻDEJ broni —
Dostępność pokazuje się zawsze, a akapit `note` i blok „Nie automatyzujemy" (`manual`) pojawiają
się tylko wtedy, gdy dana broń je ma. Zwykły pistolet bez homebrew-owego zastrzeżenia ma mniej
wierszy; Pistolet na Race ma oba, dokładnie tak samo jak Miotacz ognia czy Koktajl Mołotowa —
to ten sam, świadomie ujednolicony szablon, nie coś wyjątkowego dla tej broni.

### Prawdziwy bug: `fixedDamage` był całkowicie ignorowany przez system obrażeń (`weapons/ammo.mjs`)

To wyjaśnia od razu dwa zgłoszenia: „1k4 nigdzie się nie odbija, nie ma jak nałożyć" oraz
„Nałóż ponownie" wyskakujące z czymś, co wyglądało jak błąd dialogu. Zobacz pełny doc comment przy
nowej `_effectiveDamage()` w `ammo.mjs` — w skrócie: `fixedDamage: true` istnieje właśnie po to,
żeby własna tabela obrażeń broni wygrywała ze wspólnym kalibrem (żeby .12 Ga nie spłaszczyło Pompki
4k4 i Dwururki 3k4 do wspólnych 2k4) — ale automat nakładania obrażeń, przycisk ręczny I etykieta
przycisku na karcie czatu wszystkie trzy czytały `caliber.formula` bez wyjątku, ignorując flagę.
Dwa realne tryby awarii z tej samej przyczyny:
- kaliber z INNĄ formułą niż faktyczna tabela broni — R700 (2d8 własne) i Deer Hunter (1k12 własne)
  dzielą kaliber „3006" (formuła „2k6"); Pompka (4k4) dzieli „12ga_s" (formuła „2k4") — po cichu
  rzucały ZŁE kości, bez żadnego błędu, nic nie wyglądało na zepsute;
- kaliber BEZ formuły w ogóle — „race" (Pistolet na Race), „strzykawka" (Strzelba Palmera) —
  automat nic nie robił, ręczny przycisk tylko ostrzegał, a etykieta na karcie pokazywała mglisty
  placeholder zamiast prawdziwych liczb — dokładnie to, co zgłoszono na żywo.

Naprawione jedną funkcją `_effectiveDamage(item, caliber)`: gdy `fixedDamage` jest ustawione (albo
kaliber w ogóle nieznany), bierze własne `system.damage.base` broni, przechodząc na kaliber tylko
gdy broń go nie ma. Naprawia to nie tylko Pistolet na Race, ale też cichy błąd złych obrażeń na
R700/Deer Hunter/Pompce i pewnie kilku innych. Zweryfikowane na żywo (symulowany `dnd5e.
postRollAttack`, Boar jako cel, HP przywrócone po teście): 1k4 od ognia realnie naliczone (4 pkt),
karta czatu prawidłowo pokazuje „OBRAŻENIA — 1K4 OD OGNIA"/„NAŁÓŻ PONOWNIE — 1K4 OD OGNIA" zamiast
starego placeholdera — także retroaktywnie na już istniejących, starszych kartach w historii czatu.

### Prawdziwa luka: flara znikała bez śladu przy użyciu jako broń (`weapons/pistolet-na-race.mjs`)

ATAK nigdy nie robił nic poza zwykłym strzałem — sama raca nie zostawiała żadnego śladu w fikcji.
Naprawione: `onPostRollAttackSpawnImpactFlare` — każdy strzał ATAK-iem (trafiony i chybiony
jednakowo, celowo bez rozróżniania — patrz komentarz przy funkcji) tworzy DOKŁADNIE to samo
samodzielne światło co rzucona Flara / „Wystrzel flarę", w pozycji zaznaczonego tokena celu, przez
ten sam `requestFlareLight`. Zweryfikowane na żywo: światło wylądowało dokładnie na pozycji Boara,
poprawnie posprzątane po teście.

### Prawdziwa luka: brak skrótu do RO Podpalenia (`weapons/pistolet-na-race.mjs`)

„Nie automatyzujemy" RO na Podpalenie to świadoma decyzja z poprzedniej sesji (MG decyduje, jak
przy Koktajlu Mołotowa) — i to zostaje bez zmian. Ale okazało się, że dokładnie taki skrót już
istnieje gdzie indziej: karty granatów (`actors/grenade-inventory.mjs`) od dawna mają przycisk
„RO", który po prostu rzuca `actor.rollSavingThrow` za zaznaczony/wycelowany token i wrzuca wynik
na czat — MG nadal sam decyduje po wyniku, tylko nie musi szukać przycisku RO na karcie celu
ręcznie. `_rollPodpalenieSave` kopiuje dokładnie ten wzorzec dla ST 12 Zręczności tej broni; przycisk
„RO Podpalenie (ST 12)" doczepia się do karty ATAK-u obok przycisku Obrażeń. Zweryfikowane na żywo
— przycisk pojawia się i poprawnie rzuca RO na zaznaczony/wycelowany token.

Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (7) — granaty: MG zawsze potrzebny do narysowania strefy, ognisty efekt z SZABLONÓW

Kontekst od gracza (Sonk): „gra od kiedy dołączyło AI nie jest właściwie grana — to tryb
deweloperski, rzut granatem to byłem ja testujący". Cztery zgłoszenia naraz, wszystkie w
`actors/grenade-inventory.mjs`.

### Prawdziwy bug: rzut granatem kradł przedmiot graczowi, zawsze, każdemu graczowi

„Rzucam granatem jako Sonk, gra mówi że Sonk nie ma uprawnień do stworzenia Drawing. Granat i tak
się odejmuje. Nie powinno tak się rozjeżdżać — strefa w ogóle się nie narysowała. Gra ukradła
graczowi granat."

Sprawdzone na żywo, nie zgadywane: **każdy** granat w katalogu ma obszar „Sześcian …” (tylko
niewybuchowa raca sygnałowa jest kołem), sześciany rysuje się `Drawing`-iem (osobny bug renderowania
`MeasuredTemplate` typu „rect” w v14 — patrz komentarz przy odpowiedniej gałęzi w
`_spawnExplosiveMarker`), a `DrawingDocument.canUserCreate` to płaskie
`user.hasPermission("DRAWING_CREATE")` bez żadnego wyjątku dla właściciela dokumentu — w
przeciwieństwie do `MeasuredTemplateDocument`, które przepuszcza zwykłego gracza, gdy `author`
szablonu to on sam. `DRAWING_CREATE` w tym świecie mają role `TRUSTED/ASSISTANT/GAMEMASTER`;
wszyscy gracze są zwykłym `PLAYER` (zweryfikowane wprost przez `canUserCreate`/`game.permissions` w
konsoli, nie założone). Czyli: **każdy** rzut prawdziwym granatem i **każda** mina (zawsze
`Drawing`, niezależnie od kształtu) zawsze zawodziły każdemu graczowi — a że to był odrzucony
Promise bez żadnego `catch`, a ilość sztuk odejmowano w tej samej funkcji *przed* tym wywołaniem,
granat znikał z ekwipunku bez śladu na mapie i bez karty na czacie.

Naprawione dokładnie tym samym wzorcem co własne światło Flary (`flara.mjs`): rzucający zapisuje
zwykłą, niewymagającą uprawnień flagę na WŁASNYM aktorze (`explosivePendingPlacement`) — to zawsze
się udaje — a każdy podłączony klient reaguje na `updateActor`; tylko `game.user.isActiveGM`
faktycznie tworzy `Drawing`/`MeasuredTemplate`. Zweryfikowane na żywo wprost przez zapis tej flagi
na aktorze (Boar) i obserwację reakcji GM-owego klienta: poprawna pozycja, rozmiar, flagi — dla
wariantu sześcianu, koła i miny osobno.

### Nowość: efekt wybuchu z tił znalezionych w scenie „!!SZABLONY!!”

Gracz zauważył 5 gotowych sprite'ów w scenie-brudnopisie „!!SZABLONY!!” i zapytał, czy da się ich
użyć (rozciągniętych?) do wybuchów granatów. Skopiowane do `vfx/` modułu pod opisowymi nazwami
(`config/explosion-vfx.mjs` — tam pełne wyjaśnienie, dlaczego akurat te dwie rodziny i dlaczego
rozmiar liczony w KRATKACH sceny docelowej, nie w pikselach referencyjnej sceny SZABLONY — te dwie
sceny mają różną liczbę pikseli na metr, sprawdzone na żywo, nie założone):
- 4 warianty koncentrycznych „pierścieni” wybuchu (`explosion_ring_xl/l/m/s.png`) dla obrażeń
  wybuchowych/siecznych/itp. — dobierany wariant najbliższy naturalnym rozmiarem docelowej strefie,
  żeby duży wybuch (Odłamkowy, 9 m) nie dostawał tego samego rozciągniętego sprite'u co mały
  (improwizowany, 3 m);
- 1 wariant płomienia (`fire_burst.png`) dla Koktajlu Mołotowa / Granatu zapalającego — rozpoznawane
  po `type: "fire"` z istniejącego już `_parseDamageSpec`, zero nowego parsowania tekstu.

Granaty dymne/gazowe/hukowe świadomie nie dostają żadnego efektu — nie mają w tekście efektu ani
jednej kości obrażeń, więc nie ma czym rozróżnić „to nie jest wybuch ani ogień”; to prawdziwa,
otwarta luka w assetach, nie coś naprawionego na pół gwizdka podstawionym złym sprite'em.

### Odpowiedź na „czy da się zgasić efekt razem ze strefą? czy to pora na Midi-QoL?"

Efekt jest `.persist()`owany i `.tieToDocuments(markerDoc)`owany do TEGO SAMEGO `Drawing`/
`MeasuredTemplate`, który MG i tak usuwa ręcznie, gdy uzna wybuch za rozliczony. Sequencer sam kończy
powiązany efekt w chwili usunięcia dowiązanego dokumentu — zero nowego kroku dla MG, zero osobnego
hooka sprzątającego do utrzymania. Zweryfikowane na żywo wprost: usunięcie samego `Drawing` (bez
żadnego ręcznego `endEffects`) kończy powiązany efekt automatycznie.

Świadomie wybrane zamiast sztywnego czasu „1 runda” — treść katalogu i tak nie jest zgodna sama ze
sobą (Koktajl Mołotowa: „Obszar pali się 1 rundę”; zwykły granat odłamkowy: żadnego dopalania w
ogóle), a „rozliczone” zawsze i tak sprowadza się do tego samego, wspólnego momentu: gdy MG usuwa
strefę. Timer rundowy albo wygasłby za wcześnie, albo zostałby bezsensownie po fakcie — dowiązanie
do tego, co MG i tak już robi ręcznie, jest ściślejsze niż jakikolwiek zegar.

**Midi-QoL nie jest tu potrzebny.** To, o co proszono, to jeden, dobrze pasujący hak Sequencera
(`tieToDocuments`), nie brakująca automatyzacja ataku/obrażeń/RO — a te akurat w tym module są
świadomie ręczne (patrz `feedback_gm_in_the_loop_automation` — automatyzujemy wykrycie, nigdy
zastosowanie). Midi-QoL wchodziłby głęboko w te właśnie ścieżki i musiałby się pogodzić z całą
istniejącą, ręcznie pisaną automatyzacją broni/amunicji/granatów w tym module — nieproporcjonalna
cena za problem, który miał dziesięcioliniowe rozwiązanie.

Zweryfikowane na żywo (zapis flagi na Boarze, symulacja sześcianu/koła/miny, zrzut ekranu wybuchu na
mapie, automatyczne sprzątnięcie po usunięciu `Drawing`), posprzątane po teście. Wszystkie 152 testy
nadal przechodzą.

## Zmiany z 6 września 2026 (8) — pierwsza żywa próba: podwójna grafika i wybuch, który nie znika

Raynald naprawdę rzucił granatem na żywo (poprzednia sesja: pełny GM-relay + VFX). Dwa zgłoszenia z
tej pierwszej realnej próby.

### „Zielony prostokąt z tekstem POD wybuchem — jedna reprezentacja graficzna?"

`Drawing` i efekt Sequencera to dwa osobne systemy renderowania bez wspólnego z-indexu do
przestawienia — nie da się tego „naprawić" priorytetem warstwy. Zamiast tego: gdy wybuch faktycznie
dostaje VFX, `Drawing` rysuje się teraz PRAWIE bez śladu (bez obramowania, bez etykiety), a etykieta
przenosi się NA sam sprite wybuchu przez `.text()` Sequencera — dzięki temu tekst i grafika to
dosłownie jeden obiekt, więc nie ma czego przestawiać. Bez VFX (granaty dymne/gazowe/hukowe albo brak
Sequencera) prostokąt zostaje dokładnie taki jak był — wtedy to jedyna grafika, jaka jest.

Pułapka po drodze: `Drawing` całkiem bez obramowania, wypełnienia i tekstu narusza własną walidację
Foundry („Joint Validation: Drawings must have visible text, a visible fill, or a visible line") —
`createEmbeddedDocuments` cicho nic nie tworzy, zostawiając osierocony, niedowiązany efekt Sequencera
(znaleziono to wprost w logu konsoli, nie zgadnięte). Naprawione zostawieniem znikomego, ale
niezerowego wypełnienia (`fillAlpha: 0.02`) — technicznie „widoczne" dla walidacji, w praniu
niewidoczne, tym bardziej pod nieprzezroczystym sprite'em wybuchu na wierzchu. Zweryfikowane na żywo
zrzutem ekranu — pojedyncza, czytelna etykieta na wybuchu, bez śladu prostokąta.

### „Minęła minuta, wybuch dalej stoi — nie widzę po co"

Zgadza się — `tieToDocuments` kończy efekt razem z `Drawing`, ale tylko gdy MG faktycznie go usunie
ręcznie; sam upływ czasu w grze nic nie sprzątał. Dodano drugi, niezależny mechanizm:
`EXPLOSIVE_MARKER_LIFETIME_SECONDS` (60 s) na każdym niebędącym miną znaczniku, zamiatane na
`updateWorldTime` (wzorem `flara.mjs`) — który z dwóch, usunięcie ręczne czy zamiecenie po czasie,
nastąpi pierwsze, kończy to samo dowiązanie. 60 s wybrane wprost z matematyki gracza („rundę to 6 s,
minęła minuta to dziesięć rund") — i, jak się okazało, pasuje też do własnego tekstu katalogu:
Koktajl Mołotowa („pali się 1 rundę" = 6 s) i trio dymny/gazowy/hukowy („1 min" = 60 s) oba kończą
się o czasie lub wcześniej, nigdy po fakcie. Miny świadomie wyłączone z zamiatania — uzbrojona mina
ma trwać do wyzwolenia/rozbrojenia, nie wygasnąć samoistnie.

„Może zostawiłbym wypaloną plamę" — to już zanotowany, nie zbudowany pomysł w `PLAN_shooting_vfx.md`
(„scorch/burn marks... needs a bespoke decal/tile system"); nie budowane teraz, bo o to akurat nie
proszono wprost.

Zweryfikowane na żywo: zapis flagi + odczyt pól `Drawing` (bare gdy VFX, widoczny bez VFX), symulacja
`updateWorldTime` z już-wygasłą flagą (znacznik i powiązany efekt znikają razem), zrzut ekranu z
czytelną etykietą na wybuchu. Realny znacznik z rzutu Raynalda (sprzed tej poprawki) zostawiony bez
zmian — nie dostanie retroaktywnie flagi wygaśnięcia, bo powstał przed tą sesją; do ręcznego usunięcia
kiedy MG uzna za stosowne. Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (9) — etykieta na wybuchu była ogromna

Natychmiastowa obserwacja po (8): „tekst «granat improwizowany» jest absolutnie ogromny".

Prześledzone wprost w źródle Sequencera (`canvas-effects/canvas-effect.js`), nie zgadywane:
`.text()` NIE przyjmuje dosłownego rozmiaru w pikselach — silnik mnoży podany `fontSize` przez
`(150 / canvas.grid.size)` zanim trafi do PIXI. Na realnych scenach tego świata (siatka ~64 px)
to mnożnik ×2,34 — wysłane `fontSize: 24` renderowało się jako ~56 px. Na największym granacie,
którym to testowałem (odłamkowy, 6 kratek), 56 px wyglądało znośnie; na małym, prawdziwym rzucie
Raynalda (improwizowany, tylko 2 kratki) to samo ~56 px wyglądało absurdalnie wielkie względem
maleńkiego sprite'a — stąd rozjazd między moim testem a zgłoszeniem.

Naprawione podzieleniem z góry: `fontSize: 22 * (canvas.grid.size / 150)`, co daje stały,
rozsądny ~22 px na wyjściu niezależnie od rozdzielczości siatki danej sceny. Zweryfikowane na
żywo liczbowo (`fontSize` wysłane do Sequencera: 9,39 → `9,39 × 150/64 = 22`) i zrzutem ekranu na
tym samym małym granacie.

Przy okazji: realny znacznik z rzutu Raynalda (ten sam z (8), zostawiony wtedy bez zmian) rzeczywiście
używał starego, zbyt dużego rozmiaru — to na nim gracz to zauważył. Skoro poprawka jest czysto
kosmetyczna i odwracalna, podmieniono na żywo tylko jego efekt VFX (ten sam plik, pozycja, rozmiar,
`tieToDocuments`) na wersję z poprawną czcionką, zamiast zostawiać go brzydkim do czasu aż sam
wygaśnie/MG go usunie — sam `Drawing` (i jego 60-sekundowe wygaśnięcie z (8)) nietknięty.

Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (10) — nadal za duże, i dlaczego nigdy się nie zawijało

Po (9): „poszło z ogromnego na XL. I to MUSI być małe, może być średnie co najwyżej. I czemu nie
łamie linii przy «granat\n»?"

Sprawdzone na żywo bezpośrednio na drzewie PIXI (nie zgadywane): własne przeskalowanie sprite'a
wybuchu (z `.size()`) w ogóle NIE dociera do tekstu — realny `worldTransform` etykiety odpowiadał
dokładnie zoomowi kamery, zero wkładu od skali sprite'a. Więc „ogromne → dalej XL" to nie był
rozmiar pojedynczej litery ustatkowujący się w dół — to CIĄG ZNAKÓW szedł jedną linią na pełną
szerokość, bo PIXI nigdy nie zawija tekstu samo z siebie, a `wordWrap` nigdy nie było ustawione.
Stąd też pytanie o „granat\n" — nie łamało linii, bo zawijanie było zwyczajnie wyłączone.

Naprawione dwiema rzeczami naraz, nie jedną:
- `fontSize` skaluje się teraz łagodnie Z ROZMIAREM wybuchu (16–24 px efektywnie, dla 2–6 kratek) —
  „małe" przy małym granacie, „średnie" co najwyżej przy dużym, zamiast jednego sztywnego rozmiaru
  na wszystko;
- `wordWrap:true` z `wordWrapWidth` przyciętym do własnej szerokości sprite'a na ekranie
  (`sizeSquares * canvas.grid.size` — ta sama arytmetyka co `.size()`, i ta sama przestrzeń
  współrzędnych, w której faktycznie żyje tekst), `breakWords:false` (łamanie tylko MIĘDZY słowami,
  czyli właśnie po „granat", nie w środku wyrazu), `align:"center"` dla równych wielolinijkowych
  etykiet pod wyśrodkowanym sprite'em.

Zweryfikowane na żywo wprost na rzeczywistych, świeżych rzutach gracza (nie tylko moich testach) —
„Is good now!" po ponownym przeładowaniu. Sprzątnięte wyłącznie własne testowe znaczniki; rzuty
gracza sprzed tej poprawki zostawione bez zmian (nie dostaną retroaktywnie zawijania ani nowego
rozmiaru — wygasną same po 60 s albo do ręcznego usunięcia).

Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (11) — ślady po wybuchu (scorch marks)

Propozycja gracza: własny obrazek (`graphicscrate-scorch-mark-1a_prev_sm.webp` — czarny,
piórkowany rozprysk na białym tle), trwałość ~1 rok, pod wybuchem, 50% krycia, tryb „darken".
Zapytany wprost „czy to ma sens" — tak, z jedną poprawką: **nie jako Tile**. Sprawdzone wprost
w źródle rdzenia (`common/documents/tile.mjs`), nie zgadnięte: `TileDocument` w ogóle nie ma
pola trybu mieszania (blend mode) — tylko `alpha`/`occlusion`/`video`. Prawdziwy Tile z
nieprzezroczystym białym tłem malowałby biały kwadrat na terenie, nie da się tego obejść bez
ręcznego grzebania w PIXI przy każdym odświeżeniu. Trwały efekt Sequencera dostaje
`.blendMode()` od ręki i jest równie trwały — `.persist()` już przeżywa przeładowania tak długo,
jak każemy, a to jedyne, czego naprawdę potrzebuje „ma trwać z rok".

Zaimplementowane w `_spawnScorchMark` (`grenade-inventory.mjs`) + nowa tabela w
`config/explosion-vfx.mjs`:
- rozmiar skalowany proporcjonalnie do wielkości wybuchu (`SCORCH_SIZE_FRACTION = 0.6`, BEZ
  dolnego progu — mały granat zostawia naprawdę mały ślad, zero „przynajmniej tyle", zgodnie
  z wyraźnym zastrzeżeniem gracza w trakcie tej sesji);
- `zIndex:-1` względem sprite'a wybuchu (domyślny 0) — jawnie przypięte, nie zgadywane po
  kolejności tworzenia;
- śledzony we WŁASNEJ liście flag na scenie (`activeScorchMarks`, `[{name, expiresAt}]`) —
  dokładnie ten sam wzorzec co `flara.mjs`'s `FLAG_ACTIVE`/`_sweepExpiredFlareLights`, tylko
  bez dokumentu do powieszenia flagi (tu nie ma żadnego — sam Sequencer effect), więc lista
  sama w sobie jest trwałym rekordem;
- świadomie NIEPOWIĄZANY z `markerDoc`/60-sekundowym wygaśnięciem znacznika wybuchu — cały
  sens śladu to przeżycie wybuchu o rzędy wielkości, nie zniknięcie razem z nim.

Zweryfikowane na żywo: mały (2 kratki) i duży (6 kratek) test granat — rozmiar śladu wyszedł
proporcjonalnie 1.2 i 3.6 kratki; zrzut ekranu potwierdza ślad widoczny POD pierścieniem
wybuchu, dokładnie w jego ciemnym środku; wymuszone wygaśnięcie znacznika wybuchu (60 s) usunęło
`Drawing` i pierścień/ogień, ale NIE ruszyło śladu (potwierdzone: 2 efekty przed, 2 po); osobno
wymuszone wygaśnięcie JEDNEGO wpisu w `activeScorchMarks` poprawnie zakończyło tylko ten jeden
efekt, zostawiając drugi (z prawdziwym ~rocznym terminem) nietknięty.

Na marginesie: nazwa pliku źródłowego („..._prev_sm") sugeruje, że to może być podgląd/próbka
z marketowego pakietu (GraphicsCrate), nie finalny zakupiony plik — warto sprawdzić przed
pokazaniem graczom, nieblokujące tutaj. Też: obrazek to miękki, piórkowany gradient szarości, nie
czysta czerń/biel — `multiply` prawdopodobnie da gładsze, bardziej proporcjonalne przyciemnienie
niż `darken` (który operuje per-kanał minimum i może wypadać niemal bez efektu na średnio ciemnym
terenie) — zostawione na `darken` zgodnie z wyraźną prośbą, ale to jedno słowo do zmiany, gdyby
na żywo nie wyglądało jak trzeba.

Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (12) — Raynaldowy gear: 9 ikon + prawdziwe statystyki (batch 39)

Wsad: arkusz `Weapons_Resize_39.jpg` (siatka 3×3), 9 przedmiotów „dla Raynalda, do podmiany złych
ikon" + „rozwiń cenę/wagę/opis". Sześć z dziewięciu to domknięcie luk z poprzedniej sesji ikon
(commit 239813e); trzy to nowe przedmioty (składana kolczatka, laptop wojskowy, emulator kart).
Każda pozycja sprawdzona wprost w źródłach (podręcznik `Podrecznik/source.txt`, katalogi modułu)
zanim cokolwiek wymyślono — nie zgadywane hurtowo.

### Co znaleziono w podręczniku (nie zgadnięte)

- **Kolczatki**: pełna, gotowa zasada RAW: RO Zręczność ST 15 przy wejściu na obszar 1,5×1,5 m,
  inaczej 1 obrażenie kłute + Szybkość 0 do początku następnej tury; zbieranie 10 minut; opona
  pojazdu automatycznie przebita; nie działa na maszyny gąsienicowe/kroczące. Cena/waga/dostępność:
  10 gb / 0,5 kg / 40%.
- **Wózek (dwukółka)**: 20 gb / 50 kg / 70%; osobny blok „WÓZEK TYPU DWUKÓŁKA": PW 50, TT 15,
  Ładowność 100 kg, ciągnie 1 średnia istota lub 2 małe.
- **Sprzęt do wspinaczki**: 20 gb / 6 kg / 50% — znaleziony przypadkiem w tej samej tabeli co
  Kolczatki (forma „wspinaczki" nie pasowała do wcześniejszego wzorca wyszukiwania „wspinaczkow…").
- **Laptop wojskowy**: 140 gb / 7 kg / 5% (tabela K100 Elektronika/Sprzęt) + osobna zasada:
  Ułatwienie do Testów Inteligencji tym sprzętem, może zastąpić Narzędzia małego hakera + osobna
  receptura craftingowa (Schematy hakerskie): ST 30, 140 godzin, 50 CE + 1 CH + 14 CZ + 5 MK.
- **Strzały** (wiązka 20 szt., pozycja craftingowa, nie amunicja bojowa): brak własnego wpisu w
  podręczniku — wyprowadzone jako dokładnie 20 × pojedyncza „Strzała" z tabeli Amunicji
  (1 gb / 0,03 kg), zgodnie z „20 strzał" jako startowym ekwipunkiem gdzie indziej w katalogu.
- **Sidła** i **Emulator kart magnetycznych**: sprawdzone wprost — brak w podręczniku. Ceny/wagi
  to szacunek MG (Sidła: 5 gb/0,3 kg/60%; Emulator: 25 gb/0,1 kg/15%, wzorowany na „Wytrychach
  elektronicznych" 25/0,5 kg/5%), jawnie oznaczone jako takie w opisie przedmiotu, nie ukryte
  pod pozorem RAW.

### Kolczatki: awans z zaślepki do prawdziwego przedmiotu z akcją

Kolczatki (i cztery inne: Sidła/Sprzęt do wspinaczki/Strzały/Wózek) były `GEAR_PLACEHOLDERS` w
`gear-data.mjs` — nie wycenione, TODO, tylko cel linku. Cztery zwykłe wygraduowały w miejscu (dalej
`loot`, teraz w nowej tabeli `REAL_GEAR` w tym samym pliku, z prawdziwą ceną/wagą/opisem). Kolczatki
dostały coś więcej — realną akcję „Rozłóż kolczatki" (nowy plik `items/kolczatka.mjs`, dokładnie ten
sam szkielet co `flara.mjs`: gracz wskazuje punkt na mapie, ilość się zmniejsza, zapisywana jest
zwykła flaga na WŁASNYM aktorze, każdy klient reaguje, tylko aktywny MG tworzy uprzywilejowany
dokument) — więc przeszły z `type:"loot"` na `type:"consumable"`.

**Dlaczego prawdziwy `Tile`, nie efekt Sequencera**: obrazek gracza (`vfx/spike_strip.png`,
sprawdzone live przez PIL: 2172×724 px, realna przezroczystość — każdy róg to (0,0,0,0), nie
zamalowane białe tło) nie potrzebuje trybu mieszania, więc nic nie stoi na przeszkodzie zwykłemu
Tile'owi. To też naprawia ograniczenie zgłoszone tej samej sesji przy śladach po wybuchu — Tile
(w przeciwieństwie do trwałego efektu Sequencera) daje MG normalne zaznacz/przesuń/obróć/zmień
rozmiar/usuń na płótnie, bez Menedżera Sequencera. Rozmiar: 3×1 pola (proporcja 3:1 dokładnie jak
oryginalny obrazek), środkowany na wskazanym punkcie — **uwaga**: `TileDocument.x/y` w v14 to
ŚRODEK siatki, nie róg (odwrotnie niż `Drawing`/`MeasuredTemplate` gdzie indziej w tym pliku),
więc odjęcie połowy szerokości byłoby błędem o pół pola — nieużyte tu celowo.

Świadome odejście od RAW: podręcznikowy obszar efektu to 1,5×1,5 m (jedno pole), rozsypywane
„na sąsiadującym z tobą obszarze" — nowa grafika to długi, składany pas na drogę, więc postawiono
na swobodne wskazanie punktu (jak przy granatach), nie ograniczenie do sąsiedniego pola. Opisane
wprost w opisie przedmiotu jako rozbieżność do rozstrzygnięcia przez MG, nie ukryte. RO/obrażenia/
przebicie opony pozostają ręczne (MG rozstrzyga) — zautomatyzowane jest tylko postawienie znacznika.

### Podchwycony błąd na żywo: flagi się scalają, nie zastępują

`createRealGear`'s upsert wywoływał `.update(data)` na już-istniejącym placeholderze — ale
Foundry domyślnie SCALA obiekt `flags`, nie zastępuje go, więc stara flaga
`craftingPlaceholder:true` zostawała, mimo że przedmiot dostał już prawdziwą cenę/wagę/opis.
Złapane na żywo (nie w testach — `placeholderFlagGone` sprawdzone wprost po migracji), naprawione
jawnym kluczem kasującym Foundry (`"flags.MODULE_ID.-=craftingPlaceholder": null`) w obu miejscach,
które robią ten update (`createRealGear` i migracja poniżej).

### Migracja: `migrate-gear-graduation.mjs`

Jak `migrate-pistolet-race.mjs` (ten sam kształt: `commit:false` = podgląd, `commit:true` =
zastosuj, opcjonalny filtr `actors`). Znaleziono na żywo DWA różne kształty starych kopii, nie
tylko ten „czysty": prawdziwy `GEAR_PLACEHOLDERS`-owy stub (flagi `craftingPlaceholder`+`gearId`)
ORAZ luźny, ręcznie wpisany wiersz bez żadnych flag modułu — dokładnie to znaleziono na Raynaldzie:
przedmiot nazwany „Kolczatka" (liczba pojedyncza), `type:"loot"`, `img` wskazujący wprost na plik
portretu jego własnego aktora (`worlds/OUTPUT/characters/.../avatar.png"`) — nie błąd we wspólnym
katalogu, tylko domyślny obrazek z jakiegoś wcześniejszego hurtowego importu postaci, nigdy
niczyim kodem nie dotknięty. Migracja dopasowuje więc PO NAZWIE (odporne na liczbę pojedynczą/mnogą,
bez nawiasów) dla przedmiotów bez żadnych flag modułu, nie tylko po fladze — wystarczająco wąsko
(pięć charakterystycznych polskich nazw), żeby przypadkowa kolizja z czymś niezwiązanym była
mało prawdopodobna.

### Zweryfikowane na żywo (nie tylko w Quench)

- `game.neuroshima.tests.run()` — 152/152 przed i po każdej zmianie.
- Podgląd migracji (`commit:false`) poprawnie znalazł: Raynald/„Kolczatka" ×2 (luźny wpis) i
  Raynald/„laptop wojskowy (narzedzi hackera)" ×1 (już wcześniej ręcznie dopisany przez gracza/MG —
  potwierdza, że kierunek „laptop zastępuje narzędzia hakera" był oczekiwany, zanim to zaimplementowano);
  Zbrojownia: cztery stare zaślepki. Zero fałszywych trafień na reszcie drużyny.
- Po `commit:true`: wszystkie siedem pozycji poprawnie skonwertowane; Kolczatki na Raynaldzie —
  `type:"consumable"`, właściwa ikona, aktywność „Rozłóż kolczatki" obecna, ilość zachowana (2).
- Aktywność „Wystrzel flarę" (Pistolet na Race) — nowa ikona podpięta w kodzie; istniejący
  egzemplarz na Raynaldzie spatchowany ręcznie na żywo (`activity.update({img})` — działa, choć
  odczyt tej samej, nieodświeżonej zmiennej zaraz po `await` mylnie pokazuje starą wartość;
  świeże pobranie z aktora potwierdza poprawny zapis).
- Kolejność linków „Produkcja" u kowala: sidła/sprzęt do wspinaczki/strzały/wózek/kolczatki
  wszystkie renderują się teraz jako `@UUID[]{}` do prawdziwych przedmiotów (kolczatki wymagały
  osobnego scalenia w `_resolveProdukcjaLinks` — nie są ani w `GEAR_PLACEHOLDERS`, ani w
  `REAL_GEAR`, mają własny plik).
- Pełny przelot „Rozłóż kolczatki" przetestowany END-TO-END synteycznym sygnałem na WŁASNEJ scenie
  testowej (nie na scenie gracza): flaga na aktorze → Tile utworzony poprawnie wyśrodkowany,
  192×64 px (3×1 pola przy siatce 64 px), `rotation:0`, `locked:false`, właściwa tekstura — po
  weryfikacji usunięty ręcznie, zero śladów zostawionych na żywej scenie.

Wszystkie 152 testy nadal przechodzą.

## Zmiany z 6 września 2026 (13) — Pokrycie testowe dla batcha 39 (commit `4a589e9`)

Osobna prośba: przejrzeć całą dotychczasową sesję (efekty wybuchów/ślady po wybuchu z (11) +
gear/Kolczatki z (12)) pod kątem sensownych kandydatów na nowe testy Quench i je dopisać.
Zrobione w granicach własnej doktryny `TESTING.md` (Warstwa 1 dane, Warstwa 4 `__testing`,
Warstwa 5 prawdziwy dokument) — bez ruszania canvas/Sequencera/dialogów, zgodnie z jej §4.

Najcenniejsze znalezisko: nic nie sprawdzało, że wolny tekst granatu (`effect`/`save` w
`GRENADE_TYPES`) faktycznie parsuje się do realnej formuły/RO faktycznie rzucanej z karty czatu
(`grenade-inventory.mjs`'s `_parseSaveSpec`/`_parseDamageSpec`, wystawione teraz przez `__testing`)
— literówka w katalogu cofa się po cichu do wartości domyślnych, bez wyjątku. Dopisany test
przechodzi po całym katalogu, nie próbce. Reszta: `gear-data.mjs` (`GEAR_PLACEHOLDERS`/
`REAL_GEAR`) dostało dokładnie tę samą Warstwę-1 co każdy sąsiedni katalog (był to jedyny bez
pokrycia mimo bycia zupełnie nowym), regresja na żywo złapany błąd scalania flag w
`createRealGear` (`.update()` nie kasuje starego `craftingPlaceholder`), `migrate-gear-
graduation.mjs`'s dopasowanie starych kopii (`__testing`), `kolczatka.mjs` (walidacja + ten sam
wyścig pojedynczego-lotu co Pochodnia — sprawdzone, że KOPIA strażnika faktycznie działa, nie
tylko że wygląda podobnie), tabela assetów `explosion-vfx.mjs`.

152 → 182 testy, wszystkie w istniejącej paczce `dane-ekwipunku` (nowy plik nie był potrzebny —
wszystko tej sesji było ekwipunkiem). Statyczny walidator i pełny żywy przebieg Quench czyste.

## Zmiany z 6 września 2026 (14) — Mały medyk: z placeholdera na gotowy zestaw (commit `c417be3`)

Zgłoszenie: „Raynald ma «Mały Medyk 4/5» — spraw, żeby to był prawdziwy zestaw z 4/5 ładunkami."
Znalezisko zanim cokolwiek napisano: zestaw był **już w pełni zbudowany** — tabela leczenia
warstwowego, zasób na 5 ładunków, integracja Sztuczek (Pan Plaster, Aspiryna i Miętusy), VFX,
wszystko w `items/toolkit-medyk.mjs` (386 linii). Nagłówek `toolkits-data.mjs` twierdził
odwrotnie („Mały medyk... DEFERRED (skip:true)") — nieprawda, poprawione. To była więc głównie
migracja, nie budowa od zera, dokładnie ten sam kształt co Pistolet na Race/Kolczatki.

- **`migration/migrate-medyk-graduation.mjs`** (nowy): konwersja `type:"loot"` → `type:"tool"`
  (granica typu — ten sam gotcha co Pistolet na Race, udokumentowany tam, nie odkrywany drugi
  raz) przez `createToolkits()`, z zachowaniem stanu ładunków sparsowanego OGÓLNIE z nazwy
  placeholdera (`/(\d+)\s*\/\s*(\d+)/`, nie na sztywno „4/5"). Uruchomiona na żywo z
  `commit:true`; zestaw Raynalda pokazuje teraz `uses:{spent:1,max:5}` (4/5), wszystkie 4
  aktywności obecne, zweryfikowane trwałe po przeładowaniu.
- Usunięty **`MEDYK_CHARGES_FLAG`** — eksportowany, ale nigdzie nieużywany (sprawdzone grepem po
  całym `scripts/`) — zapas zawsze naprawdę mieszkał na natywnym `system.uses`. Skasowana też
  osierocona wartość `medyk-charges:0` z Zbrojowni.
- **Nowy prawdziwy przedmiot: „Uzupełnienie Narzędzi Małego Medyka"** (RAW: zestaw bandaży/
  strzykawek/środków przeciwbólowych, cena 5 gb wprost z podręcznika — „Jedno uzupełnienie
  kosztuje zazwyczaj 5 gambli") z realną aktywnością „Uzupełnij zapas": jedna sztuka uzupełnia
  sparowany zestaw medyka do PEŁNA (RAW mówi o zapasie na pięć leczeń jako całości, nie o cenie
  za pojedynczy ładunek) i zostaje przy tym zużyta. Waga/dostępność to szacunek MG (podręcznik
  nie ma na to osobnej tabeli), oznaczone jako takie w opisie.
- Przywrócone dane Raynalda z jego arkusza Roll20 (podane wprost przez gracza/MG na żywo, nie
  zgadywane): biegłość w 5 narzędziach (medyka/aptekarza/chemika/elektronika/hakera — wszystkie
  liczą się dokładnie na 6, zgodnie z arkuszem), biegłość w broni (Biała, Palna krótka) i
  pancerzu (Lekki, Średni).
- Świadomie NIE wyegzekwowane: RAW-owy wymóg „w odległości nie większej niż 1,5 m od pacjenta i
  obie ręce wolne" dla Przywracania PW — zostawiony jako reguła rozstrzygana przez MG, na wyraźną
  prośbę.

10 nowych testów (182→192, paczka `dane-ekwipunku`): walidacja nowego przedmiotu, prowizja
aktywności + ten sam wyścig pojedynczego-lotu co Kolczatki (sprawdzony wprost, nie zgadnięty),
pełny przebieg uzupełnienia (kompletne PRZYWRÓCENIE do pełna, zużycie dokładnie jednej sztuki,
brak zużycia na już-pełnym zestawie), dopasowanie/parsowanie N/M w migracji.

## Zmiany z 6 września 2026 (15) — Bez dna (Pakowanie): Udźwig ×2 + plakietka + blokada duplikatów (commit `9b38bf2`)

RAW (podręcznik, „PAKOWANIE"): „Bez dna. Twój Udźwig użytkowy i maksymalny rośnie dwukrotnie."
Zgłoszenie: zamodelować tę klauzulę, pokazać plakietkę w widoku Ekwipunku — a w trakcie budowy,
osobne zgłoszenie: „Multiple instances of Bez Dna don't do anything. They shouldn't be allowed."

- **`actors/bez-dna.mjs`** (nowy): prawdziwy Active Effect na
  `system.attributes.encumbrance.multipliers.overall` (MULTIPLY ×2) — to własne, udokumentowane
  miejsce dnd5e do tego („Initialize base encumbrance fields to be targeted by active effects" —
  komentarz w jego `attributes.mjs`), potwierdzone czytaniem `prepareEncumbrance()` wprost:
  `overall` mnoży KAŻDY próg (encumbered/heavilyEncumbered/maximum), czyli dokładnie „użytkowy I
  maksymalny" naraz, nie tylko twardy limit. Ten sam kształt synchronizacji co `cichy-krok.mjs`:
  stały 16-znakowy `_id` + `keepId`, kolejka debounce+serializowana per aktor, `createItem`/
  `deleteItem` + przemiatanie na `ready`.
- Rozpoznanie przez wspólny mostek `actors/abilities.mjs` (`hasAbility`), nie osobny regex —
  obejmuje realny przedmiot z compendium (flaga `sztuczka:"pakowanie"`) ORAZ luźny, ręcznie
  wpisany feat Raynalda (alias „bez dna" I „pakowanie" — to drugie też, żeby przyszły realny
  przedmiot nazwany wprost „Pakowanie" też się liczył, nie tylko wyodrębniona klauzula).
- **`actors/encumbrance-breakdown.mjs`**: odrębna plakietka „Bez dna ×2" w legendzie Ekwipunku
  (własny CSS — plakietka koloru-swatcha z pozostałych chipów zgniotłaby prawdziwą ikonę FA do
  niewidocznego kwadracika 9×9 px, trzeba było jawnie zresetować). Tylko odczyt — nigdy nie
  tworzy efektu samodzielnie.
- **Blokada duplikatów** (dopisana w trakcie, na żądanie): `preCreateItem` blokuje drugi feat
  grantujący Bez dna, gdy aktor już jeden ma — `hasAbility` jest bulowe, więc druga kopia i tak
  nic by nie dodała, to czysty bałagan na karcie. Zweryfikowane na żywo wprost przeciwko
  Raynaldowi (próba utworzenia drugiej kopii → `created:false`), nie tylko wyczytane z kodu.
- Znalezione i naprawione na żywo NA Raynaldzie (nie przez ten kod — rozpoznanie było bulowe od
  zawsze, nigdy nie ryzykowało podwójnego mnożnika): DWIE pary prawdziwych duplikatów z
  pierwotnego importu — „Bez Dna"/„Bez dna" (dwie kapitalizacje) i dwa identyczne „Mam pod
  ręką" — zdeduplikowane do jednego z każdego. Sprawdzone na WSZYSTKICH innych aktorach w
  świecie: nikt inny nie ma tego wzorca.
- `sztuczki-data.mjs`: `pakowanie` deklaruje teraz `legacyAbilityKeys` + `auto`/`manual` —
  pokrycie „częściowe" (rozwój Cechy i „Mam pod ręką [I]" świadomie zostają ręczne, tylko „Bez
  dna" jest zautomatyzowane).

9 nowych testów (192→201, paczka `sztuczki-most`): obie ścieżki rozpoznania (flaga compendium +
obie nazwy klauzuli/całej Sztuczki), efekt liczący DOKŁADNIE ×2 względem stanu bez Sztuczki (nie
tylko „jakiś efekt istnieje"), usunięcie efektu przy zniknięciu Sztuczki, blokada duplikatu +
kontrola, że niepowiązany feat nie jest przy okazji blokowany.

## Zmiany z 7 września 2026 (16) — Cichy regres: `game.user.isGM` w `init` ucinał pół startu modułu (commit `46ceb39`)

Zgłoszenie GM-a po restarcie FVTT: „W widoku Ekwipunek karty postaci pasek udźwigu zajmuje 2/3
szerokości zamiast całości" oraz, chwilę później, „kiedy Ekwipunek i Zapasy na karcie drużyny się
scaliły? Czy to celowe? Czy na pewno nic nie zginęło?"

**Pasek udźwigu.** Natywny wiersz nagłówka Ekwipunku dnd5e dzieli miejsce między `.encumbrance`
(nasz pasek) i `<ul class="containers">` (przedmioty-kontenery, np. plecaki) po równo przez flex —
nawet gdy lista kontenerów jest pusta. Raynald nie ma żadnego kontenera, więc pusta lista i tak
zabierała ~1/3 wiersza (330/522 px na żywo). Naprawione jedną regułą w `neuroshima.css`:
`.dnd5e2.actor .top > ul.containers:not(:has(li)) { display: none; }` — `:empty` NIE zadziałało,
bo szablon Handlebars zostawia w pustym `<ul>` węzeł tekstowy z samą spacją/nową linią, co dla
`:empty` liczy się jako „niepuste". Zweryfikowane na żywo: 522/522 px (100%) po poprawce.

**Karta drużyny — dużo poważniejsze.** „Scalenie" Ekwipunku i Zapasów okazało się fałszywym
tropem — `git log` na `party-sheet.mjs` pokazuje dokładnie dwa commity, żaden nie ruszał tablicy
`TABS` (dwie osobne zakładki od samego początku, sierpień 2026). Karta drużyny live pokazywała
`sheetClass: "GroupActorSheet"` (natywna klasa dnd5e) zamiast `NeuroshimaGroupSheet", i
`CONFIG.Actor.sheetClasses.group` w ogóle nie zawierał wpisu modułu — `registerPartySheet()`
nigdy się nie wykonał. Natywna karta grupy nie ma zakładki Zapasy wcale, stąd wrażenie „scalenia".

Przyczyna: `registerMedyk()` jest wołany z bloku `init` w `main.mjs` (musi być — rejestruje typy
aktywności przed załadowaniem dokumentów świata), ale jego dopisany dziś wcześniej backfill
uzupełnień Małego Medyka odczytywał `game.user.isGM` **od razu, synchronicznie**. `game.user` jest
bezwarunkowo `null` przez cały hook `init` — potwierdzone wprost w źródle silnika
(`client/game.mjs`: `initialize()` odpala hook `init`, zanim `setupGame()` w ogóle zdąży wywołać
`initializeDocuments()`, które dopiero tworzy `game.user`). Rzucony wyjątek ucinał **resztę
wspólnego callbacka `init`** w `main.mjs` — cichutko, bez żadnego użytecznego śladu poza jedną
linijką w konsoli. Wszystko zarejestrowane PO `registerMedyk()` w tym samym bloku nigdy się nie
uruchamiało, na każdym starcie świata odkąd dziś wcześniej dopisano ten backfill: `registerToolkitChecks`,
`registerChemia`, `registerToolAvailability`, `registerMapWatch`, `registerDifficultTerrainHint`,
`registerDamageReductionUI`, `registerSheetShell`, `registerVehiclePortraitToggle`,
`registerPartyTravel`, `registerPartySheet`, `registerPartyLootLock` i porządkujący hak
czatowy. (Testy na żywo wcześniej dziś NIE złapały tego — ręczne przeładowanie modułu przez
`import()` do obejścia flakowatości `quenchReady` woła `registerMedyk()` już po `ready`, kiedy
`game.user` istnieje, więc przypadkiem maskowało błąd.)

Naprawa: przenieść jednorazowy backfill do `Hooks.once("ready", ...)`, dokładnie tak jak
sąsiedni listener `createItem` już odkłada sprawdzenie per-przedmiot. Zweryfikowane na żywo:
pełny łańcuch `init` domyka się bez wyjątku, karta drużyny wraca do `NeuroshimaGroupSheet` z
kompletem 4 zakładek (Drużyna/Ekwipunek/Zapasy/Kronika), panel Podróży i rozpiska Zapasów
renderują się poprawnie ze wszystkimi 5 członkami. `npm test` czysto.

Nic nie zostało utracone — dane i kod Zapasów (`party-supplies.mjs`, `party-tab-zapasy.hbs`,
wpis w `TABS`) były cały czas nietknięte na dysku; funkcja po prostu milczące nie startowała.

## Zmiany z 7 września 2026 (17) — Alanowy ekwipunek: mechaniki, nazewnictwo, śmieci (część 1/2)

Zgłoszenie: sześć punktów na Alanie — kolimator/baterie, nomeksowy kombinezon, śmieci
handlowe, ukryty identyfikator, ujednolicenie żetonów kasyna w całej drużynie, i „napraw
co jeszcze zobaczysz". Część 6 (żetony) czeka na odpowiedź GM-a po researchu w transkrypcie
sesji 12 (subagent) — tu tylko punkty 1–4 i 6 poza żetonami.

- **Kolimator + baterie → prawdziwy addon + prawdziwe Baterie.** `ADDON_DEFS.kolimator`
  już istniał (+2 zasięg normalny, wymaga Szyny montażowej, wyklucza się z innymi
  celownikami) — Alanowy luźny `loot` z flagą `ulepszenie:"kolimator"` był dokładnie tym
  samym „niedokończonym awansem" co gear z batcha 39. Rozdzielone na: (a) realny addon-item
  „Kolimator" (etykieta `ADDON_DEFS.kolimator.label` skrócona z „Kolimator + baterie" —
  zmiana widoczna we wszystkich komunikatach systemu addonów, nie tylko u Alana), (b) jeden
  egzemplarz `Baterie` przez już istniejącą, w pełni gotową fabrykę
  `game.neuroshima.baterie.create()` (`items/baterie.mjs` — RAW cena/waga/opis, nikt wcześniej
  jej tu nie użył).
  **Decyzja GM-a: żadna z dwóch broni Alana NIE dostaje Szyny montażowej — to celowe.**
  Alan spróbuje zamontować kolimator w grze i mu się nie uda; naprawiony przy okazji
  komunikat błędu (`weapons.mjs`: właściwość `sm` miała etykietę gołego „SM" — nic nie
  mówiącą graczowi, który nie zna skrótu — rozpisana na „Szyna montażowa", więc
  `isAddonCompatible()` teraz mówi wprost, czego brakuje, zamiast rzucać graczem do MG).
- **HK G3 / M1 US Rifle — poprawiona pisownia + ikony.** `WEAPON_NAME_ALIASES` w
  `weapons-data.mjs` od 2026-08-29 już wiedział, że „H&K G3"→„HK G3" i „M1 Garand"→„M1 US
  Rifle" są przestarzałymi nazwami z importu — ale alias istniał tylko, żeby `auditWeapons()`
  mimo złej nazwy trafił ikonę; nazwa na karcie nigdy się nie zmieniła. `auditWeapons()` na
  Alanie nie zgłosił żadnego rozjazdu w liczbach (broń była już poprawna statystycznie) —
  poprawione ręcznie tylko `name`/`img`, których ten audyt świadomie nie dotyka. Odkryta przy
  okazji prawdziwa ikona `hk_g3.svg` (Alan pokazywał generyczną `fully_automatic_rifle.svg`,
  zgłoszoną jako „ikona AK") — nowa ikona NIE była potrzebna, tylko podpięcie właściwej.
  Rozwiązany też pozorny konflikt: feat „Ulubiona Broń H&K G3" miał w treści opis premii dla
  „M1 US Rifle" — to nie pomyłka nazwy, to KANONICZNA nazwa Alanowego Garanda; przemianowany
  tytuł feata na zgodny z jego własną (zawsze poprawną) treścią.
- **Nomeksowy kombinezon** (`combat/podpalenie.mjs`): brak w RAW, zasada domowa. Jedyna
  dźwignia „obrony przed Podpaleniem", jaką ten system w ogóle wystawia, to rzut na
  ugaszenie się (Zręczność/Akrobatyka ST 10) — więc stąd Ułatwienie, gated na
  `system.equipped` + nowa flaga `flags.<module>.nomex`. Wymagało zmiany typu z `loot` na
  `equipment` (Alan nie miał jak w ogóle założyć/zdjąć wcześniejszej wersji) — `trinket`
  jak Latarka czołówka, nie zbroja (0 AC).
- **Identyfikator — sekret MG.** Nowy moduł `items/gm-secret.mjs`: Foundry nie ma natywnego
  sposobu ukryć JEDEN przedmiot przed właścicielem karty (`_prepareItems` czyta
  `actor.items` w całości, bez `testUserPermission` per-item — sprawdzone w źródle dnd5e).
  Flaga `flags.<module>.gmSecret` + hook `renderCharacterActorSheet` usuwający wiersz z DOM
  wyłącznie u klienta bez `isGM` — dokument zostaje w pełni obecny (liczy się do udźwigu,
  MG go widzi), znika tylko wizualnie graczowi. Opis Alanowego identyfikatora: plakietka
  IT-owej technik „Shaniqua Copperfield" ze zdjęciem i czipem — treść od GM-a. Zweryfikowano
  na żywo, że selektor wiersza (`[data-item-id]`) trafia poprawnie i że MG nadal widzi
  wiersz normalnie; sama gałąź `!isGM` nie była testowalna z tej sesji (brak drugiego,
  gracz-owego klienta pod ręką) — do potwierdzenia przy najbliższej sesji.
- **Śmieci handlowe**: „ceramiczny kubek" ważył 1 kg (absurd dla kubka) — 0,3 kg / 2 gb.
  „okulary daleko wzroczntch" (literówka) → „Okulary dalekowzroczne". Wszystkie trzy
  (kubek/okulary/długopis) przestawione z waluty `gp` na `gb` — patrz niżej.
- **Bonus, znaleziony przy audycie**: `Litr Wody` nie liczył się do zapasów wody drużyny
  wcale — `ZASOBY_KATEGORIE`'s `\bwoda\b` nie łapie dopełniacza „Wody" (inny rdzeń wyrazu,
  nie problem granicy słowa). Dodano `\bwody\b` (bezpieczne — nie łapie „zawody"/"dowody",
  bo tam "wody" nie zaczyna słowa). Naprawiło to od razu WSZYSTKICH: Zapasy drużyny skoczyły
  z 20 l (sama woda GMT400) na 48 l po przeliczeniu — Lorentz, Alan, Victor i Raynald mieli
  ten sam martwy `Litr Wody` na kartach. Przy okazji: `Litr Wody`/`Konserwa` na Alanie
  używały jego WŁASNEGO portretu jako ikony (artefakt importu) — podpięte pod istniejące
  `woda_filtrowana.svg`/`canned_food.svg`, którymi reszta drużyny już się posługuje.
- **Znalezisko szersze niż Alan, świadomie NIE naprawione tutaj**: `CONFIG.DND5E.currencies`
  definiuje wyłącznie `gb` („Gamble") — ale zdecydowana większość istniejących przedmiotów w
  całym świecie (nie tylko Alana) wciąż nosi `denomination:"gp"`, klucz, który już nie
  istnieje w konfiguracji. Naprawione tylko na tym, co ten commit i tak tworzył/dotykał
  (nowy Kolimator, Baterie, poprawki cen śmieci) — pełna migracja wszystkich przedmiotów w
  świecie to osobna decyzja GM-a, nie coś do zrobienia po cichu przy okazji jednej postaci.
- `game.neuroshima.auditWeapons()` / `inventoryAudit.auditInventory()` / `.auditItemCompleteness()`
  uruchomione na całym świecie jako część audytu — zero rozjazdów na Alanie we wszystkich
  trzech (stąd wiadomo, że reszta jego ekwipunku jest już poprawna); audyt broni zgłosił
  rozjazdy na 7 innych aktorach, audyt kompletności na 4 — poza zakresem tego zgłoszenia,
  zostawione GM-owi do przejrzenia osobno.

`npm test` czysto po każdym kroku.

## Zmiany z 7 września 2026 (18) — Żeton Luxor: cztery nazwy/ceny w jedną, plus dług z sesji 12 (część 2/2)

Dokończenie punktu 5 z (17): ten sam fizyczny rekwizyt istniał pod **czterema** nazwami z
**trzema** różnymi cenami (Alan „żeton kasyna 10g" 10 gp×5, Lorentz „Żetony Luxor" 0 gp×10 —
dobra nazwa, zła cena, Raynald „5 zetonów" 0 gp — liczba wpisana w NAZWĘ, nie w `quantity`
(tam było 1!), Piekarz „Żetony" 0 gp×9) plus nieistniejący już klucz waluty `gp`.

Zanim ujednolicono, zlecony subagent przeczesał `Transkrypt Sesja 12.md` (negocjacje płacowe
z Willem) — bo „każdy powinien coś mieć, a niektórzy więcej" wymagało wiedzieć, co faktycznie
się wydarzyło, nie zgadywać:
- **200 gb na głowę** dla całej piątki (Alan/Laffitte/Lorentz/Raynald/Victor) — potwierdzone
  wprost przez MG dwukrotnie („200 gambli po łebka", „200 gambli w żetonach dla każdego").
- Fizycznie na scenie padło tylko **5 żetonów** — i **Lorentz** je zabrał („bierze te pięć
  żetonów, wkłada do kieszeni, ja swoje zainkasowałem"). Nie koliduje z jego obecnym stanem
  (10) — nie ruszane, tylko nazwa/cena.
- **Victor** odmówił przyjęcia samych żetonów bez pokwitowania, dostał **papierowy dług**
  zamiast: kartka podpisana przez Willa, opieczętowana pieczątką Luxoru, warta „200 gb w
  amunicji", wystawiona imiennie na niego. MG explicite: „albo w żetonach, albo w
  pokwitowaniu" — nie jedno i drugie.
- **Alan, Raynald, Laffitte** — należy im się to samo 200 gb, scena nigdy tego nie
  rozstrzygnęła na ekranie (Raynald pyta „a reszta?" trzy razy, bez odpowiedzi). Otwarty
  wątek fabularny, nie zrealizowana wypłata.

**Decyzja GM-a: podążyć za historią dosłownie** (a nie „każdemu po trochu dla wygody):
- Nowy `items/zeton-luxor.mjs` (kanoniczny przedmiot, 10 gb/szt., flaga `zetonLuxor`) +
  `migration/migrate-zeton-luxor.mjs` (dry-run domyślnie, ten sam kształt co reszta folderu;
  bez przejścia granicy typu — wszystko już było `loot`, więc zwykły `update()`, `_id`
  zachowane). Uruchomiona na całym świecie: Alan/Lorentz/Raynald/Piekarz przekonwertowani,
  ilości **zachowane** (5/10/5/9) — u Raynalda poprawnie wyciągnięte z nazwy, nie z `quantity`.
- Victor: NIE dostaje Żeton Luxor. Nowy, osobny przedmiot „Pokwitowanie Luxor (200 gb w
  amunicji)" — flaga `luxorIOU`, cena 0 (to roszczenie, nie gotówka), opis cytujący scenę.
- Alan/Raynald/Laffitte: świadomie nietknięci — dług zostaje długiem, nie przedmiotem.
- Piekarz doliczony przy okazji (czysta higiena nazw/cen na NPC-u, nie decyzja fabularna).

`npm test` czysto.

Po zamknięciu FVTT: `npm run build:packs` + `npm run validate:packs` (wszystkie 14 paczek, nie
tylko `sztuczki` — kilka sesji danych czekało na przebudowę). Zweryfikowane wprost przeciwko
przebudowanej LevelDB (nie tylko logowi builda): opis „Pakowanie" w pakcie `sztuczki` faktycznie
niesie teraz plakietkę „Częściowo zautomatyzowane" z odnośnikiem do `actors/bez-dna.mjs`.
`validate:packs`: wszystkie sprawdzenia przeszły; liczby dokumentów sensowne (sprzęt 6,
narzędzia 22, amunicja 21, granaty 13); brak wiszących UUID.

## Zmiany z 7 września 2026 (19) — Victor: ręczny awans zostawił dziury, plus ekwipunek i Evie

Zgłoszenie: „popraw ekwipunek Victora, wszystkie przedmioty; ręcznie wbiłem mu poziom 3 —
sprawdź spójność builda; zrób listę Sztuczek/mechanik i czego brakuje; prawdopodobnie
wsparcie dla Evie"; plus osobna prośba o listę 9 ikon do zamówienia albo licznik braków.

**Root cause budowy postaci**: Victor ma prawdziwą klasę (Zwiadowca 3) i prawdziwą profesję
(Sędzia), ale trafiony ręcznie, z pominięciem części kroków, jakie zrobiłby Advancement
Manager. Brakowało: **Mój biom** (poziom 1 — sama flaga biomów `["miasto","pustynia"]` była
już poprawnie ustawiona, tylko opisowy item nigdy nie powstał), **Wyjadacz** (poziom 2 — jego
DZIECKO wyboru, „Rzeźnik", istniało samo, osierocone, bez rodzica), **Jeden z nas** i **Rzuć
broń i gleba!** (obie z trzech zdolności Sędziego — tylko „Partner" był obecny). Wszystkie
cztery dociągnięte 1:1 z kompendium `neuroshima-2026-overrides.zdolnosci-klasowe`
(`game.packs.get(...).getDocuments()`, filtr po `flags[...].abilityId`, `toObject()` →
`createEmbeddedDocuments`) — nie odtworzone ręcznie, więc flagi/ikony/coverage-badge są
bit-w-bit identyczne z tym, co dostałby każdy inny Zwiadowca. Przy okazji: „Ulubiona Katana"
(feat) miał poprawną, spersonalizowaną treść i ikonę, ale `flags` był `null` — dorobiony
z kanonicznego `ulubiona-bron-zwiadowca`, żeby przyszłe audyty/migracje go rozpoznawały.
PW (30, KON+2×3 lvl na bazie `PW_D8{first:16,perLevel:4}`) i biegłość +2 — poprawne,
niedotknięte. `system.tools` jest pusty (brak wpisów `klusownika`/`rzeznika`) — sprawdzone i
świadomie zostawione: żaden mechanizm w tym repo nie czyta tego pola dla umiejętności
narzędziowych Zwiadowcy (obie Sztuczki działają przez tekst, nie przez rzut z biegłością), więc
to nie jest objaw regresu specyficznego dla Victora, tylko całego systemu nie-automatyzującego
tej gałęzi — osobna decyzja, gdyby MG chciał to jednak wpiąć.

**Homebrew, świadomie NIETKNIĘTE**: „Osełka"/„Dobycie"/„Zasłona" (bonusy do broni siecznej/
katany, spójne mechanicznie, bez odpowiednika w katalogu) i „Siódme poty." (biegłość w
Prowadzeniu Pojazdów + 50% szybciej) — sprawdzone wprost w `migration/migrate-classes.mjs`:
`"siodme poty."` ma tam JAWNY wpis `null` z komentarzem „homebrew — explicitly leave alone",
czyli to nie jest zgadywanie, tylko potwierdzenie wcześniejszej decyzji. „Doktor Quinn" też
się zgadza — to nie ksywka nadana przez gracza, `pochodzenia-data.mjs` ma dokładnie tę etykietę
jako kanoniczną nazwę zdolności Teksasu (k6 3–4). Żadna z tych czterech nie dostaje automatyki
(tak jak spora część kanonicznych Sztuczek zostaje ręczna) — tylko poprawka ikon (patrz niżej).

**Ekwipunek — z loota na prawdziwy przedmiot** (ten sam wzorzec co przy Alanie: jeśli coś JEST
bronią/pancerzem/amunicją, ma nim BYĆ, nie tylko brzmieć):
- „Kurtka ćwiekowana" (`loot`, opis wprost mówił „KP = 11 + mod. ZRC") → prawdziwy `equipment`
  (lekki, KP 11, ZRC bez limitu, 30 gb). AC Victora był na sztywno wpisanym `calc:"flat"/14` —
  ktoś kiedyś policzył 11+3 ręcznie i wpisał na stałe, zamiast założyć zbroję. Po konwersji
  `calc:"default"` przelicza się sam: **14** (zweryfikowane na żywo) — ale teraz podąży za
  Zręcznością, jeśli kiedyś się zmieni, zamiast cicho się zdezaktualizować.
- „4 sztyki 44 magnum" (literówka „sztyki"/„sztuki", `loot`, 0 gb, bez opisu) → prawdziwa
  amunicja „Naboje .44 Magnum" (`consumable`/`ammo`, katalog `44mag`: 1k10 kłute, 3 gb/0,025 kg
  za sztukę, ×4).
- „combat knife(1d2)" (kostka wpisana w NAZWĘ, `loot` — nie do użycia w walce mimo nazwy) →
  prawdziwy „Nóż taktyczny" (`weapon`, katalog: 1k6 kłute/sieczne, Finezyjna+Lekka, 10 gb),
  aktywność ataku załatana ręcznie (ten sam gotcha co zawsze: auto-wygenerowana aktywność ma
  puste `attack.type`/`damage.parts`).
- „2 race oswietleniowe" (`loot`, 0 gb, ilość w nazwie = 2, `quantity` = 1) → 2× prawdziwa
  **Flara** przez istniejącą fabrykę `game.neuroshima.flara.create({actor, quantity:2})` —
  ten sam rzucany-i-świecący system co reszta drużyny, zamiast martwego stub-a.
- „Medpack 2k6+2" (kostka w nazwie, `loot`) → `Medpak` (`consumable`, jednorazowy, 20 gb —
  szacunek MG, formuła leczenia zostaje w opisie do ręcznego rzutu, bez własnej aktywności).
  **Ta sama poprawka zastosowana też u Evie** — identyczny stub siedział na jej karcie.
- Gotcha złapany w locie: pierwsza próba Medpaka przez zwykłe `item.update({type:"consumable",
  ...})` zwróciła sukces, ale NIC się nie zmieniło (Foundry cicho odrzuca całą aktualizację,
  gdy zawiera zmianę `type` na już istniejącym dokumencie) — naprawione przez ten sam wzorzec
  delete+create, którego reszta tego commita już świadomie używała dla Kurtki/amunicji/noża.
- „Katana": opis mówił „Finezyjna, **Dwuręczna**", ale właściwości to `fin`+`ver`
  (Wersatylna) — literalna sprzeczność z własnymi danymi mechanicznymi, poprawiony tekst.
- „M1 Garand" → „M1 US Rifle" — dokładnie ten sam alias-dryf co u Alana w (17)
  (`WEAPON_NAME_ALIASES`), ikona już była poprawna, poprawiona tylko nazwa.
- Puste karteczki wypełnione realnym opisem/ceną/wagą: „Mały Kłusownik" (0 gb → 10 gb, katalog
  `toolkits-data.mjs`), „Krótkofalówka"/„lornetka"/„klucze" (szacunki MG, jawnie tak opisane).
- Waluta `gp`→`gb` na wszystkim, czego commit i tak dotykał (jak w (17), bez zamiatania
  reszty świata) + ikona „Litr Wody" (portret aktora → `woda_filtrowana.svg`, ta sama
  poprawka co Alan dostał w (17), niedociągnięta wtedy do reszty drużyny).

**Evie (`game.actors` — właścicielka Elessar) — sprawdzona wprost przeciwko własnej
specyfikacji w `Postacie/NPC/Evie.md`**: PW 15 (5×poziom Zwiadowcy Victora, zgadza się), AC 14
(Plate carrier typ I, prawdziwy `equipment`, nie `loot`), Premia Biegłości +2 płaska, dokładnie
2 biegłe RO, Sztuczka „Pierwotny instynkt" + Pochodzenie „Czas patriotów" — wszystko zgodne.
Jedyna naprawa: ten sam `Medpack 2k6+2` stub co u Victora (patrz wyżej). Nieautomatyzowane
i świadomie nietknięte: przywołanie na scenę wciąż ręczne (`Evie.md` już to dokumentuje jako
przyjęty stan, nie TODO) — budowa przycisku/skryptu przywołania to osobna, większa decyzja,
o którą nikt nie prosił wprost. Reszta jej ekwipunku (Kajdanki, Odznaka, Torba patrolowa,
Krótkofalówka policyjna, sama broń AR) nieprzejrzana — Victor był przedmiotem zgłoszenia,
Evie tylko przy okazji.

**Świadomie NIE zbudowane**: generyczny `auditClassProgression()`/`repairClassProgression()`
(odpowiednik `auditWeapons` dla „czy postać ma wszystkie zdolności klasowe należne jej
poziomowi"). Przyczyna źródłowa (ręczny awans pomija kroki Advancement Managera) jest
ogólna, nie specyficzna dla Victora — więc narzędzie miałoby sens, gdyby się powtórzyło.
Nie budowane teraz, żeby nie rozdmuchiwać zgłoszenia o jedną postać w nowy podsystem bez
pytania; zanotowane tutaj jako gotowy do podjęcia pomysł, nie zapomniane zadanie.

**Ikony — nowy licznik zamiast gaszenia pojedynczych braków.** Cztery homebrew-owe Sztuczki
Victora (Osełka/Dobycie/Zasłona/Siódme poty.) nigdy nie dostały ikony — Foundry po cichu
podstawił portret aktora. To pasuje do zgłoszonego wzorca „to się powtarza": zamiast zamawiać
pojedynczy obrazek (marnuje 8 z 9 kafelków siatki Gemini) albo znowu nic nie zanotować,
nowy `dev/icons/MISSING.md` zbiera braki aż do kompletu 9, z gotowym sugerowanym opisem
promptu na każdy wiersz. Aktualnie 5/9 (cztery powyższe + już wcześniej zgłoszony, dzielony
`grenade-signal`/`smoke_grenade.svg` z (16)-erowej rundy Pirotechniki). Następny numer
skoroszytu: **40** (ostatni użyty: `process_grid_39.py`, batch Raynalda z (12)).

Żadne pliki `.mjs` nie zostały zmienione w tym zgłoszeniu — wyłącznie dane na żywo (Victor,
Evie) plus dwa pliki dokumentacji (ten wpis, `dev/icons/MISSING.md`). `npm test` czysto
(nic w kodzie się nie zmieniło, uruchomione mimo to jako standardowa kontrola zamykająca).

## Zmiany z 7 września 2026 (20) — Korekta (19): profesja to wybór JEDNEJ zdolności, nie trzech

Zgłoszenie użytkownika, dosłownie: „You choose ONE per level up of the subclass every couple
of levels. Did you add them all???!" — słusznie. (19) rozdało Victorowi wszystkie trzy
zdolności Sędziego („Jeden z nas", „Rzuć broń i gleba!", „Partner") na podstawie
`PROFESSIONS.sedzia.abilities` w `classes-data.mjs`, czytając tę tablicę jako „to dostajesz,
gdy bierzesz profesję". To było zgadywanie z tabeli źródłowej zamiast sprawdzenia
rzeczywistej konfiguracji Advancement — a ta akurat mówi wprost co innego.

**Zweryfikowane tym razem wprost z przedmiotu podklasy w kompendium**
(`game.packs.get("neuroshima-2026-overrides.profesje")`, dokument „Sędzia",
`system.advancement`): to `ItemChoice` na poziomach 3/6/10, każdy z `choices: { count: 1 }`.
Poziom 3 wybiera 1 z 3 zdolności profesji. Poziomy 6 i 10 wybierają 1 z tej samej puli **albo**
z całej puli Sztuczek — czyli profesja może się skończyć na 1, 2 lub 3 z 3 zdolności, zależnie
od tego, czy gracz w ogóle woli przy 6/10 wziąć profesję zamiast Sztuczki. Victor, na poziomie
3, powinien mieć dokładnie **jedną** — i miał ją od początku: „Partner" (spójne też z tym, że
Evie w ogóle istnieje). „Jeden z nas" i „Rzuć broń i gleba!" nie były brakiem, tylko czymś,
czego jeszcze nie zdążył wybrać — dodanie ich obu było błędem, nie naprawą. Usunięte.

Przy tej samej weryfikacji wyszedł na jaw DRUGI, osobny błąd — tym razem przeoczenie, nie
nadmiar: `ItemGrant` klasy na poziomie 1 to w rzeczywistości **trzy** bezwarunkowe pozycje
(„Mój wróg" — ogólny rodzic, „Mój biom", „Ulubiona broń"), nie dwie. Victor miał wariant
wroga („Mój wróg: Ludzie") wzięty za sam ten feature, ale nigdy nie dostał samego rodzica
„Mój wróg" jako osobnego przedmiotu. Dociągnięty z kompendium tak samo jak reszta w (19).

Stan końcowy na poziomie 3 (14 featów): Mój wróg + Mój wróg: Ludzie + Mój biom +
Ulubiona Katana (poziom 1) · Wyjadacz + Rzeźnik + Kłusownik (poziom 2) · Cichy krok +
Partner (poziom 3) · plus pięć nietkniętych homebrew/Pochodzenia (Osełka/Dobycie/Zasłona/
Siódme poty./Doktor Quinn). To teraz zgadza się 1:1 z realnym Advancement, nie z moim
odczytem tabeli źródłowej.

**Nauka, zapisana wprost, żeby się nie powtórzyła**: `classes-data.mjs`'s `levels{}` to
źródło dla generatora paczek (`dev/classes/gen_features.py`), nie API, które samo mówi
„ile na raz". Znaczenie markerów (`PROFESJA`, `PROFESJA_LUB_SZTUCZKA`) i realna liczba
wyborów żyje w skompilowanym `system.advancement` konkretnego dokumentu klasy/podklasy w
kompendium — to jest prawda, którą trzeba czytać, gdy sprawa dotyczy „ile/które". Ten sam
błąd byłby możliwy na KAŻDEJ profesji w tym pliku (Ganger/Gladiator/Najemnik, Gwiazda/
Kaznodzieja/Mafiozo, itd.) — jeśli kiedyś wypłynie gdzie indziej, to ten sam kształt, ta
sama poprawka.

Żadne pliki `.mjs` nie zmienione (jak w (19)) — poprawka wyłącznie na żywych danych Victora.

## Zmiany z 7 września 2026 (21) — Audyt builda i ekwipunku drużyny (Alan, Lorentz, Laffitte, Raynald) + migracja waluty świata

Realizacja `HANDOFF_party_build_audit.md`. **Piekarz i Kier wyłączeni z zakresu wprost przez
użytkownika w trakcie sesji** — hand-off ich obejmował, ta praca nie. Sekcje 4B (Kier) i
4C (Piekarz) pozostają nierozstrzygnięte.

### Odkrycie, które zmieniło cały audyt: startowa Sztuczka

`Tabele/Sztuczki.md` mówi wprost: „Na starcie postać może wybrać **jedną Sztuczkę** (jeśli
spełnia wymagania) lub **50 gambli**". Żadna klasa nie daje Sztuczki na 1 poziomie
(najwcześniejszy slot to 4), więc przy audycie „czy poziom 3 się zgadza" ta jedna Sztuczka
łatwo wygląda na nadmiar — i o mało nią nie została uznana.

Punkt wyjścia: **żaden feat w całej drużynie nie miał flagi `sztuczka`**. Wszystkie pięć
startowych Sztuczek istniało na kartach, ale jako luźne, nieoflagowane fragmenty z importu
Roll20 — najczęściej **rozbite na osobno nazwane klauzule**, ten sam kształt co Berserk w
`migrate-classes.mjs`'s `ALIASES`. Metoda, która to rozwiązała: szukać tekstu feata **wewnątrz
opisów** dokumentów w paczkach, nie po nazwie feata.

| Postać | Startowa Sztuczka | Na karcie figurowała jako |
|---|---|---|
| Victor | `Samuraj` | `Osełka` + `Dobycie` + `Zasłona` (3 klauzule) |
| Alan | `Szybkie palce` | `Quick Change` |
| Raynald | `Pakowanie` | `Mam pod ręką` + `Bez dna` (2 klauzule) |
| Laffitte | `Patriota` | `Patriota` (dobra nazwa, zero flag) |
| Lorentz | — | brak (potwierdzone z kartą Roll20) |

Najdotkliwszy z tego był Alan: `Szybkie palce` mają `coverage: "auto"` i są w pełni
zaimplementowane w `weapons/magazine.mjs`, więc jego wymiana magazynka w Akcji Bonusowej
**po prostu nie działała** — kod nie miał po czym poznać, że gracz tę Sztuczkę ma.
Scalenie w kanoniczne przedmioty załatwiło to bez pisania linijki kodu.

Scalenie `Pakowania` było bezpieczne dla automatyki `Bez dna`, bo
`ABILITY_DEFINITIONS[BEZ_DNA].aliases` zawiera **oba** kształty (`"bez dna"` i `"pakowanie"`)
— sprawdzone przed scaleniem, nie po.

### Laffitte — brakująca profesja (hipoteza 4A z hand-offu potwierdzona danymi)

Cwaniak 3 bez podklasy. `Cwaniak.system.advancement` ma na poziomie 3 wpis typu `Subclass`
(„Profesja"), więc to była realna dziura, nie wybór. Użytkownik wskazał **Kaznodzieję Nowej
Ery** — i dane to niezależnie potwierdziły: pula poziomu 3 tej profesji to
`Amen / Łaska boża / Mój bóg kule nosi / Tarcza wiary`, a Laffitte miał już feat
`Jachhhhty (Amen)`, który `ALIASES` mapuje na `"amen"` („player's flavour name"). Wybór był
więc dawno dokonany, brakowało wyłącznie dokumentu podklasy. Dograne: podklasa + kanoniczny
`Amen`. Skasowany bezimienny feat-śmieć (pusta nazwa, pusty opis, ikona-awatar).

Konflikt z `PLAN_berserk.md` §6 (Brutal + Kaznodziej w grupie `unarmoredAc`) **nie jest już
aktualny** — jedynym Brutalem był Piekarz, którego Laffitte zastąpił (Sesja 12).

### Raynald — realny nadmiar

Build zgadzał się co do jednej pozycji **poza** ośmioma featami. Usunięte za zgodą użytkownika:
- `Szybkie ręce` (poziom 4) i `Wykształciuch` (poziom 5) — zdolności z przyszłych poziomów;
  Advancement Manager przyzna je sam przy awansie.
- `Pełna micha` — okazała się klauzulą zdolności `Za garść gambli`, czyli profesji **Gwiazda**
  (Cwaniak). Na Specu/Monterze nie miała prawa się znaleźć.
- `Skarb`, `Prosto z fabryki`, `Do ostatniej kropelki` — nie istnieją w żadnym kompendium.
  `Skarb` odwołuje się w tekście do „twojego poziomu Speca", więc kiedyś istniał; dziś nie.

### Ekwipunek — martwe bronie

Trzy bronie miały **zero aktywności** (`system.activities` puste), czyli nie dało się nimi
zaatakować — dokładnie pułapka nr 3 z hand-offu, tyle że zastana, nie stworzona:
- Lorentz `Złoty Desert Eagle` — odbudowany z katalogowego `Desert Eagle`, zachowany opis i
  grawer, `+1` do trafienia wprost z jego własnego opisu, cena 300 gb (decyzja użytkownika).
- Raynald `Pistolet B92` — katalog **ma** wpis `B 92`; sklonowany. Przy okazji magazynek
  wrócił z 9 na katalogowe 15.
- Lorentz `Pochodnia` — część obrażeń bez kości; odtworzona przez istniejącą fabrykę
  `game.neuroshima.pochodnia.create("improwizowana")` (4 aktywności).

Laffitte `Laska` też miała obrażenia bez kości — ustawione 1k6 obuchowe (homebrew, patrz
`TODO_mechanika.md` §4).

Lorentz miał **duplikaty** `Kastet` i `Desert Eagle` — po dwie sztuki, w każdej parze jedna
z opisem i jedna bez, identyczne statystyki i flagi. Skasowane te bez opisu. Warto odnotować,
że pierwsza próba **słusznie się zablokowała**: zabezpieczenie porównywało surową długość
opisu, a „pusty" opis to w rzeczywistości `<p></p>` (7 znaków). Bez porównania po tekście bez
tagów skasowałoby się nie te sztuki.

### Karty postaci — dwa błędy systemowe, oba z importu Roll20

1. **Biegłości**: `armorProf` i `weaponProf` były **puste u wszystkich pięciu postaci**.
   Wyrównane do tabel z `classes-data.mjs`. (Raynald przy okazji stracił `med` — patrz
   `TODO_mechanika.md` §10.)
2. **`ac.calc: "flat"`** u czterech z pięciu — KP wpisana na sztywno, pancerz w ogóle się nie
   liczył. Przełączone na `default` (decyzja użytkownika, świadomie akceptując, że dwie
   postaci tracą po 1 KP):

   | Postać | Przed | Po | Uwaga |
   |---|---|---|---|
   | Lorentz | 13 | **16** | + naprawa kamizelki, patrz niżej |
   | Alan | 15 | 15 | kamizelkę miał **nie założoną** — założona |
   | Laffitte | 13 | 12 | nie nosi pancerza |
   | Raynald | 13 | 12 | Plate carrier typ I, ZRĘ 0 |

Obie kamizelki (`Kamizelka Płytowa` Lorentza, `Kamizelka Kuloodporna ☩` Raynalda) były typu
`loot`, więc nie dawały KP w ogóle. Przekonwertowane na `equipment` przez create+delete
(pułapka nr 2 z hand-offu), dopasowane po wadze: typ III (KP 14) i typ I (KP 12). Nazwy
graczy zachowane, ich opisy dopisane kursywą pod katalogowym.

### Lorentz — Sztuczka od MG

Jako jedyny nie miał startowej Sztuczki (potwierdzone z kartą Roll20). Użytkownik przyznał
mu ją jako gratis „na tanka / HP / odporności / leczenie". Wybrane **`Ćwiczenie czyni
mistrza`** (`req: "Brak"`, powtarzalna, „+2 do jednej Cechy"), bo jako jedyna daje +2 do
Cechy i **nie wymusza noszenia ciężkiego pancerza** (`Pancerny` odrzucony przez użytkownika
z tego właśnie powodu; `Kuloodporność` i tak odpadała — wymaga CHA/MDR/INT 15+, a on ma 8/14/8).
Zastosowane wprost: KON 15 → 17, PW 30 → 33.

### Migracja waluty `gp` → `gb` (cały świat)

Decyzja użytkownika po dwukrotnym wcześniejszym odłożeniu. `CONFIG.DND5E.currencies` zna
tylko `gb`, a świat siedział na `gp`.

- **1055 przedmiotów** zmigrowanych: 522 na 73 aktorach + 533 w katalogu Itemów. Zero błędów,
  zero pozostałości (zweryfikowane osobnym przebiegiem).
- **19 miejsc w 18 plikach źródłowych** emitowało `denomination: "gp"` — to była prawdziwa
  przyczyna, bo każdy nowo tworzony przedmiot odtwarzał błąd. Poprawione; usunięty też
  nieaktualny komentarz „Traktujemy gp jako gb (gamble)" w `ammo-inventory.mjs`.
- **Paczki nie zostały przebudowane** — patrz `TODO_mechanika.md` §6. To jedyna otwarta część.

### Opisy, wagi, ceny

**46 przedmiotów** uzupełnionych. Ceny prowiantu wzięte z `Tabele/Zywnosc.md` (Konserwa 15 gb,
Woda pitna 1 gb/l), surowce z `Tabele/Narzedzia.md` (CH/CZ/CE = 1 gb/100 g). Reszta —
głównie zbieractwo Lorentza, które miało hurtem wagę 1 kg i cenę 0 — wyceniona ręcznie i
opatrzona opisem.

Po przebiegu w całej drużynie zostały **dwie** pozycje bez ceny i obie tak mają zostać:
`Pokwitowanie Luxor` Victora (dokument, nie towar) i `Pochodnia Improwizowana` Lorentza
(katalogowa cena to 0 — robi się ją ze śmieci).

Naprawione też: `Medpak` Victora i Evie były typu `consumable` zamiast `lekarstwo` —
zdjęte istniejącym `inventoryAudit.repairChemia()` (2/2, audyt schodzi do zera). `Nóż
taktyczny` Victora dostał brakującą `availability: 70` z `auditWeapons()`.

### Ikony

**Zero nowych pozycji w `dev/icons/MISSING.md`.** Po audycie każdy przedmiot drużyny
inny niż feat wskazuje na realną ikonę modułu. Jedyny znaleziony błąd był tego rodzaju,
który ten plik każe naprawiać w miejscu, a nie kolejkować: `Litr Wody` Lorentza wskazywał na
portret aktora, choć `woda_filtrowana.svg` istnieje i używają go wszyscy pozostali.
Pozostałe dwie ikony-awatary siedzą na featach (`Siódme poty.`, `Mizoofobia`), które są
z tej kolejki wyłączone z definicji.

### Testy

201/201 przechodzi (`game.neuroshima.tests.run()`).

## Zmiany z 8 września 2026 (22) — TODO mechaniczne z audytu (22): Samuraj, Pochodzenie Victora, treść Koloru Kobaltu

Realizacja `TODO_mechanika.md` spisanego przy audycie (21). Zakres bez zmian: Victor, Alan,
Lorentz, Laffitte, Raynald — Piekarz i Kier nadal poza zleceniem.

### Samuraj — pierwsza Sztuczka wręcz z realną automatyką (`actors/samuraj.mjs`)

Trzy z czterech klauzul, `coverage: none` → `partial`:
- **+1 do Testu Ataku** bronią sieczną — hak `dnd5e.preRollAttack`
- **+1 do obrażeń** bronią sieczną — hak `dnd5e.preRollDamage`, dokładany do pierwszego rzutu,
  nie do każdej części obrażeń
- **TT +1** z bronią sieczną w ręku — Active Effect na `system.attributes.ac.bonus`

Czwarta („wyciągnięcie finezyjnej broni siecznej bez Darmowej Interakcji") jest zadeklarowana
w `manual`: ten system nie śledzi darmowych interakcji jako zasobu, więc nie ma czego zaczepić.
Lepiej powiedzieć to wprost, niż udawać automatykę.

Dwie decyzje warte zapisania:
- **„Broń sieczna" = broń, której obrażenia zawierają `slashing`**, niekoniecznie wyłącznie.
  Nóż taktyczny Victora zadaje „kłute+cięte" i wg literalnego brzmienia zasady nadal jest bronią
  sieczną. Czytamy `system.damage.base.types` **oraz** typy z części obrażeń aktywności, bo broń
  z katalogu wypełnia jedno albo drugie zależnie od fabryki, którą powstała.
- ⚠️ `damage.parts[].types` to **Set**, nie tablica. `JSON.stringify` na tym zwraca `{}`, przez co
  pierwsza wersja wykrywania „widziała" broń bez typów obrażeń. Ta sama klasa pułapki co
  `system.activities` z ARCHITECTURE.md §10 — stąd `_types()` w tym pliku.

Bonusy biorą broń **z aktywności**, nie „jakąkolwiek założoną" — inaczej katana w plecaku
podbijałaby strzał z karabinu. Efekt TT dopina się i odpina na `updateItem` przy zmianie
`system.equipped`, czego „Bez dna" nie musi robić (tam warunkiem jest samo posiadanie Sztuczki).

Zweryfikowane na żywo na Victorze przed zamknięciem świata: KP 14 → 15 z kataną w ręku, 14 po
jej zdjęciu, 15 po ponownym założeniu; `+1` doklejane kataną, zero przy M1 US Rifle.
Siedem testów w `sztuczki-combat.test.mjs`.

### Victor — Pochodzenie Teksas → Detroit

Audyt (21) zostawił Victorowi feat `Siódme poty.` jako „homebrew, bo `ALIASES` każe nie ruszać".
Sprawdzenie pokazało co innego: to **prawdziwa zdolność Pochodzenia Detroit** (k6 1–2), a tekst
na karcie zgadza się z paczką co do słowa. Victor miał ją mimo Pochodzenia Teksas, z którego
miał już poprawne `Doktor Quinn` — a Zwiadowca nie dostaje slotu Pochodzenia na żadnym poziomie
1–12, więc druga zdolność była nadmiarem niezależnie od treści.

Decyzja użytkownika: **to Pochodzenie było wpisane źle, nie zdolność**. Victor przeniesiony na
Detroit — `Doktor Quinn` usunięty, `Siódme poty` podpięte jako kanoniczna zdolność z paczki.

Premia +1/+1 przeliczona zgodnie z tym, co zakłada `migrate-pochodzenia.mjs`: cofnięta premia
Teksasu (KON, CHA), naliczona Detroit (ZRĘ, MDR), a `AbilityScoreImprovement` na nowym
przedmiocie ma zapisane `value`, więc zdjęcie Pochodzenia odwróci to poprawnie.
ZRĘ 16→17, MDR 16→17, KON 14→13, CHA 10→9. **PW 30→27** (modyfikator KON spadł o 1 na trzech
poziomach). KP bez zmian — 16 i 17 dają ten sam modyfikator.

⚠️ `item.toObject().system.advancement` to **obiekt kluczowany po `_id`**, nie tablica —
`.find()` na tym rzuca. Kosztowało to jedno nieudane podejście w trakcie tej sesji.

### Kolor Kobaltu — treść kampanijna nie miesza się z podręcznikiem

Użytkownik zgłosił, że `Mizoofobia` Laffitte'a i `Schizofrenia paranoidalna` Raynalda to
**house rule tej kampanii**, wymyślone pod te dwie postaci, i nie powinny się pokazywać, gdy
ktoś wyłączy Kolor Kobaltu. Moduł miał już do tego przełącznik (`kobaltEnabled`,
`PLAN_kobalt.md`), używany dotąd tylko przez latarki.

Rozstrzygnięcie: **tabel podręcznikowych nie rozszerzamy.** `CHRONIC_DISEASES` i `PHOBIAS` to
ścisłe k8 (str. 109–112) i dziewiąty wpis zepsułby zarówno kość, jak i zgodność z RAW. Zamiast
tego dwie osobne mapy — `KOBALT_DISEASES` i `KOBALT_PHOBIAS`, bez pola `roll`, bo tych się nie
losuje — plus osobna grupa `<optgroup>` w pickerze, dokładana tylko przy włączonym przełączniku.
`_select()` w `health-panel.mjs` obsługiwał grupy i płaskie wpisy w jednej tablicy, więc renderer
nie wymagał zmian.

**`getDisease()`/`getPhobia()` rozwiązują treść Kobaltu niezależnie od przełącznika.** To celowe:
przełącznik decyduje, co da się *wybrać*, a nie kasuje tego, co postać już ma. Inaczej wyłączenie
Kobaltu zamieniłoby chorobę Raynalda w pustą pozycję „własną".

Co dokładnie doszło:
- **Mizoofobia** (Laffitte) jako **fobia**, nie choroba — mechanicznie to wyzwalacz + RO na
  Mądrość + łagodzenie, czyli dokładnie kształt fobii; nie ma drabiny Przewlekły/Ostry/Krytyczny.
  Ma własne **ST 16** (domyślne to 15), więc doszło `phobiaSaveDc(entry)`. Podpięte w trzech
  miejscach `health-panel.mjs`, w tym w porównaniu wyniku — **gdzie zostawienie stałej byłoby
  cichym błędem**: rzut szedłby przeciw 16, a ocena sukcesu przeciw 15.
- **Schizofrenia paranoidalna** (Raynald) jako choroba Kobaltu. Jej drabina stopni jest
  **identyczna z podręcznikową `Paranoja`** i to nie przypadek — przy stole to ta sama choroba
  pod nazwą postaci. Domowa jest wyłącznie tabelka **„Lekarz i farmaceuta"**, która do tej pory
  żyła jako wolny tekst w `notes`: nie dało się jej ani ładnie wyświetlić, ani rzucić. Teraz jest
  danymi (`kobaltTable`), renderuje się w szczegółach choroby i ma guzik rzucający k20, który
  wypisuje trafiony wiersz na czat.
- W `disease-effects.mjs` doszedł wpis `schizofreniaParanoidalna`, będący kopią `paranoja`.
  Powtórzenie jest świadome i konieczne: **bez niego przepięcie karty Raynalda na nowy klucz
  po cichu zabrałoby mu Active Effect**, bo efekty są kluczowane po id choroby.

Siedem testów w `choroby.test.mjs`, w tym pilnujące, że obie tabele podręcznikowe nadal mają
dokładnie 8 pozycji z rzutami 1–8, że tabelka k20 pokrywa 1–20 bez dziur i zakładek, i że
wyłączenie przełącznika nie odbiera treści karcie, która już ją ma.

### Bronie homebrew w katalogu

`Miecz` (Raynald) i `Laska` (Laffitte) dopisane do `WEAPONS`, więc `auditWeapons()` wreszcie je
widzi — wcześniej były dla niego niewidzialne. `Miecz` spisany z karty (1k10 cięte, celowo bez
właściwości, żeby nie zmienić broni, którą gracz już gra). `Laska` miała obrażenia **bez kości**;
nadane 1k6 obuchowe + finezyjna, wartości moje, wciąż do zatwierdzenia przez MG.

### `ALIASES` w `migrate-classes.mjs`

- Dopisane `"jednoreki"` i `"lekka spluwa"` → `"rewolwerowiec"`, żeby ponowny import postaci
  Lorentza nie odtworzył rozbicia zdolności profesji na osobne featy.
- Wpis `"siodme poty": null` **zostaje `null`** (to zdolność Pochodzenia, więc ten resolver ma ją
  ignorować), ale komentarz mówi teraz prawdę zamiast „homebrew, zostaw".

### Paczki kompendiów przebudowane

`npm run build:packs` wymaga w pełni zamkniętego Foundry (builder ma na to poprawny guard i
odmawia, dopóki LevelDB jest zajęty). Po przebudowie zweryfikowane wprost w bazie:
- **`gp` = 0** we wszystkich paczkach — migracja waluty z (21) domknięta; do tej pory przedmiot
  przeciągnięty z kompendium wracał z `gp` mimo poprawionych źródeł
- `bron` = 79 dokumentów, w tym `Miecz 40 gb` i `Laska 15 gb`
- `Samuraj` ma teraz wypaloną flagę `coverage: "partial"` zamiast nieaktualnej `"none"`

`npm run validate:packs` — wszystkie testy przechodzą, `dangling uuids: none`.

### Czego ta sesja NIE zrobiła

- **Migracja danych na dwóch aktorach** (przepięcie choroby Raynalda z `paranoja` na
  `schizofreniaParanoidalna` + wyczyszczenie zduplikowanej notatki; zamiana feata `Mizoofobia`
  Laffitte'a na wpis w `fobie`). Offline'owy serwer MCP nie mógł zapisać: jego auto-backup
  wykłada się przy kopiowaniu pliku `LOCK`, który trzyma on sam (`EPIPE ... _backups/actors_*`).
  Odczyty działają, zapisy nie. Do zrobienia na żywym świecie — to dwie małe zmiany.
- **Pełny przebieg testów.** Przeładowanie strony wyrzuciło sesję na ekran logowania, a
  użytkownik `MCP` ma hasło. `npm test` (walidator warstwy testowej) i `validate:packs`/
  `validate:css` przechodzą, ale `game.neuroshima.tests.run()` nie został po tych zmianach
  uruchomiony.
- `auditSurowce()` — okazało się, że **nie ma co robić**: wszystkie cztery pozycje surowców
  drużyny mają już kanoniczne ikony i typ `consumable`, więc `getSurowiecType()` je rozpoznaje.
  Wpis w `TODO_mechanika.md` (21) był w tym punkcie po prostu błędny.
- Nadmiarowe `exhaustionSources` u Raynalda: trzy identyczne wpisy „Bezsenność" z tym samym
  `addedAt`. Zauważone przy okazji, nie ruszane — osobny temat.

## Zmiany z 8 września 2026 (23) — Domknięcie (22) + naprawa pułapki w serwerze `foundry-mcp`

Wpis (22) kończył się listą „czego ta sesja NIE zrobiła". Ten wpis ją zamyka i opisuje błąd,
który to blokował — bo okazał się poważniejszy niż samo zablokowanie zapisu.

### Pułapka: FoundryVTT nie wstawał, „Loading World Data - 7%"

Po przebudowie paczek świat przestał się uruchamiać. **To nie był ani moduł, ani paczki** —
`AppData/Local/FoundryVTT/Logs/debug.*.log` pokazywał wprost:

```
Connected to database "effects"          ← OK
Launching World | Loading World Data - 7%
LEVEL_DATABASE_NOT_OPEN: Failed to connect to database "actors"
```

`effects` wstaje, `actors` nie, a wbudowana auto-naprawa Foundry „kończy się sukcesem" i mimo to
reconnect dalej pada — bo blokadę trzyma żywy proces. Trzymały ją **trzy instancje serwera
`foundry-vtt` MCP z 6 i 7 września**, żyjące od poprzednich sesji.

To był skutek uboczny workflow z (22): poprosiłem użytkownika o pełne zamknięcie Foundry pod
przebudowę paczek, a moje własne narzędzie nigdy nie oddało blokady świata. Użytkownik musiał
ubić procesy ręcznie **dwa razy** — Claude nie może tego zrobić (klasyfikator auto-mode blokuje
`Stop-Process`), więc trzeba o to prosić i **podawać konkretne PID-y**: samych `node.exe` jest
tam kilkanaście od `chrome-devtools-mcp` i „ubij node" trafia w zły proces.

### Dwa błędy w `Neuro 5e/Integracje/foundry-mcp` (osobny projekt, nie moduł)

1. **`getDB()` cache'ował uchwyty LevelDB na całe życie procesu.** Zwalniał je wyłącznie
   `close()` z handlerów SIGINT/SIGTERM — a stdio-owy serwer MCP na Windows często nie dostaje
   żadnego z tych sygnałów, gdy klient znika. Efekt: proces-widmo trzymający świat w nieskończoność.
   Zastąpione przez **`withDB(collection, fn)`**, które otwiera bazę, wykonuje operację i
   **zawsze zamyka w `finally`**. Blokada żyje teraz tyle, co jedno wywołanie — co zresztą
   odpowiada temu, do czego ten serwer służy: dostęp „na zimno", gdy Foundry jest zamknięte.
   Przy okazji nieudane otwarcie zwraca zrozumiały komunikat („FoundryVTT is running…") zamiast
   surowego błędu `classic-level`.
2. **`backupCollection()` kopiował plik `LOCK`.** `fs.cpSync` na zablokowanym `LOCK` rzuca na
   Windows `EPIPE`, co **przerywało cały backup, a więc i zapis, który ten backup miał
   zabezpieczyć**. To jest dokładna przyczyna, dla której (22) nie mogło zapisać zmian na
   Raynaldzie. Backup pomija teraz `LOCK`, `LOG` i `LOG.old` — LevelDB odtwarza je przy otwarciu,
   a przywracanie nieświeżego `LOCK` byłoby w najlepszym razie bezużyteczne. Dane siedzą w
   `.ldb`/`.log`, `CURRENT` i `MANIFEST`.

Dodatkowo `server.ts` wychodzi teraz przy zamknięciu stdin (`process.stdin.on('close'|'end')`),
żeby instancje przestały się kumulować — to jedyny sygnał, który zawsze dociera.

⚠️ **Poprawka działa dopiero na świeżo uruchomionej instancji.** Procesy, które już żyją, niosą
stary kod i trzeba je ubić ręcznie.

### Domknięte pozycje z (22)

Zrobione na żywym świecie przez Chrome DevTools MCP — po tej lekcji offline'owy tor jest
ostatecznością, nie pierwszym wyborem:

- **Raynald**: `choroby[0].key` przepięty z `paranoja` na `schizofreniaParanoidalna`, notatka
  (405 znaków) wyczyszczona, bo tabelka „Lekarz i farmaceuta" jest teraz danymi.
  **Active Effect przeżył** (`Schizofrenia paranoidalna — Przewlekły`) — czyli wpis dodany
  w (22) do `disease-effects.mjs` zrobił dokładnie to, po co powstał. Pozostałe flagi
  (`zranienie`, `exhaustionSources`, `fuksy`) nietknięte: `setFlag` jest zakresowy, w
  przeciwieństwie do płytkiego merge'a z offline'owego MCP.
- **Laffitte**: feat `Mizoofobia` zamieniony na prawdziwy wpis w `fobie`
  (`key: "mizoofobia"`), feat skasowany. Fobia ma teraz RO na Mądrość ST 16, licznik trzech
  sukcesów i Przełamanie.

### Skutek uboczny (21)/(22), złapany dopiero teraz

Dopisanie `miecz` i `laska` do katalogu sprawiło, że `auditWeapons()` **zaczął je widzieć** — i
od razu zgłosił dwa rozjazdy, wcześniej niewidzialne:

- `Laska` miała kości obrażeń **tylko w części aktywności, a `system.damage.base` puste**.
  Broń katalogowa trzyma kości w `damage.base`, a część aktywności je lustrzanie powtarza
  (porównane z `Nóż taktyczny` Victora). Uzupełnione.
- Obie broni nie miały flagi `availability`.

**Nie użyto `repairWeapons()`** — ta funkcja nie przyjmuje filtra po aktorze i naprawiłaby
wszystkie 11 rozjazdów w świecie, w tym ręcznie ustawione bonusy obrażeń NPC-ów, które
użytkownik świadomie kazał zostawić (patrz `TODO_mechanika.md` §9). Poprawione punktowo.

### Stan końcowy

- **Testy: 215/215** (`game.neuroshima.tests.run()`), było 201 przed (22).
- `auditWeapons()` — **0 rozjazdów w drużynie**; 11 w świecie to wyłącznie tuning NPC-ów.
- `auditItemCompleteness()` — 0 w drużynie, 4 w świecie (te same, znane, celowe).
- `auditInventory()` — chemia/surowce/pirotechnika/źródła zasilania: zero.
- Rejestr Sztuczek: `samuraj` przeszedł do `partial`, obok `pakowanie`, `panPlaster`,
  `aramis`, `gradOlowiu` i `szturmowiec`.
- Bramkowanie Kobaltem zweryfikowane na żywo w obie strony: przy włączonym przełączniku picker
  ma grupę „Kolor Kobaltu" w chorobach i fobiach, przy wyłączonym jej nie ma — a treść **już
  obecna na kartach** dalej się rozwiązuje, więc Raynald i Laffitte nic nie tracą.

Wersja modułu bez zmian (`0.14.23`) — ta sesja nie ruszyła kodu modułu poza żywymi danymi;
zmiany kodu poszły do osobnego projektu `Integracje/foundry-mcp`.

## Zmiany z 8 września 2026 (24) — Amunicja dum-dum Lorentza, rodziny naboi i naprawa magazynków kwantowych

Zgłoszenie brzmiało wąsko: „Desert Eagle posiada tekst, który należy do amunicji". Przy
przenoszeniu tego tekstu okazało się, że pod spodem nie ma czego rozdzielić — odrębny typ
amunicji nigdy nie powstał, a mechanizm, który miał go obsłużyć, był martwy od początku.

### Martwa kontrola magazynków zapasowych

`_onClickReload` bramkował przeładowanie w walce na przedmiocie o
`system.type.value === "magazine"` i podtypie równym typowi broni (`"palnaKrotka"`). Takiego
przedmiotu **nie tworzy nic w tym module**: `actors/magazine-inventory.mjs`, jedyne miejsce
budujące zapasowe magazynki, robi je jako `value: "ammo"` + `subtype: "magazine-short"`, a
gotowość trzyma we `flags.<moduł>.ready`, nie w `system.uses`. Sprawdzone na żywo:
**zero dopasowań na 1808 przedmiotów w świecie**.

Skutki, których nikt nie zgłosił, bo wyglądały jak zasada gry:

- każde przeładowanie broni z magazynkiem wymiennym **w walce** kończyło się odmową
  („Zabrakło ci przygotowanych magazynków zapasowych"), także gdy magazynki leżały na karcie —
  Raynald ma jeden, Zbrojownia po cztery każdego typu;
- `_restoreQuantumMagazines` na `deleteCombat` nie odnawiał niczego;
- licznik gotowości był rozjechany między dwoma miejscami: sekcja ekwipunku pisała do
  `flags.ready`, ścieżka przeładowania czytała `system.uses.value`.

Naprawione przez oparcie się na `isMagazineItem()` i `getMagTypeForWeapon()` — czyli na tych
samych funkcjach, których używa sekcja ekwipunku, zamiast na drugim, wymyślonym kształcie danych.

**Model magazynka jest kwantowy** (ustalenie MG, tej sesji): magazynek w plecaku nie niesie
własnego typu naboju. Dostaje go dopiero w chwili włożenia do broni — z tego, co postać ma
luzem. `ready` liczy więc korpusy magazynków, a naboje schodzą osobno ze stosu przy wymianie;
darmowe odnowienie `ready` po walce jest świadomą abstrakcją, nie drugą księgowością.

### Rodziny naboi zamiast prefiksu ciągu znaków

Wybór „śrut czy breneka" był zaszyty jako `mag.ammoType?.startsWith("12ga")` z ręcznie
wypisanym dialogiem dwóch opcji. Nie dawał się rozszerzyć, a jako reguła zgodności był
podstępnie zły: `762` **jest** prefiksem `76239ak`, czyli dwóch różnych, niewymiennych naboi.
Zastąpione jawnym polem `family` w `AMMO_CALIBERS` plus `familyCalibers()`/`ammoFamily()`.
Dialog wyboru jest teraz generyczny, pokazuje tylko kalibry, które postać faktycznie ma, i przy
jednej opcji w ogóle się nie pojawia — czyli dla każdej broni w świecie poza strzelbami i
Złotym Desert Eagle nic się nie zmienia.

### Dum-dum: `44mag_dd`

Nowy kaliber w rodzinie `44mag`, **z tą samą kością co zwykły `.44 Mag`** (1k10 kłute).
Dum-dum nie bije mocniej — cały zysk siedzi w dwóch nowych cechach broni, cały koszt w drugiej
z nich:

- **Rozrywająca** — dopisana do `combat/weapon-save-properties.mjs`, czwarta obok Porażającej,
  Powalającej i Unieruchamiającej. Wymagała dwóch uogólnień, oba użyteczne poza nią:
  `exemptDamageType` (cel z redukcją/odpornością/niewrażliwością na dany typ obrażeń nie rzuca
  w ogóle) i `onFail` (efekt, którego nie da się sprowadzić do przełączenia statusu).
- **Hollow-point** — osłona o niezerowej redukcji obrażeń zatrzymuje pocisk **całkowicie**,
  zamiast odejmować. Wpięte w obie ścieżki obrażeń: automatyczną (`weapons/ammo.mjs`) i przez
  dialog (`combat/cover.mjs` `getDamageConfig`).

Zmiana typu naboju przechodzi wyłącznie przez wymianę magazynka — to ta sama czynność fizyczna,
więc ten sam kod. Magazynek jest przy tym opróżniany, a naboje poprzedniego typu wracają do
zapasu; bez tego magazynek mieszałby dwa rodzaje pocisków pod jedną etykietą, a przy dum-dum
to decyduje o tym, czy trafienie w ogóle wywołuje Krwawienie.

### Krwawienie ma teraz profile

Tekst naboju opisuje krwawienie, którego istniejący system nie potrafił wyrazić: 1k8 na
**początku** tury, bez rzutu obronnego na przerwanie, ustaje dopiero po opatrzeniu rany.
Hemofilia (RAW, str. 109) to 1k4 na **końcu** tury, RO Kondycja ST 10, trzy sukcesy pod rząd.
Zamiast naginać jedno do drugiego, `combat/bleeding.mjs` dostał `BLEED_PROFILES`:

| | `hemofilia` | `dumdum` |
|---|---|---|
| Obrażenia | 1k4 | 1k8 |
| Moment | koniec tury | początek tury |
| RO na przerwanie | Kondycja ST 10, 3 sukcesy | brak |
| „Wstrzyknij lek" | tak | nie (nie ma czego wstrzyknąć w dziurę) |

Aktor krwawi jednym profilem naraz; cięższy nadpisuje lżejszy (`severity`). Wpis bez pola
`profile` — czyli każdy zapisany przed tą zmianą — czyta się jako `hemofilia`, więc nic na
istniejących kartach nie zmieniło znaczenia.

### Typ istoty jest zapisany etykietą, nie kluczem

Klauzula „każda istota żywa" miała wyłączać maszyny. Pierwsza wersja porównywała klucz
(`"maszyna"`) z `system.details.type.value` — i nie trafiłaby **ani razu**: żywy bestiariusz
trzyma tam etykietę (`"Potwór"`, `"Zwierzę"`), a nie klucz. Złapane przez test, nie w grze.
Dopasowanie znosi teraz klucz i etykietę, bez względu na wielkość liter. Przy okazji: postaci
graczy dnd5e wymusza `"humanoid"` niezależnie od tego, co się wpisze, więc ta bramka z natury
dotyczy wyłącznie NPC-ów.

### Karta i pasek

- Nowy przycisk **„Wymień magazynek / zmień amunicję"** na karcie broni, aktywny w trybie gry.
  Lista kalibrów wyżej zostaje w PLAY zablokowana celowo — to ustawienie autorskie broni, nie
  czynność postaci. Bez tego przycisku gracz z dwoma rodzajami naboju nie miał na karcie
  żadnego sposobu, żeby przełożyć jeden na drugi.
- `game.neuroshima.magazynki.swapMagazine()` — publiczne wejście dla makr. Bez argumentów samo
  znajduje postać i broń, przy kilku broniach pyta. Makro **„Wymiana magazynka / amunicji"**
  wylądowało na slocie 1 paska Azuna (Lorentz); treść makra to jedna linia wywołania, więc
  zmiana zasad nigdy nie wymusi jego odtworzenia — ten sam wzorzec co makra Sztuczek.

### Dane Lorentza

- `Złoty Desert Eagle`: opis oczyszczony z zasad amunicji, zostaje flavour, „Trafienie: +1"
  (i tak zakodowane w aktywności jako `attack.bonus`) i Obalająca w brzmieniu katalogowym.
  Odesłanie do karty amunicji zamiast powielonego tekstu.
- `.44 Mag (dum-dum)` × 12 — nowa pozycja z pełną treścią zasad, ta sama, która wcześniej
  wisiała na broni.
- `.44 Mag` × 8 bez zmian, `Krótki magazynek` × 2 (gotowe 2/2) — wcześniej nie miał żadnego.

Sprawdzone na żywo, w obie strony, na jego prawdziwej broni: przełączenie na dum-dum dokłada
`rozrywajaca` + `hollowpoint`, zostawia 1k10, zwraca 8 zwykłych naboi do zapasu i zabiera 8
dum-dum; powrót cofa dokładnie to samo. Stan końcowy identyczny z wyjściowym.

### Drobiazg przy okazji

`_formatRoundWord` znało dwie formy („1 nabój" / „reszta naboje"), więc każde przeładowanie
wypisywało na czat „8 naboje". Poprawione na pełną polską odmianę przez liczbę, z wyjątkiem
dla nastek („12 naboi", nie „12 naboje").

### Stan końcowy

- **Testy: 246/246** (`game.neuroshima.tests.run()`), było 215 po (23). Nowa paczka
  `neuroshima-2026-overrides.amunicja` (31 testów).
- Dwa z nich padły przy pierwszym uruchomieniu i oba wskazywały prawdziwe błędy, nie złe
  asercje: wyłączenie maszyn spod Rozrywającej (opisane wyżej) oraz założenie, że nazwa rodziny
  musi być kaliberem — `.44 Mag` jest, `.12 Ga` nie, bo nabój o id `12ga` nie istnieje.
- Ikona `.44 Mag (dum-dum)` dzieli na razie plik ze zwykłym `.44 Mag` — dopisana do kolejki
  `dev/icons/MISSING.md` (2/9). Bez własnej grafiki nie widać w ekwipunku, który stos jest który.

Wersja modułu: **0.14.24**.

## Zmiany z 9 września 2026 (25) — Cena baterii, gadżety z SFX, prochy i naprawa Prowiantu

Cztery zgłoszenia MG, z których dwa okazały się błędami, a nie życzeniami.

### Bateria: 5 → 20 gb

Podręcznik nazywa baterie „bardzo drogimi" i nie podaje ceny sprzedaży, tylko koszt
wytworzenia (ST 10, 20 h, 9 CH + 1 MK). Wycena 5 gb, nadana kiedyś szacunkowo, mówiła coś
dokładnie odwrotnego: bateria kosztowała tyle co sidła i mniej niż dwa naboje .44 Mag, więc
nikt nigdy nie zastanawiał się nad jej zakupem.

20 gb wychodzi z tabeli dodatków: „Latarka + baterie" to 35 gb, więc gola latarka plus ogniwo
domykają się tylko wtedy, gdy ogniwo jest warte 15–20. Poprawione w `items/baterie.mjs`, w
paczce `sprzet` i na **5 kopiach w świecie** (Alan, Lorentz, Piekarz ×2, Zbrojownia ×20 szt.).

### Gadżety: przedmioty smaczkowe, które da się kliknąć

Kaczuszka Lorentza, dwie krótkofalówki, kanister Laffitte'a i długopis Alana miały dostać SFX.
Wszystkie były `type: "loot"` z zerem aktywności — a `loot` w dnd5e **nie może nieść
Aktywności** (`ActivitiesTemplate` jest wpięty tylko w consumable/equipment/facility/feat/
spell/tool/weapon; sprawdzone w źródle 5.3). Bez zmiany typu nie ma czego kliknąć.

Nowe `items/gadzety.mjs` + `migration/migrate-gadzety.mjs`. Konwersja idzie przez
**skasuj-i-odtwórz**, bo `.update({type})` po cichu unieważnia całe wywołanie — pułapka
udokumentowana w tym repozytorium już trzy razy (`migrate-pistolet-race.mjs`,
`migrate-gear-graduation.mjs`, `kolczatka.mjs`); ten plik jest czwartym potwierdzeniem, nie
kolejnym odkryciem. Nowy przedmiot dziedziczy nazwę, ikonę, opis, cenę, wagę i ilość, więc na
karcie zmienia się wyłącznie to, że pojawia się przycisk.

Zero mechaniki — ustalenie MG: *„baterie krótkofalówek śledzi (lub nie) MG, funkcjonują czysto
dla smaczku"*. Aktywność nie zużywa ładunków, więc kaczuszka nie znika po pierwszym pisknięciu
(osobny test tego pilnuje, bo to jedyna regresja, która naprawdę zabolałaby przy stole).

Dźwięk leci przez Sequencer **przestrzennie**, z własnym promieniem na gadżet: długopis 5 m,
kanister 8 m, kaczuszka 10 m, krótkofalówka 20 m. `seqPlayAudio` przyjmuje teraz jawny
`radius` — bez tego wszystko dziedziczyłoby domyślne 50 m, czyli zasięg wystrzału z karabinu,
i kliknięcie długopisu słyszałaby pół mapy.

Cztery pliki CC0 z FreeSound, przez istniejący pipeline (`dev/audio/pipeline_gadzety.json`),
źródła i licencje w `dev/audio/FREESOUND_GADZETY_SOURCES.md`. Punkty przycięcia nie są
zgadywane — wyznaczone przez `ffmpeg -af silencedetect`, tak żeby każdy plik zawierał
**dokładnie jedno zdarzenie**: jeden pisk, jedno psiknięcie, jeden pełny cykl długopisu
(naciśnięcie + zwolnienie), a nie całą sesję nagraniową.

Przekonwertowano 6 przedmiotów: pięć zamówionych plus „Krótkofalówka policyjna" Evie, którą
rozpoznawanie po nazwie złapało przy okazji.

Przy okazji dwa drobiazgi: domyślna karta użycia dnd5e jest dla gadżetów wyłączana (jeden pisk
= jedna wiadomość, nie dwie — ten sam ruch co w `items/chemia.mjs`), a podtyp `trinket` dostał
polską etykietę „Drobiazg" — był jedynym nieprzetłumaczonym podpisem w ekwipunku, a wpadają
w niego zarówno gadżety, jak i Kolczatki.

### Prochy

Stan doprowadzony do zgłoszonego: Victor **3** Relanium (było 2), Raynald **2** Psychotropy
(nie miał żadnych), Lorentz 7 Wapniaka (bez zmian).

Ważniejsze: Psychotropy leczyły wyłącznie `paranoja`, a chorobę Raynalda przepięto w (23) na
kobaltowy wariant `schizofreniaParanoidalna`. `chemiaForDisease("schizofreniaParanoidalna")`
zwracało pustą listę — Raynald nosiłby lek, który nie leczy niczego, co ma. `treats` obejmuje
teraz obie choroby; flaga `treats` odświeżona też na już wydanych kopiach (Raynald, Kluczyk),
bo jest kopiowana na przedmiot w chwili tworzenia i nie aktualizuje się sama.

### Prowiant: przedmioty były nie do znalezienia

Zgłoszenie brzmiało jak prośba o wyjaśnienie: *„nie jest jasne, jak dodawać i odejmować
prowiant"*. Nie było niejasne — **było niemożliwe.**

Panel Prowiantu, jak każdy sąsiedni, usuwa natywne wiersze ekwipunku dla przedmiotów, które
przejmuje. Różnica polegała na tym, że Leki i Zapasowe Magazynki oddają w zamian pełne wiersze
z kontrolkami, a Prowiant rysował **wyłącznie zbiorczą linijkę** per kategoria („Konserwa ×5,
Litr Wody ×2") — bez pola ilości, bez edycji, bez kasowania. Efekt: jedzenia i wody nie dało
się ani zmienić, ani otworzyć, ani usunąć z żadnego widoku, a wyszukiwarka ekwipunku ich nie
znajdowała, bo jedyny wiersz, który je pokazywał, był kasowany z DOM-u. Wyglądało to na
świadome „panel informacyjny", a było zgubieniem przedmiotu.

Panel pokazuje teraz wiersz na przedmiot (ilość ±, edycja, kasowanie), podsumowanie dni zapasu
zostaje jako osobny wiersz zamykający kategorię, a pod spodem doszedł przycisk **„Dodaj
prowiant"** z katalogiem. Sekcja renderuje się też przy pustym plecaku — inaczej nie dałoby
się dodać PIERWSZEJ racji, ta sama zasada co w Zapasowych Magazynkach.

**Katalog** (`PROWIANT_CATALOG`) przepisany wprost z `Tabele/Zywnosc.md` — ceny, dostępność i
wagi są kanoniczne, nic nie jest zgadywane. To świadomie nie cała tabela k100: przyprawy, sól
czy olej nikogo nie żywią jako racja dzienna. Panel i tak liczy **każdy** przedmiot pasujący
nazwą, więc pozycja spoza katalogu nadal działa — katalog to skrót, nie bramka.

**Odpowiedź na pytanie o typy jedzenia:** były „wspierane" tylko w tym sensie, że liczyło się
wszystko, co pasowało do wzorca nazwy — a `Jerky` **nie pasowało do niczego**, więc byłoby dla
licznika dni zapasu niewidzialne (czyli: postać głoduje, a karta twierdzi, że zapasów nie ma).
Wzorzec obejmuje teraz formy suszone, wędliny, batony, herbatniki, liofilizaty i puszki, a woda
łapie też manierkę i kanister.

### Stan końcowy

- **Testy: 267/267** (`game.neuroshima.tests.run()`), było 246 po (24). 21 nowych: gadżety
  (9), prowiant (10), baterie (2).
- Jeden test padł przy pierwszym uruchomieniu i **to test był zły, nie kod**: wymagał `{a}`
  w każdej linijce smaczku, a linijka „Klik. Ktoś w pokoju właśnie zacisnął zęby" jest lepsza
  właśnie dlatego, że nie wskazuje palcem — karta czatu i tak niesie mówcę. Asercja zmieniona
  na „przynajmniej jedna linijka używa podstawienia".
- `auditWeapons()` — 0 rozjazdów w drużynie (11 w świecie to znany tuning NPC-ów).
- `auditItemCompleteness()` — 0 w drużynie, 4 w świecie (te same, znane).
- `auditInventory()` — zero we wszystkich kategoriach.
- Kolejka ikon: 6/9 (`dev/icons/MISSING.md`) — doszły cztery pozycje jedzeniowe. Pięć
  pozostałych pozycji katalogu celowo dzieli generyczną puszkę zamiast zajmować slot w kolejce.

Wersja modułu: **0.14.25**.

## Zmiany z 9 września 2026 (26) — Laptop wojskowy rzuca testy; sprzęt zastępujący zestawy narzędzi

Zgłoszenie: „Napraw Laptop Wojskowy Raynalda. Ma on pozwalać rzucać skojarzone testy."

### Co było nie tak

Podręcznikowy zapis „**Może zastąpić Narzędzia małego hakera**" żył wyłącznie w prozie opisu
przedmiotu. Mechanicznie laptop był bezczynnym `loot`-em: zero Aktywności, więc nie dało się z
niego rzucić niczego. Trzy akcje wymienione w jego własnym opisie — Otwarcie zamka
elektronicznego (ST 15), Zakłócenie działania maszyny Molocha (ST 20), Złamanie hasła dostępu
(ST 20) — trzeba było odtwarzać ręcznie z pamięci.

Gorsza połowa problemu leżała gdzie indziej. `actors/tool-availability.mjs` dopisuje do karty
każdego Testu narzędzi notatkę „masz zestaw / brak zestawu", dopasowując po `system.type.baseItem`.
Raynald **jest biegły** w Narzędziach małego hakera (`tools.hakera.value = 1`), ale nie ma tego
zestawu w ekwipunku — ma laptop. Każdy jego test hakerski dostawał więc czerwone
**„✘ brak zestawu w ekwipunku"**, mimo że postać trzymała sprzęt, który podręcznik uznaje za
równoważny. To wyglądało jak stan gry („no fakt, nie mam zestawu"), a było ślepotą sprawdzenia.

### Rozwiązanie: `substitutes` jako pojęcie ogólne, nie łatka na laptop

Nowe pole w `RealGear` (`config/gear-data.mjs`, typedef `ToolSubstitute`):

```js
substitutes: { toolkit: "hakera", ability: "int" }
```

Włącza dwie rzeczy naraz:

1. **Przedmiot powstaje jako `tool`** z Aktywnościami Testu — jedną ogólną plus po jednej na
   każdą akcję zastępowanego zestawu, z jego ST. Wszystkie typu `neuroToolCheck` (ten sam,
   którego używa Mały kowal — rozwiązuje aktora po właścicielu przedmiotu, a nie po tym, kto
   akurat ma zaznaczony token).
2. **`tool-availability.mjs` uznaje go za posiadany zestaw** i mówi po imieniu, czym on jest:
   „✔ zastępuje: Laptop wojskowy" zamiast ogólnego „masz zestaw" — inaczej zielona notatka przy
   pustym slocie zestawu wyglądałaby jak błąd, a nie jak działająca zasada.

Mechanika zastępstwa siedzi w `check.associated: ["hakera"]`. dnd5e wystawia wtedy przycisk
**Testu narzędzi** tego zestawu (a nie zwykłego Testu Cechy), więc do rzutu wchodzi biegłość
postaci w zastępowanym zestawie. Sprawdzone żywcem na Raynaldzie: `1d20 + 4 + 2` — Inteligencja
plus Premia Biegłości. Laptop zastępuje sprzęt, nie wyszkolenie; komuś bez biegłości da samo
`1d20 + INT`, i tak ma być.

### Pułapka, która o mało nie zjadła laptopa

`baseItem` zastępnika zostaje **pusty**, celowo — i jest na to osobny test. Gdyby przedmiot
deklarował `baseItem: "hakera"`, `createToolkits()` (upsert po
`type === "tool" && baseItem === kit.id`) nadpisałby go przy najbliższym uruchomieniu: Laptop
wojskowy zamieniłby się w „Narzędzia małego hakera" razem z nazwą, ikoną, ceną i wagą. Nic by
o tym nie krzyknęło. Skojarzenie żyje więc na aktywnościach i na fladze, nie na typie.

Przy okazji `createRealGear()` dostał gałąź na zmianę typu (`delete + create`). Bez niej
odświeżenie laptopa, który przeszedł z `loot` na `tool`, **milcząco nie robiłoby nic** —
`.update({type})` unieważnia całe wywołanie, łącznie z opisem i ceną, które akurat dałyby się
zaktualizować. To piąte potwierdzenie tej pułapki w tym repozytorium; nie jest już odkryciem,
tylko rutyną.

### Migracja

`migration/migrate-tool-substitutes.mjs`, ten sam kształt co reszta folderu (sucha próba
domyślnie, `{ commit: true }`, filtr po aktorach). Przerobiła 2 kopie: Raynald i Zbrojownia.
Cena, waga i opis odświeżają się z katalogu — bo właśnie one się zmieniły — ale nazwa, ikona i
ilość zostają takie, jakie aktor ma dziś: mogły zostać świadomie zmienione przy stole.

### Sprostowanie w opisie przedmiotu

Stara wersja kończyła się nawiasem „Ułatwienie i zastępstwo narzędzi to coś, co włącza się
ręcznie przy rzucie, nie automatyczny efekt". Po tej zmianie to zdanie było już w połowie
nieprawdziwe: zastępstwo narzędzi jest teraz automatyczne i widoczne na karcie. Ręczne zostaje
wyłącznie **Ułatwienie** do Testów Inteligencji — i słusznie, bo tylko MG wie, czy dana
czynność faktycznie „używa tego sprzętu". Opis mówi teraz dokładnie to.

### Stan końcowy

- **Testy: 276/276** (`game.neuroshima.tests.run()`), było 267 po (25). 9 nowych, w tym osobny
  test na to, że zastępnik NIE przejmuje `baseItem` zastępowanego zestawu.
- Sprawdzone na żywym Raynaldzie: karta wystawia przycisk „Inteligencja (Narzędzia małego
  hakera)" ze ST 20, rzut wychodzi `1d20 + 4 + 2`, notatka mówi „✔ zastępuje: Laptop wojskowy".
- `auditItemCompleteness()` — bez zmian (4 w świecie, znane, poza drużyną).

Wersja modułu: **0.14.26**.

### Znalezione przy okazji, nietknięte

Katalog Przedmiotów świata zawiera **539 pozycji z 824** (65%) będących resztą po imporcie z
Roll20: przedmioty nazwane „X (Imię Aktora)", duplikujące to, co i tak siedzi na aktorze, z
czego **411 nosi portret aktora zamiast ikony**. Rozkłada się to na 53 postacie (Raynald 40,
Lorentz 38, Piekarz 36, Alan 33, Victor 30…). Jednym z nich jest „laptop wojskowy (narzedzi
hackera) (Raynald of Châtillon)" — waga 3 kg, cena 0, portret zamiast ikony — czyli import-owy
sobowtór tego samego laptopa. Nie ruszane: to osobna decyzja porządkowa o skali całego świata,
a nie część naprawy laptopa.

## Zmiany z 10 września 2026 (27) — Lekki audyt byłych PC: Piekarz i Kier

Domknięcie `HANDOFF_party_build_audit.md` dla dwójki wcześniej pominiętej. Zakres świadomie
węższy niż audyt (21)–(22) dla żywej piątki: usunięcie oczywistego śmiecia importowego i
zgłoszenie tego, co zepsute/niedokończone — bez rozstrzygania, który z dwóch egzemplarzy jest
„prawdziwy". Wykonane na żywo (Chrome DevTools MCP), po `foundry_get_actor_sheet` z serwera
LevelDB odmówiło z powodu działającego FVTT.

### Usunięte z Piekarza (śmieć potwierdzony, nie do dyskusji)

- **`dd`** — Item typu `spell` bez opisu, z awatarem aktora jako ikoną. Neuroshima nie ma
  zaklęć; to czysty artefakt R20Converter, dokładnie tak, jak przewidywał
  `HANDOFF_ekwipunek.md`.
- **`Cobbler's Tools`** i **`Bagpipes`** — dwa angielskie, nieprzetłumaczone zestawy
  SRD, unikalne dla Piekarza (sprawdzone na całym świecie — żaden inny aktor ich nie ma, więc
  to nie wzorzec importu, tylko jego pojedynczy, nietknięty ogon). `Bagpipes` nosił przy tym
  ikonę bukłaka na wodę zamiast dud — dowód, że nikt nigdy na tę pozycję nie spojrzał.

### Naprawione przy okazji (jednoliniowe, ikona już istniała)

- **Kier → `Bejsbol`**: wskazywał na generyczną ikonę rdzenia dnd5e, mimo że katalog ma
  dedykowany `iron_pipe_club.svg` — dokładnie ten przypadek, który `HANDOFF_party_build_audit.md`
  nazwał „naprawą w miejscu, nie pozycją do kolejki ikon". Przepięte.

### Zgłoszone, nietknięte — zepsute lub niedokończone

- **Piekarz — `Młynek`**: potwierdzone (dopasowanie treści opisu w paczce `sztuczki`) jako
  klauzula Sztuczki **`Rozróba`**, nie homebrew. Siedzi na aktorze jako goły `feat` bez
  wrappera Sztuczki i bez ikony — nigdy nie przeszedł konsolidacji, jaką inne rozbite Sztuczki
  (Samuraj) dostały w (21)/(22) dla żywej piątki. Nie scalane tutaj — niski priorytet dla
  martwej postaci, ale jeśli Piekarz kiedyś wróci do gry, to pierwsza rzecz do zrobienia.
- **Piekarz — `Urodzony morderca`**: nazwa dokładnie odpowiada realnej zdolności Pochodzenia
  Południowa Hegemonia w paczce `zdolnosci-pochodzenia`, ale na aktorze siedzi jako goły
  `feat` z generyczną ikoną `icons/svg/upgrade.svg`, nie jako link do kompendium. Nieoczywiste,
  czy to działający duplikat treści, czy martwa etykieta — nie sprawdzane głębiej.
- **Piekarz — cztery pary duplikatów**: `Nadziak` ×2 (jeden ma dodatek `naostrzenie`
  +1/+1 do trafienia/obrażeń, drugi żadnego), `Obrzyn` ×2 (12ga_b/2k6 obuchowe + dodatek
  `szyna` kontra 12ga_s/2k4 kłute, bez dodatku), `Latarka ręczna` ×2 (różne
  `latarkaChargeMaxMin`) i `Baterie` ×2 (osobne stosy qty 1 i 2). Zweryfikowane na żywo, że to
  wciąż to samo mechaniczne zróżnicowanie, które opisał `HANDOFF_party_build_audit.md` — nie
  rozstrzygane, który egzemplarz jest „prawdziwy" (Piekarz jest martwy w fikcji, materiały
  nieistotne przy stole).
- **Kier — klasa `<unknown class>`**: `migrateClasses()` nadal jej nie rozpoznaje (jeden feat
  Pochodzenia, zero sygnałów klasowych). `Postacie/BG/Kier.md` deklaruje Cwaniaka i Pochodzenie
  Vegas; żywy aktor ma background **Miami** plus feat `Ja już swoje odchorowałem` (zdolność
  Miami) — sprzeczność potwierdzona jako wciąż otwarta, nie do rozstrzygnięcia z samych danych
  (MG już raz wybrał „pomiń" zamiast decyzji). `Bagnet` (typ `loot` z flagą `ulepszenie`) jest
  poprawny i zostaje — to nie duplikat do sprzątnięcia.

### Stan końcowy

Piekarz: 48 → 45 pozycji. Kier: bez zmian (5 pozycji, w tym klasa). Testy modułu nie dotyczą
danych na aktorach — nie uruchamiane. Wersja modułu bez zmian (`0.14.26`) — czysto dane, zero
kodu.

## Zmiany z 10 września 2026 (28) — Sprzątnięcie 550 sierocych Itemów światowych po imporcie z Roll20

Domknięcie wątku „nietknięte" z (26): katalog Przedmiotów świata miał 824 pozycje, z czego
duża część okazywała się resztkami importu, nie realną treścią. Ta sesja to zamknęła w
całości, jednym cięciem zamiast stopniowego sprzątania.

### Diagnoza — 550, nie 539, i już posprzątane w foldery

Reguła: nazwa Itemu pasuje do `Coś (Nazwa Aktora)`, gdzie `Nazwa Aktora` odpowiada realnemu
aktorowi w świecie. To dało **550** trafień (poprzednia liczba z (26), 539, była zgrubnym
szacunkiem po samej ikonie-portrecie — 422 z 550 rzeczywiście nosiło portret, reszta nie, ale
i tak była tym samym importowym sierotą).

Kluczowe odkrycie: sześć folderów kolekcji Itemów — `Loot (PC)` (179), `Abilities & Feats
(NPC)` (147), `Abilities & Feats (PC)` (92), `Weapons (NPC)` (81), `Weapons (PC)` (46),
`Spells (PC)` (1) — było **stuprocentowo czyste**: każda pozycja w każdym z nich pasowała do
wzorca, zero prawdziwej treści wymieszanej w środku. Plus 4 luźne sztuki poza folderami
(`Kałach (GANGUS CAPO/Karambol) (Recovered)` — po dwie na aktora). 546 + 4 = 550, dokładnie.
Katalogi broni/amunicji (`Broń palna…`, `Amunicja`, `Magazynki`, `Granaty`, `Narzędzia`) i
rekwizyty kart (`Playing Cards` 54, `Blackjack` 52, `Safety Deck` 3) to osobne, realne foldery
— żaden z nich nie zawierał ani jednej pozycji pasującej do wzorca.

### Dlaczego to było bezpieczne — 11 sprawdzonych ścieżek odwołań, zero trafień

Item światowy tego typu jest **odłączoną kopią**, nie źródłem: żaden z 550 nie miał
`flags.core.sourceId` ani `_stats.compendiumSource`, więc kasowanie ich nie dotyka
jakiegokolwiek Itemu faktycznie osadzonego na aktorze — to całkowicie inny dokument. Zanim
skasowano cokolwiek, sprawdzono na żywo, czy coś w świecie odwołuje się do tych 550 ID:
polecenia makr, wyniki tabel losowych, treść stron dziennika, notatki na scenach, kafle i
rysunki na scenach, historia czatu (1327 wiadomości), `sourceId`/`origin` Itemów i Efektów na
aktorach, opisy HTML Itemów (w obie strony — z aktora do sieroty i sierotu do sieroty), oraz
zduplikowane nazwy folderów (czy dwa różne foldery o tej samej nazwie mogłyby wymieszać
wyniki — nie, każda nazwa odpowiadała dokładnie jednemu ID folderu). **Zero trafień na
wszystkich jedenastu ścieżkach.**

### Wykonanie

Pełny zrzut JSON wszystkich 550 dokumentów (`item.toObject()`) zapisany przed kasowaniem do
`worlds/output/data/_backups/world-items-leftover-cleanup-2026-09-10.json` — offline'owy MCP
LevelDB nie miał w ogóle narzędzia do kasowania (`foundry_update_document` robi tylko shallow
merge), więc jedyną drogą i tak było `Item.deleteDocuments()` na żywym świecie przez Chrome
DevTools MCP. `824 → 274` po jednym wywołaniu, dokładnie tyle, ile przewidywała diagnoza.

### Znalezione przy okazji, nietknięte

Dwaj odrębni aktorzy, `Mobsprzęt Karabin` i `Copy of Mobsprzęt Karabin`, generowali osobne
komplety sierocych Itemów — wygląda na przypadkowe zduplikowanie aktora przy imporcie, nie na
problem higieny Itemów. Nie ruszane, osobna sprawa.

### Stan końcowy

Katalog Przedmiotów świata: **824 → 274**, wszystkie 274 to realna treść (katalogi broni,
tryby, kompendium sprzętu, talie kart). Wersja modułu bez zmian (`0.14.26`) — czysto dane,
identyczna zawartość, inna organizacja, zero kodu modułu.

## Zmiany z 16 września 2026 (32) — Udźwig: RAW-owy dwuprogowy system, zamiast dnd5e SRD

Sesja zaczęła się od jednego zgłoszenia — Alan (Siła 10) pokazywał "udźwig" 75 kg
zamiast osobnego Użytkowego (RAW: Siła×5 = 50 kg) i Maksymalnego (RAW: Siła×10 = 100 kg)
— i przez sześć rewizji tego samego dnia rozrosła się w pełny przegląd Udźwigu:
poprawny wzór, wizualizację (trzy podejścia, zanim któreś się przyjęło) i, na końcu,
dwie realne konsekwencje mechaniczne. `module.json` przeszedł `0.14.26 → 0.14.32` w
trakcie tej sesji; poniższe podrozdziały (32.1–32.6) odpowiadają tym sześciu
przystankom w kolejności.

### 32.1 — Diagnoza i naprawa liczb: `config/encumbrance-config.mjs`

Śledztwo na żywym świecie (Alan, Lorentz, Laffitte, Raynald, Victor) potwierdziło:
`maximum.metric` w `CONFIG.DND5E.encumbrance` to wciąż dnd5e SRD (Siła×7,5 — połowa
imperialnych 15 lb/STR), nigdy nie nadpisane. 7,5 jest dokładnie średnią arytmetyczną
RAW-owych 5 i 10, więc liczba na karcie wyglądała wiarygodnie, ale nie była żadną z
dwóch realnych wartości — nie licznik uśredniający coś "na oko", tylko przypadkowa
zbieżność dwóch niepowiązanych systemów reguł.

`scripts/config/encumbrance-config.mjs` (nowy plik, rejestrowany w `main.mjs` tuż przed
`registerEncumbranceBreakdown()`): nadpisuje `CONFIG.DND5E.encumbrance.threshold.maximum.metric`
(7,5 → 10) oraz `CONFIG.DND5E.actorSizes.{tiny,sm}.capacityMultiplier` (0,5/nieustawione →
0,2/0,4). `heavilyEncumbered.metric` (5) i mnożniki `lg`/`huge`/`grg` (2/4/8) już się
zgadzały z tabelą RAW przypadkiem — zostawione, ale zabezpieczone regresyjnym testem
(`config.test.mjs`), żeby przyszła aktualizacja dnd5e nie rozjechała ich po cichu.

Martwe pola `.info .size`/`.multiplier` (natywne "Rozmiar: Md" / "Multiplier: ×1" — stałe
dla każdej postaci gracza, bo wszyscy są Średni) przerobione na aktualną strefę i liczbę
kg do następnego progu ("Do Przeciążenia" / "Do Unieruchomienia" / "Ponad limit") — tylko
na kartach postaci graczy; karty NPC-ów zachowują natywny Rozmiar/Multiplier, bo tam
rozmiar realnie się różni.

Świadomie nietknięte: `threshold.encumbered.metric` (dnd5e SRD ×2,5) zostawiony bez
zmian, ale nieużywany — RAW nie ma trzeciego progu. Waga gambli/waluty
(`currencyWeight`, 110/kg — stała dnd5e SRD, nie skalibrowana do ekonomii Neuroshimy)
też nie ruszona — osobna sprawa, nie zgłoszona w tej sesji.

Zweryfikowane na żywych postaciach: Alan 50/100 kg (był: 75), Raynald (Bez dna ×2)
100/200 kg (był: 150).

### 32.2 — Pierwsza próba wizualizacji: tło paska (odrzucona na żywo)

Pasek przestał być jednym native tier-em dnd5e (encumbered/heavily encumbered/maximum,
z których pierwszy nie ma odpowiednika w RAW) i rysował trzy strefy RAW — Normalna /
Przeciążenie / Unieruchomienie — jako tło POD paskiem kompozycji (`udzwigStatus`/
`udzwigScale`, obie czyste funkcje w `encumbrance-breakdown.mjs`, przetestowane osobno
w nowym `udzwig.test.mjs`). Ponieważ RAW nigdy nie blokuje noszenia więcej po
przekroczeniu Udźwigu maksymalnego (zeruje tylko Szybkość), skala paska dostała zapas:
Maksymalny siada na 80% szerokości w spoczynku, a przy realnym przeciążeniu skala
rośnie tak, żeby wartość nie dotknęła 100%.

MG odrzucił to na żywo: segmenty kompozycji (Broń/Pancerz/…) są nieprzezroczyste i
zwykle wypełniają większość paska, więc barwa strefy była widoczna tylko w skrawku,
który akurat zostawał niewypełniony — praktycznie nigdy dokładnie tam, gdzie jest to
najważniejsze (na granicy najbliższej aktualnemu udźwigowi).

### 32.3 — Druga próba: osobna belka-"termometr" (rtęć odrzucona osobno)

Rozwiązanie strukturalne, nie kosmetyczne: druga, dedykowana belka (`_buildUdzwigRuler()`,
7px, `.neuro-udzwig-ruler`) wstawiona JAKO ODRĘBNY ELEMENT nad paskiem kompozycji — nigdy
nie dzieli pikseli z kolorami kategorii. Pierwsza wersja tej belki miała dwie warstwy:
statyczny, zawsze w pełni widoczny trzykolorowy tor (`.neuro-udzwig-track` — realna
"linijka", MG: *"the ruler is the primary instrument"*) plus nieprzezroczyste złote
wypełnienie ("rtęć", `--dnd5e-color-gold`) rosnące od 0 do aktualnej wagi na wierzchu
toru, którego krawędź miała być wskaźnikiem pozycji.

MG słusznie zauważył, że rtęć była zbędna: pasek kompozycji leżący bezpośrednio pod
linijką już kończy się dokładnie na aktualnej wadze (ta sama `scale`), więc jego
krawędź jest wskaźnikiem pozycji za darmo. Rtęć pokazywała tę samą pozycję x drugi raz,
innym kolorem, który nie należał do żadnej z trzech stref — co czytało się jak
**czwarta** strefa, nie wskaźnik. Usunięta: `_buildUdzwigRuler()` straciła parametr
`value` i cały blok `.neuro-udzwig-fill`; odstęp do paska kompozycji ścieśniony
(`margin-block-end: 3px → 1px`), żeby oba czytały się jako jeden przyrząd.

### 32.4 — Trzecia próba: trójca (linijka + kreskowanie + karetki)

Po 32.3 MG uznał samą linijkę za zbyt łatwą do przeoczenia i poprosił o przywrócenie
dwóch elementów z 32.2 — ale nie w tej samej formie, bo tamta forma była właśnie tym,
co odrzucono. Kluczowe zastrzeżenie: paleta kategorii i palet stref naprawdę się
nakładają kolorystycznie (Prowiant = zielony jak Normalna; Broń = czerwony jak
Unieruchomienie), więc tło paska kompozycji, jeśli miało wrócić, musiało być
**odróżnialne fakturą**, nie tylko przezroczystością.

Trzy zgodne cechy, żadna samodzielna:
1. **Kreskowanie stref** (`neuro-encumbrance-zone-bg--*`, ukośne pasy w kolorze strefy,
   `repeating-linear-gradient`) na pasku kompozycji, na tej samej geometrii co linijka
   (nowa wspólna funkcja `_buildZoneBands()` — zastąpiła zduplikowaną logikę). Leży POD
   nakładką kompozycji, więc widać ją tylko tam, gdzie naprawdę jest pusto.
2. Segmenty kompozycji (`neuro-encumbrance-seg`) zmienione z `opacity: 0.85` na `1` —
   inaczej te 15% przezroczystości przepuszczałoby kreskowanie spod spodu i rozmywało
   dokładnie tę granicę (pełny kolor = realny ekwipunek), którą kreskowanie ma zaznaczać.
3. **Natywne karetki dnd5e** (`i.breakpoint`, były `display: none` od 32.3) przywrócone
   i przekierowane na te same dwie granice co linijka/kreskowanie, "tylko odrobinę
   większe" (3px → 4px w obramowaniu trójkąta), skoro teraz to jedna z trzech zgodnych
   wskazówek, nie jedyna.

Dlaczego to nie to samo, co odrzucono w 32.2: tamta wersja barwiła tło jednolitym,
półprzezroczystym kolorem strefy — nieodróżnialnym w praktyce od zwykłego
przyciemnienia tego samego koloru co realny, opaque segment. Kreskowanie to inny kanał
wizualny (faktura, nie tylko barwa/jasność): ukośne pasy na ciemnym tle nigdy nie
wyglądają jak lity blok koloru, więc "puste, ale w danej strefie" i "zajęte przez
konkretny ekwipunek" pozostają rozróżnialne niezależnie od zgodności barw.

### 32.5 — Nagłówek = Użytkowy, i pierwsza realna konsekwencja mechaniczna: Szybkość

Dwa niezależne żądania MG, pierwsza rewizja tego dnia, która dotyka realnej mechaniki,
nie tylko wizualizacji.

**Nagłówek "X / Y kg"** liczy się teraz przeciwko Użytkowemu (Siła×5), nie
`encumbrance.max` dnd5e (Siła×10, RAW Maksymalny). MG: *"Alan's USABLE weight is 50,
and that's the weight I intend players to stick to.. mostly"* — jedyna liczba, którą
gracz faktycznie ma pilnować na co dzień. Czysto tekstowa/aria zmiana: `scale`, linijka
i kreskowanie dalej liczą względem prawdziwego Maksymalnego, więc Unieruchomienie jest
nadal w pełni śledzone — po prostu nie jest już tym, co wypisane jako "max".

**Automatyczny Active Effect** (nowy plik `actors/udzwig-slowdown.mjs`): pierwszy w tym
module automat, który naprawdę zmienia wartość mechaniczną (Szybkość), nie tylko ją
pokazuje — świadome odejście od doktryny "MG w pętli" (wykrywaj, nigdy nie stosuj
automatycznie), które MG wyraźnie zażądał wprost: *"a second order variable, not
enforcement"* — Szybkość na karcie to liczba doradcza w chwili, gdy gracz bierze żeton
do ręki; nic tu nie blokuje ruchu dalej niż karta pokazuje.

Mechanizm skopiowany z `bez-dna.mjs` (stały 16-znakowy `_id`, `keepId`, kolejka +
debounce per aktor), rozszerzony o `updateItem` (edycja ilości/wagi na istniejącym
przedmiocie to najczęstszy sposób realnej zmiany udźwigu w grze) i wąski `updateActor`
(zmiana Siły lub Rozmiaru). Efekt ma dwa możliwe kształty zależnie od strefy:
`MULTIPLY ×0.5` w Przeciążeniu, `OVERRIDE = 0` w Unieruchomieniu (RAW: "szybkość spada
do 0" to twarde dno, nie kolejna redukcja). Klucz `system.attributes.movement.walk`
potwierdzony przez `SHIM_FIELDS` w rdzeniu dnd5e.

Świadomie nietknięte w tej rewizji: RAW-owe Utrudnienie do ataków przy Przeciążeniu —
domknięte osobno w 32.6.

Testy: `udzwig.test.mjs` +5 `it` (Normalna/Przeciążenie/Unieruchomienie, przejście
między dwoma niezerowymi strefami bez duplikowania efektu, powrót do Normalnej kasuje
efekt). Zweryfikowane na żywo na Alanie: nagłówek "32.7 / 50" (był "32.7 / 100");
dodanie 30 kg podniosło go do Przeciążenia, automatycznie utworzyło efekt i zmniejszyło
Szybkość z 9 do 4,5 m; usunięcie ciężaru automatycznie skasowało efekt i przywróciło 9 m.

### 32.6 — Druga konsekwencja mechaniczna: domyślne Utrudnienie do Ataku

Domyka RAW-ową klauzulę Przeciążenia, której druga połowa (Utrudnienie do wszystkich
Testów Ataku) została świadomie zostawiona jako luka w 32.5. MG zaproponował konkretny
kształt: rzut ataku domyślnie startuje z Utrudnieniem, GM/gracz może to nadpisać w
oknie rzutu (Ułatwienie + Utrudnienie = normalny rzut, natywna reguła dnd5e), a na
karcie czatu zostaje mały, trwały ślad — "na wypadek, gdybym przeoczył, albo trafił na
szczególnie cwaniackiego gracza". Oceniony przed budową i potwierdzony jako w pełni
zgodny z dwoma wzorcami, które już żyły w tym kodzie — zbudowany jako ich bezpośrednia
kopia, nie nowy pomysł.

Nowy plik `scripts/combat/udzwig-attack-disadvantage.mjs`:

**Domyślne Utrudnienie** — dokładnie kształt `actors/armor-rules.mjs`'s "Brak
wyszkolenia": `Hooks.on("dnd5e.preRollAttack", ...)` ustawia `config.disadvantage = true`
przed otwarciem okna rzutu (nie `postBuildAttackRollConfig` — ten hak odpala się
wyłącznie przez okno dialogowe, więc rzut z pominiętym oknem, `configure: false`,
ominąłby go całkowicie). Bramkowane na `["przeciazenie", "nieruchomienie"]` — Utrudnienie
nie znika, gdy dojdzie do tego jeszcze Unieruchomienie, to ta sama klauzula.

**Plakietka na karcie czatu** — dokładnie kształt `combat/cover.mjs`'s odznaki osłony:
dane odkładane na sam Roll (`roll.options.neuroUdzwigAttack`), odczytywane z powrotem w
`dnd5e.renderChatMessage` z `message.rolls[0].options` — całkowicie odseparowane od
tego, czy okno rzutu w ogóle się pojawiło. Natywny `<li class="pill maroon">` dołączany
do natywnej listy `ul.card-footer.pills`; jeśli lista jeszcze nie istnieje, tworzona od
zera. Pokazuje się niezależnie od tego, czy finalny rzut wylądował jako Normalny (GM
dołożył Ułatwienie) — to log audytowy, nie raport z trybu rzutu.

Zweryfikowane na żywo (Alan, prawdziwy atak, `configure:false`): 30 kg ciężaru →
Przeciążenie → `activity.rollAttack()` z pominiętym oknem dialogowym zwrócił rzut z
formułą `1d20dis + 3 + 2` (`hasDisadvantage: true`) mimo pominięcia okna, a plakietka
wylądowała na realnej karcie czatu w nowo utworzonej liście `ul.card-footer.pills`.

Testy: nowy plik `udzwig-attack-disadvantage.test.mjs` (9 `it`) — zgodnie z własną
zasadą tej warstwy testów ("żadnego `activity.use()`, karty czatu to nie miejsce na
asercje") testuje obie funkcje hooków bezpośrednio, na syntetycznych obiektach
`config`/`message` i odłączonym `<div>`, bez wywoływania prawdziwego rzutu ani
tworzenia prawdziwej wiadomości czatu. `setCarriedWeight()` (wcześniej lokalna w
`udzwig.test.mjs`) przeniesiona do `tests/helpers.mjs` do współdzielenia.

Świadomie nietknięte: wciąż tylko atak — bez zmian w Testach Zdolności/Rzutach
Obronnych (RAW nazywa wyłącznie ataki w tej klauzuli).

### Stan końcowy (32)

`module.json` `0.14.26` → `0.14.32`. Testy: 345/345 (`konfiguracja` +2 `it`, nowy
`udzwig` batch, nowy `udzwig-atak` batch). Cały łańcuch zweryfikowany na żywo na
prawdziwych postaciach (Alan, Raynald) na każdym etapie, nie tylko w testach.

## Zmiany z 20 września 2026 (33) — Szafa z potworami: skala żetonów Bestiariusza

Wdrożenie `PLAN_monster_closet.md`. Problem wyjściowy: 51 istot Bestiariusza, z tego
25 z docelową grafiką top-down, i `prototypeToken.texture.scaleX` równe **1,0 dla
wszystkich** — bo nikt nigdy nie przejrzał skali. 662 żetony dnd5e są kadrowane spójnie
(dlatego „Mały" i „Średni" da się rozróżnić na mapie, mimo wspólnego pola 1×1); nasz art
jest generowany i kadrowany niespójnie. Nie było przy tym gdzie tego porównać — poza
wystawianiem istot pojedynczo na prawdziwą mapę.

### Scena kalibracyjna, na żywo

`scripts/dev/monster-closet.mjs` na wspólnym `scripts/dev/test-scenes.mjs`.
`game.neuroshima.monsterCloset.regenerate()` wyrzuca i buduje od nowa scenę
**3900 × 7500 px**: 51 żetonów w pasmach po kategorii (jak foldery kompendium),
w pasmie rzędy po rozmiarze, a na początku **każdego** rzędu wzorzec dnd5e tego rozmiaru.

Musi chodzić w żywej sesji, nie skryptem w `dev/`: rzut aktora z kompendium na scenę idzie
przez `Actor.create({fromCompendium: true})` i pełne uzupełnianie domyślnych wartości
schematu — maszynerię, która istnieje tylko w działającej grze.

Trzy decyzje, których plan nie narzucał:

- **Wzorzec powtarza się w każdym rzędzie.** Scena ma 7500 px wysokości; wzorzec stojący
  raz na górze jest bezużyteczny, bo porównuje się przez przełączanie wzroku, nie z pamięci.
- **Wzorce są kaflami, nie żetonami.** Kafel nie potrzebuje aktora (sześć śmieci mniej na
  odtworzenie), a QuickScale rusza wyłącznie żetony — więc odnośnika nie da się
  przypadkiem przeskalować w połowie kalibracji. `TileDocument` ma `texture.fit`, a
  `contain` robi to samo co na żetonie, więc render jest identyczny.
- **Wzorce wybrane danymi, nie z pamięci.** Z `dnd5e.monsters` przefiltrowane istoty
  z `texture.scaleX === 1` **i** footprintem zgodnym z rozmiarem z podręcznika: Rat
  (tiny, 45%), Goblin (sm, 74%), Bandit (med, 96%), Ogre (lg, 99%), Frost Giant
  (huge, 92%), Tarrasque (grg, 96%). Oczywiste kandydatury odpadają właśnie na tym
  filtrze — Hill Giant ma `scaleX: 1.66`, Ancient Red Dragon `width: 13` i `scaleX: 3`.
  Cała szóstka dopisana do tabeli rozmiarów w `tokens/README.md`, gdzie brakowało
  wzorców od Dużego w górę.

Podpisy niosą klucz systemowy w nawiasie, bo **„Ogromny" znaczy w Neuroshimie i w polskim
dnd5e dwa różne rozmiary** (`grg` vs `huge`). Bez tego podpis kłamie w jedną albo w drugą
stronę i nie ma jak zgadnąć, w którą.

### `tokens/scale-overrides.json` — jedno źródło, plus test, który to unosi

Wariant (b) z §7 planu: builder czyta plik i **nic więcej**, żadnej wartości domyślnej pod
spodem — bo domyślna schowana za nadpisaniem to drugie miejsce do sprawdzenia, kiedy żeton
wychodzi w złym rozmiarze. Koszt: nowa istota jedzie na 1,0 po cichu. Za ten koszt płaci
`scripts/tests/skala-zetonow.test.mjs` (12 `it`) — wywala, gdy jakaś istota nie ma wpisu,
gdy plik ma wpisy-widma po literówce w id, i gdy pack rozjechał się z plikiem (czyli:
poprawiłeś plik i nie przebudowałeś). Bez tego testu wariant (b) byłby wygodny, ale nie
bezpieczny.

### Decyzja §7 odwrócona — pomiar zamiast płaskiej tabeli

§7 odrzucił pomiar per plik jako nieopłacalny i kazał zasiać skalę wprost docelowym
wypełnieniem z tabeli rozmiarów. Zasiane tak (0,9 dla Średniego itd.), a potem zmierzone:
**nasz art wypełnia kadr w 64–98%, nie w 100%**. Płaska wartość ląduje więc 10–20% za
nisko dla Średnich i Dużych, a dla pożyczonej grafiki koni (kadr 64%) o 40%. Argument
o koszcie nie utrzymał się — pomiar obwiedni alfy to trzy linijki Pillow.

Po zgodzie MG: `dev/icons/gen_scale_defaults.py` (`npm run seed:token-scales`) liczy
**docelowe wypełnienie / zmierzone wypełnienie**, na pliku wybranym tym samym łańcuchem
priorytetów co `tokenArtFor()` w builderze. Każda istota startuje na swoim celu, więc
ręczna kalibracja zajmuje się już tylko oceną artystyczną, nie odrabianiem arytmetyki.
Wypełnienie mierzone **dłuższym** wymiarem obwiedni — ten decyduje o wylaniu się za pole,
a wymiar poziomy (którym `tokens/README.md` opisuje Goblina/Bandytę/Orka) dla istot
innych niż dwunożne nic nie mówi: Szczur dnd5e ma 27% w poziomie i 45% w pionie.

`--check` nic nie zapisuje i pokazuje rozjazd; `--force` przelicza wszystko. Domyślnie
**nie nadpisuje** istniejących wartości — wpis w pliku to wynik kalibracji MG.
To samo w sesji: `game.neuroshima.monsterCloset.suggest()`, ta sama formuła, pomiar
w `OffscreenCanvas`, zgodność z Pythonem sprawdzona na 7 istotach do ±1%.

### Pułapka: skala żetonu jest animowana, więc `texture.scaleX` jest przejściowe

`harvest()` czytał najpierw `token.texture.scaleX`. Pokazało się na próbie obiegu:
ustawienie skali na 1,25 i natychmiastowy odczyt zwracały **1,05** (stara wartość),
a 1,3/1,1 zwracało **1,06/1,05** — liczby w drodze, których nikt nie ustawił, a które
wyglądają jak prawdziwy wynik kalibracji i wylądowałyby w pliku.

Foundry animuje zmianę skali żetonu, więc przygotowane dane niosą w trakcie wartość
pośrednią. `harvest()` i `report()` czytają teraz `token._source.texture.scaleX` — stan
zapisany, niewrażliwy na animację (tą samą ścieżką czyta to dnd5e w `documents/token.mjs`).
Drugi powód, żeby nie ruszać przygotowanej wartości: dnd5e mnoży ją przez
`CONFIG.DND5E.actorSizes[size].dynamicTokenScale` dla żetonów z pierścieniem (u nas
Mały = 0,8), więc zebranie jej wpisałoby ten mnożnik do pliku, a builder zastosowałby go
po raz drugi przy następnym rzucie.

### Dlaczego odczyt idzie z żetonu, a nie z aktora

Rzut aktora z kompendium na **dowolną** scenę tworzy nową, światową kopię aktora — bez
deduplikacji, dwa rzuty tej samej istoty to dwie niezależne kopie. Scena z 51 istotami to
51 śmieci na odtworzenie, więc kopie mają flagę i własny folder, i giną razem z żetonami.
Konsekwencja, która jest sednem: QuickScale'owe „zapisz do prototypu" trafia w kopię,
którą zaraz wyrzucimy — nie w kompendium i nie w następny rzut. Dlatego `harvest()` czyta
wprost z żetonów i dlatego **nie wolno** używać tego skrótu klawiszowego.

Identyfikacja wszystkiego po flagach, nie po nazwie (nazwy scen nie są unikalne):
`flags.<module>.testScene.{id,creatureId,role}` na scenie, żetonach, kaflach, rysunkach
i kopiach aktorów. Odtworzenie kasuje **wyłącznie** to, co ma flagę — cokolwiek MG
dorysuje, zostaje (ta sama umowa co `scenes/map-sync.mjs`). Flagę dokłada
`test-scenes.mjs`, nie funkcja budująca, więc przyszła strzelnica nie ma jak wyprodukować
dokumentu, którego następne odtworzenie nie posprząta.

### Zweryfikowane na żywo

Pełny obieg §8 przejechany end-to-end, z realnym zamknięciem i restartem Foundry'ego:

- **Render zgadza się co do piksela.** `mesh.width === footprint × scaleX` dla całej
  próby: Juggernaut 300×0,98 = 294, Gangus Kapo 100×1,05 = 105, Koń (Zdrowy)
  200×1,41 = 282, Neokot 50×0,64 = 32, Megator 400×0,96 = 384.
- **Pack ↔ plik ↔ scena bez rozjazdu** po przebudowie: `report()` zwraca puste
  `noFileEntry`, `packVsFile` i `sceneVsFile` dla wszystkich 51.
- **Zbieranie**: natychmiastowy odczyt po zmianie skali daje dokładnie 1,25 (przed
  poprawką 1,05); nierówne osie raportowane jako `gangus-kapo (1.3/1.1)`.
- **Scalanie, nie nadpisywanie**: skasowanie żetonu Megatora → `harvest()` widzi
  50 żetonów, a `megator: 0.96` **zostaje** w wyniku. To jawny wymóg §8.3.
- **Wyrzucanie i odtwarzanie**: 51 żetonów, 19 wzorców, 26 podpisów i 51 kopii aktorów
  kasowane i wstawiane z powrotem, w kółko, bez osadu.

### Stan końcowy (33)

`module.json` `0.14.32` → `0.14.33`. Testy: **357/357** (nowy batch `skala-zetonow`,
+12 `it`). `validate:packs`, `validate:tests`, `validate:css` — czyste.
Pack `bestiariusz` przebudowany: `skala żetonów: 51/51 z tokens/scale-overrides.json`.

Po drodze poprawione liczniki, które były nieaktualne w trzech miejscach naraz
(`tokens/README.md`, `DEV_GUIDE.md` §11.7, ta podsekcja Bestiariusza): grafika żetonów
to **25 własna / 14 alias / 12 placeholder**, nie „21 alias / 30 placeholder".

Świadomie nietknięte: **krok 2 obiegu, czyli ręczna kalibracja MG.** Wszystkie 51
wartości są zasiane pomiarem, więc nic nie jest rażąco złe, ale żadna nie przeszła
jeszcze przez oko człowieka — a właśnie po to ta scena istnieje. Nie ma też niczego, co
pilnuje, czy zapisana wartość jest wciąż mierzona względem grafiki, którą istota *teraz*
ma: podmiana aliasu na własny art zostawia starą liczbę, a `--check` to pokaże tylko
wtedy, gdy ktoś je uruchomi.

## Zmiany z 20 września 2026 (34) — Szafa z postaciami: ta sama kalibracja dla aktorów świata

Drugi odbiorca plumbingu z (33). `PLAN_monster_closet.md` §5 zapowiadał, że będzie nim
strzelnica; okazał się nim **drugi typ szafy** — ten sam problem skali żetonów, tylko dla
aktorów świata: drużyny, BN-ów, pojazdów.

### Dwie sceny, nie jedna z dodatkowymi pasmami

Nie z powodu układu — układ jest identyczny i został w związku z tym wyjęty do
`scripts/dev/closet-layout.mjs`, żeby dwie sceny nie były dwiema kopiami jednej pętli.
Z powodu tego, **gdzie ląduje wynik**:

| | Bestiariusz | Aktorzy świata |
|---|---|---|
| źródło | kompendium `bestiariusz` | `game.actors` |
| zapis | `scale-overrides.json` → `build:bestiary` → pack | wprost na `actor.prototypeToken` |
| kroki | 6, z zamknięciem Foundry'ego | 2, na żywo |
| „zapisz do prototypu" w QuickScale | pułapka (kopia jednorazowa) | **działa poprawnie** |

Aktor świata **jest** źródłem prawdy o swojej skali — nie ma pliku, przebudowy ani
restartu. Jedna kanwa dla obu obiegów znaczyłaby dwa niekompatybilne sposoby
zatwierdzania wyniku obok siebie i jeden `harvest()`, którego rezultat trzeba dzielić
po rzędach.

Nowy podział plików: `token-sizes.mjs` (tabela rozmiarów, wzorce, `storedScale()`),
`closet-layout.mjs` (pasma, rzędy, kafle, podpisy), `test-scenes.mjs` (cykl życia),
plus dwie cienkie szafy. `monster-closet.mjs` skurczył się z 507 do 382 linii i po
refaktorze buduje bajt w bajt tę samą scenę.

### Listujemy wszystko, a pasma niosą ocenę

Pierwsza propozycja była kuratorska: do szafy trafia tych ~10 aktorów, które mają realny
art. **MG odrzucił to z lepszym argumentem** — skoro scena jest jednorazowa i odtwarzana
od zera, pełna lista jest prostsza *i* odporniejsza: nie ma wyjątków do pilnowania, nowy
aktor zawsze się gdzieś pojawi, a śmieć robi się **widoczny** zamiast schowany. Pasma
przejmują wtedy robotę audytu, w kolejności od gotowych do wyrzucenia:

    Drużyna → BN z grafiką → Pojazdy i grupy → Kadry z Roll20 (do wymiany)
    → Bez grafiki → Duplikaty Bestiariusza → dnd5e/JB2A (do usunięcia) → Testowe

Paczka `skala-zetonow` pilnuje, żeby suma pasm równała się liczbie aktorów — bez tego
scena przestaje być audytem w momencie, w którym klasyfikator pomyli jeden przypadek.

Klasyfikacja po sygnałach pewnych, nie po nazwie: `_stats.compendiumSource` dla resztek
SRD, nazwy i id z kompendium dla duplikatów Bestiariusza.

### Co pokazał pierwszy audyt (89 aktorów)

| pasmo | n |
|---|---|
| Drużyna | 14 (6 z własnym artem 2D, 2 na kadrze z Roll20, 6 bez grafiki) |
| BN z grafiką żetonu | 2 |
| Pojazdy i grupy | 3 |
| Kadry z Roll20 | **33 — do wymiany, nie do skalowania** |
| Bez grafiki | 2 |
| Duplikaty Bestiariusza | 8 (Cyngiel, Kitchin, Spawacz, Pająk, Kurczak…) |
| dnd5e / JB2A | 13 (resztki SRD, część na `scaleX 2`) |
| Testowe i narzędziowe | 14 |

**Kalibrowalnych jest 19.** Skalowanie okrągłego wycinka z Roll20 to strata czasu: kadr
wypełnia kwadrat z definicji, więc „skala" nie jest tam żadną decyzją — te żetony
potrzebują nowej grafiki, nie liczby.

Dwa błędy w danych, których nic innego nie zgłaszało: **`GMT400` ma `size: huge`
i `prototypeToken.width: 1`** (powinno być 3), a `Tarantula (Recovered)` — `med`
przy `width: 2`. Dodatkowo **54 aktorów niesie okrągły kadr z Roll20 przy
`lockRotation: false`**, czyli przy każdym ruchu żeton staje do góry nogami. To jest
dokładnie ta awaria, dla której `tokens/README.md` każe przejść na rzut z góry.

### Utwardzenie, które wymusiła ta szafa

`clearTestScene()` kasował **każdego** aktora z flagą `testScene.id`. Było to bezpieczne,
dopóki flagę nosiły wyłącznie kopie jednorazowe — ale ta szafa stawia żetony
**prawdziwych postaci kampanii** na scenie, którą odtworzenie czyści. Jedno nieostrożne
`createActors()` w funkcji budującej kasowałoby Alana i Lorentza, bez pytania i bez
odwrotu.

Kasowanie jest teraz zależne od jawnego `disposable: true`, ustawianego wyłącznie przez
`createDisposableActors()`, a `clearTestScene()` raportuje w polu `spared`, ilu aktorów
nie ruszył. Zweryfikowane aktorem-wabikiem (flaga sceny, brak `disposable`): przeżył,
`spared: 1`, a postawiony obok aktor jednorazowy zniknął. Sama Szafa z postaciami **nie
nadaje flagi żadnemu aktorowi** — flaga siedzi tylko na żetonie, i tylko ona jest
potrzebna do zbierania.

### Pasmo odnośnikowe drużyny w Szafie z potworami

Wzorce dnd5e mówią, jak wygląda poprawnie skadrowany żeton w ogóle; pytanie, które pada
przy stole, brzmi „czy ten Megator jest dobry **obok Alana**". Szafa z potworami zaczyna
się teraz pasmem Drużyny: 6 postaci z realnym artem, **kaflami** (żeby nie było drugiego
miejsca do ich kalibrowania i żeby nie przybywało kopii aktorów), w aktualnej skali — bo
odnośnikiem ma być żeton, który naprawdę wchodzi na mapę. Kafle dostają podpis
`nazwa ×skala`, którego same z siebie nie mają.

Od razu coś pokazało: **wszystkie postacie poza Piekarzem czytają się wyraźnie mniej niż
wzorzec Bandit.**

### Pułapka rozwiązana po drodze

`artKind()` rozpoznawał kadr z Roll20 wzorcem `token*` i wrzucał do pasma „do wymiany"
**Alana (`token_2D.png`) i Laffitte'a (`Token_Lafitte_2D.png`)** — czyli dokładnie te
dwie postacie, które art już mają. Eksport z Roll20 nazywa wycinek zawsze `token.png`,
a obok, w tym samym katalogu, leży grafika dorobiona ręcznie. Dopasowanie jest teraz
dokładne (`^token\\.(png|jpe?g|webp)$`) i ma własny test.

### Stan końcowy (34)

`module.json` `0.14.33` → `0.14.34`. Testy: **363/363** (`skala-zetonow` +6 `it`).
`validate:packs`, `validate:tests`, `validate:css` — czyste.

Zweryfikowane na żywo: odtworzenie Szafy z postaciami stawia 89 żetonów i **0 kopii
aktorów**, `game.actors.size` nie drgnął; `harvest()` → `apply()` przeszło pełny
round-trip na aktorze testowym (1,0 → 1,45 → zapis na `prototypeToken` → `harvest()`
czysty → przywrócone); Szafa z potworami po refaktorze buduje identyczną scenę
(51 żetonów, pełna zgodność pack ↔ plik ↔ scena).

Świadomie nietknięte: **żadna z czterech kategorii śmieci nie została usunięta.**
Scena je pokazuje i raport je wylicza, ale kasowanie aktorów kampanii to decyzja MG,
nie skutek uboczny narzędzia diagnostycznego. Tak samo dwa błędy footprintu
(`GMT400`, `Tarantula`) — zgłoszone, nienaprawione.

## Zmiany z 20 września 2026 (35) — 25 docelowych żetonów Bestiariusza, WEBP zamiast PNG

Pierwsza partia grafiki docelowej (poziom 1 pipeline'u z `tokens/README.md`): **25 z 51**
istot ma własny żeton w rzucie z góry. Do repo weszły jako **WEBP**, i to jest tu cała treść
wpisu, bo o mały włos weszłyby jako PNG.

### Liczby

| | rozmiar |
|---|---|
| PNG 1254×1254 RGBA, 25 plików | **39,5 MB** |
| WEBP q92, te same 25 | **4,9 MB** (13%) |

Repozytorium jest publiczne, a `.git` ma dziś 80 MB — 35 MB różnicy wchodziłoby do historii
**na zawsze**, przy każdej kolejnej partii artu, a wycofanie tego później to `force-push` na
publicznym repo. Drugi powód jest równie twardy i niezależny od gita: Foundry ładuje każdy
żeton na scenie do pamięci GPU, a gracze go pobierają. Kilkanaście żetonów na mapie to
kilkanaście plików — rozmiar przekłada się wprost na czas wczytywania sceny.

### Konwersja niczego nie psuje

Przy q92 **obwiednia kanału alfa nie przesuwa się ani o piksel** — sprawdzone na wszystkich
25 plikach, delta 0,0000 co do trzeciego miejsca. To było istotne, bo `scale-overrides.json`
liczy skalę jako „docelowe wypełnienie / zmierzone wypełnienie", więc ruch obwiedni
unieważniłby świeżo zasiane wartości. Nie unieważnił: pack przebudowany po konwersji raportuje
te same `skala żetonów: 51/51` i `własna 25/51`.

PNG-i skasowane — inaczej oszczędność byłaby wyłącznie teoretyczna, bo `tokenArtFor()`
sprawdza `webp` przed `png` i plik leżałby w repo, nie robiąc nic.

### Reguła zapisana w czterech miejscach

Bo to jest dokładnie ten rodzaj rzeczy, którego nie widać w code review („25 files added"):

- `tokens/README.md` — sekcja z liczbami, powodami i snippetem konwersji,
- `DEV_GUIDE.md` §11.7 — przy specyfikacji artu żetonów,
- `CONTRIBUTING.md` — punkt 4 w „Proposing a change",
- `ARCHITECTURE.md` — „AI Developer Notes", bo to pomyłka do popełnienia raz i na stałe.

### Przy okazji

`tokens/aliases.json` — skasowane linijki aliasów dla istot, które dostały własną grafikę
(Bit-Boys, Pies Bojowy, Mrokoszczur, Myślący Szczur, Kanibal). Alias wygrywał z plikiem,
więc bez tego nowy art byłby po cichu ignorowany.


## Zmiany z 22 września 2026 (36) — magazynki symulacyjne

Pełny projekt i uzasadnienie: **`PLAN_magazynki.md`** (status: zrealizowany), rozstrzygnięcia
MG w jego §15. Tutaj: co powstało, czego już nie ma i co zostało świadomie otwarte.

### Jedno zdanie

Magazynek przestał być licznikiem pozwoleń, a stał się **fizycznym pojemnikiem
z uporządkowaną kolejką naboi**, przypisanym do modelu broni.

### Co zniknęło

Magazynki kwantowe w całości: flaga `ready`, kolumna „Gotowych", `_restoreQuantumMagazines*`,
hooki `deleteCombat`/`deleteCombatant`, `_findReadyMagazine` i paczka testów, która to opisywała.
Razem z nimi **udokumentowany bug**: `_onClickReload` sprawdzał gotowy magazynek zapasowy, ale
naboje i tak odejmował od luźnej puli w ekwipunku — czyli `ready` nigdy nie był źródłem amunicji.

Zniknął też **magazynek generyczny jako przedmiot**. Miał trzy wejścia, nie dwa, jak zakładał
plan: `Tabele/Sklepy/Dostepnosc.md`, `Integracje/loot_generator.py` **i** dialog „Dodaj magazynek"
w panelu ekwipunku. Wszystkie trzy zamknięte — wiersze w tabeli zostają jako cennik RAW
(z markerem `tylko cennik`, który generator lootu pomija), dialog wybiera z katalogu per model.

### Model danych

Na broni `weaponId` / `loadedMag` / `rounds` / `chamber`, na pojemniku `magazine: { id, rounds }`.
`magwell`, `caliber` i `capacity` **nie są** duplikowane na instancję — rozwiązują się z katalogu.

Dwie rzeczy, które to wymusiło:

- **`wmag` i `beb` trzymają kolejkę w samej broni.** Plan definiował tylko `loadedMag`, więc
  rewolwer nie miał gdzie trzymać naboi. `getSource()` ujednolica „wpięty pojemnik" i „kolejka
  wewnętrzna" do jednego kształtu, dzięki czemu bębenek nie jest przypadkiem specjalnym nigdzie
  powyżej warstwy danych.
- **`flags.mag` i `system.uses` są PROJEKCJAMI.** Pisze je wyłącznie `projectMagazineState()`,
  po każdej mutacji źródła. Żadna decyzja o obrażeniach ani o zużyciu amunicji się o nie nie
  opiera — inaczej byłyby cache'em, który trzeba unieważniać w każdym trybie ognia osobno.

### Mieszana amunicja — obrażenia w momencie rzutu, nie w bazie

`weapons/ammo.mjs` synchronizował `system.damage.base` z kalibrem na hooku `updateItem`. Przy
kolejce naboi znaczyłoby to **zapis do bazy przy każdym strzale**, a każdy `item.update()` na
broni odpala `syncWeaponFireModes` → reset `damage.parts` i flag modułu. Hook jest teraz
bramkowany: broń w systemie magazynków przez niego nie przechodzi.

Zamiast tego:

- **strzał pojedynczy** — kaliber stemplowany na karcie ataku w `preCreateChatMessage`, czyli
  zanim nabój zostanie zużyty. Bez tego przycisk „Obrażenia" czytałby stan broni w momencie
  renderu i przy mieszanym magazynku pokazywał nabój **następny**, a po przeładowaniu strony —
  dowolny późniejszy;
- **serie** — `_burstCaliber()` bierze to, co zwróciło lejko, i stosuje regułę dominującego
  naboju. Fallback na głowę kolejki obsługuje synchronizację aktywności na karcie i przeładowanie
  świata między serią a rzutem na obrażenia (pamięć per proces, dokładnie jak `_burstSelectionCache`);
- **właściwości idą razem z obrażeniami** — `effectiveDamageFor()` zwraca `{formula, type, props}`
  jedną funkcją, a `_buildNoModifierDamageRoll` dokłada `props` naboju do `options.properties`.
  Bez tego dum-dum zadałby swoje kości, ale nie wywołał Krwawienia: broń zmutowałaby, zapominając
  o tym powiedzieć.

### Czego plan nie przewidział

**Złoty Desert Eagle nie istniał w katalogu.** Flagowy przykład dla `magwell` w planie był
ręcznie zrobionym itemem na karcie Lorentza. Migracja kasuje i odtwarza broń z kompendium,
więc bez wpisu straciłby magazynki do swojej własnej spluwy. Dopisany do
`wkk/config/weapons-data.mjs`, spisany 1:1 z jego egzemplarza (2026-09-22). Jego premia do
trafienia to osobna historia — patrz „Trzy rzeczy, które wyszły dopiero na żywo" niżej.

### Przedmioty podręczne

RAW-owy limit trzech slotów przy pasie, **wspólny** dla magazynków, granatów i leków, egzekwowany
na wejściu. Sięgnięcie do plecaka jest **oznaczane, nie blokowane** — karta czatu niesie pigułkę
„podręczny" albo „z plecaka", a MG decyduje, czy to coś kosztowało. Dobywanie z plecaka jest
umowne i nie jest śledzone co do sztuki.

### NPC — RAW, nie nasze uzupełnienie

*Notatnik Łowcy*: „Przeciwnicy […] mają jeden pełny magazynek lub bębenek". Itemy ataku dostają
`uses.max` = pojemność broni i `recovery: initiative` (natywny okres dnd5e, odnawia raz na walkę).
Serie dostają budżet **wydrukowany w nazwie** („AR długa seria (2/walkę)") — nie wyprowadzamy go
z pojemności magazynka, bo dla AR wyszłyby 3 serie, a statblock mówi 2. Tam, gdzie RAW podaje
liczbę, RAW wygrywa. „Szybkie palce" zeruje licznik (`weapons/npc-ammo.mjs`).

Taśmy i bębny 100+ nie dostają limitu — licznik, którego nikt nie wyczerpie w sześć rund, jest
samym szumem na karcie.

### Stan końcowy (36)

`module.json` `0.14.34` → `0.15.0` — **minor, nie patch**: model danych magazynków jest niezgodny
wstecz, a świat wymaga migracji.

Nowy pack `magazynki` (31 dokumentów), nowa paczka testów `magazynki` (17 `describe`, 53 `it`).
Testy: **410/410** na żywo, po migracji. `validate:tests` i `validate:css` — czyste. Kontrola
statyczna grafu ESM (184 pliki): zero brakujących eksportów, zero cykli.

**Migracja wykonana 2026-09-22**: 9 broni odtworzonych, 0 pominiętych, 0 blockerów, 5 magazynków
utworzonych, 3 stare (kwantowe) skasowane; broń palna Piekarza skasowana bez odtwarzania.
Kopia zapasowa przed zapisem: `worlds/output/backups/magazynki-pre-migration-20260922-0115.json`
(wszystkie 8 postaci z folderu `Postacie`, komplet przedmiotów).

**Packi przebudowane 2026-09-22** (Foundry zamknięte): `bron` — 80 dokumentów, w tym Złoty
Desert Eagle, 78/80 ze stemplem `flags.<mod>.weaponId` (dwa bez to Pochodnie, budowane własnym
builderem i bez magazynka). `magazynki` — 31 dokumentów. `validate:packs`: all checks passed.
Bez tej przebudowy przedmioty przeciągane z kompendium nie miały `weaponId` ani Złotego
Desert Eagle'a; sama migracja jej nie potrzebowała (buduje broń wprost z `weapons-data.mjs`).

**Aktywności nie są w packu i tak ma być.** `buildWeaponItemData()` wypuszcza `activities: {}` —
atak i serię buduje `syncBaseAttackActivity()` z katalogu, w tym premię `attackBonus`. Egzemplarz
w kompendium ma więc pusty blok aktywności i `flags.mag = {max: 1, current: 0}` (sama komora,
bo świeżo kupiona broń nie ma wpiętego magazynka) — jedno i drugie jest poprawne.

### Audyt broni przestaje traktować projekcję jak stan (2026-09-22, po przebudowie packa)

Znalezione przy weryfikacji packa, w kodzie z tej samej przebudowy. `_TEMPLATE_FIELDS`
w `config/weapons-data.mjs` wciąż porównywało `flags.mag.max`/`.ammoType` z katalogiem —
a `flags.mag` przestało być stanem broni i stało się **projekcją** aktualnie wpiętego magazynka.
Skutek: `auditWeapons()` zgłaszałby fałszywy dryf na każdej broni bez pełnego magazynka
(broń bez magazynka projektuje `max: 1` — samą komorę — przy katalogowych 8), a
`repairWeapons()` wpisywałby wartość katalogową prosto w projekcję: zapis, którego §„projekcja,
nie cache” zabrania, i który najbliższe przeliczenie i tak kasuje. Bez utraty danych (kolejki
żyją w `flags.rounds`/`loadedMag`), ale narzędzie MG byłoby nie do użycia — a to pierwszy odruch
przy każdym problemie z bronią.

Naprawa: predykat **`onMagazineModel(item)`**, jedna definicja w `config/weapons-data.mjs`
(to ten plik stempluje te flagi w `buildWeaponItemData()`; `magazine-model.mjs` już stamtąd
importuje, więc kierunek zależności się nie zmienia i nie powstaje cykl). Pilnuje teraz trzech
miejsc: obu pól magazynka w audycie, kontroli `current`, bloku naprawy — oraz, jako `_isMigrated`
sprzed zmiany, sweepu projekcji. Do tego `_hasAlternateAmmoLoaded()` czyta wreszcie **magazyn**
(`chamber.caliberId ?? rounds[0]`), nie projekcję; dla broni sprzed migracji i NPC-ów zostaje stara
ścieżka. Testy w `ekwipunek-dane.test.mjs` rozdzielone na dwie ścieżki (`asLegacy()` robi kopię
sprzed migracji), plus nowy test regresyjny „na modelu magazynków `flags.mag` NIGDY nie jest
zgłaszane ani naprawiane”.

Walidacja po zmianie: `npm test` OK (13 paczek), `validate:css` OK, graf ESM 184 pliki / 0 cykli /
0 nierozwiązanych importów, `validate:packs` OK. Quench do przebiegnięcia przy najbliższym
starcie świata.

### Cisza w konsoli po Quenchu (2026-09-22)

Po przebudowie packa Quench świecił 412/412, ale zostawiał po sobie **17 błędów w konsoli**
(czerwone dymki + nieobsłużone odrzucenia obietnic). Dwie różne przyczyny, obie znalezione
przez korelację id z błędów z przechwyconymi wywołaniami kasowania.

**1. Zapis do dokumentu, który właśnie zniknął** → nowy `scripts/doc-liveness.mjs`.

Hooki `createItem`/`updateItem`/`deleteItem` odpalają w tym module async robotę, której nikt
nie czeka (`void sync…`, debounce, łańcuch per aktor). Jeżeli dokument zostanie w międzyczasie
skasowany, zapis trafia do serwera, który już go nie ma — „The Actor <id> does not exist in
actors" / „id [<id>] does not exist in the EmbeddedCollection collection". Nic się nie psuje,
ale MG dostaje czerwony dymek.

Są **dwa różne okna** i pierwsza wersja poprawki zamykała tylko jedno:
* *kasowanie w locie* — serwer już usunął, lokalna kolekcja jeszcze nie (usunięcie przychodzi
  dopiero broadcastem). Zmierzone: żądanie t=752, spóźniony zapis t=776, hook `deleteItem`
  t=791. Sprawdzenie kolekcji tego **nie wyłapuje** → rejestr z `preDelete*`.
* *kasowanie zakończone* — robota debounce'owana budzi się po `delete*`, gdy uuid wypadł już
  z rejestru. Tu z kolei kolekcja jest aktualna → pytamy kolekcję.

`isDocumentLive(doc)` odpowiada na oba, chodząc po łańcuchu `parent` (skasowanie aktora kasuje
serwerowo jego przedmioty, ale `preDeleteItem` dla nich nie leci, a osierocona kolekcja dalej
je pokazuje). Wpięte w: `fire-modes.mjs` i `magazine.mjs` (**między krokami** serii syncowej —
kasowanie potrafi wpaść w środek), `magazine-model.mjs` (`projectMagazineState`) oraz cztery
bliźniacze synchronizatory efektów: `udzwig-slowdown`, `bez-dna`, `cichy-krok`, `samuraj`.

**2. `createEmbeddedDocuments` nie zachowuje kolejności wejścia** → poprawka w teście.

Przy okazji wyszło, że paczka `magazynki` jest **niestabilna**: 407–412/412 losowo. Fikstury
robiły `const [a, b, c] = created` po `createEmbeddedDocuments`, a wynik wraca w kolejności
**niezdeterminowanej** — dla wejścia `[AR, Trzydziestka, Winchester]` zmierzono `[AR, …]`,
`[Trzydziestka, AR, …]` i `[Winchester, …]` w kolejnych przebiegach. Skutek: losowo podmienione
dokumenty i komunikat „`weaponIdOf` zwrócił null dla wystemplowanej broni", czyli objaw
wskazujący na **moduł**, nie na test. Zastąpione wyszukiwaniem po nazwie (`pick()`,
porównanie dokładne — „Desert Eagle" jest podciągiem „Złoty Desert Eagle").

Stan po poprawkach: **5 pełnych przebiegów z rzędu 412/412, zero dymków, zero nieobsłużonych
odrzuceń.**

**Zrobione 2026-09-22 (patrz „Efekty Aktywne" niżej):** `CONST.ACTIVE_EFFECT_MODES` zniknieło
z modułu — wszystkie zmiany idą teraz stringowym `type` pod `system.changes`, z jawnym
priorytetem z `config/effect-changes.mjs`.

### Trzy rzeczy, które wyszły dopiero na żywo

- **Sweep projekcji zjadł stan sprzed migracji.** `reprojectAllMagazineState()` przy `ready`
  przeliczał projekcję na KAŻDEJ broni, która rozwiązywała model — w tym na broni jeszcze
  niezmigrowanej, gdzie `flags.mag.current` było jedynym zapisem „ile naboi miała postać".
  Wpiętego magazynka jeszcze nie było, więc projekcja wpisywała zero. Objaw był mylący: bronie,
  których model się NIE rozwiązywał, przeżyły nietknięte. Naprawione `onMagazineModel()` —
  projekcja omija broń bez żadnej flagi nowego modelu. Zdążyło zjeść sześć sztuk; cztery
  odtworzyła migracja („stan nieznany → do pełna"), dwie w folderze `PC` zostały puste
  (Dante — Obrzyn 2/2 → 0/2, Kluczyk — Kusza bloczkowa).
- **Migracja potrzebowała czwartej warstwy rozpoznania.** Po stemplu i `system.identifier`
  zostawało pięć broni drużyny nierozpoznanych („HK G3", „M1 US Rifle" ×2, „38-ka",
  „Pistolet B92") — identyfikatory w świecie to `handk-g3`, `m1-garand`, `38-ka`, `pistolet-b92`.
  Dopisane dokładne dopasowanie nazwy + `WEAPON_NAME_ALIASES`, **wyłącznie w migracji**, jawnie
  raportowane w suchej analizie. Przy okazji nowy alias „Pistolet B92" → „B 92".
- **Premia +1 Złotego Desert Eagle ginęła po cichu.** Siedziała w `attack.bonus` aktywności
  egzemplarza, a odtworzona broń dostaje aktywności budowane od zera. Dopiero na żywo było widać,
  że `attackBonus` w katalogu nikt nie czyta. `syncBaseAttackActivity()` synchronizuje je teraz
  — **tylko gdy katalog je deklaruje**, żeby nie kasować ręcznie dostrojonych premii na broni
  NPC-ów (ta sama dyscyplina co `autoFix: false` w `auditWeapons()`). Zweryfikowane: Złoty DE
  ma `"1"`, zwykły Desert Eagle `null`.

### Co zostało otwarte

| Temat | Gdzie |
|---|---|
| Wpychanie naboju do wymiennego magazynka za test Zwinnych dłoni (WKK, ST wg kalibru) | `TODO_mechanika.md` |
| Dedykowane ikony `12ga_b` i `44mag_dd` | `dev/icons/MISSING.md` (batch 40) |
| Magazynki Chromowe, loot z trupa, tryb Red Orchestra | `PLAN_magazynki.md` §11 („odłożone") |
| LAW → „Zużyty LAW" po strzale | `PLAN_magazynki.md` §11 (faza 7) |
| `ladowanie` dostaje Akcję bonusową bez Sztuczki (RAW), a `_getReloadPlan` wymaga Sztuczki | `PLAN_magazynki.md` §6 |
| Naturalna 1 → trwałe zacięcie broni NPC (osobna zasada od `jams.mjs`) | `PLAN_magazynki.md` §9 |
| Dante (Obrzyn) i Kluczyk (Kusza bloczkowa) z folderu `PC` stoją puste po sweepie projekcji | jedna decyzja MG: dopełnić ręcznie albo puścić na nich migrację |
| Przebudowa packa `bron` przy zamkniętym Foundry | patrz „Stan końcowy (36)" |
| Migracja `CONST.ACTIVE_EFFECT_MODES` → stringowe `type` (v14 → v16) | zrobione 2026-09-22, patrz „Efekty Aktywne" |

### Efekty Aktywne: stringowe `type`, `system.changes`, domowe priorytety (2026-09-22)

Zamknięcie `HANDOFF_active_effect_modes.md` — obie przeprowadzki naraz, bo to jedna
deprecjacja (v14 → usunięcie w v16) w tych samych 19 miejscach: liczbowy `mode` → stringowy
`type`, tablica `changes` → `system.changes`. Słownik jednego miejsca:
`scripts/config/effect-changes.mjs` (`CHANGE_TYPE`, `CHANGE_PRIORITY`, `change()`,
`normalizeChanges()`), importowalny też z Node — pack builder i `node --check` nie mają `CONST`.

**Realny błąd, którego hand-off nie przewidział.** `syncDiseaseEffects` i
`syncLevelledConditions` porównywały `JSON.stringify(current.changes)` ze świeżo zbudowanymi
danymi, żeby pisać tylko przy różnicy. Te dwie strony **nigdy nie były równe**: efekt z bazy
niesie `phase: "initial"` i `value` sparsowane przez rdzeń z `"18"` na `18`, a nasz `target`
miał `mode: 4` i `value: "18"`. Zmierzone na żywo na Syndromie Draculi Carsona — `differs`
zwracało `true` zawsze, więc **każdy resync przepisywał każdy swój efekt**. Stąd
`normalizeChanges()`: porównuje tylko to, co decyduje o zachowaniu, z `value` sprowadzonym
do stringa.

**Decyzja o zasadach — kolejność modyfikatorów Szybkości.** Foundry sortuje zmiany po
`priority`, remisy zostawia w kolejności dokumentów (a tej `createEmbeddedDocuments` nie
gwarantuje). W 14.364 dotyczy to *wszystkich* zmian bez jawnego priorytetu:
`ActiveEffect#prepareBaseData` czyta `CHANGE_TYPES[type]?.priority`, a te wpisy trzymają
liczbę pod `defaultPriority` — więc odczyt jest zawsze `undefined` i wygrywa `?? 0`.
Domyślna kolejność per typ jest dziś martwa i włączy się sama, gdy rdzeń to naprawi.

Zmierzone przed zmianą (Szybkość bazowa 9 m, Zranienie Lekkie −4,5 m + Przeciążenie ×½):
**0 m** — połowienie wchodziło przed karą płaską, więc lekko ranny i przeciążony bohater
stał w miejscu, nie dotknąwszy udźwigu maksymalnego. Ustalone: **kara płaska najpierw**,
czyli `(9 − 4,5) × ½ = 2,25 m`. Drabinka to drabinka Foundry’ego z **zamienionymi miejscami
`add` i `multiply`** (add/subtract 10, multiply 20, downgrade 30, upgrade 40, override 50);
`override` zostaje na szczycie, żeby „spada do 0" zawsze wygrywało.

**Stan świata się sam nie naprawi.** Synchronizatory przepisują efekt dopiero przy zmianie
stanu, a stan przeciążonej postaci się nie zmienił — sucha próba znalazła 16 efektów ze
starym priorytetem, w tym Przeciążenie Kluczyka (`multiply` z priorytetem 0). Skrypt:
`game.modules.get("neuroshima-2026-overrides").api.migration.migrateEffectPriorities()`
(raport), `{ commit: true }` (zapis). Tyka wyłącznie `priority` — `type` i `value` migruje
rdzeń przy każdym odczycie i nie ma czego poprawiać.

**Pokrycie:** nowa paczka Quench `efekty-zmiany` (kształt wpisów w danych, `normalizeChanges`,
reguła 2,25 m na żywym aktorze, zbieżność resynców). 453/453 w dwóch przebiegach z rzędu.

**Zostało do zrobienia ręcznie:**

| Krok | Uwaga |
|---|---|
| `npm run build:packs` + `npm run validate:packs` | przy **zamkniętym** Foundry — `armor-data.mjs` i `chemia-data.mjs` zasilają packi `pancerze`/`lekarstwa` |
| `api.migration.migrateEffectPriorities({ commit: true })` | 16 efektów w świecie |
| Skasować aktora i makro `[TEST AE] …` | ławka testowa, patrz niżej |

### Widoczność broni bez magazynka + pasek plakietek stanu (2026-09-22)

Zgłoszone przy testach manualnych: **broni bez magazynka nie widać**, dopóki nie zajrzy się
w kolumnę „Ładunki" — a i tam Desert Eagle bez magazynka pokazuje `0/1` (sama komora), z
magazynkiem `0/9`. Dwie podobne liczby w tej samej kolumnie, a różnica jest fundamentalna:
raz brakuje **przedmiotu**, raz naboi.

**Znalezione przy okazji:** slot na plakietkę był już przepełniony. `.item-name::after`
(kółko w rogu ikony) obsługiwało **pięć** rodzin stanów — dodatki, wyszczerbienie 1/2, trwałe
uszkodzenie, zacięcie, zasilanie — w tej samej pozycji i z tą samą specyficznością. Wygrywała
ostatnia reguła w pliku, więc **broń z dodatkami po zacięciu traciła złoty klucz z widoku**.
Kolizja istniała przed dołożeniem czegokolwiek i nie dało się jej naprawić kolejnością reguł:
pseudo-elementów są dwa, a osi stanu cztery.

Rozwiązanie w dwóch kanałach, celowo rozdzielonych, bo odpowiadają na inne pytania:

* **Pasek plakietek** (`actors/item-state-pips.mjs`) — realny `<span>` wstrzykiwany w wiersz,
  po jednej plakietce na oś, w stałej kolejności
  `stan → gotowość → konserwacja → zasilanie → konfiguracja`.
  Czyta gotowe klasy `neuro-*`, które te cztery moduły i tak już dopinały, więc **żadna
  mechanika nie musiała się zmienić**. Musi być rejestrowany jako ostatni — patrz komentarz
  przy wywołaniu w `main.mjs`.
* **Przygaszenie ikony** (`.neuro-not-ready`) — odpowiada wyłącznie na „czy mogę z niej TERAZ
  strzelić", bo to jedyne pytanie, które trzeba widzieć bez czytania, z drugiego końca listy.

Gotowość liczy `magazineReadiness()` w warstwie magazynków: `"missing"` (bierze **odpinany**
pojemnik i żadnego nie ma) / `"empty"` / `"ready"` / `null`. **`null` to nie to samo co
`"missing"`** — rewolwer i obrzyn mają `loadedMag === null` przy pełnym bębenku, bo naboje
siedzą w samej broni; oznaczenie oparte na `loadedMag` świeciłoby na nich na stałe.

Test obnażył też nieścisłość w pierwszej wersji: pistolet z nabojem w komorze i bez magazynka
**odda jeszcze jeden strzał**, więc gaszenie go było nieprawdą. Plakietka leci zawsze (to
informacja do działania), przygaszenie tylko gdy naprawdę nie ma czym strzelić — stąd
`blocksFiring` per plakietka zamiast płaskiej listy stanów.

Plakietka magazynka jest **rysowana w CSS**, nie glifem: sprawdzone na żywo, że w tej
instalacji FA `fa-magazine` to czasopismo, a `fa-cartridge` wkład do drukarki. Prostokąt
z zaokrągloną podstawą czyta się przy 11 px lepiej niż zastępczy glif i nie zależy od fontu.

**`validate-css.mjs` dostał kontrolę znaków sterujących.** Przy pisaniu tego CSS-a heredoc
zjadł backslash z `content: "\f071"`, więc do pliku trafił prawdziwy bajt FORM FEED.
Przeglądarka wyrzuciła tamtą regułę **i wszystkie następne** — 17 świeżo napisanych reguł nie
robiło nic, a walidator meldował OK, bo struktura była bez zarzutu. Teraz skanuje surowe
źródło przed maskowaniem i wskazuje linię, kolumnę i prawdopodobną przyczynę.

Testy: 9 nowych w paczce `magazynki` (gotowość dla rewolweru/broni białej, współistnienie
plakietek, kolejność slotów, idempotencja przy przerysowaniu, nabój w komorze). **423/423,
trzy pełne przebiegi z rzędu, zero dymków błędów.**

### Czyszczenie broni wreszcie coś daje (2026-09-22)

Pytanie o plakietkę „wyczyszczona" odsłoniło, że **cała mechanika była zaślepką**.
`cleanWeapon()` ustawiał flagę i rysował zielony chip na karcie broni, ale:

* `rollJamCheck()` **nigdy nie pytał o `isCleaned`** — przerzutu nie było,
* flagę kasował `onPostUseActivity`, czyli **pierwszy strzał**, bez związku z zacięciem.

Godzina odpoczynku kupowała więc zielony chip, który znikał po jednym strzale i nie dawał nic.
Jedyne działające odporności na zacięcie to były `Jak dbasz tak masz` i `Wychuchana spluwa`.

RAW (*Podręcznik*, „Czyszczenie broni palnej"): *„jeśli w najbliższej walce wypadnie wynik
powodujący zacięcie, możesz go jednorazowo przerzucić"*. Wdrożone dosłownie:

* **Przerzut, nie odporność** — rzut pada i jest widoczny na czacie, dopiero potem konserwacja
  daje drugą szansę. Przy stole to odczuwalna różnica: przy odporności nic się nie dzieje,
  przy przerzucie widać, że broń o włos się nie zacięła. Stąd osobna ścieżka od
  `_getJamImmunityAbilityKey()`, które w ogóle nie dopuszcza do rzutu.
* **Flaga schodzi tylko po realnym użyciu przerzutu** albo **z końcem walki**
  (`deleteCombat`, GM-only) — „najbliższa walka" z RAW. Niewykorzystany bufor przepada, więc
  decyzja „co wyczyścić przed jutrzejszym skokiem" ma wagę; inaczej po kilku sesjach cała
  drużyna chodziłaby z przerzutem w kieszeni.
* **Plakietka w slocie `konserwacja`** (zielony check) — jedyny stan pozytywny w pasku i jedyny
  wygasający. Ma tu inną robotę niż zacięcie czy brak magazynka: tamte widać po skutkach, bo
  broń nie strzela. Przerzut jest niewidzialny, dopóki nie padnie naturalna 1 — bez oznaczenia
  gracz nie ma jak nim świadomie zagrać, bo nie wie, że go jeszcze ma. Nie gasi ikony.

Zweryfikowane na żywo przez wymuszenie kostki (`CONFIG.Dice.randomUniform`; uwaga — mapowanie
jest odwrotne, `0.999` daje 1, nie `0.001`): brudna + naturalna 1 → zacięcie; czysta, oba rzuty
1 → zacięcie mimo przerzutu, flaga zużyta; czysta, 1 → przerzut wysoki → uratowana, flaga
zużyta; **bez naturalnej 1 flaga przeżywa strzał** (to jest dokładnie dawny błąd). Wygasanie
sprawdzone przez `Hooks.callAll("deleteCombat", …)` z atrapą, bez tworzenia walki w żywym
świecie. **424/424, trzy przebiegi z rzędu.**

### Wychuchana spluwa w pasku + nowa paczka testów `stany-broni` (2026-09-22)

Domknięcie osi konserwacji: `Wychuchana spluwa` (pełna odporność na zacięcie, jedna broń
na postać) dostaje **zieloną tarczę** w tym samym slocie co check czyszczenia. Tarcza wygrywa
z checkiem i to nie jest arbitralne — odporność sprawdza się PRZED rzutem, więc przerzut
z czyszczenia na takiej broni nigdy nie ma okazji zadziałać; dwie plakietki sugerowałyby dwie
warstwy zabezpieczenia tam, gdzie działa jedna.

Kształt niesie różnicę, kolor przynależność: obie zielone (ta sama rodzina „dobrze"), ale
tarcza kontra check czyta się przy 11 px pewniej niż odcień.

**Odporności z cechy `Jak dbasz tak masz` w pasku NIE ma, celowo** — obejmuje całą broń
postaci, więc plakietka świeciłaby na każdej sztuce, zawsze, nigdy się nie zmieniając. Stan,
który nigdy nie ma innej wartości, nie niesie decyzji; to cecha postaci i jej miejsce jest
na karcie postaci.

Dwie rzeczy z przeglądu, znalezione przy okazji:

* `onDeleteCombat` przepięte z `game.user.isGM` na **`game.users.activeGM?.isSelf`** (ten sam
  idiom co `combat/podpalenie.mjs`). Przy dwóch podłączonych MG obaj wysyłaliby te same
  zapisy, ścigając się o ten sam dokument.
* `_decorateRow` **nie rusza DOM-u, gdy zestaw plakietek się nie zmienił** (`data-kinds` na
  pasku). Arkusz przerysowuje się przy byle czym, a podmiana elementu pod kursorem gubi dymek
  `data-tooltip` i przy serii przerysowań pasek miga.

**Nowa paczka `stany-broni`** (14. w kolejności) — mechanika zacięć i konserwacji miała do tej
pory **zero testów**, co jest dokładnie powodem, dla którego brak przerzutu przeżył tak długo.
20 testów: przerzut w czterech wariantach (brudna, uratowana, pechowa, jednorazowość), bufor
przeżywający strzał bez naturalnej 1, odporność bez rzutu, wygasanie z końcem walki (z atrapą
`deleteCombat`, bez tworzenia walki w świecie), plakietki konserwacji, idempotencja paska.

Pierwszy z nich jest meta: **sprawdza samo podmienianie kostki**. Bez niego cała reszta pliku
mogłaby zzielenieć z niewłaściwego powodu („nie wypadła 1, więc nie ma zacięcia"), gdyby
Foundry kiedyś zmieniło mapowanie `randomUniform`.

Dwie pułapki złapane przy pisaniu tych testów, obie warte zapamiętania:

* **`isPamperedWeapon()` sprawdza DWIE rzeczy** — flagę na broni **i** cechę na postaci
  (`hasAbility`, po nazwie itemu). Sama flaga jest martwa, i słusznie. Pierwsza wersja testów
  ustawiała tylko flagę i sprawdzała nie to, co trzeba.
* **Testy plakietek muszą używać broni BIAŁEJ.** Karabin bez wpiętego magazynka dokłada własną
  plakietkę gotowości, przez co asercje „dokładnie te plakietki, które ustawiłem" łapią ją jako
  nadmiarową — wywróciło sześć testów naraz.

Stan: **444/444**, zero dymków, zero pozostałości po testach. Zweryfikowane też na żywo pełne
przełączanie przez `setPamperedWeapon()`: plakietka pojawia się bez ręcznego odświeżania,
a wyłączność (jedna wychuchana spluwa na postać) propaguje się do paska sama.

### Co zostało świadomie nietknięte

* **Czyszczenie wychuchanej spluwy** jest dozwolone i marnuje godzinę — przerzut nigdy nie
  wystrzeli, bo odporność zdejmuje rzut wcześniej. Ostrzeżenie byłoby tanie, ale gracz może
  wyłączyć wychuchanie później i wtedy bufor się przyda, więc blokada byłaby błędem,
  a notyfikacja przy każdym czyszczeniu — hałasem. Do decyzji MG.
* **Broń niezidentyfikowana** (`system.identified: false`) pokazuje plakietki stanu tak samo
  jak każda inna. To zachowanie sprzed przebudowy (stare plakietki `::after` robiły to samo),
  więc nie jest regresją — ale gdyby kiedyś miało znaczenie, to jest miejsce do zakrycia.
