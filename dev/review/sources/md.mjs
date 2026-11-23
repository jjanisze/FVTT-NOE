/** Small Markdown helpers shared by the review sources — headings, sections, table rows. */

import fs from "node:fs";
import { fold } from "../model.mjs";

export const read = file => fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n").replace(/^\uFEFF/, "");

/** Markdown noise out of a heading or a table cell: emphasis, code ticks, links → their text. */
export function plain(text) {
  return fold(String(text).replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]+/g, "").replace(/<[^>]+>/g, ""));
}

/** A short title: the text up to the first colon or full stop (a cell can be a paragraph), at most `max` characters. */
export function shortTitle(text, max = 110) {
  const t = plain(text);
  const cut = t.search(/[:.;]\s|\s[—–-]\s/);
  const head = cut > 12 ? t.slice(0, cut) : t;
  return head.length > max ? `${head.slice(0, max - 1).trimEnd()}…` : head;
}

/**
 * Sections of a document: the text under each heading of `level` (`#` count), up to the next heading of the same
 * or a higher level. Fenced code is skipped when looking for headings.
 */
export function sections(text, level) {
  const out = [];
  let cur = null, fence = false;
  const re = new RegExp(`^#{1,${level}} `);
  for (const line of text.split("\n")) {
    if (/^```/.test(line)) fence = !fence;
    const m = !fence && re.test(line) ? /^(#+) (.*)$/.exec(line) : null;
    if (m) {
      if (cur) out.push(cur);
      cur = m[1].length === level ? { heading: m[2].trim(), lines: [line] } : null;
    } else if (cur) cur.lines.push(line);
  }
  if (cur) out.push(cur);
  return out.map(s => ({ heading: s.heading, text: s.lines.join("\n") }));
}

/** Rows of every table in `text` (header and separator dropped): arrays of cell strings. */
export function tableRows(text) {
  const rows = [];
  let block = [];
  const flush = () => { if (block.length > 2) rows.push(...block.slice(2)); block = []; };
  for (const line of text.split("\n")) {
    if (/^\s*\|/.test(line)) block.push(line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map(c => c.trim()));
    else flush();
  }
  flush();
  return rows;
}
