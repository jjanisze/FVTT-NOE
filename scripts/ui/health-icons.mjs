/**
 * Health identities reuse the standard glyph component and its size tokens.
 *
 * Row size (`--noe-glyph-row`, 44 px), like item rows and the creation cards: the disease/phobia plate draws its glyph
 * at 84% inside a rim, so at the former 32 px (`sm`) it read noticeably smaller than its neighbours (GM 2026-11-29).
 */
import { getHealthIcon } from "../config/health-icons.mjs";
import { glyph } from "./noe.mjs";

export function healthGlyph(kind, key) {
  const src = getHealthIcon(kind, key);
  return src ? glyph(src) : "";
}
