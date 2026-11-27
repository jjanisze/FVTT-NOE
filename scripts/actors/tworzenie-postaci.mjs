/**
 * Neuroshima 5e — okno „Tworzenie postaci” (PLAN_tworzenie_postaci.md §3, E1).
 *
 * Jedno okno z krokami w kolejności RAW (NOE s. 48–56): Klasa → Cechy → Pochodzenie → Sztuczka albo gamble → Sprzęt →
 * Wygląd i wiek → Choroba i fobia → Podsumowanie. Stan żyje we fladze `flags.<mod>.tworzenie` (§3.1): okno da się
 * zamknąć i wznowić, a postać pamięta, gdzie skończyła. Zasady i kroki są czyste (`config/tworzenie-rules.mjs`); tu
 * tylko okno, zapis flagi i menedżer awansu dnd5e.
 *
 *   - **Klasa** (E1): sześć kart z Podsumowaniem klas (s. 48), [Losuj k6] na czacie, [Wybierz] uruchamia
 *     `AdvancementManager` klasy. Okno czeka na **zamknięcie** menedżera, nie na „complete” (§5: Sztuczka z Rozwojem
 *     Cechy w ItemChoice idzie dalej po „complete”). [Zmień klasę] cofa ją `forDeletedItem` (D9), tylko przed
 *     [Zatwierdź] i na 1. poziomie.
 *   - **Cechy**, **Pochodzenie** (E2), **Sztuczka albo gamble** (E3), **Sprzęt** (E4), **Wygląd i wiek** i **Choroba i
 *     fobia** (E5): osobne pliki kroków — `tworzenie-cechy.mjs`, `tworzenie-pochodzenie.mjs`, `tworzenie-sztuczka.mjs`,
 *     `tworzenie-sprzet.mjs` (sklep i zasady: `config/sklep-startowy.mjs`), `tworzenie-wyglad.mjs`,
 *     `tworzenie-choroba.mjs`; stan, księga i limit 18 — `tworzenie-stan.mjs`; wymagania na postaci (także w awansie i
 *     przy drugiej klasie) — `wymagania-postaci.mjs`. Krok 8 — Podsumowanie, [Zatwierdź] i start na wyższym poziomie
 *     (E6): `tworzenie-podsumowanie.mjs`.
 *   - **Wejścia** (D8): baner czystej karty [Stwórz postać] (`baner-startowy.mjs`), pigułki kroków w nagłówku karty
 *     postaci w trakcie tworzenia, narzędzie MG „Nowa postać” w katalogu aktorów (imię, gracz, poziom startowy) —
 *     tworzy aktora z prawami gracza i otwiera mu okno przez gniazdo modułu.
 *   - **[Losowa postać]** (§3.6, D18): autopilot po krokach 1–7 rzutami RAW i szybkimi ścieżkami, z przerwą tam, gdzie
 *     RAW zostawia wybór graczowi — `tworzenie-losowa.mjs`. Przycisk w nagłówku kroku ([Dalej losowo] wznawia), pole w
 *     narzędziu MG „Nowa postać”.
 *   - Postacie bez flagi (kampania, persony Poligonu) nic z tego nie dostają (§3.5) — poza banerem czystej karty.
 */

import { CLASSES, CLASS_IDS } from "../config/classes-data.mjs";
import { PODSUMOWANIE_KLAS, NAZWY_CECH, SKROTY_CECH, CECHY, LIMIT_CECHY } from "../config/tworzenie-data.mjs";
import {
  KROKI, nowyStan, stanKrokow, oznaczZrobiony, cofnijKrok, klasaZRzutu, ZRODLA_KSIEGI
} from "../config/tworzenie-rules.mjs";
import { esc, button, chip } from "../ui/noe.mjs";
import {
  MODULE_ID, FLAG_TWORZENIE, tworzenieDotyczy, stanTworzenia, faktyPostaci, krokiPostaci, zapiszStan,
  rozpocznijTworzenie, ksiegaPostaci
} from "./tworzenie-stan.mjs";
import { htmlCechy, podepnijCechy, AKCJE_CECH } from "./tworzenie-cechy.mjs";
import { htmlPochodzenie, podepnijPochodzenie, AKCJE_POCHODZENIA, registerTworzeniePochodzenie } from "./tworzenie-pochodzenie.mjs";
import { htmlSztuczka, podepnijSztuczke, AKCJE_SZTUCZKI } from "./tworzenie-sztuczka.mjs";
import { htmlSprzet, podepnijSprzet, zapiszSzkicSprzetu, AKCJE_SPRZETU } from "./tworzenie-sprzet.mjs";
import { htmlWyglad, podepnijWyglad, AKCJE_WYGLADU } from "./tworzenie-wyglad.mjs";
import { htmlChoroba, podepnijChorobe, AKCJE_CHOROBY } from "./tworzenie-choroba.mjs";
import { htmlPodsumowanie, AKCJE_PODSUMOWANIA, registerPodsumowanie } from "./tworzenie-podsumowanie.mjs";
import { losowaPostac, losowaDostepna, AKCJE_LOSOWEJ } from "./tworzenie-losowa.mjs";
import { registerWymaganiaPostaci } from "./wymagania-postaci.mjs";

export { FLAG_TWORZENIE, tworzenieDotyczy, stanTworzenia, faktyPostaci, krokiPostaci, rozpocznijTworzenie };

const SOCKET_EVENT = `module.${MODULE_ID}`;
const SOCKET_OTWORZ = "tworzenie.otworz";
const PACK_KLASY = `${MODULE_ID}.klasy`;
const MARK_PIGULKI = "data-neuro-tworzenie-pigulki";

const DialogV2 = () => foundry.applications.api.DialogV2;
const AdvancementManager = () => globalThis.dnd5e?.applications?.advancement?.AdvancementManager ?? null;

const _zapisz = (actor, stan) => zapiszStan(actor, stan);

/* -------------------------------------------- */
/*  Klasy z paczki                               */
/* -------------------------------------------- */

let _klasyCache = null;

/** Klasy z paczki `klasy` (id dokumentu, ikona) po identyfikatorze. */
async function _klasyZPaczki() {
  if (_klasyCache) return _klasyCache;
  const pack = game.packs.get(PACK_KLASY);
  if (!pack) return {};
  const index = await pack.getIndex({ fields: ["system.identifier", "img"] });
  _klasyCache = Object.fromEntries(index.filter(e => e.type === "class")
    .map(e => [e.system?.identifier, { id: e._id, img: e.img, name: e.name }]));
  return _klasyCache;
}

/** Karta klasy: wiersze Podsumowania klas i podstaw klasy. Czysta — testowana osobno. */
export function wierszeKlasy(id) {
  const c = CLASSES[id];
  const p = PODSUMOWANIE_KLAS[id];
  if (!c || !p) return [];
  const r = c.requirement;
  return [
    ["Lubi", p.lubi],
    ["Wymaga", `${NAZWY_CECH[r.ability]} ${r.value}`],
    ["Złożoność", p.zlozonosc],
    ["Umiejętności", p.umiejetnosci],
    ["PW na 1. poziomie", `${c.pw.first} + mod. KON`],
    ["Kość Wytrzymałości", c.pw.hd.replace("d", "k")],
    ["Rzuty Obronne", c.saves.map(s => SKROTY_CECH[s]).join(", ")]
  ];
}

/* -------------------------------------------- */
/*  Okno                                         */
/* -------------------------------------------- */

const _okna = new Map();

class TworzeniePostaci extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    classes: ["noe", "neuro-tworzenie"],
    window: { title: "Tworzenie postaci", icon: "fa-solid fa-user-pen", resizable: true },
    position: { width: 860, height: 660 },
    actions: {
      krok: TworzeniePostaci.#onKrok,
      wybierzKlase: TworzeniePostaci.#onWybierzKlase,
      losujKlase: TworzeniePostaci.#onLosujKlase,
      zmienKlase: TworzeniePostaci.#onZmienKlase,
      otworzKarte: TworzeniePostaci.#onOtworzKarte,
      przerwij: TworzeniePostaci.#onPrzerwij,
      ...AKCJE_CECH,
      ...AKCJE_POCHODZENIA,
      ...AKCJE_SZTUCZKI,
      ...AKCJE_SPRZETU,
      ...AKCJE_WYGLADU,
      ...AKCJE_CHOROBY,
      ...AKCJE_PODSUMOWANIA,
      ...AKCJE_LOSOWEJ
    }
  };

  constructor(actor, options = {}) {
    super({ id: `neuro-tworzenie-${actor.id}`, ...options });
    this.actor = actor;
    /** Krok oglądany w oknie (może być zablokowany — tylko do czytania). */
    this.widok = options.krok ?? null;
    /** Klasa z ostatniego rzutu k6 — podświetlona karta. */
    this.wylosowana = null;
    /** Pochodzenie z ostatniego rzutu k12 — podświetlona karta. */
    this.wylosowanePochodzenie = null;
    /** Krok Sztuczki: filtr „tylko dostępne” i szukana fraza (`tworzenie-sztuczka.mjs`). */
    this.tylkoDostepne = true;
    this.szukajSztuczki = "";
    /** Szkic kroku Cechy (`tworzenie-cechy.mjs`) — niezapisane wartości. */
    this.szkicCech = null;
    /** Krok Sprzęt (`tworzenie-sprzet.mjs`): szkic (koszyk, wybory) i filtry sklepu. */
    this.szkicSprzetu = null;
    this.szkicSprzetuZmieniony = false;
    this.grupaSklepu = "bron";
    this.szukajSklep = "";
    /** Kroki 6–7 (`tworzenie-wyglad.mjs`, `tworzenie-choroba.mjs`): szkice pól i wyborów. */
    this.szkicWygladu = null;
    this.szkicChoroby = null;
    /** Menedżer awansu w toku — okno czeka na jego zamknięcie. */
    this.menedzer = null;
    /** Obietnica końca ostatniego menedżera (po `poKoncu`) — czeka na nią [Losowa postać]. */
    this.koniecMenedzera = null;
    /** [Losowa postać]: w toku, powód ostatniej przerwy, start po pierwszym narysowaniu. */
    this.losowa = false;
    this.losowaPowod = null;
    this.losowaNaStart = !!options.losowa;
  }

  get title() {
    return `Tworzenie postaci — ${this.actor.name}`;
  }

  /** Oglądany krok: wybrany, jeśli jest; inaczej zapisany w stanie, a gdy ten jest zablokowany — bieżący. */
  _krokWidoku(kroki) {
    const stan = stanTworzenia(this.actor);
    const id = this.widok ?? stan?.krok;
    const k = kroki.find(x => x.id === id);
    if (k && (this.widok || k.dostepny)) return k;
    return kroki.find(x => x.biezacy) ?? kroki.at(-1);
  }

  async _renderHTML() {
    const stan = stanTworzenia(this.actor) ?? nowyStan();
    const kroki = stanKrokow(stan, faktyPostaci(this.actor));
    const k = this._krokWidoku(kroki);
    const root = document.createElement("div");
    root.className = "neuro-tw";
    root.innerHTML = `${this._htmlKroki(kroki, k)}<section class="neuro-tw__tresc" aria-live="polite">${await this._htmlKroku(k, stan)}</section>`;
    return root;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    podepnijCechy(this, this.element);
    podepnijPochodzenie(this, this.element);
    podepnijSztuczke(this, this.element);
    podepnijSprzet(this, this.element);
    podepnijWyglad(this, this.element);
    podepnijChorobe(this, this.element);
    if (this.losowaNaStart) {
      this.losowaNaStart = false;
      void losowaPostac(this);
    }
  }

  _htmlKroki(kroki, aktywny) {
    const ikona = k => k.zrobiony ? "fa-solid fa-check" : k.dostepny ? "fa-regular fa-circle-dot" : "fa-solid fa-lock";
    const stanSlowo = k => k.zrobiony ? "zrobione" : k.biezacy ? "teraz" : k.dostepny ? "dostępne" : "później";
    const pozycje = kroki.map(k => `<button type="button" class="noe-tab neuro-tw__krok${k.id === aktywny.id ? " is-active" : ""}${k.zrobiony ? " is-zrobiony" : ""}${k.dostepny ? "" : " is-zablokowany"}"
        data-action="krok" data-krok="${k.id}" aria-current="${k.id === aktywny.id ? "step" : "false"}"
        ${k.powod ? `data-tooltip="${esc(k.powod)}"` : ""}>
        <span class="neuro-tw__nr noe-num">${k.nr}</span>
        <span class="neuro-tw__etykieta">${esc(k.label)}<small class="neuro-tw__stan">${stanSlowo(k)}</small></span>
        <i class="${ikona(k)} neuro-tw__ikona" inert></i>
      </button>`).join("");
    return `<nav class="noe-tabs noe-tabs--rail neuro-tw__kroki" aria-label="Kroki tworzenia postaci">${pozycje}</nav>`;
  }

  async _htmlKroku(k, stan) {
    const naglowek = `<header class="neuro-tw__naglowek">
        <h2 class="noe-title">${k.nr}. ${esc(k.label)}</h2>
        ${k.powod ? `<p class="noe-badge noe-badge--cond neuro-tw__powod"><i class="fa-solid fa-lock" inert></i> ${esc(k.powod)}</p>` : ""}
        ${this._htmlLosowa(k)}
      </header>`;
    const tresc = k.id === "klasa" ? await this._htmlKlasa(k)
      : k.id === "cechy" ? htmlCechy(this, k)
        : k.id === "pochodzenie" ? await htmlPochodzenie(this, k)
          : k.id === "sztuczka" ? await htmlSztuczka(this, k)
            : k.id === "sprzet" ? htmlSprzet(this, k)
              : k.id === "wyglad" ? htmlWyglad(this, k)
                : k.id === "choroba" ? htmlChoroba(this, k)
                  : htmlPodsumowanie(this, k);
    const mg = game.user.isGM ? this._htmlMg(stan) : "";
    return `${naglowek}<div class="neuro-tw__cialo">${tresc}</div>${mg}`;
  }

  /* ---- [Losowa postać] ---- */

  _htmlLosowa(k) {
    if (!losowaDostepna(this.actor) && !this.losowa) return "";
    const nic = !krokiPostaci(this.actor).some(x => x.zrobiony);
    const przycisk = button(this.losowa ? "Losuję…" : nic ? "Losowa postać" : "Dalej losowo", {
      icon: "fa-solid fa-dice", action: "losowaPostac", disabled: this.losowa || !!this.menedzer,
      title: "Kroki do Podsumowania rzutami z podręcznika i szybkimi ścieżkami; zatrzymuje się tam, gdzie wybór należy do ciebie",
      attrs: { "data-neuro-tw-losowa": true }
    });
    const stop = this.losowaPowod && !k.zrobiony && !this.losowa
      ? `<div class="neuro-tw__losowa-stop"><p class="noe-badge noe-badge--info" data-neuro-tw-losowa-stop><i class="fa-solid fa-hand" inert></i> Losowa postać czeka: ${esc(this.losowaPowod)}</p></div>`
      : "";
    return `<span class="neuro-tw__losowa">${przycisk}</span>${stop}`;
  }

  /* ---- Krok 1: Klasa ---- */

  async _htmlKlasa(k) {
    const klasy = await _klasyZPaczki();
    const obecna = this.actor.itemTypes.class[0] ?? null;
    const obecnaId = obecna?.system?.identifier ?? null;
    const zablokowane = !k.dostepny && !k.zrobiony;
    const poziomObecnej = Number(obecna?.system?.levels) || 0;
    const zatwierdzone = stanTworzenia(this.actor)?.zakonczono === true;
    const karty = CLASS_IDS.map(id => {
      const c = CLASSES[id];
      const img = klasy[id]?.img ?? "icons/svg/mystery-man.svg";
      const jest = id === obecnaId;
      const wiersze = wierszeKlasy(id).map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join("");
      const akcja = jest
        ? (poziomObecnej <= 1 && !zatwierdzone
          ? button("Zmień klasę", { icon: "fa-solid fa-rotate-left", action: "zmienKlase", title: "Cofa klasę i jej wybory z okna awansu (D9)" })
          : `<span class="noe-badge noe-badge--cond">Klasy nie zmienisz po awansie ani po zatwierdzeniu</span>`)
        : button("Wybierz", {
          variant: "primary", icon: "fa-solid fa-check", action: "wybierzKlase",
          disabled: !!obecnaId || zablokowane || !!this.menedzer,
          title: obecnaId ? "Najpierw zmień obecną klasę" : this.menedzer ? "Okno awansu jest otwarte" : "",
          attrs: { "data-klasa": id }
        });
      return `<article class="neuro-tw-klasa${jest ? " is-wybrana" : ""}${this.wylosowana === id ? " is-wylosowana" : ""}" data-klasa="${id}">
          <header class="neuro-tw-klasa__glowa">
            <img class="neuro-tw-klasa__ikona" src="${esc(img)}" alt="">
            <div><h3 class="neuro-tw-klasa__nazwa">${esc(c.label)}</h3>
              <span class="noe-subtitle">k6: ${PODSUMOWANIE_KLAS[id].k6}</span></div>
            ${jest ? `<span class="noe-badge noe-badge--ok"><i class="fa-solid fa-check" inert></i> Wybrana</span>` : ""}
            ${this.wylosowana === id && !jest ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-dice" inert></i> Wylosowana</span>` : ""}
          </header>
          <dl class="noe-summary neuro-tw-klasa__dane">${wiersze}</dl>
          <div class="neuro-tw-klasa__akcje">${akcja}</div>
        </article>`;
    }).join("");
    const intro = `<p class="neuro-tw__opis">Wybierz albo wylosuj klasę (s. 48). Klasa wyznacza Punkty Wytrzymałości, zdolności,
        umiejętności i sprzęt początkowy; okno awansu poprowadzi przez jej wybory. Wymaganą Cechę sprawdzi krok Cechy.</p>
      <div class="neuro-tw__pasek">${button("Losuj k6", {
        icon: "fa-solid fa-dice-six", action: "losujKlase", disabled: !!obecnaId || zablokowane || !!this.menedzer,
        title: obecnaId ? "Postać ma już klasę" : "Rzut k6 na czacie; wylosowana klasa od razu otwiera okno awansu"
      })}${this.menedzer ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-hourglass-half" inert></i> Okno awansu jest otwarte — dokończ je albo zamknij</span>` : ""}</div>`;
    return `${intro}<div class="neuro-tw-klasy">${karty}</div>`;
  }

  /* ---- Widok MG ---- */

  _htmlMg(stan) {
    const ks = ksiegaPostaci(this.actor);
    const ksiega = ks.maBaze
      ? `<span data-neuro-tw-ksiega>Księga: ${CECHY.map(c => `${SKROTY_CECH[c]} <strong class="noe-num">${ks.wartosci[c]}</strong>`).join(" · ")}</span>`
        + (ks.utracone.length ? ` <span class="noe-badge noe-badge--warn">Przepadło: ${esc(ks.utracone.map(w => `${SKROTY_CECH[w.cecha]} ${w.utracone} (${ZRODLA_KSIEGI[w.zrodlo] ?? w.zrodlo})`).join(", "))}</span>` : "")
        + (ks.poza.length ? ` <span class="noe-badge noe-badge--cond" data-neuro-tw-poza>Poza księgą: ${esc(ks.poza.map(p => p.opis).join(", "))}</span>` : "")
      : "";
    return `<footer class="neuro-tw__mg">
        <span class="noe-label">Widok MG</span>
        <span>Poziom startowy: <strong class="noe-num">${stan.poziomDocelowy}</strong></span>
        <span>Rozpoczęto: ${esc(stan.rozpoczeto ? new Date(stan.rozpoczeto).toLocaleString("pl") : "—")}</span>
        ${ksiega}
        ${button("Przerwij tworzenie", { variant: "danger", icon: "fa-solid fa-xmark", action: "przerwij", title: "Zdejmuje stan tworzenia z postaci; karta zostaje bez zmian" })}
      </footer>`;
  }

  /* ---- Akcje ---- */

  static async #onKrok(_event, target) {
    this.widok = target.dataset.krok;
    const stan = stanTworzenia(this.actor);
    const k = krokiPostaci(this.actor).find(x => x.id === this.widok);
    if (stan && k?.dostepny && stan.krok !== k.id && this.actor.isOwner) await _zapisz(this.actor, { ...stan, krok: k.id });
    this.render();
  }

  static async #onLosujKlase() {
    const roll = await new Roll("1d6").evaluate();
    const id = klasaZRzutu(roll.total);
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `Tworzenie postaci — klasa (k6): <strong>${esc(CLASSES[id]?.label ?? "?")}</strong> (NOE s. 48)`
    });
    this.wylosowana = id;
    this.render();
    if (id) await this._uruchomKlase(id);
  }

  static async #onWybierzKlase(_event, target) {
    await this._uruchomKlase(target.dataset.klasa);
  }

  /** Klasa z paczki przez menedżera awansu; po jego zamknięciu — zapis kroku i przerysowanie. */
  async _uruchomKlase(id) {
    if (this.menedzer || this.actor.itemTypes.class.length) return;
    const klasy = await _klasyZPaczki();
    const wpis = klasy[id];
    const doc = wpis ? await game.packs.get(PACK_KLASY)?.getDocument(wpis.id) : null;
    if (!doc) return ui.notifications.error(`Brak klasy „${CLASSES[id]?.label ?? id}” w kompendium Klasy.`);
    await rozpocznijTworzenie(this.actor);
    const dane = game.items.fromCompendium(doc);
    const AM = AdvancementManager();
    const manager = AM ? AM.forNewItem(this.actor, dane) : null;
    if (!manager?.steps?.length) {
      await this.actor.createEmbeddedDocuments("Item", [dane]);
      return this._poKlasie();
    }
    await this._czekajNaMenedzera(manager);
  }

  /**
   * Uruchamia menedżera i czeka na jego koniec. Trzy sygnały, każdy kończy raz: zdarzenie `close` (gracz zamknął albo
   * menedżer skończył i zamknął okno), hak `dnd5e.advancementManagerComplete` tego menedżera i stan CLOSED po `render` —
   * menedżer z samymi krokami automatycznymi (cofnięcie klasy) kończy i zamyka się, zanim narysuje okno, a wtedy rdzeń
   * nie wysyła `close` (`ApplicationV2#close` bez elementu). „Complete” w trakcie nie wystarcza (§5) — liczy się koniec.
   */
  async _czekajNaMenedzera(manager, poKoncu = () => this._poKlasie()) {
    this.menedzer = manager;
    let zrobione = false;
    let hak = null;
    let rozwiaz;
    this.koniecMenedzera = new Promise(r => { rozwiaz = r; });
    const koniec = () => {
      if (zrobione) return;
      zrobione = true;
      if (hak !== null) Hooks.off("dnd5e.advancementManagerComplete", hak);
      this.menedzer = null;
      Promise.resolve().then(poKoncu).catch(e => console.error(`${MODULE_ID} | po menedżerze:`, e)).finally(rozwiaz);
    };
    manager.addEventListener("close", koniec, { once: true });
    hak = Hooks.on("dnd5e.advancementManagerComplete", m => { if (m === manager) koniec(); });
    await manager.render({ force: true });
    if (manager.state === foundry.applications.api.ApplicationV2.RENDER_STATES.CLOSED) koniec();
    else if (this.rendered) this.render();
  }

  async _poKlasie() {
    const stan = stanTworzenia(this.actor);
    const fakty = faktyPostaci(this.actor);
    if (stan && this.actor.isOwner) {
      const nowy = fakty.klasa ? oznaczZrobiony(stan, "klasa", fakty) : cofnijKrok(stan, "klasa");
      await _zapisz(this.actor, nowy);
    }
    this.widok = fakty.klasa ? null : "klasa";
    this.wylosowana = fakty.klasa ? null : this.wylosowana;
    if (this.rendered) this.render();
  }

  static async #onZmienKlase() {
    const cls = this.actor.itemTypes.class[0];
    if (!cls || this.menedzer) return;
    const ok = await DialogV2().confirm({
      classes: ["noe"],
      window: { title: `Zmień klasę — ${this.actor.name}` },
      content: `<p>Klasa <strong>${esc(cls.name)}</strong> zniknie z postaci razem z tym, co dało okno awansu: biegłościami,
        zdolnościami 1. poziomu i PW. Potem wybierzesz klasę od nowa.</p>`,
      rejectClose: false
    });
    if (!ok) return;
    await this._cofnijKlase();
  }

  /** Cofa klasę przez menedżera awansu (`forDeletedItem`), bez pytania. */
  async _cofnijKlase() {
    const cls = this.actor.itemTypes.class[0];
    if (!cls || this.menedzer) return;
    const AM = AdvancementManager();
    const manager = AM ? AM.forDeletedItem(this.actor, cls.id) : null;
    if (!manager?.steps?.length) {
      await cls.delete();
      return this._poKlasie();
    }
    await this._czekajNaMenedzera(manager);
  }

  static #onOtworzKarte() {
    this.actor.sheet?.render(true);
  }

  static async #onPrzerwij() {
    if (this.menedzer) return ui.notifications.warn("Okno awansu jest otwarte — dokończ je albo zamknij.");
    if (!game.user.isGM) return;
    const ok = await DialogV2().confirm({
      classes: ["noe"],
      window: { title: `Przerwij tworzenie — ${this.actor.name}` },
      content: "<p>Stan tworzenia zniknie z postaci (kroki, księga Cech, poziom startowy), a limit Cech wróci do 20. Karta, "
        + "Cechy, klasa i przedmioty zostają bez zmian.</p>",
      rejectClose: false
    });
    if (!ok) return;
    const limit = Object.fromEntries(CECHY.map(c => [`system.abilities.${c}.max`, null]));
    await this.actor.update({ ...limit, [`flags.${MODULE_ID}.${FLAG_TWORZENIE}`]: _del });
    this.close();
  }

  _onClose(options) {
    super._onClose?.(options);
    _okna.delete(this.actor.id);
    // Szkic sprzętu (koszyk, wybory) żyje w oknie — zapis przy zamknięciu, żeby wybór przetrwał.
    void zapiszSzkicSprzetu(this);
  }
}

/**
 * Otwiera okno tworzenia (właściciel postaci i MG). Rozpoczyna tworzenie, jeśli postać go jeszcze nie ma.
 * @param {Actor} actor
 * @param {{krok?: string}} [o]  krok do pokazania
 */
export async function otworzTworzenie(actor, { krok, losowa = false } = {}) {
  if (!tworzenieDotyczy(actor)) return ui.notifications.warn("Tworzenie postaci dotyczy postaci graczy (nie towarzyszy).");
  if (!actor.isOwner) return ui.notifications.warn("Tworzenie postaci otwiera właściciel postaci albo MG.");
  if (!stanTworzenia(actor)) await rozpocznijTworzenie(actor);
  let app = _okna.get(actor.id);
  if (!app) {
    app = new TworzeniePostaci(actor, { krok, losowa });
    _okna.set(actor.id, app);
  } else {
    if (krok) app.widok = krok;
    if (losowa) app.losowaNaStart = true;
  }
  return app.render({ force: true });
}

/** Okno tworzenia postaci (jeśli otwarte w tym kliencie). */
export function oknoTworzenia(actor) {
  return _okna.get(actor?.id) ?? null;
}

/* -------------------------------------------- */
/*  Pigułki w nagłówku karty                     */
/* -------------------------------------------- */

/** Pigułki kroków: postać w trakcie tworzenia (flaga, bez zatwierdzenia), z klasą — bez niej mówi baner. */
export function pigulkiPotrzebne(actor) {
  if (!tworzenieDotyczy(actor) || !actor.isOwner) return false;
  const stan = stanTworzenia(actor);
  return !!stan && !stan.zakonczono && faktyPostaci(actor).klasa;
}

function _pigulki(actor) {
  const kroki = krokiPostaci(actor);
  const el = document.createElement("div");
  el.className = "neuro-tw-pigulki";
  el.setAttribute(MARK_PIGULKI, "");
  el.innerHTML = `<button type="button" class="noe-btn neuro-tw-pigulki__otworz" data-krok=""><i class="fa-solid fa-user-pen" inert></i> Tworzenie postaci</button>`
    + kroki.map(k => {
      const wariant = k.zrobiony ? "ok" : k.biezacy ? null : "muted";
      return `<button type="button" class="neuro-tw-pigulki__krok" data-krok="${k.id}" data-tooltip="${esc(`${k.nr}. ${k.label}${k.zrobiony ? " — zrobione" : k.biezacy ? " — teraz" : k.powod ? ` — ${k.powod}` : ""}`)}">${
        chip(`${k.zrobiony ? "✓ " : ""}${k.nr}`, { variant: wariant })}</button>`;
    }).join("");
  el.addEventListener("click", ev => {
    const b = ev.target.closest("button[data-krok]");
    if (!b) return;
    ev.preventDefault();
    otworzTworzenie(actor, { krok: b.dataset.krok || undefined });
  });
  return el;
}

function _onRenderActorSheet(app, html) {
  const actor = app.document ?? app.actor;
  const root = html instanceof HTMLElement ? html : html?.[0] ?? app.element;
  const header = root?.querySelector?.(".window-content .sheet-header");
  if (!actor || !header) return;
  header.querySelector(`[${MARK_PIGULKI}]`)?.remove();
  if (!pigulkiPotrzebne(actor)) return;
  header.append(_pigulki(actor));
}

/* -------------------------------------------- */
/*  Narzędzie MG „Nowa postać” (D18)             */
/* -------------------------------------------- */

/**
 * Tworzy postać z prawami gracza i stanem tworzenia, szepcze graczowi i otwiera mu okno. Bez okna dialogu.
 * @param {{nazwa: string, userId?: string|null, poziom?: number}} o
 * @returns {Promise<Actor|null>}
 */
export async function utworzPostac({ nazwa, userId = null, poziom = 1, losowa = false } = {}) {
  if (!game.user.isGM) {
    ui.notifications.warn("Nową postać tworzy MG.");
    return null;
  }
  const name = String(nazwa ?? "").trim() || "Nowa postać";
  const ownership = { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE };
  const gracz = userId ? game.users.get(userId) : null;
  if (gracz && !gracz.isGM) ownership[gracz.id] = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
  const stan = nowyStan({ poziomDocelowy: poziom, teraz: new Date().toISOString() });
  const actor = await Actor.implementation.create({
    name, type: "character", ownership,
    // Limit 18 przy tworzeniu (D1, §3.2) — od pierwszej chwili, jak przy `rozpocznijTworzenie`.
    system: { abilities: Object.fromEntries(CECHY.map(c => [c, { max: LIMIT_CECHY.tworzenie }])) },
    prototypeToken: { name, actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY, sight: { enabled: true } },
    flags: { [MODULE_ID]: { [FLAG_TWORZENIE]: stan } }
  });
  if (!actor) return null;
  if (gracz && !gracz.isGM && !gracz.character) await gracz.update({ character: actor.id });
  const doKogo = [...new Set([...(gracz && !gracz.isGM ? [gracz.id] : []), ...game.users.filter(u => u.isGM).map(u => u.id)])];
  await ChatMessage.create({
    content: `<p><i class="fa-solid fa-user-pen"></i> Nowa postać: @UUID[${actor.uuid}]{${esc(actor.name)}}`
      + `${gracz && !gracz.isGM ? ` dla ${esc(gracz.name)}` : ""}${stan.poziomDocelowy > 1 ? `, start na ${stan.poziomDocelowy}. poziomie` : ""}`
      + `${losowa ? ", losowa" : ""}. Okno Tworzenie postaci otworzy się samo; potem — z karty postaci.</p>`,
    whisper: doKogo
  });
  if (gracz && !gracz.isGM && gracz.active) game.socket.emit(SOCKET_EVENT, { type: SOCKET_OTWORZ, do: gracz.id, aktor: actor.uuid, losowa: !!losowa });
  else await otworzTworzenie(actor, { losowa });
  return actor;
}

/** Okno MG „Nowa postać”: imię, gracz, poziom startowy. */
export async function oknoNowejPostaci() {
  if (!game.user.isGM) return ui.notifications.warn("Nową postać tworzy MG.");
  const gracze = game.users.filter(u => !u.isGM);
  const opcje = [`<option value="">— bez gracza (postać MG) —</option>`,
    ...gracze.map(u => `<option value="${u.id}">${esc(u.name)}${u.active ? "" : " (nieobecny)"}</option>`)].join("");
  const poziomy = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  const wynik = await DialogV2().prompt({
    classes: ["noe"],
    window: { title: "Nowa postać", icon: "fa-solid fa-user-pen" },
    content: `<div class="form-group"><label>Imię</label><div class="form-fields"><input type="text" name="nazwa" placeholder="imię postaci" autofocus></div></div>
      <div class="form-group"><label>Gracz</label><div class="form-fields"><select name="gracz">${opcje}</select></div></div>
      <div class="form-group"><label>Poziom startowy</label><div class="form-fields"><select name="poziom">${poziomy}</select></div></div>
      <div class="form-group"><label>Losowa postać</label><div class="form-fields"><input type="checkbox" name="losowa"></div>
        <p class="hint">Kroki rzutami z podręcznika; gracz robi tylko wybory, których się nie losuje.</p></div>
      <p class="hint">Postać dostaje prawa gracza i okno Tworzenie postaci. Start wyżej (s. 59): tworzenie od 1. poziomu, potem
        awanse do wybranego; sprzęt +100 gb za poziom.</p>`,
    ok: {
      label: "Utwórz",
      icon: "fa-solid fa-user-plus",
      callback: (_ev, b) => ({ nazwa: b.form.elements.nazwa.value, userId: b.form.elements.gracz.value || null, poziom: Number(b.form.elements.poziom.value), losowa: b.form.elements.losowa.checked })
    },
    rejectClose: false
  });
  if (!wynik) return null;
  return utworzPostac(wynik);
}

function _onRenderActorDirectory(_app, html) {
  if (!game.user.isGM) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  const actions = root?.querySelector(".directory-header .header-actions");
  if (!actions || actions.querySelector(".neuro-nowa-postac")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "neuro-nowa-postac";
  b.innerHTML = `<i class="fa-solid fa-user-pen" inert></i><span>Nowa postać</span>`;
  b.setAttribute("data-tooltip", "Postać gracza z oknem Tworzenie postaci (NOE s. 48–59)");
  b.addEventListener("click", ev => {
    ev.preventDefault();
    oknoNowejPostaci();
  });
  actions.append(b);
}

/* -------------------------------------------- */
/*  Rejestracja                                  */
/* -------------------------------------------- */

export function registerTworzeniePostaci() {
  for (const hookName of ["renderActorSheet", "renderCharacterActorSheet"]) Hooks.on(hookName, _onRenderActorSheet);
  Hooks.on("renderActorDirectory", _onRenderActorDirectory);
  registerTworzeniePochodzenie();
  registerWymaganiaPostaci();
  registerPodsumowanie();
  // Pigułki i otwarte okno idą za stanem postaci.
  Hooks.on("updateActor", actor => {
    const app = _okna.get(actor.id);
    if (app?.rendered && !app.menedzer) app.render();
  });
  for (const hook of ["createItem", "deleteItem"]) {
    Hooks.on(hook, item => {
      const istotny = ["class", "background"].includes(item?.type) || !!item?.flags?.[MODULE_ID]?.sztuczka;
      if (!istotny || !(item.parent instanceof Actor)) return;
      const app = _okna.get(item.parent.id);
      if (app?.rendered && !app.menedzer) app.render();
    });
  }
  Hooks.once("ready", () => game.socket.on(SOCKET_EVENT, data => {
    if (data?.type !== SOCKET_OTWORZ || data.do !== game.user.id) return;
    const actor = fromUuidSync(data.aktor);
    if (actor) void otworzTworzenie(actor, { losowa: !!data.losowa });
  }));
  console.log("Neuroshima 5e | Tworzenie postaci (okno, pigułki, Nowa postać) zarejestrowane");
}

/** [Losowa postać] z API (Arena, e2e): otwiera okno i prowadzi autopilota; wynik — gdzie stanął. */
export async function losowaZApi(actor) {
  await otworzTworzenie(actor);
  const app = _okna.get(actor.id);
  return app ? losowaPostac(app) : null;
}

export const tworzenieApi = Object.freeze({
  otworz: otworzTworzenie, nowa: oknoNowejPostaci, utworz: utworzPostac, stan: stanTworzenia, kroki: krokiPostaci,
  losowa: losowaZApi, okno: oknoTworzenia, KROKI
});

export const __testing = Object.freeze({ TworzeniePostaci, wierszeKlasy, pigulkiPotrzebne, oknoTworzenia });
