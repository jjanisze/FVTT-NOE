# Missing glyphs — two variants, 2026-11-27

38 subjects from the three open requests in [MISSING.md](../MISSING.md): 31 backpack
objects, six abilities and light-armour proficiency. Each subject has two independently
generated designs, A and B, in Batches 129–138. The canonical generation plan is
[subjects.json](subjects.json); exact tool prompts and reference hashes are frozen beside
each batch in `../review/candidates/batch-<number>/`.

**Current: all 38 approved glyphs delivered and wired.** All 31 backpack icons, the jacket
and six Cechy are complete. The final saved fox choice is the earlier long-eared A from
Batch 149, preserved exactly in the [final delivery receipt](reviewed-installed-r5.json).
The [2026-11-29 integration record](../default-pass/integration-20261129.json) covers its
configuration and the five additional approved default-document graphics.

The GM also requested a more bulging mutant cranium. Two edits of the then-selected Batch 150
source were generated with the built-in image tool as Batches 154–155, normalized, inspected
at 64/32/24/16 px and added to the existing card. The GM subsequently approved the earlier
Batch 149 A. That exact choice was delivered; the cranial edits and all older candidates
remain preserved in history. [Exact edit prompts](revision-jobs-r6.json),
[original note](revision-feedback-before-r6.json), [registration](revision-registration-r6.json).

Use the existing built-in OpenAI image tool and 3×3 atlas workflow from
[Pipeline.md](../Pipeline.md). Batches 135/136 have four active cells; 137/138 have seven.
Unused trailing cells must stay black. Normalize each atlas with the existing
`placeholder-pass/process.py --batch=<number>`, then validate and compare both designs
at 64/32/24/16 px. The reviewer receives one card per subject with both candidates.

Raw generations, normalization reports, format validation and saved GM decisions are
separate records. Candidate generation does not deliver an asset. After the GM selects
and approves exact pixels, install the approved SVG/WEBP pair and implement the specific
consumer mapping named in MISSING.md. Preserve the distinction between maintenance oil,
household oil, grease, alcohol solvent and rust remover; use the canonical source keys
when wiring the backpack configuration.

The first pass produced **76 candidates on 38 A/B review cards**.
The built-in OpenAI image tool produced ten atlases and one targeted strength revision.
The original U-shaped rebar read as a magnet; the revised asymmetric rod is the B option.
Its exact prompt is in [strength-correction.json](strength-correction.json).

- [All atlas prompts](jobs.json); batch-local `prompts.json` files additionally record corrections.
- [Registration receipt](registered.json): all 592 older cards and all saved feedback preserved.
- [First-pass production verification](verification.json): generation left 3,126 icons, scripts and pack files unchanged.
- [Incoming review cards](manifest-items.json): exact targets and both candidate hashes.

All ten batches pass the existing exact PNG/WEBP/SVG validator, including required empty
cells; its candidate checker passed 1,030 pairs. Every design was inspected on
the pipeline's 64/32/24/16 px sheet.

To open the queue, use **Pracownia grafik → Ikony** from the existing project desk.
The reviewer retains the first-pass candidates alongside all new options.

## First delivery and revisions — 2026-11-28

**24 approved item glyphs are delivered and wired; 14 revised subjects await selection
from two fresh options each.** The seven remaining backpack objects and one-sleeved
motorcycle jacket are in Batches 139–140. Batches 141–142 edit the original dnd5e
bull, cat, bear, fox, owl and eagle glyphs, keeping a close match to their faces,
poses and directions while adding subtle mutation, ragged fur/feathers and scars.
This follows the GM's updated direction and supersedes the original no-animals brief.

- [Exact installed selections and file hashes](reviewed-installed.json): 24 SVG/WEBP
  pairs copied without re-encoding approved pixels. Their cards are resolved.
- [Original revision decisions and notes](revision-feedback-before.json); selected-source
  hashes are also frozen in each revision batch's `batch.json`.
- [Exact revision prompts](revision-jobs.json), used with built-in OpenAI image generation.
- [Revision registration](revision-registration.json): 28 new candidates, old candidates
  retained; only the 14 revision selections reset to pending, preserving their notes.
- [Integration checks](integration-20261128.json) and [live sandbox inventory check](sandbox-check.json).

Seventeen WKK backpack mappings and seven NOE production-gear mappings now point to
the selected artwork. Equipment packs rebuilt and validated through `fvtt packs`
for campaign, sandbox and Poligon. The campaign stayed stopped; existing campaign
documents were not migrated. No Poligon station was reset or reseeded.

The sandbox inventory rendered all 24 approved glyphs at 44 px; the temporary actor
was removed. Screenshot: `logs/recording-prep/kit-icons-20261128-sandbox.png`.
The new Poligon probe is **Kreator → ikony-plecakow**.
`npm test`, the full 1,058-pair candidate check, exact revision-format checks and
finish consistency checks pass. The live reviewer has 14 pending cards and no broken
image previews.

The semantic finish manifest has 816 icon subjects: the original 782 finish approvals
remain intact; 34 newly discovered backpack consumers remain planned. Their source
glyphs work directly. No new finish approval was inferred from the white-mask approval.

## Second delivery and animal revisions — 2026-11-28

Nine more selected SVG/WEBP pairs are installed unchanged:
seven backpack objects, the one-sleeved light-armour jacket and the Charyzma eagle.
All 33 approved cards are resolved, and their saved decisions remain unchanged.
The scale's description now matches the approved contemporary electronic scale;
prices, weights and mechanics remain unchanged.

- [Nine exact second-round deliveries](reviewed-installed-r2.json).
- [Latest original feedback](revision-feedback-before-r2.json), with selected-source
  hashes frozen in each batch's `batch.json`.
- [Exact built-in image-edit prompts](revision-jobs-r2.json).
- [Ten new candidate registrations](revision-registration-r2.json), two per remaining
  animal; earlier candidates and notes remain available.
- [31-glyph live sandbox inventory screenshot and metrics](sandbox-check-r2.json).
- [Second-round integration checks](integration-r2-20261128.json).

The remaining edits follow the latest notes: asymmetric patchy bull fur; more
ragged cat and owl coats; bald skin patches and an optional boil on the bear,
with no scars drawn over fur; enlarged fox cranium and eyes. New raw atlases,
exact masks, validation and 64/32/24/16 px contact sheets are in Batches 143–144.
The live reviewer has five pending cards, ten new options and no broken images.

The live sandbox checked all 31 equipment images, the Charyzma CONFIG path and
the light-armour Trait display mapping; all 33 images decode. The inventory
renders 31 glyphs at 44 px, and the temporary actor was removed.
The current custom character sheet and creation Cechy step use text labels;
the approved Charyzma path is registered for consumers of ability glyphs.

Campaign, sandbox and Poligon equipment builds and validation pass. The first
static run detected stale review fingerprints after the pack rebuild; rebuilding
the review registry and rerunning `npm test` passes. Finish-family tests pass 12/12;
the candidate checker passes 1,068 pairs, and all ten new revision masks validate.
The finish manifest has 824 subjects with no assignment gaps; the original 782
finish approvals are preserved and 42 new subjects remain planned.

Poligon probes: **Kreator → ikony-plecakow**, **ikony-cech-pancerza** and
**ikony-bieglosci**. No station reset/reseed or campaign document migration ran.

## Third delivery and final two revisions — 2026-11-28

The GM selected **Siła from Batch 144**, **Zręczność from Batch 142** and
**Mądrość from Batch 143**. Those exact SVG/WEBP pairs are delivered and wired
through `CONFIG.DND5E.abilities.str/dex/wis.icon`; the approved Charyzma eagle
is unchanged. Earlier candidates were retained, so the selected older cat is
delivered as requested rather than being replaced with the newest version.

- [Exact third-round selections and installed hashes](reviewed-installed-r3.json).
- [Latest original revision notes](revision-feedback-before-r3.json).
- [Exact built-in image-edit prompts](revision-jobs-r3.json).
- [Four new options on two review cards](revision-registration-r3.json).
- [Native sandbox SVG component check and screenshot](ui-check-r3.json).
- [Third-round verification](integration-r3-20261128.json).

Kondycja now starts from the GM-selected **original** bear: the viewer-left eye
is replaced with blank, fully healed skin, without an eye-patch accessory or
an open wound. Inteligencja starts from the selected brainy fox: enlarged eyes
are preserved, the ears move apart, and their roots join a coherent cranial vault.
Each has two options in Batches 145–146; earlier versions and exact feedback survive.

The native `dnd5e-icon` component renders all four approved Cechy at 64/32/24/16 px
in a clearly labelled sandbox preview. Screenshot:
`logs/recording-prep/kit-cechy-20261128-r3.png`. The temporary dialog was closed;
no documents were created. This checks the configured glyph components; the custom
character sheet and Cechy creation step still use their existing text labels.

`npm test`, 12 finish tests, all 1,072 candidate pairs, the four new exact masks
and finish consistency checks pass. The semantic manifest has 827 subjects and no
assignment gaps: 782 earlier finish approvals remain intact, 45 subjects are planned.
This round changed ability-icon configuration only; compendium content did not change.
The running campaign was not reloaded or migrated. The sandbox session was restored
through `fvtt login` for verification.

## Fourth revision — 2026-11-28

Both remaining subjects requested another edit; no new production delivery was approved.
The 36 installed glyphs and their saved approval records remain exact.

- Bear: add a single X-like healed mark over the selected missing-eye skin patch.
- Fox: retain the selected head shape and ear placement; option A adds sparse broad
  forehead folds, option B adds two restrained branching vein motifs.

[Exact feedback](revision-feedback-before-r4.json),
[built-in image-edit prompts](revision-jobs-r4.json) and
[registration receipt](revision-registration-r4.json).
Raw atlases, source hashes, normalized masks and 64/32/24/16 px contact sheets:
`dev/icons/review/candidates/batch-147/` and `batch-148/`.
The four new exact PNG/WEBP/SVG masks and the full 1,076-pair candidate check pass.
The existing reviewer presents both new options first and retains all previous candidates.
This round changes review candidates and metadata only.

## Final ear-length revision and bear delivery — 2026-11-28

The GM approved **Kondycja from Batch 148**. Its exact X-marked bear SVG/WEBP pair
is installed and assigned to `CONFIG.DND5E.abilities.con.icon`; 37 requested subjects
are now delivered. [Exact selection, decision and installed hashes](reviewed-installed-r4.json).

Only Inteligencja remains. The selected **Batch 147 fox with three forehead folds**
gets longer pointed ears; its head, eyes, folds, wide ear roots and face are retained.
Two ear-length variants are in Batches 149–150, with exact
[feedback](revision-feedback-before-r5.json), [built-in image-edit prompts](revision-jobs-r5.json)
and [registration receipt](revision-registration-r5.json).

Both masks pass exact PNG/WEBP/SVG checks and inventory-size inspection.
`npm test`, 12 finish tests, the full 1,078-pair candidate check and finish
consistency checks pass. The live reviewer has one pending card, two new options
and no broken image previews. No campaign reload/migration or pack rebuild ran.

All five approved Cechy render through the native `dnd5e-icon` component at
64/32/24/16 px in a clearly labelled sandbox preview; no documents were created.
[Metrics and screenshot](ui-check-r4.json), [final-round checks](integration-r5-20261128.json).
The semantic manifest has 828 subjects and no assignment gaps, preserving 782
earlier finish approvals; 46 new subjects remain planned.
