/**
 * The rulebook beside a record (PLAN_przeglad.md P-D7): NOE Markdown read from the private vault at the moment of
 * display. Nothing here is copied into the repo — the index lives in memory, per process, and is never written.
 *
 * Pages come from the `<!-- s. N -->` markers the vault's converter writes before each printed page.
 */

import fs from "node:fs";
import path from "node:path";

const MARK = /^<!-- s\. (\d+) -->\s*$/;
const PAGE_CAP = 9000;
const fold = s => String(s).toLocaleLowerCase("pl").replace(/[*_`]+/g, "").replace(/\s+/g, " ").trim();

function* markdownFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownFiles(full);
    else if (entry.name.endsWith(".md") && !/^(README|INDEKS)\.md$/i.test(entry.name)) yield full;
  }
}

/**
 * `{pages: Map<number, [{where, text}]>, headings: Map<folded heading, [page]>}` for a NOE tree; the same page can open
 * one file and close another. A heading that names a record is the strongest hint of where the rulebook describes it.
 */
export function indexNoe(root) {
  const pages = new Map(), headings = new Map(), rows = new Map();
  for (const file of markdownFiles(root)) {
    const where = path.relative(root, file).replaceAll("\\", "/").replace(/\.md$/, "");
    let page = null, buf = [];
    const flush = () => {
      if (page === null || !buf.length) return;
      const text = buf.join("\n").trim();
      if (text) (pages.get(page) ?? pages.set(page, []).get(page)).push({ where, text: text.slice(0, PAGE_CAP) });
    };
    for (const line of fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n").split("\n")) {
      const m = MARK.exec(line);
      if (m) { flush(); page = Number(m[1]); buf = []; } else if (page !== null) {
        buf.push(line);
        const h = /^#{1,6}\s+(.+?)\s*$/.exec(line);
        const into = (map, key) => { const list = map.get(key) ?? map.set(key, []).get(key); if (!list.includes(page)) list.push(page); };
        if (h) into(headings, fold(h[1]));
        // Equipment lives in tables: the first cell of a row names the record (weapons, armour, ammunition, tools).
        const cell = /^\|\s*([^|]{3,}?)\s*\|/.exec(line);
        if (cell && !/^[-: ]+$/.test(cell[1])) into(rows, fold(cell[1]));
      }
    }
    flush();
  }
  return { pages, headings, rows };
}

/** `s. 27`, `s. 24–31` → [27] / [24 … 27] (at most four pages, the reviewer's screen is not a book). */
export function pageRange(ref) {
  const m = /s\.\s*(\d+)(?:\s*[–-]\s*(\d+))?/.exec(String(ref ?? ""));
  if (!m) return [];
  const from = Number(m[1]), to = Math.min(Number(m[2] ?? m[1]), from + 3);
  return Array.from({ length: Math.max(0, to - from) + 1 }, (_, i) => from + i);
}

export function createNoe(rootOf) {
  let cached = null, cachedRoot = null;
  const index = () => {
    const root = rootOf();
    if (!root || !fs.existsSync(root)) return null;
    if (cachedRoot !== root) { cached = indexNoe(root); cachedRoot = root; }
    return cached;
  };
  return {
    available: () => !!index(),
    /** Pages whose heading is exactly `title` (folded) — the mapper's evidence. */
    headingPages: title => index()?.headings.get(fold(title)) ?? [],
    /** Pages with a table row whose first cell is exactly `title` — the fallback evidence for equipment. */
    rowPages: title => index()?.rows.get(fold(title)) ?? [],
    /** Pages for a reference, or — with none — the pages whose text names the item, as candidates. */
    lookup(ref, title) {
      const idx = index();
      if (!idx) return { available: false, pages: [], candidates: [] };
      const pages = pageRange(ref).filter(n => idx.pages.has(n)).map(n => ({ page: n, parts: idx.pages.get(n) }));
      if (pages.length || !title || title.length < 4) return { available: true, pages, candidates: [] };
      const needle = fold(title), candidates = [];
      // Pages with a heading of exactly that name first, then any page that mentions it.
      for (const page of idx.headings.get(needle) ?? []) candidates.push({ page, snippet: "nagłówek tej nazwy", heading: true });
      for (const page of idx.rows.get(needle) ?? []) if (!candidates.some(c => c.page === page)) candidates.push({ page, snippet: "wiersz tabeli o tej nazwie", heading: true });
      for (const [page, parts] of idx.pages) {
        if (candidates.length >= 8) break;
        if (candidates.some(c => c.page === page)) continue;
        const hay = fold(parts.map(p => p.text).join(" ")), at = hay.indexOf(needle);
        if (at >= 0) candidates.push({ page, snippet: hay.slice(Math.max(0, at - 70), at + needle.length + 110) });
      }
      return { available: true, pages: [], candidates: candidates.slice(0, 8) };
    }
  };
}
