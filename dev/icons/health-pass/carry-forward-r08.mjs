/**
 * Profil noe-m9-r08 (2026-11-29) dodaje tylko rodziny `disease` i `phobia` (tabliczki Chorób i Fobii). Zatwierdzenia
 * 782 wcześniejszych wykończeń wiążą hash profilu, więc nowa wersja unieważniłaby je wszystkie. Ten skrypt przenosi je
 * na r08 **tylko** tam, gdzie nic się nie zmieniło: ten sam master (hash pliku i zapisany w zatwierdzeniu), ta sama
 * receptura (hash receptury z r08 równy zatwierdzonemu), istniejący eksport. Piksele sprawdza potem
 * `npm run build:finish -- --check`, które renderuje każdy zatwierdzony temat i porównuje z zatwierdzonym hashem.
 *
 * Pierwotne zatwierdzenie zostaje (`approval`, `date`); dochodzi `carriedForward` z hashem profilu r07-v2.
 * Pokwitowanie: dev/icons/health-pass/profile-r08-carry-forward.json (niezmienne — drugi przebieg musi dać to samo).
 *
 *   node dev/icons/health-pass/carry-forward-r08.mjs
 */
import fs from "node:fs";
import assert from "node:assert/strict";
import { abs, loadManifest, loadProfile, recipeFor, saveManifest, sameFileHash, sha256, sha256File } from "../../finish/lib/profile.mjs";

const PREVIOUS = "dev/icons/finish/profiles/noe-m9-r07-v2.json";
const CURRENT = "dev/icons/finish/style-profile.json";
const RECEIPT = "dev/icons/health-pass/profile-r08-carry-forward.json";

const profile = loadProfile();
assert.equal(profile.id, "noe-m9-r08");
assert.equal(profile.basedOn, "noe-m9-r07-v2");
const previous = JSON.parse(fs.readFileSync(abs(PREVIOUS), "utf8"));
// r08 = r07-v2 + healthPlates + dwie rodziny + opis zatwierdzenia; reszta bajt w bajt ta sama.
for (const key of ["geometry", "theme", "sources", "previewSelection", "actionCosts", "unavailability", "stateComposition"]) {
  assert.deepEqual(profile[key], previous[key], `profil r08 zmienia „${key}”`);
}
for (const [family, def] of Object.entries(previous.contentFamilies)) assert.deepEqual(profile.contentFamilies[family], def, `rodzina ${family}`);
for (const [key, value] of Object.entries(previous.treatments)) assert.deepEqual(profile.treatments[key], value, `treatments.${key}`);

const manifest = loadManifest();
assert.equal(manifest.profile, profile.id);
const radiusRatio = profile.geometry.groundCornerRadiusAtWorkingSize / profile.geometry.workingCssPixels;
const profileSha256 = sha256File(abs(CURRENT));
const approved = manifest.entries.filter(e => e.kind === "icon" && e.review?.status === "approved" && !["disease", "phobia"].includes(e.family));
const fromProfiles = new Set();
const carried = [];
for (const entry of approved) {
  const review = entry.review;
  const from = review.carriedForward?.fromProfileSha256 ?? review.profileSha256;
  assert.ok(sameFileHash(abs(PREVIOUS), from), `${entry.id}: zatwierdzone przy innym profilu niż r07-v2`);
  fromProfiles.add(from);
  assert.equal(review.sourceSha256, entry.sourceSha256, `${entry.id}: master`);
  assert.ok(sameFileHash(abs(entry.source), entry.sourceSha256), `${entry.id}: plik mastera zmieniony`);
  const recipe = { ...recipeFor(profile, entry.family), radiusRatio };
  assert.equal(sha256(JSON.stringify(recipe)), review.recipeSha256, `${entry.id}: receptura r08 różni się od zatwierdzonej`);
  assert.equal(entry.recipe, `${profile.id}#${recipe.name}`, `${entry.id}: receptura w manifeście`);
  assert.ok(fs.existsSync(abs(entry.outputs[0].path)), `${entry.id}: brak eksportu`);
  assert.equal(entry.outputPixelSha256, review.outputPixelSha256, `${entry.id}: hash wyniku`);
  entry.review = {
    ...review,
    profileSha256,
    carriedForward: review.carriedForward ?? { from: "noe-m9-r07-v2", fromProfileSha256: from, date: "2026-11-29", by: "dev/icons/health-pass/carry-forward-r08.mjs" }
  };
  carried.push(entry.id);
}
assert.equal(carried.length, 782, "oczekiwane 782 zatwierdzone tematy");

const receipt = {
  schema: "noe-finish-carry-forward/v1", date: "2026-11-29", from: "noe-m9-r07-v2", to: profile.id,
  fromProfileSha256: [...fromProfiles], toProfileSha256: profileSha256,
  rule: "same master, same recipe hash under r08, existing export; pixels re-verified by build:finish --check",
  carried: carried.length, ids: carried
};
if (fs.existsSync(abs(RECEIPT))) {
  const old = JSON.parse(fs.readFileSync(abs(RECEIPT), "utf8"));
  assert.deepEqual(old, receipt, "Pokwitowanie jest niezmienne");
} else fs.writeFileSync(abs(RECEIPT), `${JSON.stringify(receipt, null, 2)}\n`);
saveManifest(manifest);
console.log(JSON.stringify({ carried: carried.length, from: [...fromProfiles], to: profileSha256 }));
