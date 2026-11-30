/**
 * Suite — Poligon (PLAN_human_testing.md §7, H3): the rot guard of the GM's testing ground. In a
 * throwaway sandbox world (never the Poligon itself — `e2e` refuses that profile) it loads the Poligon's
 * code from `/agent-poligon/`, builds the whole Obsada through dnd5e's real advancement, checks the
 * persona ↔ ledger invariant (every automated Sztuczka, class/profession ability and Pochodzenie
 * ability sits on a persona), builds every station and resets one again to prove a reset leaves
 * nothing behind. A renamed item is a missing pick, a broken builder an error: either turns this red,
 * so a broken station is the agents' red run, not the GM's lost evening (§2 goal 6).
 *
 * Slow on purpose (~10 min): one Runtime.evaluate is capped at 120 s, so the Obsada goes in chunks and
 * every station is its own step.
 */

import { readLog } from "../../agent/lib/logs.mjs";

/* Functions below run in the browser (serialised): no closures over this file. */

async function laduj() {
  if (!game.poligon) {
    const st = await import("/agent-poligon/lib/state.mjs");
    if (!game.settings.settings.has("world.poligonStan")) st.registerStateSettings();
    game.poligon = await (await import("/agent-poligon/api.mjs")).createApi("sandbox");
  }
  // Stations seat five players (H-D10); e2e worlds come with three.
  const missing = ["Gracz 1", "Gracz 2", "Gracz 3", "Gracz 4", "Gracz 5"].filter(n => !game.users.getName(n));
  if (missing.length) await User.implementation.createDocuments(missing.map(name => ({ name, role: CONST.USER_ROLES.PLAYER })));
  const { poligonKind } = await import("/agent-poligon/lib/guard.mjs");
  return { kind: poligonKind(), stations: game.poligon.STATIONS.map(s => s.id), roster: game.poligon.obsada.ROSTER.map(p => p.id) };
}

async function obsada({ only }) {
  if (!game.poligon) {
    const st = await import("/agent-poligon/lib/state.mjs");
    if (!game.settings.settings.has("world.poligonStan")) st.registerStateSettings();
    game.poligon = await (await import("/agent-poligon/api.mjs")).createApi("sandbox");
  }
  return game.poligon.obsada.build({ only });
}

async function pokrycie() {
  return game.poligon.obsada.coverage();
}

async function stacja({ id }) {
  if (!game.poligon) {
    const st = await import("/agent-poligon/lib/state.mjs");
    if (!game.settings.settings.has("world.poligonStan")) st.registerStateSettings();
    game.poligon = await (await import("/agent-poligon/api.mjs")).createApi("sandbox");
  }
  const [r] = await game.poligon.stations.reset(id, { source: "e2e" });
  return { id: r.id, ok: r.ok, ms: r.ms, error: r.error, missing: r.missing };
}

function liczby() {
  const n = (c, f) => c.reduce((a, d) => a + f(d), 0);
  return {
    actors: game.actors.size, scenes: game.scenes.size, items: game.items.size, journal: game.journal.size,
    folders: game.folders.size, combats: game.combats.size, tokens: n(game.scenes, s => s.tokens.size),
    walls: n(game.scenes, s => s.walls.size), drawings: n(game.scenes, s => s.drawings.size), owned: n(game.actors, a => a.items.size)
  };
}

async function panel() {
  await game.poligon.stations.go("hangar");
  for (const a of foundry.applications.instances.values()) if (a.document && a.rendered) await a.close();
  const app = game.poligon.panel.open();
  // The panel keeps its tab for the page's life; the art suites before this one leave it on Karta prób.
  app.tab = "stanowiska";
  await app.render();
  return document.querySelectorAll("#poligon-panel .poligon-row").length;
}

/** Clicks every tab; one that never turns active or renders an error is reported. */
async function zakladki() {
  const root = document.querySelector("#poligon-panel");
  const ids = [...root.querySelectorAll("nav.poligon-tabs button")].map(b => b.dataset.tab);
  const failed = [];
  for (const id of [...ids.slice(1), ids[0]]) {
    root.querySelector(`nav.poligon-tabs button[data-tab="${id}"]`).click();
    const t = Date.now();
    while (root.querySelector("nav.poligon-tabs button.active")?.dataset.tab !== id && Date.now() - t < 5000) await new Promise(r => setTimeout(r, 100));
    const active = root.querySelector("nav.poligon-tabs button.active")?.dataset.tab;
    const err = root.querySelector(".poligon-tab > .poligon-bad")?.textContent;
    if (active !== id || err) failed.push(`${id}: ${err ?? `active is ${active}`}`);
  }
  return { ids, failed };
}

/**
 * The Uwaga form (Ctrl+Shift+U): the context carries the window stack, the front window's text and the page's last
 * errors, and the tab is shot BEFORE the form opens. `getDisplayMedia` asks for consent in a real Chrome, so a canvas
 * stream stands in (repainted — a static canvas never emits a frame). Everything it makes is deleted again.
 */
async function uwaga() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const real = navigator.mediaDevices.getDisplayMedia;
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 180;
  const g = canvas.getContext("2d");
  const repaint = setInterval(() => { g.fillStyle = `hsl(${Date.now() % 360} 60% 40%)`; g.fillRect(0, 0, 320, 180); }, 50);
  let calls = 0;
  navigator.mediaDevices.getDisplayMedia = async () => { calls++; return canvas.captureStream(10); };
  const hadAuto = localStorage.getItem("poligon.uwagaZrzut");
  try {
    localStorage.removeItem("poligon.uwagaZrzut");
    console.error("e2e: uwaga context probe");
    const done = game.poligon.uwagi.form({ severity: "pomysl" });
    let dlg;
    for (let i = 0; i < 60 && !dlg; i++) {
      await wait(150);
      dlg = [...foundry.applications.instances.values()].find(a => a.constructor.name === "DialogV2" && a.rendered && a.element.querySelector(".poligon-uwaga"));
    }
    const preview = !!dlg?.element.querySelector("img.poligon-shot");
    dlg.element.querySelector("textarea[name=text]").value = "[e2e] uwaga — do usunięcia";
    dlg.element.querySelector("button[data-action=save]").click();
    const page = await done;
    const u = page.flags["neuroshima-2026-overrides"].poligon.uwaga;
    const res = {
      calls, preview, shot: u.shot, okna: Array.isArray(u.context.okna), windows: Array.isArray(u.context.windows),
      digest: u.context.digest === null || typeof u.context.digest?.text === "string",
      console: u.context.konsola.some(k => k.msg.includes("e2e: uwaga context probe"))
    };
    // The picture file stays in the throwaway world's uwagi folder; the sandbox is deleted after the run.
    await page.delete();
    return res;
  } finally {
    clearInterval(repaint);
    navigator.mediaDevices.getDisplayMedia = real;
    if (hadAuto === null) localStorage.removeItem("poligon.uwagaZrzut"); else localStorage.setItem("poligon.uwagaZrzut", hadAuto);
  }
}

export default {
  name: "poligon",
  clients: ["gm"],
  // The Uwaga step logs this error on purpose: the report must carry the console the page showed.
  allowConsoleErrors: [/^e2e: uwaga context probe$/],

  async run(t) {
    let ids = [];
    let roster = [];
    await t.step("the Poligon's code loads from /agent-poligon/ in an agent world", async () => {
      const r = await t.gm.eval(laduj);
      t.equal(r.kind, "sandbox", "an agent world is a sandbox to the Poligon's guard");
      t.assert(r.stations.length >= 16, `stations: ${r.stations.length}`, r);
      ids = r.stations;
      roster = r.roster;
    });

    await t.step("the Obsada builds through dnd5e's AdvancementManager", async () => {
      // A visible window keeps Chrome from throttling its timers (lib/advancement.mjs copes either way).
      await t.gm.front(0);
      const failed = [];
      let built = 0;
      for (let i = 0; i < roster.length; i += 4) {
        const r = await t.gm.eval(obsada, { only: roster.slice(i, i + 4) });
        built += r.built.length;
        failed.push(...r.failed);
      }
      t.log(`${built} personas built`);
      t.assert(!failed.length, `personas failed: ${failed.map(f => `${f.id}: ${f.error}`).join(" | ")}`, { failed });
    });

    await t.step("persona ↔ ledger invariant: every automated ability sits on a persona", async () => {
      const c = await t.gm.eval(pokrycie);
      t.equal(c.personas, roster.length, "personas in Poligon · Obsada");
      const missing = Object.entries(c.missing).filter(([, v]) => v.length).map(([k, v]) => `${k}: ${v.join(", ")}`);
      t.assert(!missing.length, `automated abilities without a persona — ${missing.join(" · ")}`, c);
    });

    for (const id of ids) {
      await t.step(`station ${id} builds with no error and no missing pick`, async () => {
        const r = await t.gm.eval(stacja, { id });
        t.log(`${id}: ${Math.round(r.ms / 1000)} s`);
        t.assert(r.ok, `${id}: ${r.error}`, r);
        t.assert(!r.missing.length, `${id} missing: ${r.missing.join(" | ")}`, r);
      });
    }

    await t.step("a reset leaves nothing behind (Hangar twice, every collection counted)", async () => {
      const before = await t.gm.eval(liczby);
      for (let i = 0; i < 2; i++) {
        const r = await t.gm.eval(stacja, { id: "hangar" });
        t.assert(r.ok, `hangar reset ${i + 1}: ${r.error}`, r);
      }
      const after = await t.gm.eval(liczby);
      for (const k of Object.keys(before)) t.equal(after[k], before[k], `${k} after two resets`);
    });

    await t.step("panel: Stanowiska lists every station", async () => {
      const rows = await t.gm.eval(panel);
      t.assert(rows >= ids.length, `panel rows ${rows} < ${ids.length}`);
      await t.screenshot("gm", "panel");
    });

    await t.step("panel: every tab opens", async () => {
      const r = await t.gm.eval(zakladki);
      t.assert(r.ids.length >= 10, `only ${r.ids.length} tabs`, r);
      t.assert(!r.failed.length, `tabs: ${r.failed.join(" | ")}`, r);
    });

    await t.step("Uwaga: the context carries the window stack and page errors; the tab is shot before the form opens", async () => {
      const r = await t.gm.eval(uwaga);
      t.equal(r.calls, 1, "one capture per Uwaga");
      t.assert(r.preview, "the form opens with the picture already attached", r);
      t.assert(r.shot, "the picture is stored with the finding", r);
      t.assert(r.okna && r.windows && r.digest, "context: window stack, titles, front window digest", r);
      t.assert(r.console, "context: the page's recent console errors", r);
    });

    await t.step("server log: no errors since the run started", async () => {
      const errors = readLog(t.profile.logs, { since: t.run.startedAt, level: "error" });
      t.assert(!errors.length, `${errors.length} server error(s): ${errors.slice(0, 3).map(e => e.message.slice(0, 160)).join(" | ")}`, { errors });
    });
  }
};
