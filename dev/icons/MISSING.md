# Missing-asset queue

Full Bestiary audit, 2026-10-31: **52/52 native creature tokens and 52/52 native portraits**.
No creature graphics remain missing in this catalog. Spawacz p06/t10 is approved and delivered.
**No outstanding file requests remained in this queue as of 2026-11-01; one was added 2026-11-26, two groups (31 kit icons, 6 Cechy glyphs) on 2026-11-27, and five default-artwork subjects on 2026-11-28 (see "Open requests").**
All seven vehicle sounds, including the optional siren, are delivered and normalized
from six verified CC0 originals. The GM approved all seven; runtime integration is complete.
[Sources, trims, normalization and audition](../art/m4/AUDIO.md).
All ten M7 status glyphs and the explicitly requested primary-action reuse are approved
or explicitly authorized and delivered. Bonus Action uses the selected four-point star (A).
[Decisions, prompts and delivery hashes](m7-status-pass/README.md).

29 portrait/token pairs (22 Bestiary entries, 3 horses, 4 companions) are approved
and delivered to final paths. The latest is Spawacz p06/t10 (4/5, 5/5); previous portraits
are preserved in delivery backups.
[Versions and exact delivery hashes](../art/creatures/installed.json),
[portrait/token handoff](../art/creatures/REFERENCJE.md).
The 12 instrument glyphs and 2 water-status glyphs are also approved and delivered as
exact SVG/WEBP pairs from Batches 119–120. [Delivery receipt](m6-pass/reviewed-installed.json).
The GM rejected the old static water overlay because the animated silhouette effect
already replaces it; no static replacement is requested.

M7 status-image wiring is complete. Remaining M6 instrument/water image wiring,
pack builds and campaign updates are separate integration work in
[FINAL_HANDOFF.md](FINAL_HANDOFF.md).
Only outstanding asset requests belong here; delivery history is kept in the handoff.

**Next batch number: 172. The earlier 43 requested glyphs are approved, delivered and wired**:
the original 38 ([receipts](kit-pass/README.md)) and five default-document graphics
([delivery and checks](default-pass/README.md)). Batches 154–155 retain two additional fox
cranial edits in history; the GM's final saved selection was the earlier Batch 149 A.

## M9 — confirmed legacy cleanup, 2026-11-17

Nine GM-approved replacements from Batch 124 are installed: six armour subjects, two alcohol
glyphs and Anestix. Batch 127 successfully cleaned Neodrugs, Tornado, both Narkotyki glyphs
and Cygaro with the OpenAI image edit tool, under the GM's explicit request. The crop fallback
was not needed. Batch 128 closes the final poison-bottle speck and the two firearm cleanup
requests with the GM-approved deterministic normalizer after another image-service rejection.
The poison bottle's object pixels are unchanged; only its detached 25-pixel dot was removed.
The pistol's detached 99-pixel artifact was removed and firearm masks received the existing
safe-margin normalization. **No confirmed M9 artwork requests remain open.**
Exact target paths, briefs, prompts, validation and service results:
[m9-pass/README.md](m9-pass/README.md).

M9 has zero assignment gaps and all 782 finishes are approved:
[approval and exact corrected pixels](m9-pass/finish-approval.json),
[final cleanup revision](review/candidates/batch-128/finish-approval.json),
[current audit](review/m9-gap-audit.md).

<!-- class-placeholder-audit:start -->
<!-- class-placeholder-audit:end -->

<!-- icon-style-review:start -->
<!-- icon-style-review:end -->

## Open requests

**Choroby / Fobie, GM approval 2026-11-29:** all 22 subjects are approved, delivered
and wired into health views, creation cards and applicable owned disease effects. The actual
Poligon client was refreshed; its legacy rat-fever and Paranoja effects now have the
selected artwork. Szaleństwo bostońskie A170 closes the queue. The GM's notes,
older candidates and all 22 approvals are preserved. There are no missing health glyphs.
Distinct disease/phobia finishes are approved, retaining the approved shapes, and live since
2026-11-29 (profile `noe-m9-r08`, `icons/finished/{disease,phobia}/`) — see the
[integration handoff](../../HANDOFF_health_icon_finishes.md).
[Prompts, exact delivery receipts and checks](health-pass/README.md).
Targets: `icons/choroby/<subject-key>.svg` + `.webp` and `icons/fobie/<subject-key>.svg` +
`.webp`. Exact subjects/keys and briefs: [health-pass/subjects.json](health-pass/subjects.json);
exact atlas prompts and frozen target paths: [health-pass/jobs.json](health-pass/jobs.json)
and the batch-local `batch.json` files. White masters and their runtime wiring are complete.

The previous queue is complete: all 31 backpack glyphs,
Pancerz lekki, all six Cechy and the five default-document graphics are delivered as exact
approved SVG/WEBP pairs. Source references, generation prompts and saved decisions remain
in [kit-pass](kit-pass/README.md) and [default-pass](default-pass/README.md).

The [default-artwork audit](default-artwork-audit-20261128.md) records six existing-art reuse
proposals, a missing generic effect path and the shield follow-up. Those are separate wiring
findings, not requests for additional illustrations. Existing 782 finish approvals are preserved;
74 subsequently added semantic finish entries remain planned.

## How an item gets added here

Add only a confirmed missing asset: final path, purpose, spec and prompt/brief link.
An existing correct image needing a repoint is a wiring task, kept in the handoff.
After delivery, validate the file, add its credit and remove the queue row.
For M5 catalog assets: `python dev/art/m5/pack.py`, then `--check`.
New white glyphs follow [Pipeline.md](Pipeline.md) and require GM review.
