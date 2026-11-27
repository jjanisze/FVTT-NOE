/**
 * Kreator (§5.5, P2): creation and level-up from the players' seats — empty characters per player,
 * level 1 → 3 (profession) → 5, multiclass, a Sztuczka, a Pochodzenie ability, the companion wizard,
 * with docs/Pierwsze-kroki.md open beside it. The kind of hole M6 "Biegłości profesji" was gets seen here.
 */

import { p } from "./_wspolne.mjs";

export default {
  id: "kreator", name: "Kreator", prio: "P2", icon: "fa-solid fa-user-plus",
  opis: "Puste postacie Gracza 1–3 (bez klasy, bez niczego) do zrobienia od zera z kompendiów; Sędzia (MG) z Partnerem do kreatora towarzysza; Mafiozo (Gracz 4) z Moją prawą ręką.",
  gracze: 4,
  async build(k) {
    const s = await k.scene("kreator", { name: "Kreator", w: 24, h: 14, color: "#3c4a46", main: true });
    const empty = [];
    for (let i = 1; i <= 3; i++) {
      const a = await k.actor(`nowa-${i}`, { name: `Nowa postać ${i}`, type: "character" }, { owner: `Gracz ${i}` });
      empty.push(a);
      await k.seat(`Gracz ${i}`, a);
    }
    const sedzia = await k.persona("sedzia", "sedzia");
    const maf = await k.persona("mafiozo", "mafiozo", { owner: "Gracz 4" });
    await k.seat("Gracz 4", maf);
    await k.tokens(s, [...empty.map((a, i) => [a, 3 + i * 3, 5]), [sedzia, 14, 5], [maf, 17, 5]]);
    return { puste: empty.length };
  },
  proby: [
    p("ikony-bieglosci", "Tworzenie", "Biegłości pancerza, broni, narzędzi i umiejętności mają własne jednobarwne ikony", "Gracz: wybory biegłości przy tworzeniu i awansie. Sprawdź małe ikony, nagłówki pojedynczej i mieszanej grupy oraz niezmienione nazwy i wybory; każdy zestaw narzędzi ma własny glif (nie ten sam klucz francuski). Znana luka: ikona Pancerza lekkiego czeka na nowy glif (dev/icons/MISSING.md)."),
    p("od-zera", "Tworzenie", "Postać od zera w oknie „Tworzenie postaci”: kroki z podręcznika po kolei, zamknięte okno pamięta, gdzie skończyłeś", "Gracz 1 (czysta karta): baner [Stwórz postać] → okno. Szyna: 8 kroków, Klasa „teraz”, reszta z kłódką i powodem („Najpierw: 1. Klasa”). Po klasie okno prowadzi Cechy, Pochodzenie i Sztuczkę albo gamble; kroki 5–8 mówią, co zrobić na karcie, i mają [Zrobione na karcie] (okno poprowadzi je w kolejnych wersjach). Zamknij okno w połowie i otwórz z pigułek w nagłówku — wraca do tego samego kroku."),
    p("cechy", "Tworzenie", "Krok Cechy: zestaw A/B/C rozdany pod klasę, zakup za 27 pkt, gotowe wg klasy; wymaganie klasy blokuje zapis z powodem przy Cesze", "Gracz 1 po klasie (Brutal): zakładka Zestaw — A rozdane pod klasę (SIŁ 15), zmiana INT na 15 zamienia z SIŁ (SIŁ 8) i [Zapisz Cechy] gaśnie z „Brutal wymaga SIŁ 15 (jest 8)” przy Sile. Zakładka Zakup: licznik „Wydane n z 27”, [+] gaśnie na 15 i przy braku punktów (powód w podpowiedzi). Gotowe: wartości z s. 49. Zapis: karta ma te wartości, krok 2 „zrobione”, Pochodzenie „teraz”. Wróć do Cech po Pochodzeniu i zapisz inną bazę — +1 z Pochodzenia zostaje (kolumna Inne). Zmiana klasy po zapisie (krok 1 → [Zmień klasę], np. na Speca): krok Cechy znów „teraz” z uwagą „Klasa zmieniona — Cechy od nowa”, zestaw rozdany pod nową klasę, karta ze starymi wartościami do zapisu. MG: Configure Settings → „Tworzenie postaci: Cechy Bazowe” = Tylko zakup — zakładka Zestaw znika, Gotowe zostaje."),
    p("limit-18", "Tworzenie", "Limit 18 przy tworzeniu: premia ponad 18 przepada z ostrzeżeniem przed zatwierdzeniem, karta i stopka MG to pokazują", "MG: postaci w trakcie tworzenia (po Cechach) wpisz na karcie KON 18 (świadoma edycja — bez blokady, D16). Gracz: Pochodzenie Asgard (+1 KON, +1 INT). Okno awansu w kroku premii pokazuje „+1 KON przepada — limit 18 przy tworzeniu”; po zakończeniu KON 18, INT +1. Stopka MG w oknie Tworzenie: „Księga: …” i „Poza księgą: KON 18 (księga …)”. [Przerwij tworzenie] przywraca limit 20."),
    p("pochodzenie", "Tworzenie", "Krok Pochodzenie: 12 kart, k12, zdolność wybrana albo k6 w oknie awansu, zachowanie z listy, k4 albo własne", "Gracz 2 po Cechach: 12 kart (k12, +1/+1, trzy zdolności z k6). [Losuj k12] — rzut na czacie i od razu okno awansu. W kroku zdolności [Losuj k6] — rzut na czacie, zdolność zaznaczona; można zmienić ręcznie. Po zakończeniu: karta wybranego Pochodzenia, Zachowanie (4 z tabeli, [Losuj k4], własne) trafia do Cech charakteru w Biografii; [Dalej] kończy krok. [Zmień Pochodzenie] cofa premię i zdolność. Pochodzenie przeciągnięte na kartę spoza okna — krok czeka na [Dalej]."),
    p("baner-startowy", "Tworzenie", "Czysta karta pokazuje baner „Ta postać nie ma jeszcze klasy”: zwraca uwagę, ale nie krzyczy, i znika, gdy postać ma klasę", "Gracz 2 (czysta karta): otwórz kartę — baner z krótkim rozbłyskiem; [Stwórz postać] otwiera okno Tworzenie postaci; po wyborze klasy baner znika, a w nagłówku są pigułki kroków. MG widzi też [Ukryj]."),
    p("okno-klasa", "Tworzenie", "Krok Klasa: sześć kart z Podsumowania klas (s. 48), losowanie k6 i okno awansu, które da się przerwać i cofnąć", "Gracz 3 (czysta karta): [Stwórz postać]. Każda karta: Lubi, Wymaga, Złożoność, Umiejętności, PW, KW, RO. [Losuj k6] — rzut na czacie, wylosowana karta podświetlona i od razu okno awansu. Zamknij okno awansu w połowie (dnd5e pyta „na pewno?”) — postać bez klasy, [Wybierz] znów aktywne. Wybierz klasę do końca — krok 1 „zrobione”, Cechy „teraz”. [Zmień klasę] (tylko 1. poziom) cofa klasę z jej biegłościami i zdolnościami."),
    p("nowa-postac-mg", "Tworzenie", "Narzędzie MG „Nowa postać”: postać dla gracza z poziomem startowym, okno otwiera się graczowi samo", "MG: katalog aktorów → [Nowa postać] (pod Create Actor): imię, Gracz 1, poziom 3. Gracz 1 dostaje szept z odnośnikiem i od razu okno Tworzenie postaci; postać jest jego (właściciel, przypisana postać). Okno MG pokazuje w stopce „Poziom startowy: 3” i [Przerwij tworzenie] (zdejmuje tylko stan okna)."),
    p("sztuczka-albo-gamble", "Tworzenie", "Krok Sztuczka albo gamble: wymagania sprawdzone na postaci, Szybko, 50 gambli; MG może mimo braków", "Gracz 3 po Pochodzeniu: lista Sztuczek wg kategorii, przy każdej wymagania (✓ albo „ZRC 17+ (jest ZRC 14)”); „Tylko dostępne (n z 53)” i szukanie po nazwie. Niespełnionej gracz nie wybierze. [Szybko: Ćwiczenie czyni mistrza] — okno awansu, Cecha z 18 bez [+] i z uwagą o limicie. [Biorę 50 gambli] — krok zrobiony, Sprzęt „teraz”; [Zmień] wraca. MG w tym samym kroku: [Wybierz (MG)] przy niespełnionej, pytanie i oznaczenie „MG dopuścił mimo: …”."),
    p("wymagania-awans", "Awans", "Wymagania Sztuczek przy awansie i wymaganie drugiej klasy (s. 59)", "Gracz 2 po awansie na 4: krok Sztuczka w oknie awansu — niespełnione wyszarzone z powodem. Kuloodporność w pancerzu, ochraniaczach, hełmie albo z tarczą — do wybrania (to warunek działania, nie wymaganie); w kroku Sztuczki okna Tworzenie uwaga „działa tylko bez pancerza, hełmu i tarczy — teraz noszone: …”. MG w tym samym kroku: powód widać, ale może zaznaczyć. Gracz 3: upuść na kartę klasę, której wymagania nie spełnia (np. Spec przy INT 12) — odmowa „Wieloklasowość (s. 59): Spec wymaga INT 15 (jest 12)”; MG dostaje pytanie „Dodaj mimo to”."),
    p("okno-awansu", "Tworzenie", "Okno awansu po polsku: Punkty Wytrzymałości, biegłości w akapitach, Mój biom do wyboru w kroku i pytanie przy niedokończonym wyborze", "Gracz 1 (czysta karta): upuść klasę Zwiadowca. Sprawdź: tytuł „Awans” i „Krok n z 6” w pasku okna, krok „Punkty Wytrzymałości” (Klasa 16 = Razem 16, nie „8 = 16”), Biegłości w osobnych akapitach i bez angielskich słów, odstęp przed wybieraczką, [Dalej] bez wyboru pyta „Niedokończony wybór”, Mój biom pokazuje biomy do zaznaczenia (2) i po zakończeniu karta je pamięta."),
    p("awans", "Awans", "Poziom 1 → 3 (profesja) → 5: wybory, zdolności, skale", "Gracz 2: najpierw klasa z czystej karty (baner [Stwórz postać] → krok Klasa), potem przycisk awansu na karcie."),
    p("cichy-krok", "Awans", "Zwiadowca 3 dostaje jeden efekt Cichy krok bez błędów uprawnień przy podłączonych graczach", "MG awansuje Zwiadowcę, potem powtórz w oknie właściciela; sprawdź efekt i konsolę."),
    p("wieloklasowosc", "Awans", "Wieloklasowość: druga klasa, biegłości, PW", "Gracz 3: druga klasa po poziomie 3."),
    p("kobalt", "NOE / WKK", "Opcje tylko Kobaltu ukryte przy Kobalcie wył.", "Wariant NOE → ta sama ścieżka.", "WKK"),
    p("towarzysz", "Towarzysze", "Kreator towarzysza: Cechy → Pochodzenie → klasa w oknie gracza", "Pasek Mafiozo → [Nowy towarzysz] (MG); Gracz 4 przechodzi kreator."),
    p("podpowiedz-stanu", "Karta", "Najechanie na Stan na liście Stany pokazuje tekst z podręcznika, nie kręcący się w nieskończoność spinner", "Gracz 1: karta postaci → zakładka Stany → najedź na Powalenie, Zauroczenie i Wyczerpanie; każdy daje opis, żaden nie zostaje spinnerem.")
  ]
};
