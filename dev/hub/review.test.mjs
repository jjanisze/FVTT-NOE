import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHub } from "./server.mjs";
import { indexNoe, pageRange } from "./noe.mjs";
import { authorItems } from "../review/sources/texts.mjs";
import { probeItems } from "../review/sources/probes.mjs";
import { render } from "../review/build.mjs";
import { readLedger, readNotes } from "../review/ledger.mjs";
import { listenOnSafePort } from "../agent/lib/ports.mjs";

const write = (root, relative, text) => { const f = path.join(root, relative); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

async function reviewFixture(t, { probes = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "noe-hub-test-review-"));
  const root = path.join(dir, "module"), reviewDir = path.join(dir, "review"), noe = path.join(dir, "NOE");
  write(root, "package.json", "{}");
  write(root, "docs/Pytania-do-autora.md", "# Pytania\n\n## 1. Emiter EMP (s. 12)\n\nOdczyt modułu: pierwszy.\n\n## 2. Drugie pytanie (s. 99)\n\nTreść drugiego.\n");
  write(noe, "03 WALKA/00 WALKA.md", "---\nstrony: \"11–12\"\n---\n\n<!-- s. 11 -->\n\n# WALKA\nPierwsza strona.\n\n<!-- s. 12 -->\n\nEmiter EMP ignoruje TT z opancerzenia.\n");
  let items = (await authorItems({ root })).map(({ text, ...i }) => ({ ...i, wave: "A1" }));
  if (probes) {
    write(root, "dev/poligon/stations/index.mjs", `export const STATIONS = [{ id: "kreator", name: "Kreator", gracze: 4, proby: [{ id: "awans", grupa: "Awans", tekst: "Poziom 1 → 3", jak: "Gracz 2: przycisk awansu.", warstwa: "NOE" }] }];\n`);
    items = [...items, ...(await probeItems({ root })).map(({ text, station, stationName, how, seats, ...i }) => ({ ...i, wave: "A1" }))];
  }
  write(reviewDir, "items.json", render(items.map(i => Object.fromEntries(Object.entries(i)))));
  const previous = process.env.NOE_DIR;
  process.env.NOE_DIR = noe;
  const hub = await createHub({ moduleRoot: root, reviewDir, config: () => ({}), state: () => ({ mode: { mode: "development" }, freeze: { frozen: false } }), probe: async () => ({ reachable: false, active: false }), run: async () => ({ exitCode: 0, result: { ok: true } }) });
  await listenOnSafePort(hub.server, "127.0.0.1");
  t.after(async () => { await hub.close(); if (previous === undefined) delete process.env.NOE_DIR; else process.env.NOE_DIR = previous; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  const base = `http://127.0.0.1:${hub.server.address().port}`, token = (await (await fetch(base + "/api/session")).json()).token;
  const post = (body, extra = {}) => fetch(base + "/api/review/verdict", { method: "POST", headers: { "content-type": "application/json", origin: base, "x-hub-token": token, ...extra }, body: JSON.stringify(body) });
  return { reviewDir, base, post, get: async route => (await fetch(base + route)).json() };
}

test("NOE index: pages from the converter's markers; references open up to four pages", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "noe-hub-test-noe-"));
  write(dir, "01/a.md", "<!-- s. 5 -->\nPięć\n<!-- s. 6 -->\nSześć");
  write(dir, "01/b.md", "<!-- s. 6 -->\nDruga część strony 6");
  const { pages } = indexNoe(dir);
  assert.deepEqual([...pages.keys()], [5, 6]);
  assert.equal(pages.get(6).length, 2, "a page that spans two files keeps both parts");
  assert.deepEqual(pageRange("s. 24–31"), [24, 25, 26, 27]);
  assert.deepEqual(pageRange("s. 7"), [7]);
  assert.deepEqual(pageRange(null), []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("review API: queue, a record beside its NOE page, verdict guarded by token and origin, state follows", async t => {
  const f = await reviewFixture(t);
  const q1 = await f.get("/api/review/queue?state=todo&wave=A1");
  assert.equal(q1.rows.length, 2);
  assert.equal(q1.noe, true);

  const item = await f.get(`/api/review/item?id=${encodeURIComponent("autor:1")}`);
  assert.equal(item.state, "nowe");
  assert.match(item.record.text, /Odczyt modułu/);
  assert.deepEqual(item.source.pages.map(p => p.page), [12]);
  assert.match(item.source.pages[0].parts[0].text, /Emiter EMP/);

  assert.equal((await f.post({ id: "autor:1", status: "ok" }, { "x-hub-token": "wrong" })).status, 403);
  assert.equal((await f.post({ id: "autor:1", status: "ok" }, { origin: "http://evil.example" })).status, 403);
  assert.equal((await f.post({ id: "autor:1", status: "ok", extra: 1 })).status, 400);
  assert.equal((await f.post({ id: "autor:1", status: "ok", reason: "bo tak" })).status, 400);

  const saved = await (await f.post({ id: "autor:1", status: "do poprawy", note: "opis niezgodny z NOE" })).json();
  assert.equal(saved.state, "do poprawy");
  assert.equal(readLedger(f.reviewDir)["autor:1"].s, "do poprawy");
  assert.equal(readNotes(f.reviewDir)["autor:1"].note, "opis niezgodny z NOE");
  assert.ok(!fs.readFileSync(path.join(f.reviewDir, "ledger.json"), "utf8").includes("niezgodny"), "prose stays out of the tracked ledger");

  assert.equal((await f.get("/api/review/queue?state=todo")).rows.length, 1);
  await f.post({ id: "autor:2", status: "pytanie-MG" });
  assert.deepEqual((await f.get("/api/review/queue?state=todo")).waiting.map(w => w.id), ["autor:2"]);
  assert.equal((await (await f.post({ id: "autor:1", status: null })).json()).state, "nowe");
});

test("review page assets are served and the whole page needs no network", async t => {
  const f = await reviewFixture(t);
  for (const route of ["/review", "/review.mjs", "/review.css"]) assert.equal((await fetch(f.base + route)).status, 200, route);
  const html = await (await fetch(f.base + "/review")).text();
  assert.ok(!/https?:\/\//.test(html), "no external references");
});

test("a probe's record names its station and keeps the how-to apart from the title", async t => {
  const f = await reviewFixture(t, { probes: true });
  const item = await f.get(`/api/review/item?id=${encodeURIComponent("proba:kreator/awans")}`);
  assert.equal(item.record.format, "proba");
  assert.deepEqual([item.record.station, item.record.stationName, item.record.title, item.record.how, item.record.layer, item.record.group],
    ["kreator", "Kreator", "Poziom 1 → 3", "Gracz 2: przycisk awansu.", "NOE", "Awans"]);
  assert.equal(item.source.pages.length, 0, "a probe has no rulebook page of its own");
});
