# Default artwork — three concepts each, 2026-11-28

**Five review cards, 15 candidates**, generated with the **OpenAI built-in image_gen tool**
as three partial 3×3 atlases, Batches 151–153. **All five are approved, delivered and wired**
as of 2026-11-29. [Exact selected bytes and decisions](reviewed-installed.json),
[integration and checks](integration-20261129.json).

Open **Pracownia grafik → Ikony — ocena** from the existing local project hub
(`npm run fvtt -- hub`). This reuses the shared reviewer and all earlier saved decisions.
The GM's latest saved fox choice was the earlier variant A (`batch149-inteligencja`),
also delivered exactly, completing the earlier 38-subject pass.

| Subject | A · Batch 151 | B · Batch 152 | C · Batch 153 |
|---|---|---|---|
| Default character | Traveller with backpack, jacket and broad strap | Complete traveller walking in a practical coat | Scarf and goggles with pack straps |
| Default NPC | Work cap and jacket | Plain civilian in a turned-collar jacket | Anonymous inhabitant in a rain hood |
| Default encounter | Road barrier and rifle | Two tyres and pump shotgun | Sandbag barrier and carbine |
| Default Klasa | Plain field jacket and dog tag | Open field manual and dog tag | Utility harness, role patch and dog tag |
| Default Profesja | ID badge clipped to a work pocket | Lanyard credential and carpenter pencil | Hand presenting an occupational card |

The imagery uses pure-white masses and broad black cuts, practical post-apocalyptic objects,
neutral adult anatomy and restrained faces. No lettering, fantasy helmets or dragon motifs.
The class icon stays generic across the six actual classes; the profession badge stays generic
across professions. These are concepts for review, not an approved universal emblem.

## Saved files and prompts

- [jobs.json](jobs.json): all three exact prompts and project-relative reference paths.
- [subjects.json](subjects.json): the 15 subject briefs and human-readable concept labels.
- [prepare.py](prepare.py): preparation and registration through the existing manifest merger.
- [registered.json](registered.json): receipt for five cards / 15 candidates, preserving
  all 630 older cards and the exact saved feedback bytes at registration.
- [browser-check.json](browser-check.json): live reviewer load and image checks.

Original generated atlases are preserved as `dev/icons/in/Batch_151.png` through
`Batch_153.png`, with exact copies under each candidate directory's
`raw/batch-<number>-atlas-a.png`. Normalized outputs are saved in:

- [Batch 151](../review/candidates/batch-151/): A candidates.
- [Batch 152](../review/candidates/batch-152/): B candidates.
- [Batch 153](../review/candidates/batch-153/): C candidates.

Each directory contains `character`, `npc`, `encounter`, `class` and `profession` as
PNG/WEBP/SVG trios, the frozen `batch.json`, exact `prompts.json`, generation/source hashes,
`normalization.json`, `validated.json`, and `raw/inventory-preview.png` with 64/32/24/16 px views.
The A batch also holds unchanged snapshots of the five existing system SVGs for comparison.
Unused atlas cells 6–9 are declared empty and validated by the normalizer.

## Validation and integration

The existing `placeholder-pass/process.py` split and normalized each atlas. All 15 candidates
pass exact-pixel PNG/WEBP/embedded-WEBP SVG equivalence, 256×256 RGBA, pure-white visible
pixels, and at least 20 px margins. All three size sheets were visually inspected at
64/32/24/16 px. The full candidate validator now passes **1,095 PNG/SVG pairs**, including
the two later fox revisions.

The five default cards are now resolved, with all three candidates per subject retained.
The reviewer has no broken images. Prior saved feedback was preserved. No review decisions
were submitted during checks.

`accept.py --apply` copied the exact selected SVG/WEBP pairs to `icons/defaults/`:
character A151, NPC B152, encounter C153, class B152, profession B152.
`scripts/config/default-artwork.mjs` maps these five document defaults and the four matching
native compendium tabs. The existing placeholder detector recognises the new character/NPC
filenames already. The [audit](../default-artwork-audit-20261128.md) keeps reuse findings separate.

Sandbox verification created three actors, two standalone class/profession items and one
custom-art actor. All default paths decoded, actor portrait/token paths matched, custom art
was retained, and all six scratch documents were deleted. Two native creation dialogs rendered
all five approved glyphs; [screenshot/check](ui-check-20261129.json). The dialogs were closed.
The `Kreator → ikony-domyslne` probe describes the GM's checks; no station was reset.

`npm test` and all 12 finish tests passed. The manifest has 834 subjects and zero assignment
gaps: 782 previous finish approvals are preserved, 52 entries remain planned. Existing 787
finish rasters pass consistency checks. No new finish-pixel approval was inferred.
No pack builds, campaign migrations/reloads or Poligon reseeding were performed.

## Poligon rollout — 2026-11-29

The GM then found the old adventurer still visible in Poligon. The first delivery had
updated module defaults and verified them in the sandbox, but had not refreshed Poligon
or migrated its stored placeholder paths. Live inspection confirmed both: the client
still had stock CONFIG entries, and 90 existing actors and 90 placed tokens retained the
original dnd5e character SVG as a stored value. A default change affects future creation;
it does not rewrite existing actor portraits, prototype textures or scene-token textures.

Completed `fvtt reload --profile=poligon`, then used the live document API to replace only
exact matching legacy dnd5e defaults. Updated 90 portraits and 90 prototype textures on
90 actors, plus 90 placed-token textures across 18 scenes. Verification compared artwork
for all 578 actors and artwork/placement/transforms for all 566 scene tokens: custom art
and token positions, sizes and rotations were preserved. Zero legacy actor/token paths
or visible old image elements remain. New CONFIG entries, the INT glyph and the decoded
replacement images were also checked.

[Rollout verification and screenshot](poligon-rollout-20261129.json). A field-level rollback
snapshot is kept privately under ignored `logs/default-artwork/`. No station reset,
compendium rebuild or campaign update was needed. Existing pack-staleness findings from
other source changes are separate from this default-artwork rollout.
