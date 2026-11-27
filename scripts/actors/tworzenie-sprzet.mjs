/**
 * Neuroshima 5e — krok 5 okna „Tworzenie postaci”: Sprzęt początkowy (NOE s. 50, 59, 66–101; PLAN_tworzenie_postaci.md
 * §3.4, D5, D6, D14, D17, D28, E4).
 *
 *   - **Plecak klasy** zawsze: pozycje z `ZESTAWY_KLAS` jako przedmioty (NOE z paczek, WKK „zawsze” — zasada 48),
 *     prowiant i woda w Zasobach; wybory z „zawsze” (instrument do 50 gb, dowolny zestaw narzędzi) i tytuły dwóch
 *     książek naukowca (k100 z listy MG albo własny, D28).
 *   - **(A) gamble albo (B) zestaw** — zakładki. **Sklep** z budżetem (`budzetSprzetu`: A + 50 za rezygnację ze
 *     Sztuczki + 100 gb × poziom przy starcie wyżej): cały towar handlu, ceny z Kolorem (D6), licznik i udźwig na żywo.
 *     **Nówka sztuka** (Asgard) — osobne miejsce na jeden przedmiot ≤ 100 gb.
 *   - **Reszta → amunicja** (D5): kaliber do wyboru, `⌊reszta ÷ cena⌋` sztuk; co zostaje z dzielenia — przepada.
 *   - **[Weź sprzęt]** tworzy wszystko jednym `createEmbeddedDocuments`, każdą sztukę ze znacznikiem
 *     `flags.<mod>.tworzenieSprzet = { ref }`; ids trafiają do `stan.sprzet.dane`. **[Zmień sprzęt]** usuwa dokładnie te
 *     przedmioty i otwiera krok od nowa z poprzednimi wyborami. Broń bez naboi w magazynku (D14), amunicja w Zasobach.
 *   - Zmiana klasy albo budżetu (gamble, poziom startowy) po wydaniu cofa krok (fakt `sprzet` w `faktyPostaci`) —
 *     wydany sprzęt zostaje, dopóki gracz go nie zmieni.
 *
 * Stan: `sprzetSzkic` (niezapisany wybór — zapis przy zamknięciu okna) i `sprzet` (wydany: wybory, budżet, reszta,
 * `dane`). Szkic żyje w oknie (`app.szkicSprzetu`), bo każdy zapis flagi przerysowuje okno.
 */

import { CLASSES } from "../config/classes-data.mjs";
import { AMMO_CALIBERS } from "../config/ammo-data.mjs";
import { budzetSprzetu, kalibryNaReszte, resztaNaAmunicje, najtanszyNaboj, nowkaSztuka, oznaczZrobiony, cofnijKrok } from "../config/tworzenie-rules.mjs";
import { ZESTAWY_KLAS, wpisPozycji, wagaPlecaka } from "../config/zestawy-data.mjs";
import { KSIAZKI, ksiazkaZRzutu } from "../config/ksiazki-data.mjs";
import {
  katalogSklepu, wpisSklepu, kategoriaKoloru, GRUPY_SKLEPU, zmienKoszyk, wyboryKlasy, opcjeWyboru, liczbaKsiazek,
  pozycjeSprzetu, wagaPozycji, ocenSprzet
} from "../config/sklep-startowy.mjs";
import { KATALOG } from "../config/recipes-data.mjs";
import { fmtGb } from "../config/handel-rules.mjs";
import { kolorNeuroshimy, isKobaltEnabled } from "../config/settings.mjs";
import { daneWyniku, uuidWKompendium } from "../production/wynik.mjs";
import { PREFIKS_PLECAKA, przedmiotPlecakaItemData } from "../wkk/config/zawartosc-plecakow.mjs";
import { udzwigStatus } from "./encumbrance-breakdown.mjs";
import { familyOf, place, wornBackpack } from "./doll.mjs";
import { esc, button, chip } from "../ui/noe.mjs";
import { MODULE_ID, stanTworzenia, rozpocznijTworzenie, faktyPostaci, zapiszStan, klasaTworzenia } from "./tworzenie-stan.mjs";

const EPS = 1e-9;
const NOWKA = "nowka-sztuka";
const ZNACZNIK = "tworzenieSprzet";
const DialogV2 = () => foundry.applications.api.DialogV2;
const _kg = v => `${String(Math.round((Number(v) || 0) * 100) / 100).replace(".", ",")} kg`;

/** Czy postać ma zdolność Pochodzenia Nówka sztuka (Asgard, s. 60). */
export function maNowkeSztuke(actor) {
  return (actor?.items ?? []).some(i => i.flags?.[MODULE_ID]?.originAbilityId === NOWKA);
}

/** Kontekst kroku: klasa, Kolor, Kobalt, budżet. */
export function kontekstSprzetu(actor, opcja = "A") {
  const stan = stanTworzenia(actor);
  const klasa = klasaTworzenia(actor);
  const kolor = kolorNeuroshimy();
  const kobalt = isKobaltEnabled();
  const gamble = stan?.sztuczkaWybor?.rodzaj === "gamble";
  const poziom = stan?.poziomDocelowy ?? 1;
  const budzet = CLASSES[klasa] ? budzetSprzetu({ klasa, opcja, gamble, poziom }) : { gb: 0, skladniki: [] };
  return { stan, klasa, kolor, kobalt, gamble, poziom, budzet, maNowke: maNowkeSztuke(actor) };
}

/* -------------------------------------------- */
/*  Szkic                                        */
/* -------------------------------------------- */

function _pustySzkic(klasa) {
  return { klasa, opcja: "A", koszyk: [], nowka: null, kaliber: null, wybory: {}, ksiazki: Array.from({ length: liczbaKsiazek(klasa) }, () => "") };
}

function _zZapisu(z, klasa) {
  if (!z || z.klasa !== klasa) return null;
  const s = { ..._pustySzkic(klasa), ...foundry.utils.deepClone(z) };
  for (const k of ["dane", "budzet", "wydane", "reszta"]) delete s[k];
  return s;
}

/** Szkic kroku na oknie: niezapisany z flagi, potem wydany (do ponowienia), inaczej pusty pod klasę. */
export function szkicSprzetu(app) {
  const klasa = klasaTworzenia(app.actor);
  if (app.szkicSprzetu?.klasa === klasa) return app.szkicSprzetu;
  const stan = stanTworzenia(app.actor);
  app.szkicSprzetu = _zZapisu(stan?.sprzetSzkic, klasa) ?? _zZapisu(stan?.sprzet, klasa) ?? _pustySzkic(klasa);
  app.szkicSprzetuZmieniony = false;
  return app.szkicSprzetu;
}

function _zmieniono(app) {
  app.szkicSprzetuZmieniony = true;
}

/** Zapis szkicu we fladze (przy zamknięciu okna), żeby wybór przetrwał zamknięcie. */
export async function zapiszSzkicSprzetu(app) {
  const s = app.szkicSprzetu;
  if (!s || !app.szkicSprzetuZmieniony || !app.actor?.isOwner) return;
  const stan = stanTworzenia(app.actor);
  if (!stan || stan.zakonczono || stan.sprzet?.dane) return;
  app.szkicSprzetuZmieniony = false;
  await zapiszStan(app.actor, { ...stan, sprzetSzkic: _pelnySzkic(s) });
}

/** Szkic ze wszystkimi kluczami — `update` scala obiekty flagi, brakujący klucz zostałby stary. */
function _pelnySzkic(s) {
  return {
    klasa: s.klasa, opcja: s.opcja, koszyk: s.koszyk.map(p => ({ ref: p.ref, ilosc: p.ilosc })), nowka: s.nowka ?? null,
    kaliber: s.kaliber ?? null, wybory: { ...s.wybory }, ksiazki: [...s.ksiazki]
  };
}

/* -------------------------------------------- */
/*  Ocena i wyliczenia                           */
/* -------------------------------------------- */

/** Wszystko, co okno liczy ze szkicu: ocena, rachunek, reszta, waga, udźwig. */
export function wyliczSprzet(actor, s) {
  const kx = kontekstSprzetu(actor, s.opcja);
  const ocena = ocenSprzet({
    klasa: kx.klasa, opcja: s.opcja, wybory: s.wybory, ksiazki: s.ksiazki, budzet: kx.budzet.gb, koszyk: s.koszyk,
    nowka: s.nowka, maNowke: kx.maNowke, kolor: kx.kolor, kobalt: kx.kobalt
  });
  const r = ocena.rachunek;
  const kalibry = kalibryNaReszte(AMMO_CALIBERS, { kobalt: kx.kobalt });
  const najtanszy = najtanszyNaboj(kalibry, { kolor: kx.kolor });
  const kal = s.kaliber ? kalibry.find(c => c.id === s.kaliber) ?? null : null;
  const zostalo = Math.max(0, r.zostalo);
  const zamiana = kal ? resztaNaAmunicje(zostalo, kal, { kolor: kx.kolor }) : null;
  const pozycje = kx.klasa && ZESTAWY_KLAS[kx.klasa] ? pozycjeSprzetu(kx.klasa, s) : [];
  const nowkaWpis = s.nowka ? KATALOG.get(s.nowka) ?? null : null;
  const kgZestawu = wagaPozycji(pozycje, { kobalt: kx.kobalt });
  const kgSklepu = r.pozycje.reduce((n, p) => n + p.waga * p.ilosc, 0) + (nowkaWpis ? Number(nowkaWpis.waga) || 0 : 0);
  const kgReszty = zamiana?.sztuk ? (Number(kal.weight) || 0) * zamiana.sztuk : 0;
  const enc = actor.system?.attributes?.encumbrance ?? {};
  const teraz = Number(enc.value) || 0;
  const plan = Math.round((kgZestawu + kgSklepu + kgReszty) * 1000) / 1000;
  const udzwig = udzwigStatus(teraz + plan, enc.thresholds?.heavilyEncumbered, enc.thresholds?.maximum);
  return {
    kx, ocena, r, kalibry, najtanszy, kal, zostalo, zamiana, pozycje, teraz, plan, udzwig,
    przepada: zamiana ? zamiana.przepada : zostalo,
    usable: enc.thresholds?.heavilyEncumbered, max: enc.thresholds?.maximum
  };
}

/* -------------------------------------------- */
/*  HTML                                         */
/* -------------------------------------------- */

function _nazwaPozycji(ref, kobalt) {
  return wpisPozycji(ref, { kobalt })?.nazwa ?? KATALOG.get(ref)?.nazwa ?? ref;
}

function _chipsPozycji(pozycje, kobalt) {
  return pozycje.filter(p => p.ksiazka == null).map(p => {
    const kg = wpisPozycji(p.ref, { kobalt })?.waga;
    return chip(`${_nazwaPozycji(p.ref, kobalt)}${p.ilosc > 1 ? ` ×${p.ilosc}` : ""}`, { title: kg != null ? _kg(kg * p.ilosc) : undefined });
  }).join("");
}

function _htmlPlecak(app, s, w, zablokowany) {
  const z = ZESTAWY_KLAS[w.kx.klasa];
  const plecak = w.pozycje.filter(p => p.zrodlo === "plecak" || p.zrodlo === "zawsze");
  const wybory = wyboryKlasy(w.kx.klasa).map(x => {
    const opcje = opcjeWyboru(x, { kolor: w.kx.kolor });
    const sel = s.wybory?.[x.wybor] ?? "";
    return `<label class="neuro-tw-sprzet__wybor"><span class="noe-label">${esc(x.opis)}</span>
        <select class="noe-input" data-neuro-tw-wybor="${x.wybor}"${zablokowany ? " disabled" : ""}>
          <option value="">— wybierz —</option>
          ${opcje.map(o => `<option value="${esc(o.ref)}"${o.ref === sel ? " selected" : ""}>${esc(o.nazwa)} (${esc(fmtGb(o.cena))})</option>`).join("")}
        </select></label>`;
  }).join("");
  const ksiazki = Array.from({ length: liczbaKsiazek(w.kx.klasa) }, (_, i) => `<div class="neuro-tw-sprzet__ksiazka">
      <span class="noe-label">Książka ${i + 1}</span>
      <input type="text" class="noe-input" data-neuro-tw-ksiazka="${i}" value="${esc(s.ksiazki?.[i] ?? "")}" placeholder="tytuł z listy (k100) albo własny"${zablokowany ? " disabled" : ""}>
      ${button("Losuj k100", { icon: "fa-solid fa-dice-d20", action: "losujKsiazke", disabled: zablokowany, attrs: { "data-nr": String(i) }, title: `Lista ${KSIAZKI.length} przedwojennych podręczników (D28); rzut na czacie` })}
    </div>`).join("");
  return `<section class="neuro-tw-sprzet__sekcja" data-neuro-tw-plecak>
      <h3 class="noe-section"><span class="noe-section__title">${esc(z.nazwa)}</span>
        <span class="noe-subtitle"${w.kx.kobalt && wagaPlecaka(w.kx.klasa, { kobalt: true }) !== z.waga ? ` data-tooltip="${esc(`Kolor Kobaltu: wagi realistyczne (zasada 49); podręcznik ${_kg(z.waga)}`)}"` : ""}>${esc(_kg(wagaPlecaka(w.kx.klasa, { kobalt: w.kx.kobalt })))} · s. ${z.s}</span></h3>
      <div class="neuro-tw-sprzet__chipy">${_chipsPozycji(plecak, w.kx.kobalt)}${ksiazki ? chip(`Książka ×${liczbaKsiazek(w.kx.klasa)}`) : ""}</div>
      ${wybory || ksiazki ? `<div class="neuro-tw-sprzet__wybory">${wybory}${ksiazki}</div>` : ""}
    </section>`;
}

function _htmlOpcje(app, s, w, zablokowany) {
  const c = CLASSES[w.kx.klasa];
  const z = ZESTAWY_KLAS[w.kx.klasa];
  const gbA = Number(c?.startingEquipment?.choice?.A?.gb) || 0;
  const tab = (id, label) => `<button type="button" class="noe-tab${s.opcja === id ? " is-active" : ""}" data-action="opcjaSprzetu" data-opcja="${id}"
      aria-pressed="${s.opcja === id}"${zablokowany ? " disabled" : ""}>${esc(label)}</button>`;
  const b = s.opcja === "B" ? `<div class="neuro-tw-sprzet__chipy" data-neuro-tw-opcja-b>${_chipsPozycji(z.B.map(p => ({ ref: p.ref, ilosc: p.ilosc })), w.kx.kobalt)}</div>` : "";
  return `<section class="neuro-tw-sprzet__sekcja">
      <nav class="noe-tabs neuro-tw-sprzet__opcje" aria-label="Opcja sprzętu">${tab("A", `(A) ${gbA} gb na zakupy`)}${tab("B", "(B) zestaw przedmiotów")}</nav>
      ${b}
    </section>`;
}

function _htmlSklep(app, s, w, zablokowany) {
  const { kx, r } = w;
  if (!(kx.budzet.gb > 0) && !kx.maNowke) return "";
  const katalog = katalogSklepu({ kobalt: kx.kobalt, kolor: kx.kolor });
  const nowkaWolna = kx.maNowke && !s.nowka;
  const zostalo = Math.max(0, r.zostalo);
  const wiersze = katalog.map(p => {
    const stac = p.cena <= zostalo + EPS;
    const ns = nowkaWolna ? nowkaSztuka(p.cenaPodr, { kolor: kx.kolor, kategoria: kategoriaKoloru(KATALOG.get(p.ref)) }) : null;
    const cenaTip = p.cena !== p.cenaPodr ? ` data-tooltip="${esc(`podręcznik ${fmtGb(p.cenaPodr)} — Kolor`)}"` : "";
    return `<li class="neuro-tw-sklep__poz" data-ref="${esc(p.ref)}" data-grupa="${p.grupa}" data-nazwa="${esc(p.nazwa.toLowerCase())}">
        <span class="neuro-tw-sklep__nazwa">${esc(p.nazwa)}</span>
        <span class="noe-num neuro-tw-sklep__cena"${cenaTip}>${esc(fmtGb(p.cena))}</span>
        <span class="noe-num neuro-tw-sklep__waga">${esc(_kg(p.waga))}</span>
        <span class="neuro-tw-sklep__akcje">
          ${kx.budzet.gb > 0 ? button(`Dodaj: ${p.nazwa}`, { iconOnly: true, icon: "fa-solid fa-plus", action: "kupSprzet", disabled: zablokowany || !stac, attrs: { "data-ref": p.ref, "data-krok": "1" }, title: stac ? `Dodaj: ${p.nazwa} (Shift: ×10)` : `Brak gambli: ${fmtGb(p.cena)}, zostało ${fmtGb(zostalo)}` }) : ""}
          ${ns?.dozwolona ? button(`Nówka sztuka: ${p.nazwa}`, { iconOnly: true, icon: "fa-solid fa-gift", action: "nowkaSprzet", disabled: zablokowany, attrs: { "data-ref": p.ref } }) : ""}
        </span>
      </li>`;
  }).join("");
  const grupy = `<option value="">Wszystkie grupy</option>${GRUPY_SKLEPU.map(g => `<option value="${g.id}"${app.grupaSklepu === g.id ? " selected" : ""}>${esc(g.label)}</option>`).join("")}`;
  const koszyk = r.pozycje.length ? `<ul class="neuro-tw-sklep__koszyk-lista">${r.pozycje.map(p => `<li class="neuro-tw-sklep__w-koszyku" data-ref="${esc(p.ref)}">
        <span class="neuro-tw-sklep__nazwa">${esc(p.nazwa)}${p.ilosc > 1 ? ` <span class="noe-num">×${p.ilosc}</span>` : ""}</span>
        <span class="noe-num">${esc(fmtGb(p.suma))}</span>
        <span class="neuro-tw-sklep__akcje">
          ${button(`Odejmij: ${p.nazwa}`, { iconOnly: true, icon: "fa-solid fa-minus", action: "kupSprzet", disabled: zablokowany, attrs: { "data-ref": p.ref, "data-krok": "-1" }, title: "Odejmij (Shift: ×10)" })}
          ${button(`Dodaj: ${p.nazwa}`, { iconOnly: true, icon: "fa-solid fa-plus", action: "kupSprzet", disabled: zablokowany || p.cena > zostalo + EPS, attrs: { "data-ref": p.ref, "data-krok": "1" }, title: "Dodaj (Shift: ×10)" })}
        </span></li>`).join("")}</ul>`
    : `<p class="neuro-tw__opis">Koszyk pusty — dodaj przedmioty z listy.</p>`;
  const nowka = kx.maNowke ? `<div class="neuro-tw-sklep__nowka" data-neuro-tw-nowka>
      <span class="noe-label"><i class="fa-solid fa-gift" inert></i> Nówka sztuka (Asgard)</span>
      ${s.nowka ? `<span>${esc(KATALOG.get(s.nowka)?.nazwa ?? s.nowka)}</span> ${button("Zdejmij", { icon: "fa-solid fa-xmark", action: "nowkaZdejmij", disabled: zablokowany })}`
        : `<span class="neuro-tw__opis">Jeden przedmiot do 100 gb, poza budżetem — przycisk <i class="fa-solid fa-gift" inert></i> na liście.</span>`}
    </div>` : "";
  const skladniki = kx.budzet.skladniki.map(x => `${x.opis}: ${x.gb}`).join("; ");
  return `<section class="neuro-tw-sprzet__sekcja neuro-tw-sklep">
      <h3 class="noe-section"><span class="noe-section__title">Sklep startowy</span>
        <span class="noe-subtitle"${skladniki ? ` data-tooltip="${esc(skladniki)}"` : ""}>Budżet ${esc(fmtGb(kx.budzet.gb))} · wydane ${esc(fmtGb(r.wydane))} · zostaje <strong data-neuro-tw-zostaje>${esc(fmtGb(r.zostalo))}</strong></span></h3>
      <div class="neuro-tw-sklep__uklad">
        <div class="neuro-tw-sklep__katalog">
          <div class="neuro-tw__pasek">
            <select class="noe-input" data-neuro-tw-sklep-grupa aria-label="Grupa towaru">${grupy}</select>
            <input type="search" class="noe-input neuro-tw-szt__szukaj" data-neuro-tw-sklep-szukaj placeholder="szukaj w sklepie" value="${esc(app.szukajSklep ?? "")}">
          </div>
          <ul class="neuro-tw-sklep__lista">${wiersze}</ul>
        </div>
        <div class="neuro-tw-sklep__koszyk">
          <span class="noe-label">Koszyk</span>
          ${koszyk}
          ${nowka}
        </div>
      </div>
    </section>`;
}

function _htmlReszta(s, w, zablokowany) {
  if (!(w.kx.budzet.gb > 0)) return "";
  const z = w.zostalo;
  if (z <= EPS) return "";
  if (!w.najtanszy || z + EPS < w.najtanszy.cena) {
    return `<p class="noe-badge noe-badge--warn" data-neuro-tw-reszta><i class="fa-solid fa-triangle-exclamation" inert></i> Zostaje ${esc(fmtGb(z))} — mniej niż najtańszy nabój (${esc(fmtGb(w.najtanszy?.cena ?? 0))}), przepada (D5)</p>`;
  }
  const opcje = w.kalibry.map(c => {
    const r = resztaNaAmunicje(z, c, { kolor: w.kx.kolor });
    if (!r.sztuk) return "";
    return `<option value="${c.id}"${s.kaliber === c.id ? " selected" : ""}>${esc(c.label)} — ${r.sztuk} szt.${r.przepada > EPS ? `, przepada ${esc(fmtGb(r.przepada))}` : ""}</option>`;
  }).join("");
  return `<label class="neuro-tw-sprzet__wybor" data-neuro-tw-reszta><span class="noe-label">Reszta ${esc(fmtGb(z))} → amunicja (D5)</span>
      <select class="noe-input" data-neuro-tw-kaliber${zablokowany ? " disabled" : ""}>
        <option value="">— nie zamieniaj: ${esc(fmtGb(z))} przepada —</option>${opcje}
      </select></label>`;
}

function _htmlUdzwig(w) {
  if (!w.udzwig) return "";
  const wariant = w.udzwig.zone === "normalna" ? "ok" : w.udzwig.zone === "przeciazenie" ? "warn" : "danger";
  return `<p class="neuro-tw__opis" data-neuro-tw-udzwig>Udźwig: ${esc(_kg(w.teraz))} na postaci + ${esc(_kg(w.plan))} sprzętu =
      <strong class="noe-num">${esc(_kg(w.teraz + w.plan))}</strong> (użytkowy ${esc(_kg(w.usable))}, maks. ${esc(_kg(w.max))})
      ${chip(w.udzwig.label, { variant: wariant })}</p>`;
}

function _htmlWydany(app, k, stan) {
  const sp = stan.sprzet;
  const przedmioty = (sp.dane ?? []).map(id => app.actor.items.get(id)).filter(Boolean);
  const zatwierdzone = stan.zakonczono === true;
  const klasa = klasaTworzenia(app.actor);
  const nieaktualny = !k.zrobiony;
  const powod = sp.klasa !== klasa
    ? `Sprzęt wydano dla klasy ${CLASSES[sp.klasa]?.label ?? sp.klasa}, teraz klasa to ${CLASSES[klasa]?.label ?? "—"}.`
    : "Budżet zmienił się od wydania sprzętu (gamble zamiast Sztuczki albo poziom startowy).";
  const reszta = sp.reszta?.sztuk
    ? `reszta → ${sp.reszta.sztuk}× ${esc(AMMO_CALIBERS.find(c => c.id === sp.reszta.kaliber)?.label ?? sp.reszta.kaliber)}${sp.reszta.przepada > EPS ? `, przepadło ${esc(fmtGb(sp.reszta.przepada))}` : ""}`
    : sp.reszta?.przepada > EPS ? `przepadło ${esc(fmtGb(sp.reszta.przepada))}` : "";
  return `<div class="noe-callout${nieaktualny ? " noe-callout--attention" : ""}" role="note" data-neuro-tw-sprzet-wydany>
      <i class="fa-solid ${nieaktualny ? "fa-rotate" : "fa-box-open"} noe-callout__icon" inert></i>
      <div class="noe-callout__body">
        <strong class="noe-callout__title">${nieaktualny ? "Sprzęt do zmiany" : `Sprzęt wydany: ${przedmioty.length} przedmiotów`}</strong>
        <span class="noe-callout__text">${nieaktualny ? `${esc(powod)} [Zmień sprzęt] zabierze wydany sprzęt i otworzy krok od nowa.`
          : `Opcja (${esc(sp.opcja)}), budżet ${esc(fmtGb(sp.budzet))}, wydane ${esc(fmtGb(sp.wydane))}${reszta ? `; ${reszta}` : ""}. Broń bez naboi w magazynku — amunicja w Zasobach.`}</span>
      </div>
    </div>
    <div class="neuro-tw-sprzet__chipy">${przedmioty.map(i => chip(`${i.name}${Number(i.system?.quantity) > 1 ? ` ×${i.system.quantity}` : ""}`)).join("")}</div>
    <div class="neuro-tw__pasek">
      ${zatwierdzone ? "" : button("Zmień sprzęt", { variant: nieaktualny ? "primary" : null, icon: "fa-solid fa-rotate-left", action: "zmienSprzet", disabled: !!app.menedzer, title: "Zabiera sprzęt początkowy z postaci i otwiera krok od nowa" })}
      ${button("Otwórz kartę", { icon: "fa-solid fa-id-card", action: "otworzKarte" })}
    </div>`;
}

/**
 * Treść kroku Sprzęt.
 * @param {object} app  okno (`actor`, `menedzer`, `szkicSprzetu`, `grupaSklepu`, `szukajSklep`)
 * @param {object} k    krok ze `stanKrokow`
 */
export function htmlSprzet(app, k) {
  const stan = stanTworzenia(app.actor);
  const intro = `<p class="neuro-tw__opis">Plecak klasy dostajesz zawsze, do tego (A) gamble na zakupy albo (B) gotowy zestaw (s. 66–101).
      50 gambli zamiast Sztuczki i start na wyższym poziomie (+100 gb za poziom, s. 59) dochodzą do budżetu; resztę zamienisz na
      amunicję (D5). Jeśli chcesz to mieć szybko za sobą — weź zestaw (B).</p>`;
  if (stan?.sprzet?.dane) return `${intro}${_htmlWydany(app, k, stan)}`;
  const klasa = klasaTworzenia(app.actor);
  if (!ZESTAWY_KLAS[klasa]) return `${intro}<p class="noe-badge noe-badge--cond"><i class="fa-solid fa-lock" inert></i> Najpierw: 1. Klasa</p>`;
  const zablokowany = (!k.dostepny && !k.zrobiony) || !!app.menedzer;
  const s = szkicSprzetu(app);
  const w = wyliczSprzet(app.actor, s);
  const bledy = w.ocena.bledy.length ? `<ul class="neuro-tw__bledy">${w.ocena.bledy.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : "";
  const wez = button("Weź sprzęt", {
    variant: "primary", icon: "fa-solid fa-check", action: "wezSprzet", disabled: zablokowany || !!w.ocena.bledy.length,
    title: zablokowany ? k.powod : w.ocena.bledy.join("; ") || "Przedmioty trafią na kartę; [Zmień sprzęt] je zabierze"
  });
  const szybko = button("Szybko: zestaw (B)", { icon: "fa-solid fa-forward", action: "szybkiSprzet", disabled: zablokowany, title: "Opcja (B), tytuły książek z rzutu; okno weźmie sprzęt, jeśli nie ma już nic do wyboru" });
  return `${intro}
    ${_htmlPlecak(app, s, w, zablokowany)}
    ${_htmlOpcje(app, s, w, zablokowany)}
    ${_htmlSklep(app, s, w, zablokowany)}
    ${_htmlReszta(s, w, zablokowany)}
    ${_htmlUdzwig(w)}
    ${bledy}
    <div class="neuro-tw__pasek">${wez}${szybko}</div>`;
}

/** Filtry sklepu bez przerysowania; wybory, tytuły i kaliber — do szkicu. */
export function podepnijSprzet(app, root) {
  const grupa = root.querySelector("[data-neuro-tw-sklep-grupa]");
  const szukaj = root.querySelector("[data-neuro-tw-sklep-szukaj]");
  if (grupa || szukaj) {
    const zastosuj = () => {
      app.grupaSklepu = grupa?.value ?? "";
      app.szukajSklep = String(szukaj?.value ?? "").trim().toLowerCase();
      const q = app.szukajSklep;
      for (const li of root.querySelectorAll(".neuro-tw-sklep__poz")) {
        li.hidden = q ? !li.dataset.nazwa.includes(q) : (!!app.grupaSklepu && li.dataset.grupa !== app.grupaSklepu);
      }
    };
    grupa?.addEventListener("change", zastosuj);
    szukaj?.addEventListener("input", zastosuj);
    zastosuj();
  }
  for (const sel of root.querySelectorAll("select[data-neuro-tw-wybor]")) {
    sel.addEventListener("change", ev => {
      const s = szkicSprzetu(app);
      s.wybory = { ...s.wybory, [ev.currentTarget.dataset.neuroTwWybor]: ev.currentTarget.value || null };
      _zmieniono(app);
      app.render();
    });
  }
  for (const inp of root.querySelectorAll("input[data-neuro-tw-ksiazka]")) {
    const nr = Number(inp.dataset.neuroTwKsiazka);
    inp.addEventListener("input", ev => {
      const s = szkicSprzetu(app);
      s.ksiazki[nr] = ev.currentTarget.value;
      _zmieniono(app);
    });
    inp.addEventListener("change", () => app.render());
  }
  root.querySelector("select[data-neuro-tw-kaliber]")?.addEventListener("change", ev => {
    szkicSprzetu(app).kaliber = ev.currentTarget.value || null;
    _zmieniono(app);
    app.render();
  });
}

/* -------------------------------------------- */
/*  Wydanie i cofnięcie                          */
/* -------------------------------------------- */

/** Dane przedmiotu dla `ref` zestawu albo sklepu: WKK z paczki `sprzet` (albo builder), reszta — `daneWyniku`. */
async function _dane(ref) {
  const [src, id] = String(ref).split(/:(.*)/s);
  if (src === PREFIKS_PLECAKA) {
    const uuid = await uuidWKompendium(ref);
    const doc = uuid ? await fromUuid(uuid).catch(() => null) : null;
    return { data: doc ? game.items.fromCompendium(doc, { keepId: false, clearFolder: true }) : przedmiotPlecakaItemData(id), stos: true };
  }
  return daneWyniku(ref);
}

/**
 * Broń z wewnętrznym magazynkiem albo bębenkiem przychodzi z paczki pełna (`buildWeaponItemData`); w sprzęcie
 * początkowym — pusta (D14): naboje klasy („12 naboi .38 SPL”) leżą w Zasobach, inaczej Cwaniak miałby 6 więcej.
 */
function _rozladowana(data) {
  const f = data?.flags?.[MODULE_ID];
  if (data?.type !== "weapon" || !f || !Array.isArray(f.rounds)) return data;
  f.rounds = [];
  f.chamber = { caliberId: null };
  if (f.mag) f.mag = { ...f.mag, current: 0 };
  return data;
}

/** Pozycje → dane do jednego `createEmbeddedDocuments`; te same `ref` w stosie, książki po jednej z tytułem. */
async function _daneDoUtworzenia(pozycje) {
  const razem = new Map();
  const osobno = [];
  for (const p of pozycje) {
    if (p.ksiazka != null) osobno.push(p);
    else razem.set(p.ref, (razem.get(p.ref) ?? 0) + p.ilosc);
  }
  const out = [];
  const braki = [];
  const poUtworzeniu = new Map();
  const znacz = (data, ref) => foundry.utils.setProperty(data, `flags.${MODULE_ID}.${ZNACZNIK}`, { ref });
  for (const [ref, ilosc] of razem) {
    const w = await _dane(ref);
    if (!w) { braki.push(ref); continue; }
    if (w.poUtworzeniu) poUtworzeniu.set(ref, w.poUtworzeniu);
    if (w.stos) {
      const data = foundry.utils.deepClone(w.data);
      data.system.quantity = ilosc;
      znacz(data, ref);
      out.push(data);
    } else {
      for (let i = 0; i < ilosc; i++) {
        const data = _rozladowana(foundry.utils.deepClone(w.data));
        if (data.system) data.system.quantity = 1;
        znacz(data, ref);
        out.push(data);
      }
    }
  }
  for (const p of osobno) {
    const w = await _dane(p.ref);
    if (!w) { braki.push(p.ref); continue; }
    const data = foundry.utils.deepClone(w.data);
    const k = KSIAZKI.find(x => x.tytul === p.tytul);
    data.name = `${data.name}: ${p.tytul}`;
    data.system.quantity = 1;
    const opis = k ? `<p><strong>${esc(k.tytul)}</strong> — ${esc(k.autorzy)} (${esc(k.jezyk)}). ${esc(k.zastosowanie)}.</p>` : `<p><strong>${esc(p.tytul)}</strong></p>`;
    foundry.utils.setProperty(data, "system.description.value", `${opis}${data.system?.description?.value ?? ""}`);
    znacz(data, p.ref);
    out.push(data);
  }
  return { out, braki, poUtworzeniu };
}

/**
 * [Weź sprzęt]: ocena, pytanie o przepadającą resztę, przedmioty na kartę, zapis i krok zrobiony.
 * @returns {Promise<boolean>}
 */
export async function wezSprzet(app, { bezPytania = false } = {}) {
  if (app.menedzer) return false;
  const actor = app.actor;
  const s = szkicSprzetu(app);
  const w = wyliczSprzet(actor, s);
  if (w.ocena.bledy.length) { ui.notifications.warn(w.ocena.bledy[0]); return false; }
  const mozna = w.najtanszy && w.zostalo + EPS >= w.najtanszy.cena;
  if (!bezPytania && !w.kal && mozna && w.zostalo > EPS) {
    const ok = await DialogV2().confirm({
      classes: ["noe"],
      window: { title: `Reszta przepadnie — ${actor.name}` },
      content: `<p>Zostaje <strong>${esc(fmtGb(w.zostalo))}</strong>. Bez wybranego kalibru reszta przepadnie (D5).</p><p>Wziąć sprzęt mimo to?</p>`,
      yes: { label: "Weź, reszta przepada" },
      no: { label: "Wybiorę kaliber", default: true },
      rejectClose: false
    });
    if (!ok) return false;
  }
  const pozycje = [
    ...w.pozycje,
    ...w.r.pozycje.map(p => ({ ref: p.ref, ilosc: p.ilosc, zrodlo: "sklep" })),
    ...(s.nowka ? [{ ref: s.nowka, ilosc: 1, zrodlo: "nowka" }] : []),
    ...(w.zamiana?.sztuk ? [{ ref: `ammo:${w.kal.id}`, ilosc: w.zamiana.sztuk, zrodlo: "reszta" }] : [])
  ];
  const { out, braki, poUtworzeniu } = await _daneDoUtworzenia(pozycje);
  if (braki.length) console.warn(`${MODULE_ID} | sprzęt początkowy: bez przedmiotu dla ${braki.join(", ")}`);
  const created = await actor.createEmbeddedDocuments("Item", out);
  for (const c of created) await poUtworzeniu.get(c.flags?.[MODULE_ID]?.[ZNACZNIK]?.ref)?.(c);
  // Plecak klasy od razu na Plecy (D22, §7.2); kto już nosi plecak, dostaje ten jako zwykły przedmiot w środku.
  const plecak = created.find(c => familyOf(c) === "backpack");
  if (plecak && !wornBackpack(actor)) await place(actor, plecak, "back", { quiet: true, sound: false });
  const stan = stanTworzenia(actor) ?? await rozpocznijTworzenie(actor);
  const sprzet = {
    ..._pelnySzkic(s), budzet: w.kx.budzet.gb, wydane: w.r.wydane,
    reszta: w.zamiana?.sztuk ? { kaliber: w.kal.id, sztuk: w.zamiana.sztuk, przepada: w.zamiana.przepada } : { kaliber: null, sztuk: 0, przepada: w.zostalo },
    dane: created.map(c => c.id)
  };
  await zapiszStan(actor, oznaczZrobiony({ ...stan, sprzet, sprzetSzkic: null }, "sprzet", { ...faktyPostaci(actor), sprzet: true }));
  app.szkicSprzetu = null;
  app.widok = null;
  if (app.rendered) app.render();
  return true;
}

/**
 * [Zmień sprzęt]: zabiera przedmioty z `stan.sprzet.dane` i otwiera krok z poprzednimi wyborami.
 * @returns {Promise<boolean>}
 */
export async function zmienSprzet(app, { bezPytania = false } = {}) {
  if (app.menedzer) return false;
  const actor = app.actor;
  const stan = stanTworzenia(actor);
  const sp = stan?.sprzet;
  if (!sp) return false;
  const ids = (sp.dane ?? []).filter(id => actor.items.has(id));
  if (!bezPytania) {
    const ok = await DialogV2().confirm({
      classes: ["noe"],
      window: { title: `Zmień sprzęt — ${actor.name}` },
      content: `<p>Z postaci zniknie <strong>${ids.length}</strong> przedmiotów ze sprzętu początkowego (także to, co dołożono do ich stosów).
        Potem wybierzesz sprzęt od nowa — poprzednie wybory zostaną w oknie.</p>`,
      rejectClose: false
    });
    if (!ok) return false;
  }
  if (ids.length) await actor.deleteEmbeddedDocuments("Item", ids);
  const szkic = CLASSES[sp.klasa] ? _pelnySzkic({ ..._pustySzkic(sp.klasa), ...sp }) : null;
  await zapiszStan(actor, cofnijKrok({ ...stan, sprzet: null, sprzetSzkic: szkic }, "sprzet"));
  app.szkicSprzetu = null;
  app.widok = "sprzet";
  if (app.rendered) app.render();
  return true;
}

/* -------------------------------------------- */
/*  Akcje (this = okno)                          */
/* -------------------------------------------- */

export const AKCJE_SPRZETU = Object.freeze({
  opcjaSprzetu(_ev, target) {
    const s = szkicSprzetu(this);
    s.opcja = target.dataset.opcja === "B" ? "B" : "A";
    _zmieniono(this);
    this.render();
  },
  kupSprzet(ev, target) {
    const s = szkicSprzetu(this);
    const ref = target.dataset.ref;
    let krok = Number(target.dataset.krok) * (ev?.shiftKey ? 10 : 1);
    if (krok > 0) {
      const w = wyliczSprzet(this.actor, s);
      const cena = wpisSklepu(ref, { kobalt: w.kx.kobalt, kolor: w.kx.kolor })?.cena ?? Infinity;
      krok = Math.min(krok, Math.floor(Math.max(0, w.r.zostalo) / cena + EPS));
      if (krok <= 0) return ui.notifications.warn(`Brak gambli: ${fmtGb(cena)}, zostało ${fmtGb(Math.max(0, w.r.zostalo))}.`);
    }
    s.koszyk = zmienKoszyk(s.koszyk, ref, krok);
    _zmieniono(this);
    this.render();
  },
  nowkaSprzet(_ev, target) {
    szkicSprzetu(this).nowka = target.dataset.ref;
    _zmieniono(this);
    this.render();
  },
  nowkaZdejmij() {
    szkicSprzetu(this).nowka = null;
    _zmieniono(this);
    this.render();
  },
  async losujKsiazke(_ev, target) {
    const nr = Number(target.dataset.nr);
    const roll = await new Roll("1d100").evaluate();
    const k = ksiazkaZRzutu(roll.total);
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `Tworzenie postaci — książka naukowca (k100): <strong>${esc(k?.tytul ?? "?")}</strong>${k ? ` — ${esc(k.autorzy)}` : ""}`
    });
    if (k) {
      szkicSprzetu(this).ksiazki[nr] = k.tytul;
      _zmieniono(this);
    }
    this.render();
  },
  async szybkiSprzet() {
    const s = szkicSprzetu(this);
    s.opcja = "B";
    for (let i = 0; i < s.ksiazki.length; i++) {
      if (String(s.ksiazki[i] ?? "").trim()) continue;
      const roll = await new Roll("1d100").evaluate();
      const k = ksiazkaZRzutu(roll.total);
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), flavor: `Tworzenie postaci — książka naukowca (k100): <strong>${esc(k?.tytul ?? "?")}</strong>` });
      if (k) s.ksiazki[i] = k.tytul;
    }
    _zmieniono(this);
    const w = wyliczSprzet(this.actor, s);
    if (!w.ocena.bledy.length && !(w.kx.budzet.gb > 0) && !w.kx.maNowke) return wezSprzet(this);
    this.render();
  },
  async wezSprzet() {
    await wezSprzet(this);
  },
  async zmienSprzet() {
    await zmienSprzet(this);
  }
});

export const __testing = Object.freeze({ _dane, _daneDoUtworzenia, _rozladowana, ZNACZNIK });
