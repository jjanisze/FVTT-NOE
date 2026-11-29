/**
 * The approved style profile — the only source of the finish engine's colours and geometry.
 * A visual change is a new profile version, never an edit here or in a recipe (PLAN_m9_style.md §7.1).
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export const MODULE_ID = "neuroshima-2026-overrides";
export const MODULE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const PROFILE_PATH = path.join(MODULE_ROOT, "dev/icons/finish/style-profile.json");
export const MANIFEST_PATH = path.join(MODULE_ROOT, "dev/finish/manifest.json");

export const rel = p => path.relative(MODULE_ROOT, p).replaceAll("\\", "/");
export const abs = p => path.join(MODULE_ROOT, p);
export const sha256 = data => createHash("sha256").update(data).digest("hex");
export const sha256File = file => sha256(fs.readFileSync(file));
const TEXT_FILE = /\.(svg|json|css|txt|md)$/i;
/**
 * A recorded hash still holds when a Windows checkout only changed a text file's line endings: receipts were taken on
 * whichever bytes the file had then (tool-written LF or checked-out CRLF), and they stay immutable.
 */
export function sameFileHash(file, expected) {
  const data = fs.readFileSync(file);
  if (sha256(data) === expected) return true;
  if (!TEXT_FILE.test(file)) return false;
  const lf = data.toString("utf8").replaceAll("\r\n", "\n");
  return sha256(lf) === expected || sha256(lf.replaceAll("\n", "\r\n")) === expected;
}
/** Generators write LF; a Windows checkout may hold CRLF — compare text, never bytes. */
export const sameText = (a, b) => a.replaceAll("\r\n", "\n") === b.replaceAll("\r\n", "\n");

export function loadProfile() {
  const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, "utf8"));
  if (profile.schema !== "noe-icon-style/v1") throw new Error(`Nieznany schemat profilu: ${profile.schema}`);
  if (profile.status !== "design-approved") throw new Error(`Profil ${profile.id} nie jest zatwierdzony (status: ${profile.status})`);
  return profile;
}

export function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return { schema: "noe-finish-manifest/v1", profile: null, entries: [] };
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  if (manifest.schema !== "noe-finish-manifest/v1") throw new Error(`Nieznany schemat manifestu: ${manifest.schema}`);
  return manifest;
}

export function saveManifest(manifest) {
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

/** The recipe a family resolves to: colours for the raster stage, straight from the profile. */
export function recipeFor(profile, family) {
  const def = profile.contentFamilies[family];
  if (!def) return null;
  if (def.role === "character") {
    const src = profile.sources[def.source];
    return { role: "character", name: "character", source: def.source, ground: src.ground, glyph: src.foreground, accent: src.accent };
  }
  if (def.role === "equipment") return { role: "equipment", name: "equipment", glyph: def.accent };
  if (def.role === "health") {
    // Choroby / Fobie (noe-m9-r08): tabliczka z jednym ściętym narożem na krzyż — obrys, tło, glif 84% na 8% wcięcia.
    const plate = profile.healthPlates[def.plate];
    const g = profile.healthPlates.geometry;
    return {
      role: "health", name: `plate-${def.plate}`, glyph: plate.glyph, rim: plate.rim, ground: plate.ground, polygon: plate.polygon,
      glyphInset: g.glyphInsetFraction, glyphBox: g.glyphBoxFraction, innerInset: g.innerPlateInsetCssPixels / g.referenceCssPixels
    };
  }
  return { role: "operation", name: "operation", glyph: profile.theme.foreground };
}
