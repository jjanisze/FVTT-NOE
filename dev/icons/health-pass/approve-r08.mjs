/**
 * Zatwierdzenie 22 wykończeń Chorób i Fobii (profil noe-m9-r08, 2026-11-29). MG zatwierdził projekt — kształt,
 * kolory, geometrię i 22 białe mastery — i wierne wdrożenie bez ponownego potwierdzania
 * (dev/icons/health-pass/finish-approval.json: „Perfect. Approved.”). Ten skrypt wiąże to zatwierdzenie z pikselami:
 * master musi być tym z zatwierdzenia (hash), receptura — r08 z tymi samymi kolorami i geometrią, eksport — wyrenderowany
 * przez `build:finish` (hash pikseli w manifeście). Porównanie z zamrożonym podglądem przy 16/24/32/44/64 px:
 * logs/tworzenie/rev/15-plakietki-porownanie.png (lokalnie, poza repo).
 *
 *   npm run build:finish -- --only=icons --ids=<22 tematy>   # eksport
 *   node dev/icons/health-pass/approve-r08.mjs               # zatwierdzenie i pokwitowanie
 */
import fs from "node:fs";
import assert from "node:assert/strict";
import { abs, loadManifest, loadProfile, recipeFor, saveManifest, sameFileHash, sha256, sha256File } from "../../finish/lib/profile.mjs";

const APPROVAL = "dev/icons/health-pass/finish-approval.json";
const RECEIPT = "dev/icons/health-pass/finish-integration-r08.json";
const approval = JSON.parse(fs.readFileSync(abs(APPROVAL), "utf8"));
const profile = loadProfile();
assert.equal(profile.id, "noe-m9-r08");
// Profil niesie dokładnie zatwierdzone kolory i geometrię.
for (const [plate, colours] of Object.entries(approval.colours)) {
  for (const key of ["glyph", "rim", "ground"]) assert.equal(profile.healthPlates[plate][key], colours[key], `${plate}.${key}`);
}
assert.deepEqual(profile.healthPlates.choroby.polygon, approval.geometry.chorobyOuterPolygon);
assert.deepEqual(profile.healthPlates.fobie.polygon, approval.geometry.fobieOuterPolygon);
assert.equal(profile.healthPlates.geometry.glyphInsetFraction, approval.geometry.glyphInsetFraction);
assert.equal(profile.healthPlates.geometry.glyphBoxFraction, approval.geometry.glyphBoxFraction);
assert.equal(profile.healthPlates.geometry.innerPlateInsetCssPixels, approval.geometry.innerPlateInsetCssPixels);
assert.equal(profile.healthPlates.geometry.referenceCssPixels, approval.geometry.referenceCssPixels);

const masters = new Map(approval.whiteMasters.flatMap(m => m.files.map(f => [f.path, f.sha256])));
const manifest = loadManifest();
const radiusRatio = profile.geometry.groundCornerRadiusAtWorkingSize / profile.geometry.workingCssPixels;
const profileSha256 = sha256File(abs("dev/icons/finish/style-profile.json"));
const health = manifest.entries.filter(e => e.kind === "icon" && ["disease", "phobia"].includes(e.family));
assert.equal(health.length, 22);
const entries = [];
for (const entry of health) {
  assert.ok(masters.has(entry.source), `${entry.id}: master spoza zatwierdzenia`);
  assert.equal(entry.sourceSha256, masters.get(entry.source), `${entry.id}: master zmieniony od zatwierdzenia`);
  assert.ok(sameFileHash(abs(entry.source), entry.sourceSha256), `${entry.id}: plik mastera`);
  const recipe = { ...recipeFor(profile, entry.family), radiusRatio };
  assert.equal(entry.recipe, `${profile.id}#${recipe.name}`);
  assert.match(entry.outputPixelSha256 ?? "", /^[a-f0-9]{64}$/, `${entry.id}: brak eksportu — najpierw build:finish --ids`);
  assert.ok(fs.existsSync(abs(entry.outputs[0].path)), `${entry.id}: brak pliku eksportu`);
  const recipeSha256 = sha256(JSON.stringify(recipe));
  entry.review = { status: "approved", date: "2026-11-29", approval: APPROVAL, profileSha256, sourceSha256: entry.sourceSha256, recipeSha256, outputPixelSha256: entry.outputPixelSha256 };
  entries.push({ id: entry.id, source: entry.source, output: entry.outputs[0].path, sourceSha256: entry.sourceSha256, recipeSha256, outputPixelSha256: entry.outputPixelSha256 });
}
const receipt = {
  schema: "noe-finish-approval/v1", date: "2026-11-29", status: "approved", profile: profile.id, profileSha256,
  authorization: approval.approval, scope: approval.scope, design: APPROVAL,
  comparedWithFrozenPreview: { path: approval.frozenPreview.path, sizes: [16, 24, 32, 44, 64], result: "same shapes, colours and scale; rim follows the approved 1 px at 44 px" },
  subjectCount: entries.length, entries
};
if (fs.existsSync(abs(RECEIPT))) assert.deepEqual(JSON.parse(fs.readFileSync(abs(RECEIPT), "utf8")), receipt, "Pokwitowanie jest niezmienne");
else fs.writeFileSync(abs(RECEIPT), `${JSON.stringify(receipt, null, 2)}\n`);
saveManifest(manifest);
console.log(JSON.stringify({ approved: entries.length, profile: profile.id }));
