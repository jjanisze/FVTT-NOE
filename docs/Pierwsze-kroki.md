# Pierwsze kroki

Krótka checklista od świeżej instalacji Foundry do gotowej do gry sesji Neuroshimy.

## 1. Świat

Utwórz nowy świat (**Setup → Create World**) z systemem **`dnd5e`**. FVTT-NOE nie jest osobnym
systemem — to nakładka na `dnd5e`, więc świat zakłada się dokładnie tak samo jak każdy inny świat
5e.

## 2. Moduły

W **Manage Modules** włącz:

- **Neuroshima: Ostatnia Era** (ten moduł),
- **Sequencer** (jeśli chcesz dźwięku pozycyjnego i VFX strzałów — zobacz
  [README, sekcja „Modpack"](../README.md#modpack--jak-grać-w-to-samo-co-autor)),
- opcjonalnie **Splatter** (ambientowe plamy krwi).

Wejdź do świata — moduł od razu podmienia terminologię, cechy, umiejętności, typy obrażeń i
usuwa mechaniki niezwiązane z Neuroshimą (np. rzucanie zaklęć).

## 3. Kompendia

Moduł dostarcza własny folder kompendiów **Neuroshima** (widoczny w zakładce Compendium Packs):
klasy, profesje, zdolności, sztuczki, pochodzenia, broń, pancerze, lekarstwa, amunicja, granaty,
narzędzia, sprzęt (w nim Fanty), schematy, bestiariusz, towarzysze i **Tabele** (komplikacje szabrowania,
losowe przedmioty, Fanty — do losowania ręcznego). Twórz postacie, przeciągając przedmioty/klasy z tych kompendiów — nie z
domyślnych kompendiów SRD dnd5e (te reprezentują fantasy, nie post-apo).

## 4. Postać gracza

1. MG tworzy postać narzędziem **Nowa postać** w katalogu aktorów (imię, gracz, poziom startowy): gracz dostaje
   prawa właściciela i od razu okno **Tworzenie postaci**. Można też utworzyć aktora typu **Bohater Gracza**
   ręcznie i dać graczowi prawa właściciela (gracze domyślnie nie mogą sami tworzyć aktorów). Szybkość
   startowa — 9 m, jak w podręczniku — jest ustawiona od razu.
2. Nadaj cechy wg zasad z podręcznika (SIŁ/ZRC/KON/INT/MDR/CHA — moduł już przemianował cechy
   dnd5e na te nazwy).
3. Czysta karta ma na górze baner „Ta postać nie ma jeszcze klasy” z przyciskiem **Stwórz postać** — otwiera okno
   Tworzenie postaci z krokami z podręcznika. Pierwszy to Klasa: sześć kart z Podsumowania klas, losowanie k6
   i [Wybierz]; kolejne kroki okno prowadzi stopniowo, a do tego czasu mówi, co zrobić na karcie. Postać w trakcie
   tworzenia ma w nagłówku karty pigułki kroków. Klasę można też przeciągnąć z kompendium **Neuroshima — Klasy**
   na kartę. Baner znika, gdy postać ma klasę; MG może go
   ukryć przyciskiem **Ukryj** dla postaci, która ma zostać bez klasy. Okno awansu przeprowadzi cię
   przez Punkty Wytrzymałości, wybór biegłości i zdolności klasy (np. Wyjadacz Twardziela), a Zwiadowcę także przez
   wybór ulubionych biomów (Mój biom). Jeśli w kroku czegoś nie wybierzesz, okno zapyta, zanim pójdziesz dalej.
   Postać startuje z pełnymi PW wg Neuroshimy (np. Twardziel 16 + mod. KON). Profesję wybierasz w tym
   samym oknie, gdy klasa ją daje (3. poziom) — nie przeciągasz jej osobno. Biegłości klasy i profesji
   (umiejętności, zestawy narzędzi, instrumenty, kategorie broni) okno nadaje samo — stałe i do wyboru;
   jeśli któraś nic nie dodała (już ją miałeś), gracz i MG dostają szept z listą. Druga klasa daje tylko
   to, co podręcznik przewiduje przy wieloklasowości.
4. Przeciągnij **Pochodzenie** z **Neuroshima — Pochodzenia**: +1/+1 do cech i jedna z trzech
   zdolności regionu.
5. Startowa **Sztuczka** (albo 50 gambli — podręcznik, *Sztuczki*): przeciągnij ją z **Neuroshima —
   Sztuczki**. Wymagania sprawdzasz sam; są wypisane na Sztuczce.
   **Towarzysz** — Sędzia (Partner), Łowca mutantów (Oswajanie zwierząt) i Mafiozo (Moja prawa ręka) dostają
   drugą postać: tworzy ją MG narzędziem **Nowy towarzysz** z paska towarzyszy na karcie, ludzkiego
   towarzysza gracz kończy kreatorem. Drony Haker buduje w zakładce Produkcja. Szczegóły:
   [Towarzysze i drony](Towarzysze-i-drony.md).
6. Dobierz ekwipunek z kompendiów broni/pancerzy/narzędzi.
7. Amunicję, magazynki, materiały wybuchowe, leki, prowiant i surowce dodajesz w zakładce
   **Zasoby** — każdy panel ma na dole przycisk **DODAJ …** (cennik z podręcznika, ilość, cena
   i waga na żywo; ta sama pozycja trafia do istniejącego stosu).
8. **Fuksy** to kropki obok przycisku Przerzutu — najwyżej trzy, każdy ze swoim źródłem i terminem; MG nadaje je
   i odbiera w oknie Fuksów. **Gamble** nie leżą w portfelu (jest ukryty) — handluje się towarem. Jedno i drugie:
   [Handel i postój](Handel-i-postoj.md).

Pełny przegląd tego, co konkretnie różni się od standardowego dnd5e (i dlaczego), jest w
[Zmiany-wzgledem-dnd5e.md](Zmiany-wzgledem-dnd5e.md).

## 5. Ustawienia modułu

Sprawdź **Configure Settings → Neuroshima: Ostatnia Era** — moduł ma kilka przełączników (m.in.
zależnych od tego, czy Sequencer jest zainstalowany). Wartości domyślne są bezpieczne do startu;
nie trzeba nic zmieniać, żeby zacząć grać.

Z postoju i handlu warto znać trzy: **Ilustracje postoju** (malowane obrazy w oknach postoju, handlu i szabrowania;
ustawienie każdego gracza osobno) oraz dwa podustawienia Koloru Kobaltu — **Kobalt: sen** i **Kobalt: jakość wody**
([Kobalt — przełączniki](Kobalt.md#przełączniki); co dokładnie robi każda zasada domowa — [spis WKK](Kobalt.md#spis-zasad-wkk)).
