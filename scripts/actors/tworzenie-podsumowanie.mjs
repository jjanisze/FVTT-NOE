/**
 * Neuroshima 5e — krok 8 okna „Tworzenie postaci”: Podsumowanie, [Zatwierdź] i start na wyższym poziomie (NOE s. 50–51,
 * 59; PLAN_tworzenie_postaci.md E6, D1, D12, D16, D19; Uwaga Poligonu `qy1geur4`).
 *
 *   - **Podsumowanie**: kroki 1–7 (czego brakuje — z przejściem do kroku), księga Cech (baza, premie ze źródłami,
 *     przepadłe punkty, „poza księgą” — bez blokady, D16), wymaganie klasy, choroba i fobia, sprzęt, Fuks na start.
 *   - **Wybory na później**: zdolności, których wybór może zostać pusty po tworzeniu — Ulubiona broń (lista modeli)
 *     i Mój biom (ulubione biomy) — z przyciskiem do ich własnego okna. Pusty wybór nie blokuje [Zatwierdź].
 *   - **[Zatwierdź]**: Fuks na start (1, Rtęć 0 — `fuksyStartowe`), limit Cech wraca do 20 (`max` → `null`),
 *     `zakonczono`, szept do MG. MG może [Cofnij zatwierdzenie] (Fuks zostaje — zdejmuje go okno Fuksów) — w oknie
 *     i na szepcie, bo okno po zatwierdzeniu zwykle się zamyka.
 *   - **Koniec** (MG 2026-11-29): gdy po [Zatwierdź] albo po ostatnim awansie startowym nic już w oknie nie czeka
 *     (`tworzenieGotowe`: poziom startowy osiągnięty, żaden wybór na później), okno samo się zamyka i pokazuje kartę.
 *     Inaczej zostaje na Podsumowaniu — tam są [Awansuj] i wybory.
 *   - **Start na N. poziomie** (s. 59): po zatwierdzeniu okno prowadzi awanse 2…N tym samym menedżerem dnd5e, poziom po
 *     poziomie (PW z Kolorem — `actors/pw.mjs`, D19; Sztuczki na 4/8/12 z wymaganiami — E3b).
 *   - **Księga po zatwierdzeniu** (§3.1): zmiana Cech z każdego awansu (Rozwój Cechy, Ćwiczenie czyni mistrza na 4/8/12)
 *     dopisuje się jako wpis `awans` — w tej samej aktualizacji, którą zapisuje menedżer (`preAdvancementManagerComplete`).
 *   - **„nie ustawiono” na karcie**: zdolność z pustym wyborem (Ulubiona broń, Wychuchana spluwa) ma znacznik w wierszu
 *     zakładki Cechy — także po zatwierdzeniu (Uwaga `qy1geur4`).
 */

import { CLASSES } from "../config/classes-data.mjs";
import { CECHY, NAZWY_CECH, SKROTY_CECH } from "../config/tworzenie-data.mjs";
import { CHRONIC_DISEASES } from "../config/diseases-data.mjs";
import { PHOBIAS } from "../config/phobias-data.mjs";
import {
  premieKsiegi, spelniaWymaganieKlasy, fuksyStartowe, oznaczZrobiony, normalizujStan, ZRODLA_KSIEGI
} from "../config/tworzenie-rules.mjs";
import { ULUBIONA_BRON, limitUlubionych } from "../config/zdolnosci-walka.mjs";
import { ABILITY_KEYS, getResolvedAbility } from "./abilities.mjs";
import { isPamperedWeapon, setPamperedWeapon } from "../weapons/jams.mjs";
import { kolorNeuroshimy, KOLORY_NEUROSHIMY } from "../config/settings.mjs";
import { fmtGb } from "../config/handel-rules.mjs";
import { znakGb } from "./tworzenie-sprzet.mjs";
import { wybierzUlubiona, FLAG_ULUBIONE } from "../combat/zdolnosci-akcje.mjs";
import { biomeSlots, getBiomy, openBiomePicker } from "./party-travel.mjs";
import { przyznajFuksa } from "./fuksy.mjs";
import { esc, button } from "../ui/noe.mjs";
import { potwierdzWOknie, pytajWOknie } from "./tworzenie-pytanie.mjs";
import {
  MODULE_ID, FLAG_TWORZENIE, stanTworzenia, krokiPostaci, faktyPostaci, ksiegaPostaci, cechyNaKarcie, zapiszStan,
  zmianyLimitu, klasaTworzenia, tworzenieDotyczy
} from "./tworzenie-stan.mjs";

const AdvancementManager = () => globalThis.dnd5e?.applications?.advancement?.AdvancementManager ?? null;
const _mod = v => Math.floor((Number(v) - 10) / 2);
const _znak = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

/* -------------------------------------------- */
/*  Wybory na później (Uwaga qy1geur4)            */
/* -------------------------------------------- */

/**
 * Zdolności z wyborem, który może zostać pusty po tworzeniu.
 * @returns {{id: string, nazwa: string, opis: string, akcja: string, itemId?: string}[]}
 */
export function wyboryNaPozniej(actor) {
  const out = [];
  const skala = foundry.utils.getProperty(actor?.getRollData?.() ?? {}, "scale.twardziel.ulubionaBron");
  const poziomZw = Number(actor?.classes?.zwiadowca?.system?.levels) || 1;
  for (const item of actor?.items ?? []) {
    const id = item.flags?.[MODULE_ID]?.abilityId;
    if (!ULUBIONA_BRON.includes(id)) continue;
    const lista = item.flags?.[MODULE_ID]?.[FLAG_ULUBIONE] ?? [];
    const limit = limitUlubionych(id, { skala: Number(skala?.value ?? skala) || null, poziom: poziomZw });
    if (lista.length < limit) {
      out.push({ id: "ulubiona", nazwa: item.name, itemId: item.id, akcja: "ustawUlubiona",
        opis: `${lista.length}/${limit} — ustaw teraz albo przy pierwszym ataku (⭐ na karcie ataku)` });
    }
  }
  const sloty = biomeSlots(actor);
  const biomy = sloty ? getBiomy(actor).length : 0;
  if (sloty && biomy < sloty) out.push({ id: "biom", nazwa: "Mój biom", akcja: "ustawBiomy", opis: `${biomy}/${sloty} ulubionych biomów` });
  // Wychuchana spluwa (Pochodzenie): jedna broń palna z dbałością — bez niej zdolność nic nie robi.
  const spluwa = actor ? getResolvedAbility(actor, ABILITY_KEYS.WYCHUCHANA_SPLUWA) : null;
  if (spluwa?.enabled && !(actor.items ?? []).some(i => isPamperedWeapon(i))) {
    const z = spluwa.item;
    out.push({ id: "spluwa", nazwa: z?.name ?? "Wychuchana spluwa", itemId: z?.id, akcja: "ustawSpluwe",
      opis: "wybierz broń palną, o którą dbasz (poza walką)" });
  }
  return out;
}

/** Broń palna postaci do wyboru Wychuchanej spluwy. */
function _bronPalna(actor) {
  return actor.itemTypes.weapon.filter(w => String(w.system?.type?.value ?? "").startsWith("palna"));
}

/**
 * Wybór Wychuchanej spluwy: broń palna postaci → `setPamperedWeapon`. Z oknem tworzenia — pytanie w jego treści (D31).
 * @param {Actor} actor
 * @param {{app?: object}} [o]
 */
export async function wybierzSpluwe(actor, { app = null } = {}) {
  const bronie = _bronPalna(actor);
  if (!bronie.length) return ui.notifications.warn(`${actor.name}: brak broni palnej — Wychuchaną spluwę wybierzesz, gdy jakąś zdobędziesz.`);
  const wybor = await pytajWOknie(app, {
    tytul: `Wychuchana spluwa — ${actor.name}`, ikona: "fa-solid fa-gun",
    tresc: "<p>Którą broń palną wychuchujesz?</p>",
    przyciski: [...bronie.map(w => ({ id: w.id, label: w.name, icon: "fa-solid fa-crosshairs" })), { id: "pozniej", label: "Później", icon: "fa-solid fa-xmark" }]
  });
  const bron = wybor ? actor.items.get(wybor) : null;
  return bron ? setPamperedWeapon(bron, true) : false;
}

/* -------------------------------------------- */
/*  Księga po zatwierdzeniu: awans               */
/* -------------------------------------------- */

/**
 * Zmiana Cech z awansu po [Zatwierdź] jako wpisy `awans` (§3.1). Przed — źródło aktora, po — dane klona, które menedżer
 * właśnie zapisuje; wpis idzie do tej samej aktualizacji, bo zakończenie menedżera nadpisuje aktora kopią z chwili
 * otwarcia (osobny zapis by przepadł). Cofnięty poziom daje wpis ujemny.
 */
export function wpisyAwansu(przed, po, poziom) {
  const out = [];
  for (const c of CECHY) {
    const d = (Number(po?.[c]?.value) || 0) - (Number(przed?.[c]?.value) || 0);
    if (d) out.push({ cecha: c, delta: d, zrodlo: "awans", opis: `poziom ${poziom}` });
  }
  return out;
}

function _onPreAdvancementComplete(manager, updates) {
  const actor = manager?.actor;
  if (!actor || !tworzenieDotyczy(actor)) return;
  const sciezka = `flags.${MODULE_ID}.${FLAG_TWORZENIE}`;
  const flaga = foundry.utils.getProperty(updates, sciezka);
  if (!flaga?.zakonczono) return;
  const poziom = Object.values(manager.clone?.classes ?? {}).reduce((n, c) => n + (Number(c.system?.levels) || 0), 0);
  const wpisy = wpisyAwansu(actor.system?._source?.abilities, updates.system?.abilities, poziom);
  if (!wpisy.length) return;
  foundry.utils.setProperty(updates, `${sciezka}.ksiega`, [...normalizujStan(flaga).ksiega, ...wpisy]);
}

/* -------------------------------------------- */
/*  „nie ustawiono” na karcie (Uwaga qy1geur4)    */
/* -------------------------------------------- */

const MARK_NIE_USTAWIONO = "data-neuro-nie-ustawiono";

function _onRenderSheet(app, html) {
  const actor = app.document ?? app.actor;
  if (!tworzenieDotyczy(actor)) return;
  const root = html instanceof HTMLElement ? html : html?.[0] ?? app.element;
  if (!root) return;
  root.querySelectorAll(`[${MARK_NIE_USTAWIONO}]`).forEach(n => n.remove());
  for (const w of wyboryNaPozniej(actor)) {
    if (!w.itemId) continue;
    const name = root.querySelector(`[data-item-id="${w.itemId}"] .item-name .name-stacked .title, [data-item-id="${w.itemId}"] .item-name .title`)
      ?? root.querySelector(`[data-item-id="${w.itemId}"] .item-name`);
    if (!name) continue;
    const b = document.createElement("span");
    b.setAttribute(MARK_NIE_USTAWIONO, w.id);
    b.className = "noe-badge noe-badge--warn neuro-nie-ustawiono";
    b.setAttribute("data-tooltip", `${w.nazwa}: ${w.opis}`);
    b.innerHTML = `<i class="fa-solid fa-circle-exclamation" inert></i> nie ustawiono`;
    name.append(b);
  }
}

export function registerPodsumowanie({ otworz } = {}) {
  Hooks.on("dnd5e.preAdvancementManagerComplete", _onPreAdvancementComplete);
  for (const hookName of ["renderActorSheet", "renderCharacterActorSheet"]) Hooks.on(hookName, _onRenderSheet);
  Hooks.on("renderChatMessageHTML", (message, html) => _onRenderSzept(message, html, otworz));
}

/* -------------------------------------------- */
/*  Szept „tworzenie zatwierdzone”: [Cofnij] MG  */
/* -------------------------------------------- */

const KARTA_ZATWIERDZENIA = "tworzenieZatwierdzone";
const ATR_COFNIJ = "data-neuro-tw-cofnij-zatwierdzenie";

/**
 * [Cofnij zatwierdzenie (MG)] na szepcie po [Zatwierdź]. Okno po zatwierdzeniu zwykle się zamyka (`tworzenieGotowe`),
 * a zatwierdza najczęściej gracz u siebie — MG nie miał w ogóle drogi do cofnięcia. Gracz przycisku nie widzi.
 * @param {(actor: Actor, o: object) => Promise} [otworz]  okno tworzenia (wstrzyknięte — bez importu w kółko)
 */
function _onRenderSzept(message, html, otworz) {
  const dane = message.flags?.[MODULE_ID]?.[KARTA_ZATWIERDZENIA];
  if (!dane) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  const b = el?.querySelector(`[${ATR_COFNIJ}]`);
  if (!b) return;
  if (!game.user.isGM) return b.remove();
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    const actor = fromUuidSync(dane.actorUuid);
    if (!actor) return ui.notifications.warn("Tej postaci już nie ma.");
    if (!stanTworzenia(actor)?.zakonczono) return ui.notifications.info(`${actor.name}: tworzenie nie jest zatwierdzone.`);
    const ok = await potwierdzWOknie(null, {
      tytul: `Cofnij zatwierdzenie — ${actor.name}`, ikona: "fa-solid fa-rotate-left",
      tresc: "<p>Limit Cech wróci do 18, a kroki tworzenia otworzą się znowu. Fuks na start zostaje — zdejmiesz go w oknie Fuksów.</p>",
      tak: "Cofnij zatwierdzenie", nie: "Zostaw", domyslnie: "nie"
    });
    if (!ok || !(await cofnijZatwierdzenie(actor))) return;
    await otworz?.(actor, { krok: "podsumowanie" });
  });
}

/* -------------------------------------------- */
/*  HTML                                         */
/* -------------------------------------------- */

function _htmlKroki(kroki) {
  const brak = kroki.filter(k => k.id !== "podsumowanie" && !k.zrobiony);
  if (!brak.length) return `<p class="noe-badge noe-badge--ok" data-neuro-tw-kroki-ok><i class="fa-solid fa-check" inert></i> Kroki 1–7 zrobione</p>`;
  return `<div class="neuro-tw__pasek" data-neuro-tw-brakujace>${brak.map(k => button(`${k.nr}. ${k.label}`, {
    icon: "fa-solid fa-arrow-right", action: "krok", attrs: { "data-krok": k.id }, title: "Przejdź do kroku" })).join("")}</div>`;
}

function _htmlCechy(actor, stan) {
  const ks = ksiegaPostaci(actor);
  const premie = premieKsiegi(stan?.ksiega ?? []);
  const naKarcie = cechyNaKarcie(actor);
  const wiersze = CECHY.map(c => {
    const p = premie[c];
    const utr = p.zrodla.reduce((n, w) => n + (w.utracone || 0), 0);
    const zrodla = p.zrodla.map(w => `${ZRODLA_KSIEGI[w.zrodlo] ?? w.zrodlo} ${_znak(w.delta)}`).join(", ");
    const poza = ks.poza.find(x => x.cecha === c);
    return `<tr data-cecha="${c}">
        <th scope="row">${esc(NAZWY_CECH[c])} <span class="noe-subtitle">${SKROTY_CECH[c]}</span></th>
        <td class="noe-num">${stan?.baza?.[c] ?? "—"}</td>
        <td class="noe-num"${zrodla ? ` data-tooltip="${esc(zrodla)}"` : ""}>${p.suma ? _znak(p.suma) : "—"}</td>
        <td><strong class="noe-num">${ks.wartosci[c]}</strong></td>
        <td class="noe-num">${_znak(_mod(ks.wartosci[c]))}</td>
        <td><div class="neuro-tw-cechy__uwagi">${utr ? `<span class="noe-badge noe-badge--warn">${utr} przepadło</span>` : ""}${poza ? `<span class="noe-badge noe-badge--cond" data-neuro-tw-poza>na karcie ${naKarcie[c]}</span>` : ""}</div></td>
      </tr>`;
  }).join("");
  return `<table class="neuro-tw-cechy">
      <thead><tr><th scope="col">Cecha</th><th scope="col">Baza</th><th scope="col">Inne</th><th scope="col">Wynik</th><th scope="col">Mod.</th><th scope="col" aria-label="Uwagi"></th></tr></thead>
      <tbody>${wiersze}</tbody></table>`;
}

function _htmlReszta(actor, stan) {
  const linie = [];
  const klasa = klasaTworzenia(actor);
  const wym = spelniaWymaganieKlasy(klasa, stan?.baza ?? cechyNaKarcie(actor));
  linie.push(["Klasa", `${CLASSES[klasa]?.label ?? "—"}${wym.spelnia ? "" : ` — ${wym.opis}`}`]);
  const ch = stan?.choroba;
  const fo = stan?.fobia;
  const opis = (s, tabela) => (s?.wybor ? `${tabela[s.wybor]?.label ?? s.wybor} (+1 ${SKROTY_CECH[s.cecha] ?? ""})` : s?.odmowa ? `odmowa (−1 ${SKROTY_CECH[s.cecha] ?? ""})` : "—");
  linie.push(["Choroba", opis(ch, CHRONIC_DISEASES)]);
  linie.push(["Fobia", opis(fo, PHOBIAS)]);
  const sp = stan?.sprzet;
  linie.push(["Sprzęt", sp?.dane ? `opcja (${sp.opcja}), budżet ${fmtGb(sp.budzet)}, wydane ${fmtGb(sp.wydane)}${sp.reszta?.sztuk ? `, reszta → ${sp.reszta.sztuk} naboi` : ""}` : "—"]);
  // Korekta budżetu (D36) jest poza RAW — osobny wiersz, żeby MG ją widział przed zatwierdzeniem.
  if (sp?.dane && sp.korekta) linie.push(["Korekta budżetu", `${znakGb(sp.korekta)} (poza podręcznikiem)`]);
  const w = stan?.wyglad;
  if (w) linie.push(["Wygląd", `${w.wzrost} cm, ${w.waga} kg, ${w.wiek} lat`]);
  const kolor = kolorNeuroshimy();
  linie.push(["Fuks na start", `${fuksyStartowe(kolor)}${kolor !== "brak" ? ` (Kolor: ${KOLORY_NEUROSHIMY[kolor] ?? kolor})` : ""}`]);
  if ((stan?.poziomDocelowy ?? 1) > 1) linie.push(["Start", `${stan.poziomDocelowy}. poziom — po zatwierdzeniu awanse 2…${stan.poziomDocelowy} w tym oknie`]);
  return `<dl class="noe-summary neuro-tw-klasa__dane">${linie.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
}

function _htmlWybory(actor, zablokowany) {
  const w = wyboryNaPozniej(actor);
  if (!w.length) return "";
  return `<section class="neuro-tw-sprzet__sekcja" data-neuro-tw-wybory>
      <h3 class="noe-section"><span class="noe-section__title">Wybory na później</span></h3>
      <p class="neuro-tw__opis">Nie blokują zatwierdzenia — ale zdolność nie zadziała, dopóki wybór jest pusty.</p>
      ${w.map(x => `<div class="neuro-tw__pasek" data-neuro-tw-wybor-pozniej="${x.id}">
          <span class="noe-badge noe-badge--warn"><i class="fa-solid fa-circle-exclamation" inert></i> nie ustawiono</span>
          <strong>${esc(x.nazwa)}</strong> <span class="neuro-tw__opis">${esc(x.opis)}</span>
          ${button("Ustaw", { icon: "fa-solid fa-pen", action: x.akcja, disabled: zablokowany, attrs: x.itemId ? { "data-item": x.itemId } : {} })}
        </div>`).join("")}
    </section>`;
}

/** Poziom postaci (suma poziomów klas). */
function _poziom(actor) {
  return (actor?.itemTypes?.class ?? []).reduce((n, c) => n + (Number(c.system?.levels) || 0), 0);
}

/**
 * Tworzenie zatwierdzone i w oknie nie ma już nic do zrobienia: poziom startowy osiągnięty (awanse 2…N za nami) i żaden
 * wybór na później nie czeka. Wtedy okno zamyka się samo i pokazuje kartę (MG 2026-11-29).
 */
export function tworzenieGotowe(actor) {
  const stan = stanTworzenia(actor);
  return !!stan?.zakonczono && _poziom(actor) >= (stan.poziomDocelowy ?? 1) && !wyboryNaPozniej(actor).length;
}

function _htmlZatwierdzone(app, stan) {
  const actor = app.actor;
  const n = stan.poziomDocelowy ?? 1;
  const teraz = _poziom(actor);
  const awans = teraz < n
    ? `<div class="noe-callout noe-callout--attention" role="note" data-neuro-tw-awanse>
        <i class="fa-solid fa-angles-up noe-callout__icon" inert></i>
        <div class="noe-callout__body"><strong class="noe-callout__title">Start na ${n}. poziomie: teraz ${teraz}.</strong>
          <span class="noe-callout__text">Awansuj poziom po poziomie (s. 59) — tu, w tym oknie, przez PW, Sztuczki i wybory klasy.</span></div>
      </div>
      <div class="neuro-tw__pasek" data-neuro-tw-stopka>${app.menedzer ? `<span class="noe-badge noe-badge--info"><i class="fa-solid fa-hourglass-half" inert></i> Okno awansu jest otwarte</span>` : ""}
        ${button(`Awansuj na poziom ${teraz + 1}`, { variant: "primary", icon: "fa-solid fa-angles-up", action: "awansujStart", disabled: !!app.menedzer })}</div>`
    : (n > 1 ? `<p class="noe-badge noe-badge--ok" data-neuro-tw-poziom-ok><i class="fa-solid fa-check" inert></i> ${n}. poziom osiągnięty</p>` : "");
  const cofnij = game.user.isGM ? button("Cofnij zatwierdzenie (MG)", { icon: "fa-solid fa-rotate-left", action: "cofnijZatwierdzenie", title: "Limit 18 i kroki wracają; Fuks zostaje (okno Fuksów)" }) : "";
  return `<div class="noe-callout" role="note" data-neuro-tw-zatwierdzone>
      <i class="fa-solid fa-flag-checkered noe-callout__icon" inert></i>
      <div class="noe-callout__body"><strong class="noe-callout__title">Tworzenie zatwierdzone${stan.zatwierdzono ? ` ${esc(new Date(stan.zatwierdzono).toLocaleString("pl"))}` : ""}</strong>
        <span class="noe-callout__text">Cechy do 20, Fuks na start na karcie. Dalej — awanse i gra.</span></div>
    </div>
    ${awans}
    ${_htmlWybory(actor, false)}
    <div class="neuro-tw__pasek">${button("Otwórz kartę", { icon: "fa-solid fa-id-card", action: "otworzKarte" })}${cofnij}</div>`;
}

/**
 * Treść kroku Podsumowanie.
 * @param {object} app  okno (`actor`, `menedzer`)
 * @param {object} k    krok ze `stanKrokow`
 */
export function htmlPodsumowanie(app, k) {
  const actor = app.actor;
  const stan = stanTworzenia(actor);
  if (stan?.zakonczono) return _htmlZatwierdzone(app, stan);
  const kroki = krokiPostaci(actor);
  const brak = kroki.filter(x => x.id !== "podsumowanie" && !x.zrobiony);
  const zablokowany = !!app.menedzer;
  const wym = spelniaWymaganieKlasy(klasaTworzenia(actor), stan?.baza ?? cechyNaKarcie(actor));
  const zatwierdz = button("Zatwierdź tworzenie", {
    variant: "primary", icon: "fa-solid fa-flag-checkered", action: "zatwierdzTworzenie",
    disabled: zablokowany || !!brak.length || (!wym.spelnia && !game.user.isGM),
    title: brak.length ? `Najpierw: ${brak.map(x => `${x.nr}. ${x.label}`).join(", ")}` : !wym.spelnia ? wym.opis : "Fuks na start, limit Cech 20, koniec tworzenia"
  });
  return `<p class="neuro-tw__opis">Sprawdź postać przed grą (s. 50–51). [Zatwierdź] daje Fuks na start, zdejmuje limit 18 (od teraz 20, s. 18)
      i zamyka kroki — MG może to cofnąć.</p>
    ${_htmlKroki(kroki)}
    <section class="neuro-tw-sprzet__sekcja"><h3 class="noe-section"><span class="noe-section__title">Cechy</span></h3>${_htmlCechy(actor, stan)}</section>
    <section class="neuro-tw-sprzet__sekcja"><h3 class="noe-section"><span class="noe-section__title">Postać</span></h3>${_htmlReszta(actor, stan)}</section>
    ${_htmlWybory(actor, zablokowany)}
    <div class="neuro-tw__pasek" data-neuro-tw-stopka>${zatwierdz}</div>`;
}

/* -------------------------------------------- */
/*  Zatwierdzenie                                */
/* -------------------------------------------- */

/**
 * [Zatwierdź]: Fuks na start, `max` → `null`, `zakonczono`, szept do MG.
 * @returns {Promise<{ok: boolean, blad: string|null}>}
 */
export async function zatwierdzTworzenie(actor, { bezPytania = false, app = null } = {}) {
  const stan = stanTworzenia(actor);
  if (!stan || stan.zakonczono) return { ok: false, blad: "Tworzenie nie trwa." };
  const brak = krokiPostaci(actor).filter(x => x.id !== "podsumowanie" && !x.zrobiony);
  if (brak.length) return { ok: false, blad: `Najpierw: ${brak.map(x => `${x.nr}. ${x.label}`).join(", ")}.` };
  const klasa = klasaTworzenia(actor);
  const wym = spelniaWymaganieKlasy(klasa, stan.baza ?? cechyNaKarcie(actor));
  if (!wym.spelnia && !game.user.isGM) return { ok: false, blad: wym.opis };
  const kolor = kolorNeuroshimy();
  const fuksy = fuksyStartowe(kolor);
  if (!bezPytania) {
    const ok = await potwierdzWOknie(app, {
      tytul: `Zatwierdź tworzenie — ${actor.name}`, ikona: "fa-solid fa-flag-checkered",
      tresc: `<p>Postać dostanie <strong>${fuksy}</strong> ${fuksy === 1 ? "Fuksa" : "Fuksów"} na start, limit Cech wróci do 20, a kroki
        tworzenia się zamkną (MG może to cofnąć).</p>${wym.spelnia ? "" : `<p><strong>${esc(wym.opis)}</strong> — jako MG zatwierdzasz mimo to.</p>`}`,
      tak: "Zatwierdź", nie: "Jeszcze nie"
    });
    if (!ok) return { ok: false, blad: null };
  }
  for (let i = 0; i < fuksy; i++) await przyznajFuksa(actor, "start");
  const nowy = { ...oznaczZrobiony(stan, "podsumowanie", faktyPostaci(actor)), zakonczono: true, zatwierdzono: new Date().toISOString() };
  const limit = Object.fromEntries(CECHY.map(c => [`system.abilities.${c}.max`, null]));
  await actor.update({ ...limit, [`flags.${MODULE_ID}.${FLAG_TWORZENIE}`]: nowy });
  const doKogo = game.users.filter(u => u.isGM || actor.testUserPermission(u, "OWNER")).map(u => u.id);
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    whisper: doKogo,
    content: `<p><i class="fa-solid fa-flag-checkered"></i> <strong>${esc(actor.name)}</strong> — tworzenie zatwierdzone:
      ${esc(CLASSES[klasa]?.label ?? "—")}, ${CECHY.map(c => `${SKROTY_CECH[c]} ${actor.system._source.abilities?.[c]?.value ?? "?"}`).join(" · ")}.
      Fuks na start: ${fuksy}.${(stan.poziomDocelowy ?? 1) > 1 ? ` Start na ${stan.poziomDocelowy}. poziomie — awanse w oknie.` : ""}</p>
      ${stan.sprzet?.korekta ? `<p data-neuro-tw-korekta-szept><strong>Korekta budżetu sprzętu: ${esc(znakGb(stan.sprzet.korekta))}</strong> (budżet ${esc(fmtGb(stan.sprzet.budzet))}).</p>` : ""}
      ${button("Cofnij zatwierdzenie (MG)", { icon: "fa-solid fa-rotate-left", attrs: { [ATR_COFNIJ]: true } })}`,
    flags: { [MODULE_ID]: { [KARTA_ZATWIERDZENIA]: { actorUuid: actor.uuid } } }
  });
  return { ok: true, blad: null };
}

/** MG: cofnięcie zatwierdzenia — limit 18 i kroki wracają; Fuks zostaje. */
export async function cofnijZatwierdzenie(actor) {
  const stan = stanTworzenia(actor);
  if (!stan?.zakonczono || !game.user.isGM) return false;
  await zapiszStan(actor, { ...stan, zakonczono: false, zatwierdzono: null, zrobione: stan.zrobione.filter(z => z !== "podsumowanie"), krok: "podsumowanie" },
    zmianyLimitu(actor));
  return true;
}

/** Awans o jeden poziom w klasie startowej (start na wyższym poziomie, s. 59). */
async function _awansuj(app) {
  const actor = app.actor;
  const cls = actor.items.get(actor.system?.details?.originalClass) ?? actor.itemTypes.class[0];
  const AM = AdvancementManager();
  if (!cls || !AM || app.menedzer) return;
  const manager = AM.forLevelChange(actor, cls.id, 1, app.opcjeMenedzera?.() ?? {});
  if (!manager?.steps?.length) {
    await cls.update({ "system.levels": (Number(cls.system.levels) || 0) + 1 });
    if (app.rendered) app.render();
    return;
  }
  await app._czekajNaMenedzera(manager, async () => {
    if (tworzenieGotowe(actor)) return app.doKarty?.();
    if (app.rendered) app.render();
  }, { krok: "podsumowanie", opis: "Awans" });
}

export const AKCJE_PODSUMOWANIA = Object.freeze({
  async zatwierdzTworzenie() {
    if (this.menedzer) return;
    const r = await zatwierdzTworzenie(this.actor, { app: this });
    if (!r.ok && r.blad) ui.notifications.warn(r.blad);
    if (r.ok && tworzenieGotowe(this.actor)) return this.doKarty();
    this.widok = "podsumowanie";
    this.render();
  },
  async cofnijZatwierdzenie() {
    const ok = await potwierdzWOknie(this, {
      tytul: `Cofnij zatwierdzenie — ${this.actor.name}`, ikona: "fa-solid fa-rotate-left",
      tresc: "<p>Limit Cech wróci do 18, a kroki tworzenia otworzą się znowu. Fuks na start zostaje — zdejmiesz go w oknie Fuksów.</p>",
      tak: "Cofnij zatwierdzenie", nie: "Zostaw", domyslnie: "nie"
    });
    if (!ok) return;
    await cofnijZatwierdzenie(this.actor);
    this.render();
  },
  async awansujStart() {
    await _awansuj(this);
  },
  async ustawUlubiona(_ev, target) {
    const item = this.actor.items.get(target.dataset.item);
    if (item) await wybierzUlubiona(this.actor, item, { pytaj: o => pytajWOknie(this, o) });
    this.render();
  },
  async ustawBiomy() {
    await openBiomePicker(this.actor, { pytaj: o => pytajWOknie(this, o) });
    this.render();
  },
  async ustawSpluwe() {
    await wybierzSpluwe(this.actor, { app: this });
    this.render();
  }
});

export const __testing = Object.freeze({ wpisyAwansu, onPreAdvancementComplete: _onPreAdvancementComplete, MARK_NIE_USTAWIONO, KARTA_ZATWIERDZENIA, ATR_COFNIJ });
