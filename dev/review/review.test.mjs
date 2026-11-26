/**
 * `npm run test:review` — the human-review registry (PLAN_przeglad.md §3): schema of the tracked files, the generator's
 * determinism, the ledger's single-writer discipline and the staleness rules. Needs no Foundry and no vault.
 */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ITEM_FIELDS, KINDS, TITLE_MAX, WAVES, fingerprint, idKind, stateOf, validId } from "./model.mjs";
import { checkEntry, files, readItems, readLedger, readNotes, setVerdict } from "./ledger.mjs";
import { buildItems, render } from "./build.mjs";
import { classify, classifyUwagi, briefMarkdown } from "./triage.mjs";
import { summarize, queue } from "./status.mjs";
import { normalize } from "./sources/packs.mjs";
import { waveOf, readOverlay, effectiveWave } from "./waves.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");

const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "review-test-"));
  fs.copyFileSync(path.join(HERE, "items.json"), path.join(dir, "items.json"));
  return dir;
};
const sample = (dir, kind = "proba") => readItems(dir).items.filter(i => i.kind === kind).slice(0, 5);

test("items.json: schema — only the allowed short fields, valid unique ids, known kinds and waves", () => {
  const { version, items } = readItems();
  assert.equal(version, 1);
  assert.ok(items.length > 1000, `only ${items.length} items`);
  const seen = new Set();
  for (const item of items) {
    assert.deepEqual(Object.keys(item), ITEM_FIELDS, `${item.id}: fields`);
    assert.ok(validId(item.id), `${item.id}: id`);
    assert.ok(!seen.has(item.id), `${item.id}: duplicate`);
    seen.add(item.id);
    assert.equal(idKind(item.id), item.kind);
    assert.ok(KINDS[item.kind]);
    assert.ok(WAVES.includes(item.wave), `${item.id}: wave ${item.wave}`);
    assert.match(item.fp, /^[0-9a-f]{12}$/);
    assert.ok(item.title && item.title.length <= TITLE_MAX, `${item.id}: title length`);
    for (const k of ["group", "file", "ref", "noe"]) assert.ok(item[k] === null || (typeof item[k] === "string" && item[k].length <= TITLE_MAX), `${item.id}: ${k}`);
    assert.ok(item.noe === null || /^s\.\s?\d+(?:[–-]\d+)?$/.test(item.noe), `${item.id}: noe "${item.noe}" is a page reference, not text`);
  }
});

test("items.json is what the generator produces from the repo (the release gate's check)", async () => {
  const have = fs.readFileSync(path.join(HERE, "items.json"), "utf8").replaceAll("\r\n", "\n");
  assert.equal(render(await buildItems()), have, "run `npm run build:review` and commit dev/review/items.json");
});

test("generator: every source contributes, and counts match the files they read", async () => {
  const { items } = readItems();
  const by = Object.fromEntries(Object.keys(KINDS).map(k => [k, items.filter(i => i.kind === k).length]));
  assert.ok(by.proba >= 300 && by.paczka >= 900 && by.wkk >= 40 && by.rai >= 40 && by.autor >= 17 && by.doc >= 100 && by.ui === 33, JSON.stringify(by));
  const kobalt = fs.readFileSync(path.join(ROOT, "docs/Kobalt.md"), "utf8");
  assert.equal(by.wkk, [...kobalt.matchAll(/^### \d+\. /gm)].length, "one wkk item per numbered rule");
  for (const w of WAVES) assert.ok(items.some(i => i.wave === w), `wave ${w} is empty`);
});

test("pack fingerprints ignore what a rebuild churns and keep what the GM reads", () => {
  const doc = { _id: "a", name: "X", sort: 100, _stats: { modifiedTime: 1 }, ownership: { default: 0 }, folder: "f", _key: "k", img: "icons/a.webp", system: { description: { value: "<p>t</p>" }, damage: { n: 2 } }, effects: [{ _id: "e", changes: [{ key: "k", value: "1" }] }] };
  const churned = { ...doc, sort: 5, _stats: { modifiedTime: 99 }, img: "icons/b.webp", folder: "g" };
  assert.equal(fingerprint(normalize(doc)), fingerprint(normalize(churned)));
  assert.notEqual(fingerprint(normalize(doc)), fingerprint(normalize({ ...doc, system: { ...doc.system, damage: { n: 3 } } })));
  assert.notEqual(fingerprint(normalize(doc)), fingerprint(normalize({ ...doc, name: "Y" })));
  assert.equal(fingerprint({ a: 1, b: 2 }), fingerprint({ b: 2, a: 1 }), "key order is not content");
});

test("ledger.json: schema — no free text, known ids' statuses and codes only", () => {
  const ledger = readLedger();
  for (const [id, entry] of Object.entries(ledger)) checkEntry(id, entry);
});

test("ledger.json is the tracked file; notes, overlay, lock and briefs are ignored", () => {
  // A Windows checkout gets CRLF (core.autocrlf): split on either, or a fresh worktree fails here.
  const ignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8").split(/\r?\n/);
  for (const f of ["dev/review/notes.local.json", "dev/review/scenario.local.json", "dev/review/.ledger.lock", "dev/review/triage/"]) assert.ok(ignore.includes(f), `${f} must be in .gitignore`);
  assert.ok(!ignore.some(l => /^dev\/review\/(ledger|items)\.json$/.test(l)), "ledger.json and items.json are tracked");
});

test("setVerdict: free text goes to the local notes, never to the ledger", async () => {
  const dir = tmp();
  const [item] = sample(dir);
  await setVerdict(item.id, { status: "do poprawy", note: "opis niezgodny z NOE s. 55", ref: "uwaga:2026-11-24", commit: "abc1234" }, { dir, date: "2026-11-24" });
  const entry = readLedger(dir)[item.id];
  assert.deepEqual(entry, { s: "do poprawy", fp: item.fp, at: "2026-11-24", commit: "abc1234", ref: "uwaga:2026-11-24" });
  assert.equal(readNotes(dir)[item.id].note, "opis niezgodny z NOE s. 55");
  assert.equal(fs.readFileSync(files(dir).ledger, "utf8"), `{
  "entries": {
    "${item.id}": {
      "at": "2026-11-24",
      "commit": "abc1234",
      "fp": "${item.fp}",
      "ref": "uwaga:2026-11-24",
      "s": "do poprawy"
    }
  },
  "version": 1
}\n`, "the shared writer preserves sorted keys, spacing and LF bytes");
  assert.ok(!fs.readFileSync(files(dir).ledger, "utf8").includes("NOE"), "the ledger carries no prose");
  await setVerdict(item.id, { status: null }, { dir });
  assert.deepEqual(readLedger(dir), {});
  assert.deepEqual(readNotes(dir), {});
});

test("setVerdict: refuses unknown items, prose in ref, a skip without a code, and codes outside the list", async () => {
  const dir = tmp();
  const [item] = sample(dir);
  await assert.rejects(setVerdict("proba:nie/ma", { status: "ok" }, { dir }), /unknown item/);
  await assert.rejects(setVerdict(item.id, { status: "ok", ref: "to jest zdanie, nie odnośnik" }, { dir }), /short link/);
  await assert.rejects(setVerdict(item.id, { status: "pominięte", reason: "bo tak" }, { dir }), /reason/);
  await assert.rejects(setVerdict(item.id, { status: "wygląda dobrze" }, { dir }), /not a stored verdict/);
  assert.equal((await setVerdict(item.id, { status: "pominięte" }, { dir })).reason, "inne");
});

test("one writer: twenty concurrent verdicts all land, none is lost", async () => {
  const dir = tmp();
  const picked = readItems(dir).items.slice(0, 20);
  await Promise.all(picked.map((item, i) => setVerdict(item.id, { status: i % 2 ? "ok" : "do poprawy", note: `n${i}` }, { dir, date: "2026-11-24" })));
  assert.equal(Object.keys(readLedger(dir)).length, 20);
  assert.equal(Object.keys(readNotes(dir)).length, 20);
  assert.ok(!fs.existsSync(files(dir).lock), "the lock is released");
});

test("staleness: a changed fingerprint sends ok/fix/question back, a plain skip stays, a blocker returns", () => {
  const item = { id: "proba:a/b", fp: "aaaaaaaaaaaa" }, moved = { ...item, fp: "bbbbbbbbbbbb" };
  const e = (s, extra = {}) => ({ s, fp: "aaaaaaaaaaaa", at: "2026-11-24", ...extra });
  assert.equal(stateOf(item, undefined), "nowe");
  assert.equal(stateOf(item, e("ok")), "ok");
  for (const s of ["ok", "do poprawy", "pytanie-autor", "pytanie-MG"]) assert.equal(stateOf(moved, e(s)), "nieaktualne", s);
  assert.equal(stateOf(moved, e("pominięte", { reason: "ufam testom" })), "pominięte");
  assert.equal(stateOf(moved, e("pominięte", { reason: "blokada" })), "nieaktualne");
});

test("triage: cheap tier gets questions-to-author and verified fixes, strong tier the rest, the GM their own", () => {
  const items = ["a", "b", "c", "d", "e", "f"].map(x => ({ id: `proba:s/${x}`, kind: "proba", title: x, wave: "A1", file: "f", fp: "aaaaaaaaaaaa" }));
  const at = "2026-11-24", fp = "aaaaaaaaaaaa";
  const ledger = {
    "proba:s/a": { s: "pytanie-autor", fp, at }, "proba:s/b": { s: "pytanie-MG", fp, at }, "proba:s/c": { s: "do poprawy", fp, at },
    "proba:s/d": { s: "do poprawy", fp, at }, "proba:s/e": { s: "pominięte", reason: "blokada", fp, at }, "proba:s/f": { s: "ok", fp: "bbbbbbbbbbbb", at }
  };
  const groups = classify({ items, ledger, notes: { "proba:s/c": { note: "kolor", at } }, fixOf: id => id.endsWith("/d") ? "9f8e7d6" : null });
  assert.deepEqual(groups.gm.map(r => r.id), ["proba:s/b", "proba:s/f"]);
  assert.deepEqual(groups.mechanical.map(r => r.id), ["proba:s/a", "proba:s/d"]);
  assert.deepEqual(groups.judgement.map(r => r.id), ["proba:s/c", "proba:s/e"]);
  assert.match(briefMarkdown(groups, { date: at }), /GM: kolor/);
});

test("triage: open Poligon findings join the tiers, and a brief without them says why", () => {
  const finding = (id, extra = {}) => ({ id, text: `Opis ${id}`, severity: "blad", createdAt: "2026-11-25T21:22:51Z", status: null, context: { station: "kreator", probe: null, scene: { name: "Kreator" }, actor: "Postać", commit: "ea272c60", dirty: 3 }, ...extra });
  const found = classifyUwagi([finding("fixedOne"), finding("openOne"), finding("closedOne", { status: "naprawione" })], { fixOf: id => id === "fixedOne" ? "9f8e7d6" : null });
  assert.deepEqual(found.mechanical.map(r => r.id), ["uwaga:fixedOne"]);
  assert.deepEqual(found.judgement.map(r => r.id), ["uwaga:openOne"]);

  const groups = { gm: [], mechanical: [], judgement: [] };
  const brief = briefMarkdown(groups, { date: "2026-11-25", uwagi: { ran: true, ...found } });
  assert.match(brief, /Mechaniczne — tania warstwa \(1\)[\s\S]*uwaga:fixedOne[\s\S]*close: fix 9f8e7d6 exists/);
  assert.match(brief, /Osąd — mocna warstwa \(1\)[\s\S]*uwaga:openOne[\s\S]*scena „Kreator”, aktor „Postać”, commit ea272c60 \(\+3 niezatwierdzonych plików\)/);
  assert.doesNotMatch(brief, /closedOne/, "a finding already marked is not work");

  const blind = briefMarkdown(groups, { date: "2026-11-25", uwagi: { ran: false, reason: "Poligon nie działa" } });
  assert.match(blind, /Uwagi Poligonu NIEPOBRANE.*Poligon nie działa/);
  assert.doesNotMatch(briefMarkdown(groups, { date: "2026-11-25" }), /Uwagi Poligonu/, "no Uwagi argument, no claim about them");
});

test("status: counts per wave and state; the overlay moves an item between waves; orphans are named", () => {
  const items = [{ id: "proba:s/a", kind: "proba", wave: "B", fp: "aaaaaaaaaaaa" }, { id: "proba:s/b", kind: "proba", wave: "B", fp: "aaaaaaaaaaaa" }];
  const ledger = { "proba:s/a": { s: "ok", fp: "aaaaaaaaaaaa", at: "2026-11-24" }, "proba:gone/x": { s: "ok", fp: "aaaaaaaaaaaa", at: "2026-11-24" } };
  const overlay = new Map([["proba:s/a", "A2"]]);
  const sum = summarize({ items, ledger, overlay });
  assert.equal(sum.waves.A2.ok, 1);
  assert.equal(sum.waves.B.nowe, 1);
  assert.deepEqual(sum.orphans, ["proba:gone/x"]);
  assert.equal(queue({ items, ledger, overlay, wave: "A2" }).length, 1);
  assert.equal(effectiveWave(items[0], overlay), "A2");
});

test("waves: stations, packs and docs map to the plan's waves; the overlay file rejects unknown waves", () => {
  assert.equal(waveOf({ id: "proba:kreator/awans", kind: "proba" }), "A1");
  assert.equal(waveOf({ id: "proba:garaz/x", kind: "proba" }), "B");
  assert.equal(waveOf({ id: "paczka:bron/abcdefghijklmnop", kind: "paczka" }), "A2");
  assert.equal(waveOf({ id: "doc:README#x", kind: "doc" }), "A5");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "review-overlay-"));
  assert.equal(readOverlay(dir).size, 0, "no file, no overlay");
  fs.writeFileSync(path.join(dir, "scenario.local.json"), JSON.stringify({ Z9: ["proba:a/b"] }));
  assert.throws(() => readOverlay(dir), /not a wave/);
});

test("sync: Poligon verdicts map to the ledger; a newer hub verdict is kept; notes stay local; unknown probes are counted", async () => {
  const { planSync, applySync } = await import("./sync.mjs");
  const dir = tmp();
  const [a, b, c, d] = sample(dir);
  const key = i => i.id.slice("proba:".length);
  const fp = i => i.fp;
  const werdykty = {
    [key(a)]: { verdict: "ok", commit: "abc1234", at: "2026-11-24T10:00:00Z", note: "" },
    [key(b)]: { verdict: "bad", note: "ikona nie pasuje", commit: "abc1234", at: "2026-11-24T10:00:00Z" },
    [key(c)]: { verdict: "note", note: "do rozważenia", at: "2026-11-24T10:00:00Z" },
    [key(d)]: { verdict: "ok", at: "2026-11-20T10:00:00Z" },
    "nie/ma": { verdict: "ok", at: "2026-11-24T10:00:00Z" }
  };
  await setVerdict(d.id, { status: "do poprawy" }, { dir, date: "2026-11-23" });
  const { items } = readItems(dir);
  const plan = planSync({ items, ledger: readLedger(dir), notes: readNotes(dir), werdykty });
  assert.deepEqual(plan.apply.map(x => [x.id === a.id ? "a" : "b", x.status]), [["a", "ok"], ["b", "do poprawy"]]);
  assert.equal(plan.notes.length, 1);
  assert.deepEqual(plan.unknown, ["proba:nie/ma"]);
  assert.deepEqual(plan.older, [d.id], "the hub's later verdict beats the Poligon's earlier one");
  assert.deepEqual(await applySync(plan, { dir, date: "2026-11-25" }), { applied: 2, notes: 1 });
  const ledger = readLedger(dir), notes = readNotes(dir);
  assert.deepEqual(ledger[a.id], { s: "ok", fp: fp(a), at: "2026-11-24", commit: "abc1234" });
  assert.equal(ledger[c.id], undefined, "a 💬 note is not a verdict");
  assert.equal(notes[b.id].note, "ikona nie pasuje");
  assert.equal(notes[c.id].note, "do rozważenia");
  assert.ok(!fs.readFileSync(files(dir).ledger, "utf8").includes("ikona"), "the ledger carries no prose");
  const again = planSync({ items, ledger, notes, werdykty });
  assert.equal(again.apply.length + again.notes.length, 0, "a second import changes nothing");
});
