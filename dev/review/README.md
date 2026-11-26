# Human-review registry

The GM's review of the whole module — content, rules, documentation, look — as one list with a status per item
([PLAN_przeglad.md](../../PLAN_przeglad.md)). This folder is the registry; the hub's **Przegląd** page (`fvtt hub`,
shared navigation → Przegląd) is where the GM works through it; `fvtt review:status` and `review:triage` are the agents' handles.

## Files

| File | Tracked | Written by | Holds |
|---|:-:|---|---|
| `items.json` | yes | `npm run build:review` — never by hand | one line per item: id, kind, short title, group, source file, NOE page (`s. N`), layer, wave, fingerprint |
| `ledger.json` | yes | `ledger.mjs` only (hub buttons, `review:sync`) | id → `{s, fp, at, commit?, reason?, ref?}` — **no free text** (a test enforces it) |
| `noe-pages.json` | yes | `npm run map:review-noe` (needs the vault) | id → `s. N` for records the sources give no page; page numbers only |
| `notes.local.json` | **no** | `ledger.mjs`, in the same write as the verdict | the GM's own words; included in the campaign backups |
| `scenario.local.json` | **no** | the GM / agent, after the GM confirms | `{ "A2": [ids…] }` — what the January scenario uses; moves items between waves |
| `triage/<date>.md` | **no** | `fvtt review:triage` | the brief for the "Po" step |

The repo is public: nothing campaign-specific and no rulebook text is ever tracked — hence the local files above. The
hub reads NOE text from the private vault when it shows a record (`NOE_DIR`, or `hub.noe` in the local fvtt config).

## Items and fingerprints

Ids: `proba:<station>/<probe>` · `paczka:<pack>/<doc id>` · `wkk:<n>` · `rai:<section>/<n>` · `autor:<n>` ·
`doc:<file>#<anchor>` · `ui:<NN>`. The **fingerprint** is a hash of the item's normalised content
(`sources/packs.mjs` `normalize` for records — `_stats`, order, ownership, folder and image paths are skipped; folded text
for the rest). A verdict stores the fingerprint it was given on; when the content changes the item returns to the queue
as `nieaktualne`. **Changing what a fingerprint covers re-queues everything** — do it deliberately and say so in the
commit. `npm test` (`test:review`) fails when `items.json` is stale (`build:review -- --check` does the same by hand),
and the pack fingerprints were verified identical across a fresh `build-packs` run.

## States

`nowe` · `ok` · `do poprawy` · `pytanie-autor` · `pytanie-MG` · `pominięte` (reason code: `blokada`, `poza zakresem`,
`ufam testom`, `inne`) · `nieaktualne` (derived: the fingerprint moved after a verdict; a skip with a reason other than
`blokada` stays skipped). Hub keys: 1 ok · 2 do poprawy · 3 pytanie→autor · 4 pytanie→MG · 5 pomiń · ← → move · N note.

## One writer

`ledger.mjs` `mutate` takes `.ledger.lock`, re-reads both files, applies the change and renames fresh copies into place:
the hub and a command can write at the same time without losing each other's updates. Never edit `ledger.json` or
`notes.local.json` by hand.

## Commands

```sh
npm run build:review                       # regenerate items.json (-- --check: fail when stale)
NOE_DIR=<Podrecznik/NOE> npm run map:review-noe   # then build:review
npm run test:review                        # schema, determinism, ledger discipline, triage split
npm run fvtt -- review:status [--md] [--wave=A1] [--state=nowe]
npm run fvtt -- review:sync [--from=<json>] [--dry]  # Poligon verdicts -> ledger (notes stay local)
npm run fvtt -- review:triage              # sync if the Poligon runs, collect ❌/❓/stale and the Poligon's open Uwagi (Ctrl+Shift+U), split cheap vs strong tier, write the brief
```

`review:sync` maps `ok` → ok, `bad` → do poprawy, a 💬 note → the local note only; a hub verdict from a later day is never
overwritten by an older Poligon one. Closing findings that are already fixed in code (`game.poligon.uwagi.oznacz`) is the
cheap tier's job at triage time, with the Poligon running. The icon library (approved 2026-11-18) is not an item kind: it is
one line in `docs/Stan-przegladu.md` (R3), not 782 rows.
