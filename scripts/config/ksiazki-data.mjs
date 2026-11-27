/**
 * Neuroshima 5e — książki naukowca (PLAN_tworzenie_postaci D17, E0; MG 2026-11-27).
 *
 * Plecak naukowca (NOE s. 78) ma „kilka książek” — dwie Książki (s. 139–140), których tytuły krok „Sprzęt” losuje z tej
 * listy (k100, tabela `tw-ksiazki` w paczce `tabele`), pozwala przelosować albo wpisać własny. Lista od MG: przedwojenne
 * podręczniki, które w Podzielonych Stanach mają wartość praktyczną; `zastosowanie` mówi, do czego się przydają.
 * `jezyk` — wydanie: `PL` albo `ENG` (brak polskiego wydania).
 */

/** @type {ReadonlyArray<{dzial: string, ksiazki: ReadonlyArray<{tytul: string, autorzy: string, jezyk: string, zastosowanie: string}>}>} */
export const DZIALY_KSIAZEK = Object.freeze([
  Object.freeze({
    dzial: "Elektronika, informatyka i wojna cybernetyczna (Środki zaradcze przeciwko Molochowi i odzysk sprzętu)",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Sztuka elektroniki", autorzy: "Paul Horowitz, Winfield Hill", jezyk: "PL",
        zastosowanie: "Projektowanie układów na poziomie komponentów, naprawa i improwizacja" }),
      Object.freeze({ tytul: "Elektronika praktyczna dla wynalazców", autorzy: "Paul Scherz, Simon Monk", jezyk: "PL",
        zastosowanie: "Praktyczne schematy i dobór zamienników komponentów" }),
      Object.freeze({ tytul: "High-Speed Digital Design: A Handbook of Black Magic", autorzy: "Howard Johnson, Martin Graham", jezyk: "ENG",
        zastosowanie: "Integralność sygnału w zdegradowanym lub odzyskanym sprzęcie" }),
      Object.freeze({ tytul: "Computer Architecture: A Quantitative Approach", autorzy: "John L. Hennessy, David A. Patterson", jezyk: "ENG",
        zastosowanie: "Architektura procesorów i inżynieria wsteczna przedwojennych układów scalonych" }),
      Object.freeze({ tytul: "Operating Systems: Three Easy Pieces", autorzy: "Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau", jezyk: "ENG",
        zastosowanie: "Odzyskiwanie systemów na poziomie jądra i budowa systemów operacyjnych typu bare-metal" }),
      Object.freeze({ tytul: "TCP/IP od środka. Tom 1. Protokoły", autorzy: "W. Richard Stevens", jezyk: "PL",
        zastosowanie: "Odbudowa odpornych sieci kratowych/przewodowych i inspekcja pakietów" }),
      Object.freeze({ tytul: "Kryptografia w praktyce", autorzy: "Niels Ferguson, Bruce Schneier, Tadayoshi Kohno", jezyk: "PL",
        zastosowanie: "Zabezpieczanie łączności enklaw przed rozpoznaniem radioelektronicznym [SIGINT] Molocha" }),
      Object.freeze({ tytul: "The Hardware Hacker", autorzy: "Andrew „bunnie” Huang", jezyk: "ENG",
        zastosowanie: "Analiza kryminalistyczna łańcucha dostaw, dekapsulacja układów scalonych i ekstrakcja oprogramowania układowego" }),
      Object.freeze({ tytul: "Practical Reverse Engineering", autorzy: "Bruce Dang, Alexandre Gazet, Elias Bachaalany", jezyk: "ENG",
        zastosowanie: "Dezasemblacja przechwyconego kodu maszynowego Molocha oraz przedwojennych plików binarnych" }),
      Object.freeze({ tytul: "IDA Pro. Przewodnik", autorzy: "Chris Eagle", jezyk: "PL",
        zastosowanie: "Statyczna analiza binariów pod kątem izolacji złośliwego oprogramowania i logiki maszyn" }),
      Object.freeze({ tytul: "Hacking. Sztuka penetracji", autorzy: "Jon Erickson", jezyk: "PL",
        zastosowanie: "Błędy przepełnienia pamięci i niskopoziomowa infiltracja systemów" }),
      Object.freeze({ tytul: "The ARRL Handbook for Radio Communications", autorzy: "American Radio Relay League", jezyk: "ENG",
        zastosowanie: "Budowa transceiverów dalekiego zasięgu HF/VHF/UHF i teoria anten" }),
      Object.freeze({ tytul: "Radar Systems Analysis and Design Using MATLAB", autorzy: "Bassem R. Mahafza", jezyk: "ENG",
        zastosowanie: "Radary obrony perymetrycznej krótkiego zasięgu i wykrywanie dronów" }),
      Object.freeze({ tytul: "Electric Machinery Fundamentals", autorzy: "Stephen J. Chapman", jezyk: "ENG",
        zastosowanie: "Przewijanie silników, alternatorów i generatorów sieciowych" }),
      Object.freeze({ tytul: "Battery Management Systems for Large Lithium-Ion Battery Packs", autorzy: "Davide Andrea", jezyk: "ENG",
        zastosowanie: "Odzyskiwanie i balansowanie ocalałych ogniw z pojazdów elektrycznych i sprzętu wojskowego" })
    ])
  }),
  Object.freeze({
    dzial: "Inżynieria mechaniczna, metalurgia i fabrykacja z odzysku",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Machinery's Handbook", autorzy: "Erik Oberg i in.", jezyk: "ENG",
        zastosowanie: "Podstawowa biblia tolerancji obróbki skrawaniem, przekładni, gwintów i oprzyrządowania" }),
      Object.freeze({ tytul: "Shigley's Mechanical Engineering Design", autorzy: "Richard G. Budynas, J. Keith Nisbett", jezyk: "ENG",
        zastosowanie: "Projektowanie układów mechanicznych przenoszących obciążenia i zapobieganie awariom" }),
      Object.freeze({ tytul: "Marks' Standard Handbook for Mechanical Engineers", autorzy: "Ali M. Sadegh, William M. Worek", jezyk: "ENG",
        zastosowanie: "Kompendium inżynierii mechanicznej obejmujące termodynamikę, materiałoznawstwo i energetykę" }),
      Object.freeze({ tytul: "Roark's Formulas for Stress and Strain", autorzy: "Richard G. Budynas, Ali M. Sadegh", jezyk: "ENG",
        zastosowanie: "Obliczenia wytrzymałości strukturalnej dla odzyskanych ram i pancerzy" }),
      Object.freeze({ tytul: "Metallurgy for the Non-Metallurgist", autorzy: "Arthur C. Reardon", jezyk: "ENG",
        zastosowanie: "Obróbka cieplna, odpuszczanie i identyfikacja stopów złomu" }),
      Object.freeze({ tytul: "The Complete Modern Blacksmith", autorzy: "Alexander G. Weygers", jezyk: "ENG",
        zastosowanie: "Kucie narzędzi i broni ze stali złomowej bez infrastruktury przemysłowej" }),
      Object.freeze({ tytul: "Welding: Principles and Applications", autorzy: "Larry Jeffus", jezyk: "ENG",
        zastosowanie: "Spawanie konstrukcyjne łukowe, MIG, TIG oraz gazowe acetylenowo-tlenowe do napraw pojazdów i fortyfikacji" }),
      Object.freeze({ tytul: "The Charcoal Foundry", autorzy: "David J. Gingery", jezyk: "ENG",
        zastosowanie: "Odlewnictwo metali i budowa obrabiarek od podstaw w warunkach prymitywnych" }),
      Object.freeze({ tytul: "The Metal Lathe", autorzy: "David J. Gingery", jezyk: "ENG",
        zastosowanie: "Budowa precyzyjnej tokarki ze złomu aluminiowego i żeliwnego" }),
      Object.freeze({ tytul: "Fundamentals of Fluid Mechanics", autorzy: "Bruce R. Munson i in.", jezyk: "ENG",
        zastosowanie: "Hydraulika, pneumatyka i układy pompowe" }),
      Object.freeze({ tytul: "Hydraulic and Pneumatic Power for Production", autorzy: "Harry L. Stewart", jezyk: "ENG",
        zastosowanie: "Napędy ciężkiego sprzętu, egzoszkieletów i wieżyczek strzeleckich" }),
      Object.freeze({ tytul: "Informator motoryzacyjny Bosch", autorzy: "Robert Bosch GmbH / red. Konrad Reif", jezyk: "PL",
        zastosowanie: "Diagnostyka silników spalinowych, układów wtryskowych i systemów pojazdowych" }),
      Object.freeze({ tytul: "Internal Combustion Engine Fundamentals", autorzy: "John B. Heywood", jezyk: "ENG",
        zastosowanie: "Modyfikacja silników do zasilania gazem drzewnym, etanolem lub zdegradowanym paliwem" }),
      Object.freeze({ tytul: "Tribology: Friction and Wear of Engineering Materials", autorzy: "Ian Hutchings, Philip Shipway", jezyk: "ENG",
        zastosowanie: "Synteza środków smarnych i zapobieganie zacieraniu mechanizmów na zapylonych pustkowiach" }),
      Object.freeze({ tytul: "Parker O-Ring Handbook", autorzy: "Parker Hannifin Corporation", jezyk: "ENG",
        zastosowanie: "Uszczelnianie układów ciśnieniowych za pomocą improwizowanych elastomerów" })
    ])
  }),
  Object.freeze({
    dzial: "Chemia, inżynieria chemiczna i materiały wysokoenergetyczne",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Perry's Chemical Engineers' Handbook", autorzy: "Don W. Green, Marylee Z. Southard", jezyk: "ENG",
        zastosowanie: "Przemysłowe procesy chemiczne, destylacja i przenoszenie masy" }),
      Object.freeze({ tytul: "CRC Handbook of Chemistry and Physics", autorzy: "John R. Rumble", jezyk: "ENG",
        zastosowanie: "Stałe fizyczne, rozpuszczalność, termodynamika i właściwości materiałów" }),
      Object.freeze({ tytul: "Preparatyka organiczna (adaptacja Vogel's Textbook of Practical Organic Chemistry)", autorzy: "Arthur I. Vogel / Brian S. Furniss i in.", jezyk: "PL",
        zastosowanie: "Synteza laboratoryjna, oczyszczanie i przygotowanie odczynników" }),
      Object.freeze({ tytul: "Inorganic Syntheses", autorzy: "praca zbiorowa", jezyk: "ENG",
        zastosowanie: "Produkcja kwasów, zasad, katalizatorów i soli przemysłowych" }),
      Object.freeze({ tytul: "The Chemistry of Powder and Explosives", autorzy: "Tenney L. Davis", jezyk: "ENG",
        zastosowanie: "Wytwarzanie materiałów miotających, spłonek i materiałów wybuchowych z prekursorów" }),
      Object.freeze({ tytul: "Ignition! An Informal History of Liquid Rocket Propellants", autorzy: "John Drury Clark", jezyk: "ENG",
        zastosowanie: "Wysokoenergetyczne utleniacze, paliwa hipergoliczne i analiza zagrożeń chemicznych" }),
      Object.freeze({ tytul: "Handbook of Industrial Chemistry and Biotechnology", autorzy: "James A. Kent", jezyk: "ENG",
        zastosowanie: "Skalowanie reakcji okresowych na potrzeby produkcji enklawowej" }),
      Object.freeze({ tytul: "Ullmann's Encyclopedia of Industrial Chemistry (wybrane tomy)", autorzy: "Wiley-VCH", jezyk: "ENG",
        zastosowanie: "Kompleksowe ścieżki syntezy przemysłowej" }),
      Object.freeze({ tytul: "Principles of Polymerization", autorzy: "George Odian", jezyk: "ENG",
        zastosowanie: "Synteza tworzyw sztucznych, żywic i klejów" }),
      Object.freeze({ tytul: "Extractive Metallurgy of Copper, Nickel and Cobalt", autorzy: "Frank K. Crundwell i in.", jezyk: "ENG",
        zastosowanie: "Ługowanie i rafinacja metali krytycznych ze żużlu i elektrośmieci" })
    ])
  }),
  Object.freeze({
    dzial: "Medycyna, chirurgia urazowa i farmakologia",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Tam, gdzie nie ma lekarza", autorzy: "David Werner", jezyk: "PL",
        zastosowanie: "Podstawowa opieka medyczna i triaż w środowiskach pozbawionych infrastruktury" }),
      Object.freeze({ tytul: "Where There Is No Dentist", autorzy: "Murray Dickson", jezyk: "ENG",
        zastosowanie: "Polowe ekstrakcje zębów, kontrola zakażeń i protetyka dentystyczna" }),
      Object.freeze({ tytul: "Emergency War Surgery", autorzy: "U.S. Department of Defense", jezyk: "ENG",
        zastosowanie: "Urazy balistyczne, obrażenia powybuchowe, amputacje i chirurgia ratująca życie [damage-control surgery]" }),
      Object.freeze({ tytul: "Medycyna ratunkowa Tintinalli", autorzy: "Judith E. Tintinalli i in.", jezyk: "PL",
        zastosowanie: "Ostre urazy, toksykologia i stabilizacja stanów krytycznych" }),
      Object.freeze({ tytul: "Sabiston. Chirurgia", autorzy: "Courtney M. Townsend Jr. i in.", jezyk: "PL",
        zastosowanie: "Definitywne procedury chirurgiczne w warunkach braku specjalistów" }),
      Object.freeze({ tytul: "Atlas anatomii człowieka Nettera", autorzy: "Frank H. Netter", jezyk: "PL",
        zastosowanie: "Wizualna nawigacja chirurgiczna" }),
      Object.freeze({ tytul: "Interna Harrisona", autorzy: "Joseph Loscalzo i in.", jezyk: "PL",
        zastosowanie: "Diagnostyka różnicowa chorób ogólnoustrojowych i zakaźnych" }),
      Object.freeze({ tytul: "Przewodnik terapii przeciwdrobnoustrojowej Sanforda", autorzy: "David N. Gilbert i in.", jezyk: "PL",
        zastosowanie: "Celowana antybiotykoterapia zapobiegająca sepsie i lekooporności" }),
      Object.freeze({ tytul: "Farmakologia Goodmana i Gilmana", autorzy: "Laurence L. Brunton", jezyk: "PL",
        zastosowanie: "Mechanizmy działania leków, dawkowanie i receptura zamienników" }),
      Object.freeze({ tytul: "Remington: The Science and Practice of Pharmacy", autorzy: "Adeboye Adejare", jezyk: "ENG",
        zastosowanie: "Formułowanie tabletek, płynów dożylnych i roztworów jałowych z surowych substancji czynnych [API]" }),
      Object.freeze({ tytul: "Medical Management of Radiological Casualties", autorzy: "Armed Forces Radiobiology Research Institute", jezyk: "ENG",
        zastosowanie: "Ostra choroba popromienna, chelatacja i triaż po opadzie radioaktywnym" }),
      Object.freeze({ tytul: "Casarett & Doull's Toxicology: The Basic Science of Poisons", autorzy: "Curtis D. Klaassen", jezyk: "ENG",
        zastosowanie: "Bojowe środki trujące, metale ciężkie i toksyny przemysłowe" }),
      Object.freeze({ tytul: "Control of Communicable Diseases Manual", autorzy: "David L. Heymann", jezyk: "ENG",
        zastosowanie: "Zwalczanie epidemii, protokoły kwarantanny i kontrola wektorów chorób" }),
      Object.freeze({ tytul: "Auerbach's Wilderness Medicine", autorzy: "Paul S. Auerbach", jezyk: "ENG",
        zastosowanie: "Ekspozycja środowiskowa, odwodnienie, ukąszenia jadowite i improwizowane unieruchamianie złamań" }),
      Object.freeze({ tytul: "Położnictwo Williamsa", autorzy: "F. Gary Cunningham i in.", jezyk: "PL",
        zastosowanie: "Prowadzenie porodów wysokiego ryzyka i ratowanie noworodków w populacjach napromieniowanych i niedożywionych" })
    ])
  }),
  Object.freeze({
    dzial: "Rolnictwo, ekologia i przetrwanie biologiczne",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "The Encyclopedia of Country Living", autorzy: "Carla Emery", jezyk: "ENG",
        zastosowanie: "Niskotechnologiczna konserwacja żywności, hodowla zwierząt i rolnictwo na własne potrzeby" }),
      Object.freeze({ tytul: "The Nature and Properties of Soils", autorzy: "Ray R. Weil, Nyle C. Brady", jezyk: "ENG",
        zastosowanie: "Rekultywacja gleb, regulacja pH i przywracanie żyzności" }),
      Object.freeze({ tytul: "Hydroponic Food Production", autorzy: "Howard M. Resh", jezyk: "ENG",
        zastosowanie: "Uprawa bezglebowa wewnątrz szczelnych bunkrów i stref skażonych" }),
      Object.freeze({ tytul: "Mycelium Running", autorzy: "Paul Stamets", jezyk: "ENG",
        zastosowanie: "Mikoremediacja gleb skażonych węglowodorami i metalami ciężkimi oraz szybka produkcja białka" }),
      Object.freeze({ tytul: "Edible Wild Plants: A North American Field Guide", autorzy: "Thomas S. Elias, Peter A. Dykeman", jezyk: "ENG",
        zastosowanie: "Zbieractwo wysokokalorycznej flory w biomach Ameryki Północnej" }),
      Object.freeze({ tytul: "Mushrooms Demystified", autorzy: "David Arora", jezyk: "ENG",
        zastosowanie: "Odróżnianie grzybów jadalnych od śmiertelnych mykotoksyn" }),
      Object.freeze({ tytul: "Merck Veterinary Manual", autorzy: "Susan E. Aiello", jezyk: "ENG",
        zastosowanie: "Utrzymanie przy życiu zwierząt pociągowych, inwentarza i psów stróżujących" }),
      Object.freeze({ tytul: "Water Treatment Plant Design", autorzy: "American Water Works Association", jezyk: "ENG",
        zastosowanie: "Filtracja, flokulacja i dezynfekcja skażonej wody" }),
      Object.freeze({ tytul: "Small-Scale Aquaponic Food Production", autorzy: "FAO", jezyk: "ENG",
        zastosowanie: "Produkcja ryb i warzyw w zamkniętym obiegu" }),
      Object.freeze({ tytul: "Seed to Seed", autorzy: "Suzanne Ashworth", jezyk: "ENG",
        zastosowanie: "Pozyskiwanie nasion odmian tradycyjnych i ochrona puli genetycznej upraw" })
    ])
  }),
  Object.freeze({
    dzial: "Inżynieria lądowa, architektura i infrastruktura",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Building Construction Illustrated", autorzy: "Francis D. K. Ching", jezyk: "ENG",
        zastosowanie: "Konstrukcje szkieletowe, fundamenty i izolacja termiczna" }),
      Object.freeze({ tytul: "Simplified Engineering for Architects and Builders", autorzy: "James Ambrose, Patrick Tripeny", jezyk: "ENG",
        zastosowanie: "Szybkie obliczenia obciążeń do wzmacniania zrujnowanych konstrukcji" }),
      Object.freeze({ tytul: "U.S. Army ATP 3-37.34 / MCTP 3-34C: Survivability Operations (zastąpił FM 5-103: Survivability)", autorzy: "U.S. Department of the Army", jezyk: "ENG",
        zastosowanie: "Wzmacnianie bunkrów, odchylanie fali uderzeniowej i stropy ochronne" }),
      Object.freeze({ tytul: "U.S. Army TM 3-34.82 / MCRP 3-17.2D: Explosives and Demolitions (zastąpił FM 5-250)", autorzy: "U.S. Department of the Army", jezyk: "ENG",
        zastosowanie: "Kontrolowane wyburzenia konstrukcji i usuwanie zapór" }),
      Object.freeze({ tytul: "The Passive Solar Energy Book", autorzy: "Edward Mazria", jezyk: "ENG",
        zastosowanie: "Ogrzewanie bezpaliwowe i projektowanie masy termicznej" }),
      Object.freeze({ tytul: "Microhydro: Clean Power from Water", autorzy: "Scott Davis", jezyk: "ENG",
        zastosowanie: "Instalacja mikroturbin wodnych na rzekach i strumieniach poza siecią" }),
      Object.freeze({ tytul: "Wind Power Workshop", autorzy: "Hugh Piggott", jezyk: "ENG",
        zastosowanie: "Budowa trwałych turbin wiatrowych ze złomowanych alternatorów i drewna" }),
      Object.freeze({ tytul: "Handbook of Biomass Downdraft Gasifier Engine Systems", autorzy: "Thomas B. Reed, Agua Das", jezyk: "ENG",
        zastosowanie: "Konwersja drewna i odpadów organicznych w palny gaz syntezowy" }),
      Object.freeze({ tytul: "Sanitation and Water Supply in Low-Income Countries", autorzy: "Duncan Mara", jezyk: "ENG",
        zastosowanie: "Zapobieganie cholerze i durowi brzusznemu poprzez inżynierię sanitarną w obiegu zamkniętym" }),
      Object.freeze({ tytul: "Concrete Construction Engineering Handbook", autorzy: "Edward G. Nawy", jezyk: "ENG",
        zastosowanie: "Receptury cementu i zbrojenie betonowych fortyfikacji" })
    ])
  }),
  Object.freeze({
    dzial: "Działania wojenne, bezpieczeństwo i operacje asymetryczne",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "U.S. Army Ranger Handbook (TC 3-21.76)", autorzy: "U.S. Department of the Army", jezyk: "ENG",
        zastosowanie: "Patrolowanie w małych pododdziałach, zasadzki i rozpoznanie" }),
      Object.freeze({ tytul: "U.S. Army Field Manual FM 3-24 / MCWP 3-33.5: Insurgencies and Countering Insurgencies", autorzy: "U.S. Department of the Army", jezyk: "ENG",
        zastosowanie: "Dynamika wojny asymetrycznej przeciwko ludzkim łupieżcom i okupacji maszyn" }),
      Object.freeze({ tytul: "ATP 3-11.32: Multi-Service Tactics, Techniques, and Procedures for CBRN Passive Defense (zastąpił FM 3-11 / NBC)", autorzy: "U.S. DoD", jezyk: "ENG",
        zastosowanie: "Dekontaminacja, procedury stosowania odzieży ochronnej MOPP i nawigacja w strefie opadu" }),
      Object.freeze({ tytul: "The Ultimate Sniper", autorzy: "John L. Plaster", jezyk: "ENG",
        zastosowanie: "Balistyka, poprawki na wiatr, maskowanie i taktyka kontrsnajperska" }),
      Object.freeze({ tytul: "Hatcher's Notebook", autorzy: "Julian S. Hatcher", jezyk: "ENG",
        zastosowanie: "Balistyka wewnętrzna i zewnętrzna, odstęp zaporowy [headspace] i bezpieczeństwo elaboracji amunicji" }),
      Object.freeze({ tytul: "Cartridges of the World", autorzy: "Frank C. Barnes", jezyk: "ENG",
        zastosowanie: "Identyfikacja i zamienność odzyskanej amunicji" }),
      Object.freeze({ tytul: "U.S. Army Improvised Munitions Handbook (TM 31-210)", autorzy: "U.S. Department of the Army", jezyk: "ENG",
        zastosowanie: "Improwizowane pułapki, środki zapalające i ładunki wyłomowe" }),
      Object.freeze({ tytul: "Obrona Duffer's Drift", autorzy: "Ernest Swinton", jezyk: "PL",
        zastosowanie: "Taktyczne podstawy obrony okrężnej i wykorzystania terenu" }),
      Object.freeze({ tytul: "O wojnie partyzanckiej", autorzy: "Mao Zedong", jezyk: "PL",
        zastosowanie: "Długotrwały opór asymetryczny przeciwko przeważającym siłom przemysłowym" }),
      Object.freeze({ tytul: "Intelligence Analysis: A Target-Centric Approach", autorzy: "Robert M. Clark", jezyk: "ENG",
        zastosowanie: "Modelowanie wzorców zachowań Molocha, linii zaopatrzenia i zagrożeń dla enklaw" })
    ])
  }),
  Object.freeze({
    dzial: "Logistyka, zarządzanie, psychologia i utrzymanie systemów",
    ksiazki: Object.freeze([
      Object.freeze({ tytul: "Supply Chain Management: Strategy, Planning, and Operation", autorzy: "Sunil Chopra", jezyk: "ENG",
        zastosowanie: "Zarządzanie deficytowymi szlakami karawan, zapasami buforowymi i stratami w transporcie" }),
      Object.freeze({ tytul: "Cel I. Doskonałość w produkcji", autorzy: "Eliyahu M. Goldratt", jezyk: "PL",
        zastosowanie: "Teoria ograniczeń zastosowana do wąskich gardeł w produkcji enklawowej" }),
      Object.freeze({ tytul: "Seeing Like a State", autorzy: "James C. Scott", jezyk: "ENG",
        zastosowanie: "Unikanie błędów centralnego planowania podczas zarządzania niestabilnymi osadami" }),
      Object.freeze({ tytul: "Dyktatorzy i ich podwładni. Jak zdobyć i utrzymać władzę", autorzy: "Bruce Bueno de Mesquita, Alastair Smith", jezyk: "PL",
        zastosowanie: "Mechanizmy Realpolitik w utrzymywaniu władzy w państwach watażków i syndykatach" }),
      Object.freeze({ tytul: "Wywieranie wpływu na ludzi. Teoria i praktyka", autorzy: "Robert B. Cialdini", jezyk: "PL",
        zastosowanie: "Negocjacje, przymus i kontrola morale w handlu i dyplomacji" }),
      Object.freeze({ tytul: "On Combat: The Psychology and Physiology of Deadly Conflict in War and in Peace", autorzy: "Dave Grossman", jezyk: "ENG",
        zastosowanie: "Zarządzanie ostrym stresem, PTSD i skutecznością bojową milicji" }),
      Object.freeze({ tytul: "Człowiek w poszukiwaniu sensu", autorzy: "Viktor E. Frankl", jezyk: "PL",
        zastosowanie: "Odporność psychiczna wobec nihilizmu i lęku egzystencjalnego" }),
      Object.freeze({ tytul: "Thinking in Systems: A Primer", autorzy: "Donella H. Meadows", jezyk: "ENG",
        zastosowanie: "Zarządzanie pętlami sprzężeń zwrotnych w zamkniętych systemach ekologicznych i gospodarczych" }),
      Object.freeze({ tytul: "Normal Accidents: Living with High-Risk Technologies", autorzy: "Charles Perrow", jezyk: "ENG",
        zastosowanie: "Zapobieganie awariom kaskadowym w prowizorycznych reaktorach, zakładach chemicznych i sieciach" }),
      Object.freeze({ tytul: "Potęga checklisty. Jak nie popełniać błędów w pracy i w życiu", autorzy: "Atul Gawande", jezyk: "PL",
        zastosowanie: "Standaryzacja procedur krytycznych dla życia w celu eliminacji błędów ludzkich przy skrajnym zmęczeniu" }),
      Object.freeze({ tytul: "Jak wynaleźć wszystko. Poradnik przetrwania dla zagubionych w czasie", autorzy: "Ryan North", jezyk: "PL",
        zastosowanie: "Ogólna mapa drogowa odtwarzania utraconych technologii podstawowych" }),
      Object.freeze({ tytul: "Wiedza. Jak zbudować cywilizację od nowa", autorzy: "Lewis Dartnell", jezyk: "PL",
        zastosowanie: "Podręcznik odtwarzania przemysłu od podstaw na bazie pierwszych zasad" }),
      Object.freeze({ tytul: "A History of Technology (wybrane tomy)", autorzy: "Charles Singer i in.", jezyk: "ENG",
        zastosowanie: "Historyczne obejścia mechaniczne i chemiczne sprzed epoki nowoczesnej automatyzacji" }),
      Object.freeze({ tytul: "Elementary Surveying: An Introduction to Geomatics", autorzy: "Charles D. Ghilani", jezyk: "ENG",
        zastosowanie: "Ponowne kartowanie zmienionego terenu, lejów po bombach i zwierciadła wód gruntowych bez GPS" }),
      Object.freeze({ tytul: "Elementarz stylu w typografii / Bookbinding and the Conservation of Books", autorzy: "Robert Bringhurst / Matt T. Roberts, Don Etherington", jezyk: "PL/ENG",
        zastosowanie: "Konserwacja, naprawa i reprodukcja niszczejących archiwów papierowych" })
    ])
  })
]);

/** Wszystkie książki w kolejności listy — wynik k100 to indeks + 1. */
export const KSIAZKI = Object.freeze(DZIALY_KSIAZEK.flatMap(d => d.ksiazki.map(k => Object.freeze({ ...k, dzial: d.dzial }))));

/** Książka z wyniku k100 albo `null`. */
export function ksiazkaZRzutu(k100) {
  return KSIAZKI[Math.trunc(Number(k100)) - 1] ?? null;
}
