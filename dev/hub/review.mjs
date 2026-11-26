/**
 * The hub's review page API (PLAN_przeglad.md §3.6, P-D7): the queue, one record beside its rulebook pages, and the
 * verdict write. Reads only repo files and the vault's NOE text; writes only through `dev/review/ledger.mjs`, the
 * one writer (a lock file, so a click and `review:sync` cannot lose each other's updates).
 */

import { fail } from "./files.mjs";
import { createNoe } from "./noe.mjs";
import { readItems, readLedger, readNotes, setVerdict, DEFAULT_DIR } from "../review/ledger.mjs";
import { KINDS, SKIP_REASONS, STORED, WAVES, stateOf, validId } from "../review/model.mjs";
import { effectiveWave, readOverlay } from "../review/waves.mjs";
import { queue, summarize } from "../review/status.mjs";
import { probeItems } from "../review/sources/probes.mjs";
import { packDocs, normalize } from "../review/sources/packs.mjs";
import { wkkItems, raiItems, authorItems, docItems, uiItems } from "../review/sources/texts.mjs";

const TEXT_SOURCES = { wkk: wkkItems, rai: raiItems, autor: authorItems, doc: docItems, ui: uiItems };
const fold = s => String(s ?? "").toLocaleLowerCase("pl");

/** The description HTML of a pack document, wherever dnd5e keeps it for its type. */
const describe = doc => doc.system?.description?.value ?? doc.system?.details?.biography?.value ?? "";

export function createReview({ moduleRoot, dir = DEFAULT_DIR, noeRoot = () => process.env.NOE_DIR || null }) {
  const noe = createNoe(noeRoot);
  let probes = null;
  const packCache = new Map();

  const state = () => {
    const { items } = readItems(dir);
    return { items, ledger: readLedger(dir), notes: readNotes(dir), overlay: readOverlay(dir) };
  };

  async function pack(name) {
    if (!packCache.has(name) || Date.now() - packCache.get(name).at > 30_000) packCache.set(name, { at: Date.now(), docs: await packDocs(moduleRoot, name) });
    return packCache.get(name).docs;
  }

  /** What the player sees of an item, in a shape the page can render without knowing the kind. */
  async function record(item) {
    const [kind, rest] = [item.kind, item.id.slice(item.id.indexOf(":") + 1)];
    if (kind === "paczka") {
      const [packName, docId] = rest.split("/");
      const doc = (await pack(packName)).get(docId);
      if (!doc) return { format: "missing", text: "The record is not in the pack any more — rebuild the registry." };
      const { __embedded = {}, ...body } = normalize(doc);
      // `kind` is the LevelDB collection of the embedded records: actors.items, items.effects, tables.results.
      const embedded = Object.entries(__embedded).map(([k, list]) => ({ kind: k, names: list.map(e => e.name ?? e.text ?? e._id) }));
      return { format: "pack", name: doc.name, type: doc.type, html: describe(doc), data: { system: body.system, effects: body.effects }, embedded };
    }
    if (kind === "proba") {
      probes ??= await probeItems({ root: moduleRoot });
      const probe = probes.find(p => p.id === item.id);
      // A probe is a script to perform in the Poligon, not a record to compare: the card says where and how.
      return { format: "proba", station: probe?.station ?? null, stationName: probe?.stationName ?? null, title: item.title, how: probe?.how ?? "", group: item.ref, layer: item.layer };
    }
    const list = await TEXT_SOURCES[kind]?.({ root: moduleRoot }) ?? [];
    return { format: "text", text: list.find(p => p.id === item.id)?.text ?? "" };
  }

  return {
    noeAvailable: () => noe.available(),

    /** The pages of a reference — what a candidate button opens. */
    page: ref => noe.lookup(ref, null),

    queue(params) {
      const s = state();
      const wanted = params.get("state") ?? "todo", q = fold(params.get("q") ?? "");
      let rows = queue({ ...s, wave: params.get("wave") || undefined, kind: params.get("kind") || undefined, group: params.get("group") || undefined });
      if (wanted === "todo") rows = rows.filter(r => r.state === "nowe" || r.state === "nieaktualne");
      else if (wanted) rows = rows.filter(r => r.state === wanted);
      if (q) rows = rows.filter(r => fold(r.title).includes(q) || fold(r.id).includes(q));
      const summary = summarize(s);
      const waiting = queue({ ...s, state: "pytanie-MG" }).map(r => ({ id: r.id, title: r.title, wave: r.wave }));
      return {
        summary: { total: summary.total, states: summary.states, waves: summary.waves },
        waves: WAVES, kinds: KINDS, reasons: SKIP_REASONS, statuses: STORED, noe: noe.available(), waiting,
        count: rows.length,
        rows: rows.slice(0, 2000).map(r => ({ id: r.id, title: r.title, group: r.group, kind: r.kind, wave: r.wave, state: r.state, layer: r.layer, noe: r.noe }))
      };
    },

    async item(id) {
      if (!validId(id)) throw fail("Not an item id", 400);
      const s = state(), item = s.items.find(i => i.id === id);
      if (!item) throw fail("Unknown item", 404);
      const entry = s.ledger[id] ?? null;
      const source = noe.lookup(item.noe, item.kind === "paczka" || item.kind === "autor" || item.kind === "rai" ? item.title : null);
      return {
        item: { ...item, wave: effectiveWave(item, s.overlay) }, state: stateOf(item, entry), entry, note: s.notes[id]?.note ?? "",
        record: await record(item), source
      };
    },

    async verdict(payload) {
      const allowed = ["id", "status", "reason", "note"];
      if (Object.keys(payload).some(k => !allowed.includes(k))) throw fail("Unknown verdict field");
      if (!validId(payload.id)) throw fail("Not an item id");
      if (payload.status !== null && !STORED.includes(payload.status)) throw fail("Not a verdict");
      if (payload.reason !== undefined && !SKIP_REASONS.includes(payload.reason)) throw fail("Not a skip reason");
      if (payload.note !== undefined && typeof payload.note !== "string") throw fail("A note is text");
      try {
        await setVerdict(payload.id, { status: payload.status, reason: payload.reason, note: payload.note }, { dir });
      } catch (error) { throw fail(error.message, /locked/.test(error.message) ? 409 : 400); }
      const s = state(), item = s.items.find(i => i.id === payload.id);
      return { ok: true, state: stateOf(item, s.ledger[payload.id]), summary: summarize(s).states };
    }
  };
}
