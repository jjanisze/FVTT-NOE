# Choroby and Fobie — 2026-11-29

**Current: all 22 subjects approved, delivered and wired. Szaleństwo bostońskie A170
closes the artwork queue. Separate family finishes are under discussion.** The first pass produced 53 candidates: two for
each of 13 diseases and three for each of nine phobias. Generated using the **OpenAI built-in image_gen
tool**, following the established 3×3 atlas, white-mask and local-review pipeline.
Open **Pracownia grafik → Ikony — ocena** from the project hub (`npm run fvtt -- hub`).

This covers the entire current catalog: eight chronic diseases, four acquired diseases,
Schizofrenia paranoidalna (WKK), eight NOE phobias and Mizoofobia (WKK). WKK is identified
separately in the card context. Mizoofobia follows its actual game definition, fear of nearby
animals. The disease and phobia effects, medicines and rules have not changed.

## Subjects and prospective destinations

Each path below denotes both `.svg` and `.webp`. The table records the original complete
scope; [first receipt](reviewed-installed.json), [second receipt](reviewed-installed-r2.json)
and [third receipt](reviewed-installed-r3.json), plus [final receipt](reviewed-installed-r4.json),
identify all 22 delivered pairs.
Other paths remain prospective until approved.

| Subject | Prospective stem | Options |
|---|---|---|
| Hemofilia | `icons/choroby/hemofilia` | 2 |
| Niewydolność krążenia | `icons/choroby/niewydolnosc-krazenia` | 2 |
| Syndrom Draculi | `icons/choroby/syndrom-draculi` | 2 |
| Syndrom Thurmana | `icons/choroby/syndrom-thurmana` | 2 |
| Szaleństwo bostońskie | `icons/choroby/szalenstwo-bostonskie` | 2 |
| Osteoporoza | `icons/choroby/osteoporoza` | 2 |
| Paranoja | `icons/choroby/paranoja` | 2 |
| Zaburzenia błędnika | `icons/choroby/zaburzenia-blednika` | 2 |
| Choroba popromienna | `icons/choroby/popromienna` | 2 |
| Szczurza gorączka | `icons/choroby/szczurza-goraczka` | 2 |
| Choroba zakaźna | `icons/choroby/zakazna` | 2 |
| Death Breath | `icons/choroby/death-breath` | 2 |
| Schizofrenia paranoidalna · WKK | `icons/choroby/schizofrenia-paranoidalna` | 2 |
| Akrofobia | `icons/fobie/akrofobia` | 3 |
| Arachnofobia | `icons/fobie/arachnofobia` | 3 |
| Klaustrofobia | `icons/fobie/klaustrofobia` | 3 |
| Mutkofobia | `icons/fobie/mutkofobia` | 3 |
| Nyktofobia | `icons/fobie/nyktofobia` | 3 |
| Pirofobia | `icons/fobie/pirofobia` | 3 |
| Robofobia | `icons/fobie/robofobia` | 3 |
| Rodentofobia | `icons/fobie/rodentofobia` | 3 |
| Mizoofobia · WKK | `icons/fobie/mizoofobia` | 3 |

The stable catalog key `zaburzeniaBledinka` is deliberately retained in metadata even
though the visible disease name and filename use the correct spelling.

## Saved sources, prompts and outputs

- [subjects.json](subjects.json): all 53 subject/concept briefs, source classification and
  stable catalog keys. Source rules: `scripts/config/diseases-data.mjs`,
  `scripts/config/phobias-data.mjs` and their WKK companion catalogs; NOE s. 109–112.
- [jobs.json](jobs.json): the exact seven initial atlas prompts and project-relative style
  references. [prepare.py](prepare.py) freezes batches and registers validated candidates.
- [registered.json](registered.json): 22-card / 53-candidate registration receipt; all older
  cards and saved feedback preserved. [browser-check.json](browser-check.json): live load check.
- Original generated atlases: `dev/icons/in/Batch_156.png` through `Batch_164.png`.
  Each also has an exact preserved copy under its batch's `raw/` directory.
- [B156](../review/candidates/batch-156/) / [B157](../review/candidates/batch-157/):
  disease A/B for the eight chronic subjects plus radiation sickness.
- [B158](../review/candidates/batch-158/) / [B159](../review/candidates/batch-159/):
  disease A/B for rat fever, contagious disease, Death Breath and the WKK disease.
- [B160](../review/candidates/batch-160/), [B161](../review/candidates/batch-161/),
  [B162](../review/candidates/batch-162/): phobia A/B/C, with corrected spider outputs.

Each active batch stores the frozen targets in `batch.json`, exact `prompts.json`,
reference/source hashes, generation status, normalization report, validation and candidate
PNG/WEBP/SVG trios. `raw/inventory-preview.png` shows every candidate at 64/32/24/16 px.
No extra filler subjects were invented: disease B158/B159 each use four active cells and
declare the five trailing cells empty.

## Spider correction and quality checks

The initial spiders included incorrect six-legged silhouettes. The first targeted edit
([B163](../review/candidates/batch-163/), [prompt](spider-correction.json)) repeated that
anatomy and was rejected before registration. A fresh generation explicitly arranging
two upward and two downward leg pairs succeeded in
[B164](../review/candidates/batch-164/), [exact prompt](spider-retry.json).

[correct-spiders.py](correct-spiders.py) stages those three corrected complete icons as
the parent batches' explicit standalone corrections. Their original raw atlases are kept.
Parent `prompts.json` records the retry prompt, output, source/hash and comparison image;
the retry itself used no image references. The reviewer shows only the final three
Arachnofobia candidates, retaining the same A/B/C concepts. Nine generation calls total:
seven initial atlases, one rejected edit and one successful replacement atlas.

All 53 review candidates pass the existing normalizer's exact PNG/WEBP/embedded-WEBP SVG
pixel checks, 256×256 RGBA, pure-white visible pixels and at least 20 px safe margins.
The seven initial size sheets and corrected spider sheet were visually inspected at
64/32/24/16 px. The full candidate validator passes **1,151 PNG/SVG pairs**, including
the three intermediate validated correction outputs. The reviewer loads all **212 image
elements** on the 22 cards without broken images. Prior feedback was preserved.

## Integration after approval

Copy only the exact approved SVG/WEBP pairs and add their credits. Wire catalog keys into
the health panel, the disease/phobia creation step and owned disease ActiveEffect images.
These are disease identities and phobia triggers, distinct from medicine-item icons,
active bleeding or the general Przerażenie condition. Preserve custom entries' fallback
and explicitly handle the existing WKK aliases.

Verify in the sandbox, then reload the GM's actual Poligon client and refresh relevant
stored module-owned effect images if required. Changing config only does not update
existing document images; the prior default-artwork rollout demonstrated that distinction.
Keep unrelated custom art and effects intact. New finish-pixel approval remains separate.

The initial generation changed dev assets and review metadata only. The subsequent
approved delivery and integration are recorded below.

## First feedback round: delivery, revisions and rollout

The GM approved 13 exact candidates: Hemofilia B157, Niewydolność krążenia B157,
Zaburzenia błędnika B157, Szczurza gorączka A158, Choroba zakaźna B159, Schizofrenia
paranoidalna A158; Akrofobia A160, Arachnofobia C162, Klaustrofobia A160, Nyktofobia A160,
Pirofobia B161, Robofobia B161 and Mizoofobia C162.
[accept.py](accept.py) copies only the selected SVG/WEBP bytes, validates masks and hashes,
preserves saved approvals and records [the receipt](reviewed-installed.json).

Nine revise notes became two selected-source edits each in B165/B166: turn away from the
sun; cymbal monkey inside a head; symbolic fuse-head; lengthwise bone fissure; observer
eyes behind the gaze; radiation rays; wider mouth and soft breath cloud; mutant pupils,
closed mouth and veins; fiercer rat biting an intact hand. Cartoon-bomb and toy-monkey
shorthand are explicit GM requests for those two symbols. Rays remain solid white marks
within the established mask format; bites are non-graphic and show no wound or blood.
[Exact prompts](revision-jobs-r1.json), [original saved notes](revision-feedback-before-r1.json),
[registration](revision-registration-r1.json), [revision helper](revisions-r1.py).
Older candidates remain selectable, and all other approvals are preserved.

`scripts/config/health-icons.mjs` maps six disease and seven phobia keys. The health panel,
compact Stan strip and rolled/accepted creation cards use the shared 32 px glyph component.
An identity wrapper keeps the glyph beside the name while controls wrap below. Unapproved
and custom keys keep their prior fallback. Owned disease effects use the approved image;
an image-only refresh writes only `img`, retaining a GM-disabled effect. Custom effect art
is preserved. No disease rules, stages, doses, rolls or modifiers changed.

[Sandbox check](sandbox-check-r1.json): 13 detailed glyphs, 13 strip glyphs, 26 decoded images,
aligned labels, four rolled-choice and two accepted-choice icons, five owned effects;
disabled and custom-art effects survived both resync and reload. The one scratch actor
and its embedded effects were removed. Screenshot is referenced in the report.

The real Poligon client was refreshed through `fvtt`; its expired session was restored
through `fvtt login`. Its two existing owned disease effects kept their ids, names, changes,
statuses and disabled state; the approved rat-fever image updated, while pending Paranoja
kept its fallback. [Integration and rollout](integration-r1.json). Lazaret's new
`ikony-chorob-fobii` probe describes the checks; the station was not reseeded.

`npm test` and all 12 finish tests pass. The finish manifest has 847 subjects and zero
assignment gaps: 782 prior finishes remain approved, 65 entries remain planned; no new
finish-pixel approval was inferred. Existing 787 finish rasters pass consistency checks.
The full candidate validator passes 1,169 PNG/SVG pairs. The reviewer has 13 resolved
health cards, nine pending cards, 18 new choices, 152 loaded images and no broken previews.
No pack rebuild or campaign reload/migration was performed.

## Second feedback round: six approvals and three focused revisions

Six more exact selections are delivered: Syndrom Draculi A165, Syndrom Thurmana B166,
Paranoja B166, Choroba popromienna A165, Death Breath A165 and Rodentofobia B166.
[Delivery receipt](reviewed-installed-r2.json) preserves saved approvals and hashes;
`python dev/icons/health-pass/accept.py --check` verifies all 19 installed pairs.
The catalog now maps 11 disease and eight phobia keys.

The three remaining notes became two variants each in B167/B168: a mean, short-tempered
expression on the fuse-head; a short diagonal fracture across the bone with all dots
removed; and the original mutant nose restored above a lower closed mouth. Each edit
uses the exact selected source. The mutant's older nose is a supporting reference only.
[Exact prompts](revision-jobs-r2.json), [saved notes](revision-feedback-before-r2.json),
[registration](revision-registration-r2.json), [helper](revisions-r2.py).

Bone B initially repeated the lengthwise fissure. A focused edit using the successful
bone A produced one short crossing fracture with a small angular jog in B169. Its
validated complete glyph replaces only bone B through the normalizer's explicit
standalone-correction input. The original atlas remains intact, and parent prompts
record the replacement source, prompt and hash. [Correction prompt](bone-correction-169.json),
[helper](correct-bone.py). This round used three built-in image generation calls.
All six final revisions were inspected at 64/32/24/16 px. The full validator passes
1,176 PNG/SVG pairs. The reviewer shows three pending cards, six new choices, 76 loaded
images and no broken previews; older candidates and all 19 approvals are preserved.

[Sandbox check](sandbox-check-r2.json): 19 detailed and 19 strip glyphs, 38 decoded images,
aligned 32 px labels, four rolled-choice and two accepted-choice glyphs, ten owned
effects. A core-image refresh preserved a disabled effect; resync also preserved its
custom artwork. The scratch actor and its embedded effects were removed after capture.
The screenshot is referenced in the report.

Poligon was refreshed through `fvtt`. Its existing Paranoja effect now uses the approved
image; both existing owned effects retained their ids, rules, statuses and disabled
state. [Integration and rollout](integration-r2.json). Lazaret's
`ikony-chorob-fobii` probe covers 19 approved glyphs and the three pending subjects;
the station was not reseeded. No campaign reload/migration or pack rebuild was needed.

Static checks and all 12 finish tests pass. The finish manifest has 853 subjects and
zero assignment gaps: 782 prior finishes remain approved and 71 remain planned.
Existing 787 finish rasters pass consistency checks; no new finish approval is inferred.

## Third feedback round: one subject left

Osteoporoza B168 (the B169 crossing-fracture correction) and the original Mutkofobia A160
were approved and delivered as exact saved selections. The older mutant choice is
intentional: the GM selected A160, so no newer redraw was substituted.
[Delivery receipt](reviewed-installed-r3.json). All nine phobias and 12 of 13 diseases
now have approved artwork and runtime mappings.

The remaining Szaleństwo bostońskie note rejects the cartoon look, simplicity and
anatomy. It was saved under a pending decision; the GM's accompanying request to finish
the one remaining icon supplies the revision scope. That exact note and decision remain
archived without manufacturing a revise or approve verdict. Two redraws in B170/B171
retain the short fuse and mean expression, replacing the circular head with a natural
adult profile and three-quarter view. Eyes, nose, ear, closed lips, jaw and neck receive
substantial anatomical cuts. [Exact prompts](revision-jobs-r3.json),
[original feedback](revision-feedback-before-r3.json), [registration](revision-registration-r3.json),
[helper](revisions-r3.py). Two built-in image generation calls; full atlas originals,
normalized trios and 64/32/24/16 px size previews are in each batch directory.

[Sandbox check](sandbox-check-r3.json): both newly delivered identities render in the
detailed panel and Stan strip with aligned 32 px glyphs. All 21 approved SVGs decode;
the Osteoporoza owned effect uses the approved image. Four rolled and two accepted
creation choices show the correct artwork. The pending Boston disease retains its
fallback. The scratch actor and its effect were removed after screenshot capture.

Poligon was refreshed through `fvtt` and loads all 21 mappings; its two existing owned
effect sources are entirely unchanged. Lazaret's `ikony-chorob-fobii` probe covers 21
approved graphics and the one pending subject, without reseeding the station.
[Integration report](integration-r3.json). No pack rebuild or campaign migration.

The candidate validator passes 1,178 PNG/SVG pairs. The reviewer shows one pending card,
two new options, 32 loaded images and no broken previews. All 21 approvals and older
candidates are preserved. Static checks pass; the finish manifest has 855 subjects,
zero gaps, 782 unchanged approvals and 73 planned finishes. Existing 787 finish rasters
pass consistency checks.

## Final approval and finish exploration

Szaleństwo bostońskie A170 was approved and delivered exactly; all 13 diseases and nine
phobias now have approved masters and runtime mappings.
[Final receipt](reviewed-installed-r4.json), [integration check](integration-r4.json).
The final sandbox check covers the new glyph in detailed/compact health views, creation
and its owned effect, and decodes all 22 approved assets. Poligon was refreshed.

The GM requested a distinct design language for disease and phobia finishes while
preserving every approved silhouette. [Comparison board](../review/health-finish-proposals.html)
explores three paired treatments: clinical registration brackets / broken perception arcs;
notched specimen tag / interrupted octagon; matte enamel / smoked lens. It uses the
exact approved masks and provides 16/24 px samples plus 32/44/64 px working sizes,
light-surface and grayscale controls. The final direction-2 design is now approved below;
the current runtime finish profile and its 782 approvals are unchanged. All 74 later
semantic finish entries remain planned until their exports and routing are implemented.

The GM selected direction 2 and accepted the shown Choroby treatment. Fobie now use a
rectangular frame with top-right and bottom-left corners clipped, opposite to Choroby's
top-left and bottom-right cuts. Both have the same 8% glyph inset and a 1:1 image-scale
ratio. Fobie keep the pink/plum palette and approved shapes. The focused preview shows
all nine phobias. Border clearance was checked across 16/24/32/44/64 px, including
Klaustrofobia. [Current request and verification](finish-feedback-r2.json),
[earlier octagonal revision](finish-feedback-r1.json), [current finish direction](finish-directions.md).
The GM approved this final treatment. [Frozen design approval](finish-approval.json),
[approved preview snapshot](approved-finish-preview.html) and
[integration handoff for Claude](../../../HANDOFF_health_icon_finishes.md).
The white artwork is live; coloured-frame exports and runtime routing remain for the
creation agent, as requested. [Current actual-sheet check](sandbox-check-r5.json) records
six detailed and six strip glyphs, all 22 assets decoded and the screenshot path.
