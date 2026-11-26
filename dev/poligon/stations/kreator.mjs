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
    p("od-zera", "Tworzenie", "Postać od zera: klasa, Pochodzenie, Sztuczka z kompendiów na kartę — z Pierwszymi krokami obok", "Gracz 1: Kompendium → przeciągnij na kartę; docs/Pierwsze-kroki.md."),
    p("baner-startowy", "Tworzenie", "Czysta karta pokazuje baner „Ta postać nie ma jeszcze klasy”: zwraca uwagę, ale nie krzyczy, i znika po upuszczeniu klasy", "Gracz 2 (czysta karta): otwórz kartę — baner z krótkim rozbłyskiem; [Otwórz klasy] otwiera kompendium; przeciągnij klasę na kartę, baner znika. MG widzi też [Ukryj]."),
    p("okno-awansu", "Tworzenie", "Okno awansu po polsku: Punkty Wytrzymałości, biegłości w akapitach, Mój biom do wyboru w kroku i pytanie przy niedokończonym wyborze", "Gracz 1 (czysta karta): upuść klasę Zwiadowca. Sprawdź: tytuł „Awans” i „Krok n z 6” w pasku okna, krok „Punkty Wytrzymałości” (Klasa 16 = Razem 16, nie „8 = 16”), Biegłości w osobnych akapitach i bez angielskich słów, odstęp przed wybieraczką, [Dalej] bez wyboru pyta „Niedokończony wybór”, Mój biom pokazuje biomy do zaznaczenia (2) i po zakończeniu karta je pamięta."),
    p("awans", "Awans", "Poziom 1 → 3 (profesja) → 5: wybory, zdolności, skale", "Gracz 2: najpierw klasa z czystej karty (baner prowadzi do kompendium), potem przycisk awansu na karcie."),
    p("cichy-krok", "Awans", "Zwiadowca 3 dostaje jeden efekt Cichy krok bez błędów uprawnień przy podłączonych graczach", "MG awansuje Zwiadowcę, potem powtórz w oknie właściciela; sprawdź efekt i konsolę."),
    p("wieloklasowosc", "Awans", "Wieloklasowość: druga klasa, biegłości, PW", "Gracz 3: druga klasa po poziomie 3."),
    p("kobalt", "NOE / WKK", "Opcje tylko Kobaltu ukryte przy Kobalcie wył.", "Wariant NOE → ta sama ścieżka.", "WKK"),
    p("towarzysz", "Towarzysze", "Kreator towarzysza: Cechy → Pochodzenie → klasa w oknie gracza", "Pasek Mafiozo → [Nowy towarzysz] (MG); Gracz 4 przechodzi kreator."),
    p("podpowiedz-stanu", "Karta", "Najechanie na Stan na liście Stany pokazuje tekst z podręcznika, nie kręcący się w nieskończoność spinner", "Gracz 1: karta postaci → zakładka Stany → najedź na Powalenie, Zauroczenie i Wyczerpanie; każdy daje opis, żaden nie zostaje spinnerem.")
  ]
};
