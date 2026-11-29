/** Health identities reuse the standard glyph component and its size tokens. */
import { getHealthIcon } from "../config/health-icons.mjs";
import { glyph } from "./noe.mjs";

export function healthGlyph(kind, key) {
  const src = getHealthIcon(kind, key);
  return src ? glyph(src, { size: "sm" }) : "";
}
