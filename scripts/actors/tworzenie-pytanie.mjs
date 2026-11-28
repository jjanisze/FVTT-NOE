/**
 * Neuroshima 5e — pytania w oknie „Tworzenie postaci” (PLAN_tworzenie_postaci.md D31).
 *
 * Tworzenie postaci to jedno okno od początku do końca: potwierdzenia („Zmień klasę?”, „Zatwierdzić?”), wybory na
 * później (Ulubiona broń, Mój biom, Wychuchana spluwa) i „Niedokończony wybór” z okna awansu pojawiają się jako karta
 * nad treścią okna, nie jako osobne okno dialogu. Karta zasłania szynę kroków i treść (jedno pytanie naraz), Esc
 * odpowiada „bez odpowiedzi”. Bez narysowanego okna (wywołanie z API, okno zamknięte) — zwykły `DialogV2`.
 *
 * Karta żyje poza drzewem, które okno przerysowuje: `wstawPytanie` wkłada ją z powrotem po każdym `_replaceHTML`.
 */

import { esc, button } from "../ui/noe.mjs";

/** Otwarte pytanie okna: `{ el, zakoncz }`. */
const _pytania = new WeakMap();

const _wOknie = app => !!(app?.rendered && app.element?.isConnected && app.element.querySelector(".window-content"));

/**
 * Pytanie w oknie tworzenia.
 * @param {object} app  okno tworzenia (`rendered`, `element`); bez okna — `DialogV2.wait`
 * @param {object} o
 * @param {string} o.tytul
 * @param {string} o.tresc  HTML (może mieć pola — odczyta je `wynik` przycisku)
 * @param {string} [o.ikona]  klasa Font Awesome
 * @param {{id: string, label: string, icon?: string, variant?: string, domyslny?: boolean,
 *   wynik?: (el: HTMLElement) => any}[]} o.przyciski
 * @param {(el: HTMLElement) => void} [o.render]  po wstawieniu karty (podpięcie pól)
 * @returns {Promise<any>} `wynik(el)` klikniętego przycisku albo jego `id`; `null` — bez odpowiedzi (Esc, zamknięcie)
 */
export function pytajWOknie(app, { tytul, tresc, ikona = null, przyciski, render = null }) {
  if (!_wOknie(app)) {
    return foundry.applications.api.DialogV2.wait({
      classes: ["noe"],
      window: { title: tytul, ...(ikona ? { icon: ikona } : {}) },
      content: tresc,
      buttons: przyciski.map(p => ({
        action: p.id, label: p.label, icon: p.icon, default: !!p.domyslny,
        ...(p.wynik ? { callback: (_ev, _btn, dialog) => p.wynik(dialog.element) } : {})
      })),
      ...(render ? { render: (_ev, dialog) => render(dialog.element) } : {}),
      rejectClose: false
    }).then(w => w ?? null);
  }
  _pytania.get(app)?.zakoncz(null);
  return new Promise(resolve => {
    const el = document.createElement("div");
    el.className = "neuro-tw__pytanie";
    el.dataset.neuroTwPytanie = tytul;
    const idTytulu = `${app.id}-pytanie`;
    el.innerHTML = `<div class="neuro-tw__pytanie-karta" role="alertdialog" aria-modal="true" aria-labelledby="${idTytulu}">
        <h3 class="noe-section" id="${idTytulu}"><span class="noe-section__title">${ikona ? `<i class="${esc(ikona)}" inert></i> ` : ""}${esc(tytul)}</span></h3>
        <div class="neuro-tw__pytanie-tresc">${tresc}</div>
        <div class="neuro-tw__pasek neuro-tw__pytanie-przyciski">${przyciski.map(p => button(p.label, {
          variant: p.variant ?? (p.domyslny ? "primary" : null), icon: p.icon,
          attrs: { "data-neuro-tw-odpowiedz": p.id, ...(p.domyslny ? { "data-domyslny": true } : {}) }
        })).join("")}</div>
      </div>`;
    const zakoncz = wartosc => {
      if (_pytania.get(app)?.el !== el) return;
      _pytania.delete(app);
      el.remove();
      resolve(wartosc);
    };
    el.addEventListener("click", ev => {
      const b = ev.target.closest("[data-neuro-tw-odpowiedz]");
      if (!b) return;
      ev.preventDefault();
      ev.stopPropagation();
      const p = przyciski.find(x => x.id === b.dataset.neuroTwOdpowiedz);
      zakoncz(p?.wynik ? p.wynik(el) : (p?.id ?? null));
    });
    el.addEventListener("keydown", ev => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        zakoncz(null);
      } else if (ev.key === "Enter" && !ev.target.closest("button, textarea")) {
        ev.preventDefault();
        ev.stopPropagation();
        el.querySelector("[data-domyslny]")?.click();
      }
    });
    _pytania.set(app, { el, zakoncz });
    wstawPytanie(app);
    render?.(el);
    (el.querySelector("[data-domyslny]") ?? el.querySelector("button"))?.focus();
  });
}

/**
 * Tak/nie w oknie tworzenia.
 * @param {object} app
 * @param {{tytul: string, tresc: string, ikona?: string, tak?: string, nie?: string, domyslnie?: "tak"|"nie",
 *   wariant?: string}} o  `wariant` przycisku „tak” (np. `danger`)
 * @returns {Promise<boolean>}
 */
export async function potwierdzWOknie(app, { tytul, tresc, ikona = null, tak = "Tak", nie = "Nie", domyslnie = "tak", wariant = null }) {
  // Bez okna — zwykłe `DialogV2.confirm` (przyciski `yes`/`no`, jak przed D31: okno awansu z karty, API).
  if (!_wOknie(app)) {
    return (await foundry.applications.api.DialogV2.confirm({
      classes: ["noe"],
      window: { title: tytul, ...(ikona ? { icon: ikona } : {}) },
      content: tresc,
      yes: { label: tak, default: domyslnie === "tak" },
      no: { label: nie, default: domyslnie === "nie" },
      rejectClose: false
    })) === true;
  }
  const w = await pytajWOknie(app, {
    tytul, tresc, ikona,
    przyciski: [
      { id: "tak", label: tak, icon: "fa-solid fa-check", domyslny: domyslnie === "tak", variant: wariant ?? (domyslnie === "tak" ? "primary" : null) },
      { id: "nie", label: nie, icon: "fa-solid fa-xmark", domyslny: domyslnie === "nie" }
    ]
  });
  return w === "tak";
}

/** Czy okno ma otwarte pytanie (np. tytuł do testów). */
export function pytanieOkna(app) {
  return _pytania.get(app)?.el ?? null;
}

/** Po przerysowaniu okna: karta wraca nad nową treść. */
export function wstawPytanie(app) {
  const p = _pytania.get(app);
  const content = app?.element?.querySelector(".window-content");
  if (!p || !content) return;
  if (p.el.parentElement !== content) content.append(p.el);
}

/** Zamknięcie okna: otwarte pytanie kończy się bez odpowiedzi. */
export function zamknijPytanie(app) {
  _pytania.get(app)?.zakoncz(null);
}
