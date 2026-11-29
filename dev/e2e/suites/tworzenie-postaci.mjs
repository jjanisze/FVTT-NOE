/**
 * Suite — Tworzenie postaci (PLAN_tworzenie_postaci.md E7). GM and Gracz 1; every step in the player's own window.
 *
 *  - Spec: GM [Nowa postać] for Gracz 1 → the window opens on the player's client by socket. Class card → dnd5e's
 *    AdvancementManager, drawn inside the creation window (D31: frameless, in the step, never a second window);
 *    Cechy by the 27-point buy (INT 15 for the class); first Pochodzenie; a Sztuczka with a requirement the Spec meets;
 *    Sprzęt (B) with the class's toolkit pick and a rolled book; age 35 → phobia (D4); the phobia rolled and accepted
 *    (+1); [Zatwierdź] in the footer, confirmed in the window → Fuks, limit 20.
 *  - Brutal in Kolor Rdza: 50 gambli instead of a Sztuczka, kit (B) plus the 50 gb → leftover to ammunition (D5,
 *    prices ×2); the illness is obligatory — no refusal button (D3).
 *  - [Losowa postać] at level 4 from the GM tool, the player's dice fixed to ones: the autopilot stops only at Sprzęt —
 *    the start level's 400 gb are the player's to spend (RAW rolls nothing for them); the player turns them into
 *    ammunition and presses [Dalej losowo] → Podsumowanie; [Zatwierdź], then three level-ups in the same window.
 */

/* Functions below run in the browser (serialised): no closures over this file. */

/** GM: clean leftovers, Kolor off, return Gracz 1's id. */
async function przygotuj() {
  const MOD = "neuroshima-2026-overrides";
  const stare = game.actors.filter(a => /^Agent · .+ — tworzenie postaci$/.test(a.name)).map(a => a.id);
  if (stare.length) await Actor.implementation.deleteDocuments(stare);
  await game.settings.set(MOD, "kolorNeuroshimy", "brak");
  return { gracz: game.users.getName("Gracz 1")?.id ?? null, kolor: game.settings.get(MOD, "kolorNeuroshimy") };
}

/** GM: Kolor Neuroshimy of the world. */
async function kolor({ k }) {
  await game.settings.set("neuroshima-2026-overrides", "kolorNeuroshimy", k);
  return game.settings.get("neuroshima-2026-overrides", "kolorNeuroshimy");
}

/** GM: the [Nowa postać] tool's function (the dialog is a thin form over it). */
async function nowa({ nazwa, gracz, poziom = 1, losowa = false }) {
  const a = await game.neuroshima.tworzenie.utworz({ nazwa, userId: gracz, poziom, losowa });
  return { id: a?.id ?? null, owner: a?.testUserPermission(game.users.get(gracz), "OWNER") ?? false };
}

/** Player: start a walker for every AdvancementManager the window opens (first options, average PW). */
async function startGracz() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const otwarte = () => [...foundry.applications.instances.values()].filter(x => x.constructor.name === "AdvancementManager" && x.rendered);
  const g = { kroki: [], dziala: true, poza: [] };
  g.petla = (async () => {
    while (g.dziala) {
      const mgr = otwarte()[0];
      const flow = mgr?.step?.flow;
      if (!flow || !(flow.element?.isConnected || flow.form?.isConnected)) { await sleep(120); continue; }
      await sleep(250);
      const typ = flow.advancement?.constructor?.name ?? "?";
      const el = mgr.element;
      g.kroki.push(`${typ.replace("Advancement", "")}:${flow.title ?? ""}`);
      // D31: a manager the creation window starts is drawn inside it — record any that is not.
      if (mgr.hasFrame || !el.closest(".neuro-tworzenie")) g.poza.push(`${typ}:${mgr.hasFrame ? "frame" : "outside"}`);
      if (typ === "TraitAdvancement") {
        for (let k = 0; k < 12; k++) {
          const sel = mgr.element.querySelector('select[name="added"]');
          const opcje = sel ? [...sel.options].filter(o => o.value && !o.disabled) : [];
          if (!opcje.length) break;
          sel.value = opcje[0].value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          await sleep(250);
        }
      } else if (typ === "ItemChoiceAdvancement") {
        const ile = flow.advancement.configuration.choices?.[flow.level]?.count ?? 1;
        let n = [...el.querySelectorAll("[data-uuid] dnd5e-checkbox")].filter(b => b.checked).length;
        for (const box of el.querySelectorAll("[data-uuid] dnd5e-checkbox")) {
          if (n >= ile) break;
          if (box.checked || box.disabled) continue;
          box.checked = true;
          box.dispatchEvent(new Event("change", { bubbles: true }));
          n++;
          await sleep(200);
        }
      } else if (typ === "AbilityScoreImprovementAdvancement") {
        let punkty = flow.advancement.configuration.points ?? 0;
        for (const li of el.querySelectorAll("li[data-score]")) {
          if (punkty <= 0) break;
          const plus = li.querySelector('button[data-action="increase"]');
          if (plus && !plus.disabled) { plus.click(); punkty--; await sleep(250); }
        }
      } else if (typ === "HitPointsAdvancement") {
        const sr = el.querySelector('dnd5e-checkbox[name="useAverage"]');
        if (sr && !sr.checked) { sr.checked = true; sr.dispatchEvent(new Event("change", { bubbles: true })); await sleep(250); }
      } else if (typ === "SubclassAdvancement") {
        // Profesja na 3. poziomie: pierwsza z paczki `profesje` dla tej klasy (jak `dev/poligon/lib/advancement.mjs`).
        const klasa = flow.item ?? flow.advancement.item;
        const index = await game.packs.get("neuroshima-2026-overrides.profesje").getIndex({ fields: ["system.classIdentifier"] });
        const hit = index.find(e => e.system?.classIdentifier === klasa?.system?.identifier);
        if (hit) { await flow.advancement.apply(flow.level, { uuid: hit.uuid }); await flow.render(); await sleep(300); }
      }
      for (let k = 0; k < 10 && typ === "ScaleValueAdvancement"; k++) {
        const box = el.querySelector("[data-neuro-biom-wybor] input[type=checkbox]:not(:checked):not(:disabled)");
        if (!box) break;
        box.click();
        await sleep(100);
      }
      (el.querySelector('button[data-action="complete"]') ?? el.querySelector('button[data-action="next"]'))?.click();
      for (let i = 0; i < 100 && mgr.rendered && mgr.step?.flow === flow; i++) {
        const ask = [...foundry.applications.instances.values()].find(a => a.constructor.name === "DialogV2" && a.rendered && a.title === "Niedokończony wybór");
        if (ask && !ask.__tw) { ask.__tw = true; ask.element.querySelector("button[data-action=yes]")?.click(); }
        document.querySelector('[data-neuro-tw-pytanie="Niedokończony wybór"] [data-neuro-tw-odpowiedz="tak"]')?.click();
        await sleep(120);
      }
    }
  })();
  window.__twGracz = g;
  return true;
}

/** Player: stop the walker; the steps it saw and the managers drawn outside the creation window (D31: none). */
async function stopGracz() {
  const g = window.__twGracz;
  if (!g) return { kroki: [], poza: [] };
  g.dziala = false;
  await g.petla;
  delete window.__twGracz;
  return { kroki: g.kroki, poza: g.poza };
}

/** Player: the window of a character (opened by the GM's socket), on a given step. */
async function okno({ nazwa, krok = null }) {
  const a = await __e2e.until(() => game.actors.getName(nazwa), { message: `${nazwa} visible` });
  const app = await __e2e.until(() => game.neuroshima.tworzenie.okno(a)?.rendered && game.neuroshima.tworzenie.okno(a), { message: "the creation window", timeoutMs: 15_000 });
  if (krok) {
    app.widok = krok;
    await app.render();
  }
  return { tytul: app.title, kroki: game.neuroshima.tworzenie.kroki(a).map(k => `${k.id}${k.zrobiony ? "✓" : k.biezacy ? "•" : ""}`) };
}

/** Player: click an action in the creation window (optionally with a data attribute), wait for a condition. */
async function klik({ nazwa, akcja, attr = null, czekaj = null }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  const sel = `[data-action="${akcja}"]${attr ? `[${attr}]` : ""}`;
  const b = await __e2e.until(() => { const x = app.element?.querySelector(sel); return x && !x.disabled && x; }, { message: sel, timeoutMs: 15_000 });
  b.click();
  if (czekaj) await __e2e.until(() => game.neuroshima.tworzenie.kroki(a).find(k => k.id === czekaj)?.zrobiony, { message: `step ${czekaj} done`, timeoutMs: 60_000 });
  await __e2e.quiet({ idleMs: 400 });
  return game.neuroshima.tworzenie.kroki(a).filter(k => k.zrobiony).map(k => k.id);
}

/** Player: Cechy by the 27-point buy — click + until each value; save. */
async function cechyZakup({ nazwa, cel }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "cechy";
  await app.render();
  (await __e2e.until(() => app.element.querySelector('[data-action="sposobCech"][data-sposob="zakup"]'), { message: "[Zakup]" })).click();
  await __e2e.sleep(200);
  for (const [c, v] of Object.entries(cel)) {
    for (let i = 8; i < v; i++) {
      const plus = await __e2e.until(() => app.element.querySelector(`[data-action="zakupCechy"][data-cecha="${c}"][data-krok="1"]:not([disabled])`), { message: `${c} +1` });
      plus.click();
      await __e2e.sleep(120);
    }
  }
  const licznik = app.element.querySelector(".neuro-tw-cechy__punkty, [data-neuro-tw-punkty]")?.textContent?.trim() ?? null;
  (await __e2e.until(() => app.element.querySelector('[data-action="zapiszCechy"]:not([disabled])'), { message: "[Zapisz]" })).click();
  await __e2e.until(() => game.neuroshima.tworzenie.kroki(a).find(k => k.id === "cechy")?.zrobiony, { message: "Cechy saved" });
  return { licznik, baza: game.neuroshima.tworzenie.stan(a)?.baza, metoda: game.neuroshima.tworzenie.stan(a)?.metodaCech };
}

/** Player: a Sztuczka with a requirement the character meets (not the quick one) — its id. */
async function sztuczkaZWymaganiem({ nazwa }) {
  const MOD = "neuroshima-2026-overrides";
  const a = game.actors.getName(nazwa);
  const { SZTUCZKI } = await import(`/modules/${MOD}/scripts/config/sztuczki-data.mjs`);
  const { ocenSztuczke } = await import(`/modules/${MOD}/scripts/actors/wymagania-postaci.mjs`);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "sztuczka";
  await app.render();
  await __e2e.until(() => app.element.querySelector('[data-action="wybierzSztuczke"]'), { message: "the Sztuczka list" });
  const id = Object.keys(SZTUCZKI).find(k => k !== "cwiczenieCzyniMistrza" && String(SZTUCZKI[k].req ?? "").trim()
    && ocenSztuczke(a, k)?.spelnia && app.element.querySelector(`[data-action="wybierzSztuczke"][data-sztuczka="${k}"]:not([disabled])`));
  return { id, req: id ? SZTUCZKI[id].req : null };
}

/** Player: Sprzęt (B) — the class's picks (first option), books rolled, optional calibre for the leftover; take it. */
async function sprzetB({ nazwa, kaliber = false }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "sprzet";
  await app.render();
  (await __e2e.until(() => app.element.querySelector('[data-action="opcjaSprzetu"][data-opcja="B"]'), { message: "(B)" })).click();
  await __e2e.until(() => app.element.querySelector("[data-neuro-tw-opcja-b]"), { message: "(B) drawn" });
  for (const sel of app.element.querySelectorAll("select[data-neuro-tw-wybor]")) {
    const opt = [...sel.options].find(o => o.value);
    if (!opt) continue;
    const s = app.element.querySelector(`select[data-neuro-tw-wybor="${sel.dataset.neuroTwWybor}"]`);
    s.value = opt.value;
    s.dispatchEvent(new Event("change", { bubbles: true }));
    await __e2e.sleep(300);
  }
  for (let i = 0; i < 4; i++) {
    const k = app.element.querySelector(`[data-action="losujKsiazke"][data-nr="${i}"]`);
    if (!k) break;
    k.click();
    await __e2e.sleep(500);
  }
  let reszta = null;
  if (kaliber) {
    const sel = await __e2e.until(() => app.element.querySelector("select[data-neuro-tw-kaliber]"), { message: "the leftover → ammunition" });
    const opt = [...sel.options].find(o => o.value);
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    await __e2e.sleep(400);
    reszta = opt.textContent.trim();
  }
  (await __e2e.until(() => app.element.querySelector('[data-action="wezSprzet"]:not([disabled])'), { message: "[Weź sprzęt]" })).click();
  await __e2e.until(() => game.neuroshima.tworzenie.kroki(a).find(k => k.id === "sprzet")?.zrobiony, { message: "Sprzęt taken", timeoutMs: 30_000 });
  const stan = game.neuroshima.tworzenie.stan(a);
  return { opcja: stan.sprzet?.opcja, wybory: stan.sprzet?.wybory, ksiazki: stan.sprzet?.ksiazki, reszta: stan.sprzet?.reszta, kaliberTekst: reszta,
    plecak: game.neuroshima.lalka.wornBackpack(a)?.name ?? null };
}

/** Player: Wygląd — roll the build, type the age, D4 pick when asked; save. */
async function wyglad({ nazwa, wiek, wybor = null }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "wyglad";
  await app.render();
  (await __e2e.until(() => app.element.querySelector('[data-action="losujWyglad"][data-co="wszystko"]'), { message: "[Losuj wszystko]" })).click();
  await __e2e.until(() => app.element.querySelector('[data-neuro-tw-wyglad="wzrost"]')?.value, { message: "build rolled", timeoutMs: 15_000 });
  const pole = app.element.querySelector('[data-neuro-tw-wyglad="wiek"]');
  pole.value = String(wiek);
  pole.dispatchEvent(new Event("input", { bubbles: true }));
  pole.dispatchEvent(new Event("change", { bubbles: true }));
  await __e2e.sleep(400);
  const obowiazki = app.element.querySelector("[data-neuro-tw-obowiazki]")?.innerText?.trim() ?? null;
  if (wybor) {
    const r = await __e2e.until(() => app.element.querySelector(`input[data-neuro-tw-wyglad="wybor"][value="${wybor}"]`), { message: "the D4 pick" });
    r.checked = true;
    r.dispatchEvent(new Event("change", { bubbles: true }));
    await __e2e.sleep(400);
  }
  (await __e2e.until(() => app.element.querySelector('[data-action="zapiszWyglad"]:not([disabled])'), { message: "[Zapisz i dalej]" })).click();
  await __e2e.until(() => game.neuroshima.tworzenie.kroki(a).find(k => k.id === "wyglad")?.zrobiony, { message: "Wygląd saved" });
  return { obowiazki, wyglad: game.neuroshima.tworzenie.stan(a)?.wyglad };
}

/** Player: Choroba i fobia — roll the obligatory kind, accept the first with a Cecha; [Dalej]. */
async function choroba({ nazwa, rodzaj, cecha }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "choroba";
  await app.render();
  (await __e2e.until(() => app.element.querySelector(`[data-action="losujChorobe"][data-rodzaj="${rodzaj}"]`), { message: `roll ${rodzaj}` })).click();
  await __e2e.until(() => app.element.querySelector(`[data-neuro-tw-opcja="${rodzaj}"]`), { message: "the pair" });
  const odmowa = !!app.element.querySelector(`[data-action="odmowChoroby"][data-rodzaj="${rodzaj}"]`);
  const sel = app.element.querySelector(`select[data-neuro-tw-choroba="${rodzaj}"][data-pole="cecha"]`);
  sel.value = cecha;
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  await __e2e.sleep(400);
  (await __e2e.until(() => app.element.querySelector(`[data-action="przyjmijChorobe"][data-rodzaj="${rodzaj}"]:not([disabled])`), { message: "[Przyjmij]" })).click();
  await __e2e.until(() => app.element.querySelector(`[data-neuro-tw-przyjeta="${rodzaj}"]`), { message: "accepted" });
  (await __e2e.until(() => app.element.querySelector('[data-action="dalejChoroba"]:not([disabled])'), { message: "[Dalej]" })).click();
  await __e2e.until(() => game.neuroshima.tworzenie.kroki(a).find(k => k.id === "choroba")?.zrobiony, { message: "step 7 done" });
  const s = game.neuroshima.tworzenie.stan(a)?.[rodzaj];
  const wpisy = (a.getFlag("neuroshima-2026-overrides", rodzaj === "choroba" ? "choroby" : "fobie") ?? []).length;
  return { odmowa, wybor: s?.wybor, cecha: s?.cecha, wpisy, lek: s?.lek ?? null, dawki: s?.itemId ? a.items.get(s.itemId)?.system?.quantity : null };
}

/** Player: [Zatwierdź tworzenie] in the window's footer and its confirmation — in the window, not a dialog (D31). */
async function zatwierdz({ nazwa }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "podsumowanie";
  await app.render();
  (await __e2e.until(() => app.element.querySelector('.neuro-tw__stopka [data-action="zatwierdzTworzenie"]:not([disabled])'), { message: "[Zatwierdź] in the footer" })).click();
  const tak = await __e2e.until(() => app.element.querySelector('[data-neuro-tw-pytanie^="Zatwierdź tworzenie"] [data-neuro-tw-odpowiedz="tak"]'), { message: "the confirmation in the window" });
  const dialogi = [...foundry.applications.instances.values()].filter(x => x.rendered && x.constructor.name === "DialogV2").length;
  tak.click();
  await __e2e.until(() => game.neuroshima.tworzenie.stan(a)?.zakonczono, { message: "approved" });
  return {
    dialogi,
    fuksy: Number(a.getFlag("neuroshima-2026-overrides", "fuksy")?.length ?? a.getFlag("neuroshima-2026-overrides", "fuksy") ?? 0),
    max: Object.values(a.system._source.abilities).map(x => x.max ?? null),
    cechy: Object.fromEntries(Object.entries(a.system.abilities).map(([k, v]) => [k, v.value]))
  };
}

/** Player: dice fixed (`u` = randomUniform) or back to Foundry's. */
async function kosci({ u = null }) {
  if (u === null) {
    if (window.__twKosci) CONFIG.Dice.randomUniform = window.__twKosci;
    delete window.__twKosci;
    return "random";
  }
  window.__twKosci ??= CONFIG.Dice.randomUniform;
  CONFIG.Dice.randomUniform = () => u;
  return u;
}

/** Player: wait for the random character's autopilot to reach Podsumowanie (or stop). */
async function czekajLosowa({ nazwa }) {
  const a = await __e2e.until(() => game.actors.getName(nazwa), { message: `${nazwa} visible` });
  const app = await __e2e.until(() => game.neuroshima.tworzenie.okno(a), { message: "the window", timeoutMs: 15_000 });
  await __e2e.until(() => !app.losowa && game.neuroshima.tworzenie.kroki(a).filter(k => k.id !== "podsumowanie").every(k => k.zrobiony) || app.losowaPowod,
    { message: "the autopilot to finish", timeoutMs: 120_000 });
  return { powod: app.losowaPowod ?? null, zrobione: game.neuroshima.tworzenie.kroki(a).filter(k => k.zrobiony).map(k => k.id),
    klasa: a.itemTypes.class[0]?.system?.identifier ?? null, poziomDocelowy: game.neuroshima.tworzenie.stan(a)?.poziomDocelowy };
}

/** Player: the autopilot's Sprzęt stop — leftover budget → the first calibre, then [Dalej losowo]. */
async function resztaIDalej({ nazwa }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "sprzet";
  await app.render();
  const sel = await __e2e.until(() => app.element.querySelector("select[data-neuro-tw-kaliber]"), { message: "the leftover → ammunition" });
  const opt = [...sel.options].find(o => o.value);
  sel.value = opt.value;
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  await __e2e.sleep(400);
  (await __e2e.until(() => app.element.querySelector('[data-neuro-tw-losowa]:not([disabled])'), { message: "[Dalej losowo]" })).click();
  await __e2e.sleep(300);
  return opt.textContent.trim();
}

/**
 * Player: [Awansuj na poziom k] until the start level (the walker drives each manager). After the last one the window
 * closes by itself and shows the sheet, unless a choice for later is still empty (GM 2026-11-29) — never re-render it then.
 */
async function awanse({ nazwa }) {
  const a = game.actors.getName(nazwa);
  const app = game.neuroshima.tworzenie.okno(a);
  app.widok = "podsumowanie";
  await app.render();
  const poziom = () => a.itemTypes.class.reduce((n, c) => n + (Number(c.system.levels) || 0), 0);
  const osiagniety = () => !app.rendered || !!app.element?.querySelector("[data-neuro-tw-poziom-ok]");
  for (let i = 0; i < 6 && !osiagniety(); i++) {
    const przed = poziom();
    const b = await __e2e.until(() => !app.rendered || app.element.querySelector('[data-action="awansujStart"]:not([disabled])') || app.element.querySelector("[data-neuro-tw-poziom-ok]"), { message: "[Awansuj]", timeoutMs: 20_000 });
    if (b?.dataset?.action !== "awansujStart") break;
    b.click();
    await __e2e.until(() => poziom() > przed && !app.menedzer, { message: `level ${przed + 1}`, timeoutMs: 60_000 });
    await __e2e.sleep(400);
    if (app.rendered) await app.render();
  }
  const ks = game.neuroshima.tworzenie.stan(a)?.ksiega ?? [];
  return {
    poziom: poziom(), zamkniete: !app.rendered, karta: !!a.sheet?.rendered,
    pw: [a.system.attributes.hp.value, a.system.attributes.hp.max],
    ok: app.rendered ? !!app.element.querySelector("[data-neuro-tw-poziom-ok]") : !!a.sheet?.rendered,
    awans: ks.filter(w => w.zrodlo === "awans").length
  };
}

export default {
  name: "tworzenie-postaci",
  clients: ["gm", "Gracz 1"],

  async run(t) {
    const p1 = t.client("Gracz 1");
    await t.waitFor(p1, () => Boolean(ui.chat?.element), { message: "the player's client" });
    const { gracz } = await t.gm.eval(przygotuj);
    t.assert(gracz, "Gracz 1 exists", { gracz });
    await p1.eval(startGracz);

    const SPEC = "Agent · Spec — tworzenie postaci";
    await t.step("GM [Nowa postać] → Spec for Gracz 1: the window opens on the player's client", async () => {
      const r = await t.gm.eval(nowa, { nazwa: SPEC, gracz });
      t.equal(r.owner, true, "owned by Gracz 1");
      const o = await p1.eval(okno, { nazwa: SPEC });
      t.equal(o.kroki.join(","), "klasa•,cechy,pochodzenie,sztuczka,sprzet,wyglad,choroba,podsumowanie", "eight steps, Klasa current");
    });

    await t.step("Spec: class card → AdvancementManager → step 1 done", async () => {
      const z = await p1.eval(klik, { nazwa: SPEC, akcja: "wybierzKlase", attr: 'data-klasa="spec"', czekaj: "klasa" });
      t.assert(z.includes("klasa"), "Klasa done", z);
    });

    await t.step("Spec: Cechy — 27-point buy, INT 15 meets the class", async () => {
      const r = await p1.eval(cechyZakup, { nazwa: SPEC, cel: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 } });
      t.equal(r.metoda, "zakup", "method");
      t.equal(JSON.stringify(r.baza), JSON.stringify({ str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 }), "base");
    });

    await t.step("Spec: Pochodzenie — first card, manager, [Dalej]", async () => {
      await p1.eval(okno, { nazwa: SPEC, krok: "pochodzenie" });
      await p1.eval(klik, { nazwa: SPEC, akcja: "wybierzPochodzenie" });
      const z = await p1.eval(klik, { nazwa: SPEC, akcja: "dalejPochodzenie", czekaj: "pochodzenie" });
      t.assert(z.includes("pochodzenie"), "Pochodzenie done", z);
    });

    await t.step("Spec: a Sztuczka with a requirement the Spec meets — through the manager", async () => {
      const s = await p1.eval(sztuczkaZWymaganiem, { nazwa: SPEC });
      t.assert(s.id, "a Sztuczka with a met requirement exists", s);
      const z = await p1.eval(klik, { nazwa: SPEC, akcja: "wybierzSztuczke", attr: `data-sztuczka="${s.id}"`, czekaj: "sztuczka" });
      t.assert(z.includes("sztuczka"), "Sztuczka done", { s, z });
    });

    await t.step("Spec: Sprzęt (B) — toolkit pick, two books k100, backpack on Plecy", async () => {
      const r = await p1.eval(sprzetB, { nazwa: SPEC });
      t.equal(r.opcja, "B", "option");
      t.assert(Object.values(r.wybory ?? {}).every(Boolean), "class pick made", r);
      t.assert((r.ksiazki ?? []).every(k => String(k).trim()), "books titled", r);
      t.assert(r.plecak, "backpack on Plecy (E4b)", r);
    });

    await t.step("Spec: age 35 → phobia (D4) — obligatory in step 7", async () => {
      const r = await p1.eval(wyglad, { nazwa: SPEC, wiek: 35, wybor: "fobia" });
      t.equal(r.wyglad?.wiek, 35, "age");
      t.equal(r.wyglad?.wybor, "fobia", "D4 pick");
    });

    await t.step("Spec: phobia rolled and accepted (+1 WIS), no refusal; [Dalej]", async () => {
      const r = await p1.eval(choroba, { nazwa: SPEC, rodzaj: "fobia", cecha: "wis" });
      t.equal(r.odmowa, false, "no refusal for an obligatory phobia (D3)");
      t.assert(r.wybor, "a phobia taken", r);
      t.equal(r.wpisy, 1, "health tab entry");
    });

    await t.step("Spec: [Zatwierdź] — limit 20, Fuks", async () => {
      const r = await p1.eval(zatwierdz, { nazwa: SPEC });
      t.equal(r.dialogi, 0, "confirmation in the window, no dialog (D31)");
      t.assert(r.max.every(m => m === null), "limit back to 20", r);
      t.assert(r.cechy.int >= 15, "INT at least the bought 15", r);
      await t.screenshot("Gracz 1", "Spec — zatwierdzony");
    });

    const BRUTAL = "Agent · Brutal — tworzenie postaci";
    await t.step("Kolor Rdza; GM [Nowa postać] → Brutal", async () => {
      t.equal(await t.gm.eval(kolor, { k: "rdza" }), "rdza", "Kolor");
      await t.gm.eval(nowa, { nazwa: BRUTAL, gracz });
      await p1.eval(okno, { nazwa: BRUTAL });
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "wybierzKlase", attr: 'data-klasa="brutal"', czekaj: "klasa" });
      await p1.eval(okno, { nazwa: BRUTAL, krok: "cechy" });
      // Szablon A pod klasę to Gotowe wartości według klas (s. 49) — osobnej zakładki „Gotowe” nie ma (D32).
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "zestawCech", attr: 'data-zestaw="A"' });
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "zapiszCechy", czekaj: "cechy" });
      await p1.eval(okno, { nazwa: BRUTAL, krok: "pochodzenie" });
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "wybierzPochodzenie" });
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "dalejPochodzenie", czekaj: "pochodzenie" });
    });

    await t.step("Brutal: 50 gambli instead of a Sztuczka; (B) + 50 gb → leftover to ammunition (Rdza ×2)", async () => {
      await p1.eval(okno, { nazwa: BRUTAL, krok: "sztuczka" });
      await p1.eval(klik, { nazwa: BRUTAL, akcja: "bioreGamble", czekaj: "sztuczka" });
      const r = await p1.eval(sprzetB, { nazwa: BRUTAL, kaliber: true });
      t.equal(r.opcja, "B", "option");
      t.assert(r.reszta?.sztuk > 0, "leftover became rounds", r);
    });

    await t.step("Brutal: Rdza → illness obligatory, no refusal; medicine 3 doses", async () => {
      const w = await p1.eval(wyglad, { nazwa: BRUTAL, wiek: 20 });
      t.assert(/choroba/i.test(w.obowiazki ?? ""), "Wygląd says: illness (Kolor)", w);
      const r = await p1.eval(choroba, { nazwa: BRUTAL, rodzaj: "choroba", cecha: "con" });
      t.equal(r.odmowa, false, "no refusal (D3)");
      t.equal(r.wpisy, 1, "health entry");
      t.equal(r.dawki, 3, "3 doses of the medicine");
      const z = await p1.eval(zatwierdz, { nazwa: BRUTAL });
      t.assert(z.max.every(m => m === null), "approved", z);
    });

    const LOSOWA = "Agent · Losowa — tworzenie postaci";
    await t.step("[Losowa postać] at level 4 from the GM tool (dice fixed): one stop — the budget; [Dalej losowo] → Podsumowanie", async () => {
      t.equal(await t.gm.eval(kolor, { k: "brak" }), "brak", "Kolor off");
      await p1.eval(kosci, { u: 0.99 });
      await t.gm.eval(nowa, { nazwa: LOSOWA, gracz, poziom: 4, losowa: true });
      const stop = await p1.eval(czekajLosowa, { nazwa: LOSOWA });
      t.assert(/do wydania zostaje 400 gb/.test(stop.powod ?? ""), "stops at Sprzęt for the 400 gb", stop);
      t.equal(stop.zrobione.join(","), "klasa,cechy,pochodzenie,sztuczka", "steps 1–4 before the stop");
      const kal = await p1.eval(resztaIDalej, { nazwa: LOSOWA });
      t.log(`leftover → ${kal}`);
      const r = await p1.eval(czekajLosowa, { nazwa: LOSOWA });
      await p1.eval(kosci, {});
      t.equal(r.powod, null, "no further stop", r);
      t.equal(r.klasa, "brutal", "k6 = 1 → Brutal");
      t.equal(r.zrobione.length, 7, "steps 1–7", r);
      t.equal(r.poziomDocelowy, 4, "start level");
    });

    await t.step("Random character: [Zatwierdź], then levels 2–4 in the same window", async () => {
      await p1.eval(zatwierdz, { nazwa: LOSOWA });
      const r = await p1.eval(awanse, { nazwa: LOSOWA });
      t.equal(r.poziom, 4, "level 4");
      t.equal(r.ok, true, "level reached: the window closed onto the sheet, or „4. poziom osiągnięty” with a choice left", r);
      t.equal(r.pw[0], r.pw[1], "full PW at the start (was 34/36: class picked at KON 10, GM 2026-11-29)", r);
      await t.screenshot("Gracz 1", "Losowa — poziom 4");
    });

    await t.step("D31: every advancement step drawn inside the creation window", async () => {
      const g = await p1.eval(stopGracz);
      t.log(`manager steps walked: ${g.kroki.length}`);
      t.assert(g.kroki.length > 0, "the walker saw manager steps", g);
      t.equal(g.poza.length, 0, "no manager in a window of its own", g.poza);
    });
  }
};
