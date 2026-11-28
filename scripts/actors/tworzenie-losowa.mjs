/**
 * Neuroshima 5e — [Losowa postać] w oknie „Tworzenie postaci” (PLAN_tworzenie_postaci.md §3.6, D18, E6).
 *
 * Autopilot po krokach 1–7: każdy krok robi rzut RAW albo szybką ścieżkę RAW tymi samymi funkcjami, co przyciski
 * okna, więc każdy wynik jest legalny. Zatrzymuje się tam, gdzie RAW zostawia wybór graczowi — i pokazuje ten krok z
 * powodem; [Dalej losowo] wznawia od bieżącego kroku (wszystko, co zrobione, zostaje).
 *
 * | Krok | Losowo | Zostaje graczowi |
 * |---|---|---|
 * | 1. Klasa | k6 (s. 48) | okno awansu klasy (umiejętności, wybory) |
 * | 2. Cechy | Gotowe wg klasy (s. 49 — „szybko”) | — |
 * | 3. Pochodzenie | k12, zdolność k6 w oknie awansu, zachowanie k4 (s. 50) | zatwierdzenie okna awansu tła |
 * | 4. Sztuczka | Ćwiczenie czyni mistrza (s. 50 — „szybko”) | rozdział +2 w oknie awansu |
 * | 5. Sprzęt | zestaw (B), tytuły książek k100 | przedmiot z wyboru klasy, budżet do wydania (start wyżej) |
 * | 6. Wygląd i wiek | sylwetka k6, wzrost, waga, wiek 10 + 5k10 (s. 56) | choroba czy fobia przy wieku 30–49 (D4) — pytanie w oknie |
 * | 7. Choroba i fobia | 2 × k8 tylko obowiązkowych | która z dwóch i Cecha +1 |
 * | 8. Podsumowanie | — | [Zatwierdź], awanse 2…N |
 *
 * Dobrowolnej choroby ani fobii autopilot nie losuje: „jeśli chcesz” to decyzja gracza, a jej brak niczego nie
 * zmienia (s. 51).
 */

import { CLASSES } from "../config/classes-data.mjs";
import { POCHODZENIA } from "../config/pochodzenia-data.mjs";
import {
  klasaZRzutu, pochodzenieZRzutu, gotoweCechy, obowiazki, stanChorobyFobii, SZTUCZKA_SZYBKA
} from "../config/tworzenie-rules.mjs";
import { ksiazkaZRzutu } from "../config/ksiazki-data.mjs";
import { kolorNeuroshimy } from "../config/settings.mjs";
import { esc } from "../ui/noe.mjs";
import { stanTworzenia, krokiPostaci, faktyPostaci, klasaTworzenia } from "./tworzenie-stan.mjs";
import { zapiszCechy } from "./tworzenie-cechy.mjs";
import { uruchomPochodzenie, pochodzeniePostaci, AKCJE_POCHODZENIA, autoZdolnoscK6 } from "./tworzenie-pochodzenie.mjs";
import { uruchomSztuczke } from "./tworzenie-sztuczka.mjs";
import { szkicSprzetu, wyliczSprzet, wezSprzet } from "./tworzenie-sprzet.mjs";
import { szkicWygladu, losujWyglad, zapiszWyglad } from "./tworzenie-wyglad.mjs";
import { losujChorobe, AKCJE_CHOROBY } from "./tworzenie-choroba.mjs";
import { pytajWOknie } from "./tworzenie-pytanie.mjs";

const EPS = 1e-6;
const _czat = (actor, tekst) => ChatMessage.create({
  speaker: ChatMessage.getSpeaker({ actor }),
  content: `<p><i class="fa-solid fa-dice"></i> Losowa postać — ${tekst}</p>`
});

/** Czeka na koniec menedżera awansu uruchomionego przez krok (`app.koniecMenedzera` z `_czekajNaMenedzera`). */
async function _poMenedzerze(app) {
  if (app.koniecMenedzera) await app.koniecMenedzera;
}

/**
 * Kroki autopilota: `(app) => Promise<string|null>` — `null`, gdy krok zrobiony; tekst, gdy zostaje graczowi.
 * @type {Object<string, Function>}
 */
const KROKI = {
  async klasa(app) {
    const actor = app.actor;
    if (!faktyPostaci(actor).klasa) {
      const roll = await new Roll("1d6").evaluate();
      const id = klasaZRzutu(roll.total);
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor }),
        flavor: `Losowa postać — klasa (k6): <strong>${esc(CLASSES[id]?.label ?? "?")}</strong> (NOE s. 48)`
      });
      app.wylosowana = id;
      app.koniecMenedzera = null;
      await app._uruchomKlase(id);
      await _poMenedzerze(app);
    }
    return faktyPostaci(actor).klasa ? null : "okno awansu klasy zamknięte bez zakończenia — wybierz klasę albo [Dalej losowo]";
  },

  async cechy(app) {
    const klasa = klasaTworzenia(app.actor);
    const baza = gotoweCechy(klasa);
    if (!baza) return "brak gotowych Cech dla tej klasy — ustal je w kroku";
    const r = await zapiszCechy(app.actor, { baza, metoda: "gotowe" });
    if (!r.ok) return r.bledy.join("; ");
    app.szkicCech = null;
    await _czat(app.actor, `Cechy: gotowe wg klasy ${esc(CLASSES[klasa]?.label ?? klasa)} (s. 49).`);
    return null;
  },

  async pochodzenie(app) {
    const actor = app.actor;
    if (!pochodzeniePostaci(actor).bg) {
      const roll = await new Roll("1d12").evaluate();
      const id = pochodzenieZRzutu(roll.total);
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor }),
        flavor: `Losowa postać — Pochodzenie (k12): <strong>${esc(POCHODZENIA[id]?.label ?? "?")}</strong> (NOE s. 50)`
      });
      app.wylosowanePochodzenie = id;
      app.koniecMenedzera = null;
      autoZdolnoscK6(actor.id, true);
      try {
        await uruchomPochodzenie(app, id);
        await _poMenedzerze(app);
      } finally {
        autoZdolnoscK6(actor.id, false);
      }
    }
    if (!pochodzeniePostaci(actor).bg) return "okno awansu Pochodzenia zamknięte bez zakończenia";
    if (!String(actor.system?.details?.trait ?? "").trim()) await AKCJE_POCHODZENIA.losujZachowanie.call(app);
    await AKCJE_POCHODZENIA.dalejPochodzenie.call(app);
    return krokiPostaci(actor).find(k => k.id === "pochodzenie")?.zrobiony ? null : "dokończ krok Pochodzenie";
  },

  async sztuczka(app) {
    app.koniecMenedzera = null;
    const ruszyla = await uruchomSztuczke(app, SZTUCZKA_SZYBKA, { bezPytania: true });
    if (ruszyla) await _poMenedzerze(app);
    return krokiPostaci(app.actor).find(k => k.id === "sztuczka")?.zrobiony ? null
      : "okno awansu Sztuczki zamknięte bez zakończenia — wybierz Sztuczkę albo 50 gambli";
  },

  async sprzet(app) {
    const actor = app.actor;
    const s = szkicSprzetu(app);
    s.opcja = "B";
    for (let i = 0; i < s.ksiazki.length; i++) {
      if (String(s.ksiazki[i] ?? "").trim()) continue;
      const roll = await new Roll("1d100").evaluate();
      const k = ksiazkaZRzutu(roll.total);
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Losowa postać — książka naukowca (k100): <strong>${esc(k?.tytul ?? "?")}</strong>` });
      if (k) s.ksiazki[i] = k.tytul;
    }
    app.szkicSprzetuZmieniony = true;
    const w = wyliczSprzet(actor, s);
    if (w.ocena.bledy.length) return `Sprzęt (B): ${w.ocena.bledy[0]}`;
    if (w.zostalo > EPS && w.najtanszy && w.zostalo + EPS >= w.najtanszy.cena && !w.kal) {
      return `zestaw (B) wybrany; do wydania zostaje ${Math.round(w.zostalo * 100) / 100} gb — sklep albo kaliber na resztę`;
    }
    return (await wezSprzet(app, { bezPytania: true })) ? null : "weź sprzęt w kroku";
  },

  async wyglad(app) {
    const actor = app.actor;
    const s = szkicWygladu(app);
    if (!s.sylwetka || !s.wzrost || !s.waga) await losujWyglad(app, "wszystko");
    else if (!s.wiek) await losujWyglad(app, "wiek");
    const ob = obowiazki({ wiek: s.wiek, kolor: kolorNeuroshimy(), wybor: null });
    if (ob.jednaZDwoch && !s.wybor) {
      const wybor = await pytajWOknie(app, {
        tytul: `Wiek ${s.wiek} — ${actor.name}`, ikona: "fa-solid fa-hourglass-half",
        tresc: `<p>W wieku ${s.wiek} lat postać z pewnością cierpi na chorobę przewlekłą albo ma fobię (s. 56). Co wybierasz?</p>`,
        przyciski: [
          { id: "choroba", label: "Choroba przewlekła", icon: "fa-solid fa-virus", domyslny: true },
          { id: "fobia", label: "Fobia", icon: "fa-solid fa-ghost" }
        ]
      });
      if (!wybor) return "wybierz: choroba czy fobia (wiek 30–49)";
      s.wybor = wybor;
    }
    const r = await zapiszWyglad(actor, s);
    if (!r.ok) return r.bledy[0];
    app.szkicWygladu = null;
    return null;
  },

  async choroba(app) {
    const actor = app.actor;
    const st = stanChorobyFobii(stanTworzenia(actor), { kolor: kolorNeuroshimy() });
    for (const rodzaj of ["choroba", "fobia"]) {
      if (st[rodzaj].obowiazkowa && !st[rodzaj].rzuty && !st[rodzaj].przyjeta) await losujChorobe(actor, rodzaj);
    }
    const po = stanChorobyFobii(stanTworzenia(actor), { kolor: kolorNeuroshimy() });
    if (!po.gotowe) return "wybierz jedną z dwóch wylosowanych i Cechę +1";
    await AKCJE_CHOROBY.dalejChoroba.call(app);
    return null;
  }
};

/** Czy autopilot ma tu jeszcze co robić: tworzenie niezatwierdzone, jest bieżący krok przed Podsumowaniem. */
export function losowaDostepna(actor) {
  const stan = stanTworzenia(actor);
  if (stan?.zakonczono || !actor?.isOwner) return false;
  const k = krokiPostaci(actor).find(x => x.biezacy);
  return !!k && k.id !== "podsumowanie";
}

/**
 * [Losowa postać] / [Dalej losowo]: kroki od bieżącego, aż do Podsumowania albo pierwszego wyboru gracza.
 * @param {object} app  okno tworzenia
 * @returns {Promise<{doKonca: boolean, krok: string|null, powod: string|null}>}
 */
export async function losowaPostac(app) {
  if (app.losowa || app.menedzer) return { doKonca: false, krok: null, powod: "w toku" };
  const actor = app.actor;
  app.losowa = true;
  app.losowaPowod = null;
  if (app.rendered) app.render();
  let wynik = { doKonca: false, krok: null, powod: null };
  try {
    for (let i = 0; i < 10; i++) {
      const k = krokiPostaci(actor).find(x => x.biezacy);
      if (!k || k.id === "podsumowanie" || stanTworzenia(actor)?.zakonczono) { wynik = { doKonca: true, krok: "podsumowanie", powod: null }; break; }
      const krok = KROKI[k.id];
      const powod = krok ? await krok(app) : "krok bez autopilota";
      const teraz = krokiPostaci(actor).find(x => x.id === k.id);
      if (powod || !teraz?.zrobiony) { wynik = { doKonca: false, krok: k.id, powod: powod ?? "dokończ krok" }; break; }
    }
  } catch (err) {
    console.error("neuroshima-2026-overrides | Losowa postać:", err);
    wynik = { doKonca: false, krok: krokiPostaci(actor).find(x => x.biezacy)?.id ?? null, powod: err.message };
  } finally {
    app.losowa = false;
  }
  app.widok = wynik.krok;
  app.losowaPowod = wynik.doKonca ? null : wynik.powod;
  if (wynik.doKonca) ui.notifications.info(`${actor.name}: losowa postać gotowa do Podsumowania — sprawdź i zatwierdź.`);
  if (app.rendered) app.render();
  return wynik;
}

export const AKCJE_LOSOWEJ = Object.freeze({
  async losowaPostac() {
    await losowaPostac(this);
  }
});

export const __testing = Object.freeze({ KROKI });
