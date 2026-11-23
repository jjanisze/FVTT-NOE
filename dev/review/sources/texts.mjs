/**
 * The Markdown-backed sources: WKK rules, RAI readings, author questions, documentation sections, UI families.
 * Each reads one repo file and returns items; fingerprints are over the section text, folded.
 */

import fs from "node:fs";
import path from "node:path";
import { fingerprint, fold, slug } from "../model.mjs";
import { plain, read, sections, shortTitle, tableRows } from "./md.mjs";

/** `s. 12`, `s. 24–31` from free text; null when there is none. */
const pageOf = text => /\bs\.\s*(\d+(?:\s*[–-]\s*\d+)?)/.exec(String(text))?.[0].replace(/\s+/g, " ").replace(/\s*[–-]\s*/, "–") ?? null;

/** `docs/Kobalt.md` — numbered rules, the same `### N.` headings the kobalt-doc-check parses. */
export function wkkItems({ root }) {
  const text = read(path.join(root, "docs/Kobalt.md"));
  const rows = new Map(tableRows(text).filter(c => /^\d+$/.test(c[0])).map(c => [Number(c[0]), c]));
  return sections(text, 3).filter(s => /^\d+\.\s/.test(s.heading)).map(s => {
    const n = Number(/^(\d+)\./.exec(s.heading)[1]);
    return {
      id: `wkk:${n}`, kind: "wkk", title: plain(s.heading.replace(/^\d+\.\s*/, "")), group: "Kobalt", file: "docs/Kobalt.md", ref: rows.get(n)?.at(-1) ?? null,
      noe: null, layer: "WKK", wave: null, fp: fingerprint(`${s.text}\n${rows.get(n)?.join("|") ?? ""}`), text: s.text
    };
  });
}

/** RAI and GM-reading rows from `scripts/wkk/README.md` — `rai:<section>/<n>`, n counting rows within a section. */
const RAI_SECTIONS = [
  [/third bucket/i, "ogolne"], [/\(M3\)/, "m3"], [/\(M4\)/, "m4"], [/\(M5\)/, "m5"], [/\(M6\)/, "m6"], [/\(M7\)/, "m7"]
];
export function raiItems({ root }) {
  const text = read(path.join(root, "scripts/wkk/README.md"));
  const items = [];
  for (const s of sections(text, 3).concat(sections(text, 2))) {
    const key = RAI_SECTIONS.find(([re]) => re.test(s.heading))?.[1];
    if (!key || items.some(i => i.id.startsWith(`rai:${key}/`))) continue;
    // A `##` section includes its `###` children; keep only the text before the first child heading.
    const own = s.text.split(/\n#{3,} /)[0];
    for (const [i, cells] of tableRows(own).entries()) {
      items.push({
        id: `rai:${key}/${i + 1}`, kind: "rai", title: shortTitle(cells[0]), group: key.toUpperCase(), file: "scripts/wkk/README.md", ref: null,
        noe: pageOf(cells[0]), layer: "RAI", wave: null, fp: fingerprint(cells.join("|")), text: cells.join(" — ")
      });
    }
  }
  return items;
}

/** `docs/Pytania-do-autora.md` — `## N. Title (s. P)`. */
export function authorItems({ root }) {
  return sections(read(path.join(root, "docs/Pytania-do-autora.md")), 2).flatMap(s => {
    const m = /^(\d+)\.\s+(.*)$/.exec(s.heading);
    if (!m) return [];
    return [{
      id: `autor:${m[1]}`, kind: "autor", title: plain(m[2].replace(/\s*\(s\..*\)\s*$/, "")), group: "Pytania do autora", file: "docs/Pytania-do-autora.md", ref: null,
      noe: pageOf(m[2]), layer: "RAI", wave: null, fp: fingerprint(s.text), text: s.text
    }];
  });
}

/** Documentation sections: `##` of every `docs/*.md` and the root README; files without one are a single section. */
export function docItems({ root }) {
  const files = [["README", "README.md"], ...fs.readdirSync(path.join(root, "docs")).filter(f => f.endsWith(".md")).sort().map(f => [f === "README.md" ? "docs-README" : f.slice(0, -3), `docs/${f}`])];
  const items = [];
  for (const [key, file] of files) {
    const text = read(path.join(root, file));
    let list = sections(text, 2);
    if (!list.length) list = sections(text, 3);
    if (!list.length) list = [{ heading: plain(/^#\s+(.*)$/m.exec(text)?.[1] ?? key), text }];
    const used = new Set();
    for (const s of list) {
      let anchor = slug(s.heading) || "sekcja";
      for (let n = 2; used.has(anchor); n++) anchor = `${slug(s.heading) || "sekcja"}-${n}`;
      used.add(anchor);
      items.push({
        id: `doc:${key}#${anchor}`, kind: "doc", title: plain(s.heading), group: key, file, ref: null, noe: null,
        layer: key === "Kobalt" ? "WKK" : "NOE", wave: null, fp: fingerprint(s.text), text: s.text
      });
    }
  }
  return items;
}

/** `AUDIT_m9_ui.md` — the 33 UI families (rows whose first cell is a two-digit id). */
export function uiItems({ root }) {
  const seen = new Map();
  for (const cells of tableRows(read(path.join(root, "AUDIT_m9_ui.md")))) {
    if (!/^\d{2}$/.test(cells[0]) || seen.has(cells[0])) continue;
    seen.set(cells[0], {
      id: `ui:${cells[0]}`, kind: "ui", title: shortTitle(cells[1]), group: "Interfejs", file: "AUDIT_m9_ui.md", ref: null, noe: null, layer: null, wave: null,
      fp: fingerprint(cells.slice(1).join("|")), text: cells.slice(1).join(" — ")
    });
  }
  return [...seen.values()];
}
