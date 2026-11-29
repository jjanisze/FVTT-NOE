# Choroby / Fobie: approved finishes and creation integration — 2026-11-29

> **Done 2026-11-29 (creation agent).** Profile `noe-m9-r08` adds the `disease` and `phobia` families
> (`healthPlates` in `dev/icons/finish/style-profile.json`, raster role `health` in `dev/finish/raster.py`). The 22
> exports are in `icons/finished/{disease,phobia}/` (128 px, lossless WEBP), approved and bound to their pixels
> ([receipt](dev/icons/health-pass/finish-integration-r08.json)); the 782 earlier approvals were carried forward only
> after their master, recipe hash and export were verified unchanged
> ([receipt](dev/icons/health-pass/profile-r08-carry-forward.json)), and `build:finish --check` re-rendered all of
> them against the approved pixels. `getHealthIcon()` now returns the finished plate (`whiteHealthIcon()` keeps the
> master), so the panel, the Stan strip, creation step 7 and disease effects share one result; existing effects pick
> up the plate on the GM's next load, custom art and a manual disable stay. Quench `choroby` covers it.
> Compared with the frozen preview at 16/24/32/44/64 px: same shapes, colours and scale. The rest of this file is
> the original handoff.

The GM approved the final direction-2 treatment and prefers Claude, who is working on
character creation, to handle finish integration. All 22 white masters are already
delivered and wired. The new olive/pink plates are approved designs, still shown only
in the developer preview. No coloured health WEBP exports or runtime finish routing
were implemented by this handoff. Do not mistake the existing white-icon wiring for
completed plate integration.

## Exact approved design

- [Approval, colours, geometry and all 22 source hashes](dev/icons/health-pass/finish-approval.json).
- [Frozen approved preview](dev/icons/health-pass/approved-finish-preview.html).
- [Current review page](dev/icons/review/health-finish-proposals.html), served by the icon reviewer.
- [Design history and size measurements](dev/icons/health-pass/finish-directions.md).

Choroby: olive specimen rectangle, top-left and bottom-right corners clipped.
Fobie: pink/plum rectangle, top-right and bottom-left corners clipped. Both use 17%
corner cuts, continuous borders and the same 8% glyph inset on every side. The glyph
canvas is 84% of the badge, a 1:1 family scale ratio. Apply this to the full original
256×256 master including its transparent margins; do not crop to the alpha bounding
box before scaling. No shape, anatomy or internal-cut edits are requested.

The inner plate is inset 1 CSS px at the 44 px reference size and uses the same polygon
fractions in its inset rectangle, as the frozen CSS demonstrates. Export from this
reference geometry, keeping antialiasing and padding. The raster output should retain
transparent pixels outside the plate. The current game UI uses the dark palette;
the approval also records the comparison board's light-surface colours for reference.

The previous interrupted octagon and 16% glyph inset are rejected/superseded. Do not
reintroduce either. Fobie must retain the approved pink palette.

## What is live already

`scripts/config/health-icons.mjs` maps all 13 disease and nine phobia keys to exact white
SVG masters. `getHealthIcon(kind,key)` returns those paths; aliases include choroba/disease
and fobia/phobia. Preserve canonical `zaburzeniaBledinka` spelling. Unknown/custom keys
retain their existing fallback.

`scripts/ui/health-icons.mjs` exports `healthGlyph()`, using the shared 32 px glyph helper.
It is already called by `scripts/actors/health-panel.mjs` for the detailed health rows and
compact Stan strip, and by `scripts/actors/tworzenie-choroba.mjs` for rolled and accepted
creation choices. The latter file is being worked on with the GM: this handoff did not
edit it or other creation code.

`scripts/actors/disease-effects.mjs` already uses `diseaseEffectIcon()`. Image-only refreshes
write only `img`, preserving manually disabled effects; custom effect artwork is kept.
`isManagedDiseaseIcon()` currently recognises core biohazard and `icons/choroby/` masters.
When routing to finished paths, include module-owned finished disease paths in that
recognition so future refreshes remain idempotent and custom artwork stays untouched.

The actual Poligon was refreshed during white-artwork delivery. Its existing rat-fever
and Paranoja effects already have their approved white art. No station was reseeded.

## Remaining integration

1. Add the two approved treatments to the existing finish pipeline. A visual change
   requires a new official profile version. The current `noe-m9-r07-v2` recipe resolver
   supports character/equipment/operation treatments; neither health plate is implemented.
   Currently `dev/finish/families.mjs` assigns all health masters to `shared` as planned
   entries. Give the two catalogs explicit recipes/families rather than exporting neutral
   shared grounds.
2. Preserve the existing 782 approved finishes and their pixel hashes. Approval checks
   bind the whole profile hash in `dev/finish/build-finish.mjs`; a profile extension must
   carry existing approvals forward with verified unchanged recipes/pixels. Do not silently
   invalidate them, redraw them, or approve the unrelated 52 later subjects.
3. Generate the 22 health exports through `npm run build:finish`, normally at the existing
   config-subject 128 px size, lossless WEBP. Generate runtime lookup data through the
   engine. Retain the exact approved white SVG/WEBP masters as immutable sources.
4. Route the shared health resolver through the new finishes, using the established
   `finishedIcon()` indexes/helper where suitable. The panel, Stan strip and creation
   step should receive one consistent result. Existing owned disease effect images also
   need the finished paths while retaining their identity, rules and disabled state.
5. Check the sheet and actual creation flow in the sandbox. Compare all nine Fobie,
   especially Klaustrofobia, at 16/24/32/44/64 px against the frozen preview. Check newly
   created and existing effects, a manually disabled effect, and custom effect artwork.
   Existing Lazaret probe: `ikony-chorob-fobii`.
6. Refresh sandbox/Poligon clients through `fvtt` when ready; do not reseed the station.
   No campaign testing or rollout was performed for the new coloured finishes.

The approval authorizes faithful implementation of this design. No further redesign
or repeated design confirmation is required.

## Packs and verification

No pack rebuild is required for the sheet/creation/effect icon routing: these identities
are config-driven health entries, not disease/phobia Item compendia. The `tabele` pack's
chronic-disease and phobia RollTables contain text results and were not changed. If table
art or pack data is separately changed, build only the affected pack through `fvtt`.

[Current actual-sheet check](dev/icons/health-pass/sandbox-check-r5.json) verified six
representative detailed glyphs, six strip glyphs, 12 decoded UI images, all 22 source
assets, aligned 32 px identity labels and two owned effects. The scratch actor and effects
were deleted after capture. Screenshot: `logs/recording-prep/health-icons-20261129-r5.png`.
It intentionally shows the current white artwork, not a simulated coloured-sheet result.

Earlier checks cover rolled/accepted creation cards, disabled/custom-art preservation
and the real Poligon refresh; see `dev/icons/health-pass/integration-r{1,2,3,4}.json`.
Recheck them after finish routing. Run appropriate static/finish checks after implementation.
