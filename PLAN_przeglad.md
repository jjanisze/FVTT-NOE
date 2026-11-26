# PLAN — Przegląd ludzki całej treści (przed betą i w becie)

> Status: **PROJEKT** (2026-11-22, decyzje MG P-D1–P-D19 w §1). Właściciel przeglądu: MG; agenci budują rejestr,
> przygotowują kolejki, triażują wyniki i poprawiają. **Przegląd nie blokuje bety** (P-D2) — kandydat publikuje listę
> tego, czego człowiek jeszcze nie widział. Droga do bety: [PLAN_beta.md](PLAN_beta.md) §0.
>
> Repozytorium jest publiczne: w śledzonym rejestrze tylko identyfikatory, statusy, odciski i odnośniki — bez tekstu
> NOE (cytatów, parafraz), bez fabuły kampanii. Numery stron NOE (`s. N`) są dozwolone jako odnośniki, jak w reszcie
> repo (P-D16). Notatki MG nie trafiają do repo (P-D15).

---

## 0. Po co

Prawie całą treść modułu napisali agenci: kod, dane paczek przepisane z NOE, opisy zdolności, zasady WKK, odczyty RAI,
dokumentację dla graczy i wygląd. Testy (Quench 1663, 54 paczki e2e) dowodzą, że kod robi to, co agent zrozumiał —
nie dowodzą, że to zgadza się z lekturą MG, dobrze się gra i czyta. Formalnego przejścia na Poligonie nie miał żaden
kamień: M3 i M5 MG przeszedł wycinkami przy wdrożeniu, weto M4 (Garaż, Pościg, Stajnia), obchód „Sali prób” (M7),
stanowisko `ruch` (M8) i Garderoba/Galeria (M9) czekają. Ten plan daje **jedną listę wszystkiego** ze statusem,
kolejność według stycznia, protokół sesji i pętlę agentów po sesji.

---

## 1. Decyzje MG (2026-11-22)

| ID | Decyzja |
|---|---|
| P-D1 | **Zakres: wszystko.** Mechanika i UX na Poligonie, treść kompendiów względem NOE, zasady WKK i odczyty RAI, dokumentacja dla graczy, wygląd M9 w kontekście, higiena publicznego repo, `README.md` i strona startowa huba (`fvtt hub`) |
| P-D2 | **Przegląd nie blokuje bety.** Beta wychodzi z publiczną listą pozycji nieprzejrzanych (§3.7) |
| P-D3 | Termin bety bez zmian: kandydat na początku grudnia, beta w połowie grudnia; tniemy zakres, nie termin |
| P-D4 | Budżet MG: **mniej niż 5 h tygodniowo**, na razie bez innych przeglądających (zmieni się później) |
| P-D5 | **Rejestr w repo** (`dev/review/`), generowany z paczek, rejestrów pokrycia i prób Poligonu; widok w hubie; triaż robią agenci |
| P-D6 | **Kolejność według potrzeb styczniowej kampanii „Za garść gambli”**: tworzenie postaci poz. 1–3, walka, handel, postój |
| P-D7 | Treść i zasady przegląda się **w hubie**: rekord modułu obok źródła NOE (czytanego z prywatnego vaultu w chwili wyświetlenia, nigdy nie commitowanego), przyciski jak w przeglądzie ikon |
| P-D8 | Drobne decyzje (M8, M9) — **domyślne agenta teraz**, MG ocenia je w rejestrze (§7) |
| P-D9 | M9 E4–E5 idą bez czekania na podpis E3; E3 i reszta wyglądu wchodzą do rejestru |
| P-D10 | Wydanie v0.22.0 z całą bieżącą pracą (M7, M8, M9 w toku) — stabilna baza przeglądu |
| P-D11 | Zakończone i zastąpione plany idą do `archive/` (bez kasowania) |
| P-D12 | **Sesja przeglądu jest całkowicie bez agenta** (MG, 2026-11-22): brak agenta na wezwanie, brak pomocy na żywo. Blokada próby = Uwaga ze zrzutem + ⏭ pomiń z powodem „blokada”, naprawa w kroku „Po”. Zamiast pomocy na żywo — test dymny przed sesją (§5) |
| P-D13 | **Krok „Po” startuje jednym poleceniem** `fvtt review:triage` (MG otwiera czat z dowolnym agentem): sync, zebranie ❌/❓/Uwag/nieaktualnych, brief poza gitem (§5.1) |
| P-D14 | **Podział pracy na warstwy:** kod, tania (mechanika, nie zmienia rekordów ani kodu), mocna (osąd i poprawki) (§5.2) |
| P-D15 | **Notatki MG poza repo:** śledzony `ledger.json` trzyma tylko id, status, odcisk, datę i commit; wolny tekst — w nieśledzonym `notes.local.json` (w kopiach zapasowych). Publicznie tylko `docs/Stan-przegladu.md` (§3.2) |
| P-D16 | **Numery stron NOE dozwolone** w śledzonym `items.json` jako odnośniki (`s. N`), bez tekstu NOE; `build:review` działa bez vaultu, więc `release:check` odtwarza go na Linuksie (§3.1) |
| P-D17 | **❓ ma dwa rodzaje, wybierane przy kliknięciu:** `pytanie→autor` (agent przenosi do `Pytania-do-autora.md`) i `pytanie→MG` (moja decyzja; lista dla MG na początku następnej sesji, nie dla agenta) (§3.3, §3.6) |
| P-D18 | **Gdy fala A się nie mieści, tniemy od końca:** chronione A1 (tworzenie postaci) i A5 (wejście), potem A2 (walka), potem A3 (handel i postój); **A4 (wygląd) odpada pierwszy**. Odcięte obszary przechodzą do fali B jako „nieprzejrzane” w `Stan-przegladu.md` (§4) |
| P-D19 | **K6 R0–R1 pierwszy po K0**, cel ≈ 11-28; sesje fali A 11-28 → 12-07, żeby poprawki zdążyły do kandydata; później poprawki idą do wydań bety (§6) |

---

## 2. Co jest do przejrzenia — skala

| Rodzaj | Ile (2026-11-22) | Gdzie MG ogląda | Skąd pozycje |
|---|---|---|---|
| Próby Poligonu | **285** w 28 stanowiskach: Garaż 50, Ruch 39, Pościg 33, Hangar 28, Garderoba 16, Poziomy 16, Stajnia 12, Strzelnica 12, Sala prób 12, Arena 11, Lazaret 8, Kreator 7, Kuźnia 6, Bazar 6, Ciemnia 6, Galeria 6, Droga 5, Złomowisko 5, Bestiariusz 3, Magazyn 3, Plac 1 | panel Poligonu (✅/❌/💬 z commitem — już istnieje) | `dev/poligon/stations/*.mjs` |
| Treść kompendiów | 19 paczek, ok. 1835 rekordów: 6 klas, 18 profesji, 133 zdolności klas i profesji, 53 Sztuczki, 12 Pochodzeń i 36 ich zdolności, 51 istot (260 zdolności), 14 pojazdów, 6 szablonów towarzyszy, 26 tabel (407 wyników), broń, pancerze, amunicja, magazynki, granaty, leki, narzędzia, sprzęt, schematy | hub: rekord obok NOE | budowniczy paczek, rejestry pokrycia |
| Zasady i odczyty | 47 zasad WKK (`docs/Kobalt.md`), tabela RAI (`scripts/wkk/README.md`), 17 pytań do autora i D15 (`PLAN_tt.md`) | hub | te pliki |
| Dokumentacja | 19 plików `docs/`, `README.md`, strona startowa huba | hub (sekcja po sekcji) | nagłówki `##` |
| Wygląd | 33 rodziny UI (`AUDIT_m9_ui.md`), karty czatu; 782 ikony — biblioteka zatwierdzona 2026-11-18, w kontekście jeszcze nie | Poligon (Garderoba, Galeria) i hub | audyt M9 |
| Higiena repo | cały `git ls-files` | raport agenta, MG wyrywkowo | skan (§8) |

**Pojemność.** Przy < 5 h tygodniowo i trzech tygodniach do bety MG ma ok. 12–15 h. To wystarcza na falę A (§4) —
kilkadziesiąt prób i kilkaset rekordów obejrzanych obok NOE — nie na całość. Reszta idzie w becie (fala B) albo
zostaje przy testach (fala C). Dlatego rejestr musi pozwalać przejrzeć rekord w kilkadziesiąt sekund: bez szukania
strony NOE, bez otwierania Foundry dla danych, z klawiaturą.

---

## 3. Rejestr przeglądu (`dev/review/`)

### 3.1. Pozycja

Najmniejsza rzecz, którą MG może uznać za dobrą albo złą. Identyfikator stały i czytelny:

| Rodzaj | Id | Przykład |
|---|---|---|
| próba | `proba:<stanowisko>/<próba>` | `proba:ruch/szablon-paska` |
| rekord paczki | `paczka:<paczka>/<id dokumentu>` | `paczka:sztuczki/<id>` |
| zasada WKK | `wkk:<nr>` | `wkk:32` |
| odczyt RAI | `rai:<kamień>/<n>` | `rai:m5/4` |
| pytanie do autora | `autor:<n>` | `autor:7` |
| sekcja dokumentacji | `doc:<plik>#<kotwica>` | `doc:Ruch-i-teren#skok` |
| rodzina UI | `ui:<ID z AUDIT_m9_ui>` | `ui:26` |

Pola: id, rodzaj, tytuł, plik i rekord źródłowy, strona NOE (`s. N`, gdzie wiadomo), warstwa (NOE / RAI / WKK),
fala (A/B/C, §4), **odcisk** (hash znormalizowanej treści — §3.3).

### 3.2. Pliki

- `dev/review/items.json` — **generowany** (`npm run build:review`), nigdy ręcznie; śledzony w git, żeby diff pokazał,
  co przybyło.
- `dev/review/ledger.json` — **śledzony**: id, status (z rodzajem pytania), odcisk, data, commit poprawki; **żadnego
  wolnego tekstu** (test schematu to pilnuje). Pisze go **jeden pisarz**: hub (przyciski) albo importer w zadaniu huba
  (§3.5).
- `dev/review/notes.local.json` — **w `.gitignore`**: krótkie notatki MG i odnośniki do uwag Poligonu (P-D15). Pisze
  ten sam pisarz, w tej samej operacji; wchodzi do kopii zapasowych (`Integracje/backups/`). Czyta go hub, brief
  triażu i agent na tym komputerze; świeży checkout i CI widzą pusty plik i nic na tym nie traci.
- Tekst NOE nigdy nie trafia do repo: hub czyta go z vaultu (rejestr huba, `roots`) przy wyświetleniu. Test pilnuje
  schematu `ledger.json` i `items.json` (pola z listy, brak pól tekstowych poza tytułem pozycji) i że
  `notes.local.json` jest w `.gitignore`.

### 3.3. Statusy i odcisk

`nowe` (nieprzejrzane) · `ok` · `do poprawy` (z odnośnikiem: uwaga Poligonu, commit, § planu) · `pytanie-autor` ·
`pytanie-MG` (P-D17) · `pominięte` (świadomie; powód jako kod: `blokada`, `poza zakresem`, `ufam testom`, `inne` —
tekst w notatce lokalnej) · `nieaktualne` — odcisk zmienił się po `ok`, pozycja wraca do
kolejki. Ten sam mechanizm co „zmiany od werdyktu” w panelu Poligonu, ale po treści, nie po commicie: przebudowa
paczek bez zmian w rekordzie nie może wyrzucić całej listy (odcisk pomija pola zmienne — `_stats`, kolejność, ścieżki
obrazów spoza tematu).

### 3.4. Generator

Źródła, każde w osobnym module z testem: budowniczy paczek (`dev/packs/build-packs.mjs --out=<tmp>`), rejestry pokrycia
(`config/class-features-coverage.mjs`, Sztuczki, Pochodzenia), stanowiska Poligonu (wpisy `p(...)`), `docs/Kobalt.md`
(numerowane zasady — ten sam parser co `kobalt-doc-check`), tabela RAI, `docs/Pytania-do-autora.md`, nagłówki `docs/`,
`AUDIT_m9_ui.md`. Mapowanie rekord → strona NOE: z pól, które budowniczy już ma (Bestiariusz i klasy idą z Markdownu
NOE), dla reszty z tabeli w generatorze; brak strony to pozycja z oznaczeniem „bez źródła”, nie zgadywanie.

### 3.5. Import tego, co już jest

- Werdykty prób z ustawienia świata Poligonu `poligonWerdykty` i uwagi z dziennika „Poligon · Uwagi” →
  `fvtt review:sync` (zadanie huba; Poligon musi działać albo jest eksport z `poligon:findings`). Werdykt i commit
  idą do `ledger.json`, tekst uwagi — do `notes.local.json` (P-D15).
- Biblioteka ikon: `dev/icons/m9-pass/finish-approval.json` → pozycje ikon jako `ok` (zatwierdzone 2026-11-18).
- Werdykty MG zapisane wcześniej w planach (D/U przyjęte w rundach) **nie** stają się `ok` dla treści — to decyzje
  projektowe, nie przegląd wyniku.

### 3.6. Widok w hubie

Strona „Przegląd”: kolejka z filtrami (fala, rodzaj, status, stanowisko/paczka), licznik fali. Rekord: po lewej to, co
zobaczy gracz (opis, liczby, aktywności, efekty, plakietka pokrycia), po prawej fragment NOE ze wskazanej strony;
przyciski ✅ ok · ❌ do poprawy · ❓ pytanie→autor · ❓ pytanie→MG · ⏭ pomiń (powód z listy) z krótką notatką lokalną;
klawiatura: 1 ok, 2 do poprawy, 3 pytanie→autor, 4 pytanie→MG, 5 pomiń, strzałki — następny/poprzedni. Na początku
sesji hub pokazuje listę `pytanie→MG` z poprzedniej sesji (P-D17). Dla prób
— skrót do panelu Poligonu zamiast duplikowania werdyktu. **Zrobione 2026-11-25:** karta próby pokazuje stanowisko i „Jak”,
przycisk **▶ Otwórz stanowisko** (klawisz G) uruchamia zadanie `poligon-go` (Poligon startuje sam, gdy stoi, potem
`fvtt poligon:go <stanowisko> --panel --front`); werdykt próby daje się w panelu Poligonu albo tu, a `review:sync` je łączy.
Hub zostaje narzędziem deweloperskim: poza `module.zip`.

### 3.7. Raport

`fvtt review:status [--md]` — stan na fale i rodzaje. Przy kandydacie generowany `docs/Stan-przegladu.md`: publiczna
lista tego, co człowiek przejrzał, a czego nie (P-D2) — sama lista identyfikatorów i tytułów.

---

## 4. Fale — kolejność według stycznia (P-D6)

**Fala A — przed betą** (to, czego dotknie stół „Za garść gambli”):

| # | Obszar | Poligon | Treść i dokumentacja |
|---|---|---|---|
| A1 | Tworzenie postaci poz. 1–3 | Kreator (7), Sala prób (12) | 6 klas, 18 profesji z biegłościami, zdolności poziomów 1–3 (zakres D2 M7), 53 Sztuczki, 12 Pochodzeń i 36 zdolności; `Pierwsze-kroki`, `Zdolnosci` |
| A2 | Walka | Strzelnica (12), Arena (11), Lazaret (8), Ruch (wybór ~15 z 39, w tym `szablon-paska`) | broń, amunicja, magazynki, granaty i pancerze, których używają pregeni i scenariusz; istoty ze scenariusza; `TT-i-reakcje`, `Umieranie-i-zdrowie`, `Ruch-i-teren` |
| A3 | Handel i postój | Bazar (6), Droga (5) | tabele handlu, leki, sprzęt; `Handel-i-postoj` |
| A4 | Wygląd po stronie gracza | Garderoba (16) — wycinek E3, karty czatu | decyzje domyślne z §7 |
| A5 | Wejście | — | `README.md`, `docs/README.md`, strona startowa huba |

Listę „treść, której używa scenariusz” agent składa z planu modułu treści w repo map (`PLAN_Za_Garsc_Gambli_Module.md`)
i prywatnego tekstu scenariusza; MG ją potwierdza przed pierwszą sesją (R1). **Propozycja 2026-11-23** (z obiektów
`encounter` stosu Silos, `Wprowadzenie.md` i `pregeny.js`; zapisana w nieśledzonym `scenario.local.json`): do A2 awansuje
7 istot z Bestiariusza, które stos faktycznie stawia; **z A2 do B spadają 93 rekordy broni i pancerzy**, których nie używają
pregeni ani scenariusz (zostaje 10 broni i 2 pancerze, amunicja bez zmian). Wynik: A1 297 · A2 180 · A3 202 · A4 23 ·
A5 19 = **721 pozycji** w fali A (przy ok. 40 s na pozycję ≈ 8 h). Cofnięcie jednej decyzji: usunąć wpis z pliku.

**Kolejność cięć (P-D18).** Pojemność MG (§2) to ok. 12–15 h, a szacunek fali A to 10–11 h bez zapasu na potwierdzanie
poprawek. Gdy się nie mieści, odpada od końca: **A4 pierwszy**, potem A3, potem A2; **A1 i A5 są chronione** (testerzy
budują własne postacie, a README to pierwsze, co czyta uczestnik bety). Wycięty obszar nie znika — przechodzi do fali B,
a jego pozycje zostają `nowe` i trafiają na listę nieprzejrzanych (R3). A4 i tak zaczyna się najpóźniej: zależy od K3
(≈ 12-05) i nie może wyprzedzić oceny wyglądu przez MG.

**Fala B — w becie** (grudzień–styczeń): pojazdy, pościg, wierzchowce (Garaż 50, Pościg 33, Stajnia 12), towarzysze i
drony (Hangar 28), produkcja (Kuźnia), szabrowanie i bebeszenie (Złomowisko), Poziomy, Ciemnia, Bestiariusz (51 istot),
47 zasad WKK, tabela RAI, reszta `docs/` i reszta treści paczek, okna M9 z E4–E5.

**Fala C — zaufanie do testów albo próbka**: domknięcie tabel (`validate-packs`), biblioteka ikon (zatwierdzona),
migracje, okna tylko dla MG; MG ogląda próbkę, nie całość.

Kolejność wewnątrz fali A ustala agent na każdą sesję (§5) tak, żeby jedna sesja zamykała jeden obszar.

---

## 5. Sesja przeglądu — protokół

**Przed (agent):** Poligon na bieżącym commicie (`fvtt poligon:init`, gdy `doctor` mówi „stale”; bez resetu stanowisk),
kolejka sesji w hubie (tyle, ile zmieści się w ~1,5 h), na górze „co się zmieniło od ostatniej sesji” i znane błędy.
**Test dymny (P-D12):** skoro w trakcie nie ma agenta, agent przed sesją sam uruchamia to, co MG uruchomi: `fvtt doctor`
zielone, a każde stanowisko z kolejki otwiera się i startuje próby bez błędów w konsoli. Wynik — jedna linia na górze
kolejki („test dymny: ok” albo lista stanowisk, które nie wstały, i próby wyjęte z kolejki).

**W trakcie (MG, bez agenta — P-D12):** `fvtt hub` → „Przegląd” → start. Poligon z huba (`poligon:start --seats=N`),
werdykty w panelu, treść w hubie; rzeczy złożone — Uwaga ze zrzutem. Blokada próby (błąd, którego nie da się obejść) —
Uwaga ze zrzutem, ⏭ pomiń z powodem „blokada”, następna próba; naprawa w kroku „Po”.

**Po (agent, przed następną sesją):** `fvtt review:sync` i triaż każdego ❌, ❓ i Uwagi:

- poprawka → commit z identyfikatorem pozycji w treści; odcisk się zmienia, pozycja wraca do kolejki jako `nieaktualne`
  (MG potwierdza poprawkę jednym kliknięciem);
- po becie → `PLAN_1_0.md` z odnośnikiem; pytanie do autora → `docs/Pytania-do-autora.md`;
- uwaga Poligonu oznaczona (`game.poligon.uwagi.oznacz`), w rejestrze link.

### 5.1. Start kroku „Po” — jedno polecenie (P-D13)

Krok „Po” nie startuje sam — zaczyna go MG, otwierając czat z dowolnym agentem i wpisując jedną linię:
„Triaż przeglądu: `fvtt review:triage`”. Polecenie jest zwykłym kodem (zero tokenów):

1. robi `review:sync` (z działającego Poligonu albo z eksportu `poligon:findings`);
2. zbiera wszystko, co od ostatniej sesji ma ❌, ❓ albo Uwagę, oraz pozycje `nieaktualne`;
3. dzieli je na dwie listy (§5.2) i zapisuje brief `dev/review/triage/<data>.md` — nieśledzony w git (`.gitignore`);
   w briefie identyfikatory, notatki MG z `notes.local.json` i odnośniki do uwag Poligonu. Pozycje `pytanie→MG` nie
   trafiają do żadnej listy agenta — brief wymienia je osobno jako „czeka na MG”.

Agent bez briefu nie zgaduje, co jest do zrobienia: brief jest jedynym wejściem kroku „Po”.

### 5.2. Podział pracy w kroku „Po” — tani i mocny model (P-D14)

Nazwy modeli się zmieniają i MG pracuje z kilkoma narzędziami (Claude Code, Copilot, Codex), więc plan mówi o
**warstwach**, nie o modelach:

| Warstwa | Co robi | Czego nie robi |
|---|---|---|
| kod (`review:triage`, `review:sync`, `review:status`) | import werdyktów, zebranie i podział pozycji, raport, odciski | — |
| **tania** (najtańszy model, który obsługuje narzędzia repo) | uwagi już naprawione w kodzie (commit z identyfikatorem istnieje) → zamknięcie i `game.poligon.uwagi.oznacz`; przeniesienie każdej pozycji `pytanie→autor` z notatki MG do `docs/Pytania-do-autora.md` (format pliku, bez NOE); odświeżenie `docs/Stan-przegladu.md`; podsumowanie dla MG | zmiany rekordów paczek, zasad, kodu i UI; rozstrzyganie, czym jest zgłoszenie |
| **mocna** | każde ❌ i każda Uwaga z treścią: błąd, odczyt zasady czy pytanie do autora; poprawka rekordu względem NOE; zmiana zasady lub UI; commit z identyfikatorem pozycji; wszystko, co może dotknąć modelu danych (B2) | — |

Brief z §5.1 ma dwie listy: „mechaniczne” (dla taniej warstwy) i „osąd” (dla mocnej). Tania warstwa, trafiając na
pozycję, której nie umie zaklasyfikować, **przenosi ją na listę „osąd”** — nie poprawia sama. Którą warstwę uruchomić,
decyduje MG przy otwarciu czatu; zwykle najpierw tania (kilka minut), potem mocna na liście „osąd”.

**Co blokuje betę mimo P-D2:** zmiana modelu danych (B2), utrata danych, awaria w obszarze fali A. Reszta to poprawki
w wydaniach bety.

---

## 6. Etapy wdrożenia (agenci)

| Etap | Rezultat | Gotowe gdy |
|---|---|---|
| R0 | `dev/review/`: generator (`build:review`), `ledger.json`, strona „Przegląd” w hubie, `fvtt review:status`, `fvtt review:triage` (§5.1), `npm run test:review` (w `npm test`) | MG przegląda 10 rekordów w kilka minut bez pomocy agenta |
| R1 | Fale: reguły przypisania, lista treści scenariusza | MG potwierdza falę A |
| R2 | Import: werdykty i uwagi Poligonu, biblioteka ikon; zamknięcie nieaktualnych uwag (dwie z 2026-10-12 — Cichy krok i zasilanie drona — są naprawione w kodzie, w dzienniku nadal „otwarta”) | `review:status` zgadza się z panelem Poligonu |
| R3 | `docs/Stan-przegladu.md` przy kandydacie | lista w wydaniu kandydującym |
| R4 | W becie: zgłoszenia testerów (GitHub Issues) z odnośnikiem do pozycji | gdy dojdą inni przeglądający (P-D4) |

**Stan wdrożenia (2026-11-23, K6):** **R0 zrobione po stronie agenta** — [dev/review/](dev/review/README.md): generator
(`npm run build:review`, 1568 pozycji: 331 prób, 934 rekordy paczek, 47 zasad WKK, 78 odczytów RAI, 17 pytań, 128 sekcji
dokumentacji, 33 rodziny UI), księga z jednym pisarzem (blokada pliku), `notes.local.json` poza gitem, odciski stabilne
po pełnej przebudowie paczek, `fvtt review:status` i `review:triage`, strona „Przegląd” w hubie (kolejka, rekord obok
stron NOE czytanych z vaultu, klawisze 1–5), testy w `npm test` (`test:review`, 13) i `test:hub`. Zostaje bramka R0 —
**MG przegląda 10 rekordów w hubie** (rail → REVIEW). Liczby z generatora różnią się od tabeli w §2 (próby 331 zamiast
285 po dopisaniu stanowisk; rekordów najwyższego poziomu 934, osadzone zdolności/efekty/wyniki liczą się w rekordzie).
**R1:** reguły fal są w `dev/review/waves.mjs` (stanowisko / paczka / dokument → fala), a lista treści scenariusza to
nieśledzony `scenario.local.json` — **propozycja czeka na potwierdzenie MG** (niżej, §4). Numery stron NOE dla rekordów
bez własnej strony: `noe-pages.json` (`npm run map:review-noe`, 372 z 934 rekordów paczek ma stronę), reszta — kandydaci
w hubie. **R2 (kod):** `fvtt review:sync` gotowe — werdykty Poligonu (`ok`/`bad`/💬) → księga, notatki do pliku lokalnego, późniejszy werdykt z huba nie jest nadpisywany starszym; `review:triage` robi sync, gdy Poligon działa. Sprawdzone na eksporcie i testach (Poligon nie działał); **zostaje przy pierwszym uruchomieniu Poligonu:** zamknięcie dwóch naprawionych uwag z 2026-10-12 (`game.poligon.uwagi.oznacz`). **Odstępstwo od §3.5:** biblioteka ikon nie jest rodzajem pozycji (782 wiersze `ok` przesłoniłyby rejestr) — w `docs/Stan-przegladu.md` (R3) będzie jedna linia „zatwierdzona 2026-11-18”.

R0 i R1 idą przed pierwszą sesją fali A — **pierwsze po K0, cel ≈ 11-28** (P-D19); R2 zaraz po pierwszej sesji
(do tego czasu MG może przechodzić próby Poligonu tak jak dziś — werdykty zostaną zaimportowane). Sesje fali A:
11-28 → 12-07; po zamrożeniu kandydata (K7) poprawki z przeglądu idą do wydań bety, a zmiana modelu danych nadal
blokuje betę (§5).

---

## 7. Kolejka decyzji MG — wartości domyślne (P-D8)

| Decyzja | Domyślne agenta (obowiązuje od 2026-11-22) | Gdzie MG ocenia |
|---|---|---|
| M8: sześć list decyzji klasowych paska | obecne `SZABLONY` (`config/pasek-data.mjs`) | `proba:ruch/szablon-paska` |
| M9: kolory mierników PW/KW (tekst 3,2–3,8 : 1) | przyciemnione wypełnienie do ≥ 4,5 : 1 | Garderoba `m9-karta` |
| M9: rama BN — rysowana czy teksturowana | rysowana (`ui/noe/signs/npc-frame.svg`) | Garderoba |
| M9: 15 obrazów bez eksportu (prowiant, pięć Surowców, strzały, sprzęt WKK) i dwa niejednoznaczne (czynność kaczuszki, Robota-pałka) | reguły rodzin, bez nowej grafiki | Galeria |
| M9 O1: dymki mowy (rdzeń) | poza zakresem (D13) | — |
| M9 O4: dzienniki w stylu NOE | poza zakresem | — |
| D15: krytyk bez obrażeń a Stopień Zranienia | bez Stopnia (obecny odczyt) | pytanie do autora |
| 17 pytań do autora | obowiązują odczyty modułu z `docs/Pytania-do-autora.md` | `autor:*` |

---

## 8. Rozjazdy znalezione przy syntezie (2026-11-22)

| Rozjazd | Stan |
|---|---|
| Macierz IMPLEMENTATION: Skakanie ❌, wiersz M8 „Zostaje: Nożownik bez celu…”, Bieganie „moduł nie pilnuje ruchu” | poprawione 2026-11-22 |
| `docs/FAQ.md`, `docs/Zmiany-wzgledem-dnd5e.md` — twierdziły, że nie ma towarzyszy, dronów, handlu i pojazdów | poprawione 2026-11-22 |
| Quench `styl-m9` 13/14 — „ResizeObserver loop” z `InventoryElement#_onResize` dnd5e przy każdym otwarciu karty postaci | poprawione — podkładka w `config/dnd5e-fixes.mjs` |
| Quench `produkcja` oczekiwał ikony SVG, a paczki dają wykończenie WEBP | poprawione |
| `lang/pl.json`: `SizeHuge` „Ogromny”, `SizeGargantuan` „Gigantyczny” — NOE i tabele modułu mówią Wielki / Ogromny | kandydat (PLAN_beta §0, K5) |
| Komentarz `tokens/aliases.json` („aliases win”) przeczy budowniczemu; martwe aliasy | kandydat (K5) |
| Ścieżki osobiste w publicznym repo: `dev/icons/gen_status_numerals.mjs` (ścieżka profilu użytkownika); odnośnik do vaultu w `PLAN_toolkits.md` | odnośnik usunięty przy archiwizacji 2026-11-22; skrypt — kandydat (K5, B8); historia zostaje, poprawiamy na przyszłość |
| Brak dokumentu gracza o pojazdach poza pościgiem, wierzchowcach i mechanice pościgu | kandydat (K4, B7) |
| Dwie uwagi Poligonu z 2026-10-12 naprawione, a otwarte | R2 |

---

## 9. Ryzyka

- **Budżet MG.** Fala A musi się mieścić w budżecie; agenci przygotowują kolejki tak, żeby MG nigdy nie czekał na
  narzędzia ani nie szukał strony w podręczniku.
- **Lawina „nieaktualnych”.** Zbyt czuły odcisk (kolejność, `_stats`, ścieżki ikon) wyrzuci całą kolejkę po każdej
  przebudowie paczek. Odcisk liczony z treści widocznej dla gracza, z testem na dwóch kolejnych buildach.
- **Tekst NOE i spoilery w repo.** Hub czyta vault w chwili wyświetlenia; wolny tekst żyje tylko w
  `notes.local.json` poza gitem (P-D15); test pilnuje schematu śledzonych plików i wpisu w `.gitignore`.
- **Dwóch pisarzy.** Hub i importer piszą `ledger.json` i `notes.local.json` tylko przez kolejkę zadań huba.
- **Utrata notatek lokalnych.** Plik poza gitem — chroni go tylko kopia zapasowa; brief triażu i `review:status`
  ostrzegają, gdy `notes.local.json` jest starszy niż ostatnia kopia albo brakuje go przy niepustym ledgerze.
- **Rozjazd z Poligonem.** Werdykt próby żyje w świecie Poligonu; rejestr jest jego kopią po `review:sync`, nie
  drugim źródłem prawdy.
