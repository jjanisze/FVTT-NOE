# AGENTS.md — operating manual for agents in this repo

For any agent harness (Claude Code, Copilot, Codex, …). This repo is the FoundryVTT module
**Neuroshima: Ostatnia Era** (dnd5e 6.0 overrides) and it is **public** — see "Rules" before
writing anything. Deep docs: [DEV_GUIDE.md](DEV_GUIDE.md) (dnd5e integration),
[ARCHITECTURE.md](ARCHITECTURE.md), [TESTING.md](TESTING.md), [IMPLEMENTATION.md](IMPLEMENTATION.md)
(status matrix + changelog), [RELEASING.md](RELEASING.md); topic plans `PLAN_*.md` (finished ones in `archive/`);
the road to beta is [PLAN_beta.md](PLAN_beta.md) §0, the GM's human review [PLAN_przeglad.md](PLAN_przeglad.md);
check for a `HANDOFF_*.md` before starting module work.

## Start here

```sh
npm run fvtt -- doctor        # Foundry + Chrome up? who is logged in? mode? anything held or broken?
```

Local project desk and shared review navigation: `npm run fvtt -- hub` (set `hub.registry` in the private local configuration to reuse the desktop shortcut); [dev/shell/README.md](dev/shell/README.md).

`fvtt` ([dev/agent/README.md](dev/agent/README.md)) is how agents drive Foundry — not hand-written
CDP snippets, not process kills, not asking the GM to close Foundry:

| Need | Command |
|---|---|
| Rebuild compendia and get back into a working world | `npm run fvtt -- packs [--only=bron,…]` |
| Restart Foundry, tabs logged back in | `npm run fvtt -- restart` |
| A tab sits on `/join` (restart or 24 h session expiry) | `npm run fvtt -- login [--user=…]` |
| Pick up edited `scripts/**` in the browser | `npm run fvtt -- reload` |
| Run the Quench batches (layers 1–5) | `npm run fvtt -- quench [--filter=…]` |
| GM + players, real combat, clicks — in a throwaway world | `npm run fvtt -- e2e [--suites=…]` (layer 6) |
| A sandbox world to poke at | `npm run fvtt -- world:create <slug> --fixture=skirmish` |
| The GM's testing ground (layer 7): stations, personas, findings | `npm run fvtt -- poligon:start --seats=3`, `poligon:go <station>` (the panel's [Idź]; the review page's station button), `poligon:reset <station>` (only when the GM asks), `poligon:findings --open --md` — [dev/poligon/README.md](dev/poligon/README.md) |
| Human review: counts per wave; the "Po" step after a session | `npm run fvtt -- review:status [--md]`, `review:triage` (writes an untracked brief, `triage/<date>.md` beside the registry) — [dev/review/README.md](dev/review/README.md) |
| Before tagging a release | `npm run release:check -- --tag` |

Mode: `development` (default) — agents may stop/start/restart Foundry unprompted. `runtime` = game
night: lifecycle and test commands refuse; the GM switches modes by saying so.

**Freeze** (`fvtt freeze on|off`): while on, the campaign stays closed and commands without `--profile` address
the sandbox. Used for the dnd5e 6 migration (2026-10-17 → lifted at E11, 2026-10-18, on the GM's word); off now —
the campaign is the default profile again. Only the GM switches it.

## Pipelines — never hand-edit the output, run the generator

| Output | Source of truth | Run |
|---|---|---|
| `packs/*` (all 18 compendia) | `scripts/config/*-data.mjs`, item builders in `scripts/**` | `npm run fvtt -- packs` |
| RollTables (pack `tabele`) | `scripts/config/szabrowanie-data.mjs`, `fanty-data.mjs` (the same data the in-module roller uses) → `dev/packs/tabele.mjs` | `npm run fvtt -- packs --only=tabele`; ranges must close and every result must resolve (`validate-packs`) |
| Bestiariusz (pack `bestiariusz`), `scripts/config/bestiary-data.mjs` | NOE Markdown in the campaign vault (`Podrecznik/NOE/13 NOTATNIK ŁOWCY/`) → `dev/bestiary/bestiary.json` | `npm run build:bestiary` (then `fvtt packs`). Never create or edit monster actors by hand. The parser is strict (unknown label/skill/damage type/condition = build error). Portraits: `tokens/portraits/<creature-id>.webp`, else the token art — never a world path (`validate-packs` refuses any pack image outside this module, `systems/dnd5e/` and core `icons/`); top-down token art `tokens/<creature-id>.png` wins over `tokens/aliases.json` and `tokens/_placeholder/`. Details: IMPLEMENTATION.md, "Bestiariusz" |
| `scripts/config/class-features-data.mjs`, `scripts/config/towarzysze-data.mjs` | `dev/classes/classes.json`, `professions.json`, `companions.json` (← `extract_classes.py`/`extract_professions.py`/`extract_companions.py` from NOE) | `npm run build:classes` |
| Class/status placeholder icons, token templates | `dev/icons/gen_*` | `npm run build:icons`, `build:status-icons`, `build:token-templates`; real art requests go in `dev/icons/MISSING.md`; icon pipeline: `dev/icons/Pipeline.md` |
| Scenes named `… (2026)` in the world | the Maps repo (Tiled) → `tools/push.py` → `game.neuroshima.maps.update()` | fix maps in Tiled; generated walls edited in Foundry are overwritten |
| M9 finished assets: `styles/noe/tokens.generated.css`, `ui/noe/signs/`, `ui/noe/banners/`, `icons/finished/`, `scripts/config/finished-icons-data.mjs` | profile `dev/icons/finish/style-profile.json` (a visual change is a new profile version), white masters, art masters in `dev/art/m9/`, `scripts/config/state-colors.mjs`; assignments in `dev/finish/manifest.json` ← `node dev/finish/build-manifest.mjs` (families from pack data, gaps in `dev/finish/REPORT.md`) | `npm run build:finish [-- --only=… --ids=… --preview]`; `-- --check` in `release:check`. Then `fvtt packs` — the pack builder points documents at exported icons by id. Only `pilot`/`approved` subjects export. PLAN_m9_style.md §7 |
| `fonts/osd/betaflight-default.webp` (drone camera OSD) | `fonts/osd/default.mcm` — the original Betaflight font, a separate GPL-3 asset (`fonts/osd/README.md`) | `python dev/osd/gen_osd_font.py` (`--check` compares) |
| Human-review registry `dev/review/items.json` (every pack record, probe, WKK rule, RAI row, author question, docs section, UI family) | the repo itself (`packs/`, Poligon stations, `docs/`, `AUDIT_m9_ui.md`); NOE page numbers from `dev/review/noe-pages.json` ← `npm run map:review-noe` (needs the vault) | `npm run build:review` (a stale `items.json` fails `npm test`); `ledger.json` is the GM's verdicts, written only through `dev/review/ledger.mjs` — [dev/review/README.md](dev/review/README.md) |
| `module.zip` | `dev/release/build-zip.mjs` (the one include list) | `npm run release:check` |
| Source map "class → file" for Foundry/dnd5e (campaign vault skills) | the installed sources | `node dev/agent/index-sources.mjs …` after a Foundry/dnd5e update |

`npm run release:check` re-runs every generator and fails on anything stale.

## Rules

- **Public repo.** No campaign spoilers, no hosts, ports, secrets or personal paths — in code,
  comments, plans or commit messages. New mechanics: NOE (rulebook) or WKK (house rules)? See
  [scripts/wkk/README.md](scripts/wkk/README.md).
- **Foundry state is shared** with the GM and with other agents: `fvtt` takes a per-server mutex,
  refuses to start while any LevelDB is held, never touches Chrome. Agent worlds live only in the
  sandbox data paths (`agent-<slug>-<date>`); `world:delete` refuses anything else.
- **Logins** go through `fvtt login` (any user, D8) — never type a password into a page.
- **Tests:** `npm test` (static), `npm run test:agent`, `fvtt quench`, `fvtt e2e`. A change touching
  UI, canvas, combat, dialogs or player permissions is not done without a layer-6 run or sandbox
  check — screenshot in the hand-off ([TESTING.md](TESTING.md) §3). Layer 6 runs in background windows while
  the GM works: Chrome needs the no-throttle flags (the vault's chrome-debug launcher; `fvtt doctor` checks).
  A run slower than the last gate report across the board is the environment, not the code.
- **Never test in the campaign world** — no test actors, scenes or items there, no Zbrojownia/Piekarz
  experiments; `fvtt doctor` counts test-looking campaign documents as a problem. Agents test in the
  sandbox; the GM tests on the **Poligon**. A change touching UI, canvas, VFX, sound or a multi-step flow
  adds or updates its station's probes (`dev/poligon/stations/`) and the hand-off names the station and
  probes for the GM (TESTING.md, Warstwa 7). Agents reseed a Poligon station only when the GM asks.
- **Assets:** WEBP, not PNG, for anything shipped.
- **UI style (M9):** player-visible CSS takes colours, typefaces, spacing and sizes only from the `--noe-*`
  tokens in `styles/noe/` and signals (costs, counters, state badges, the unavailable slash) only from the
  `noe-*` components and `scripts/ui/noe.mjs`. The style ratchet in `npm test` (`dev/style/ratchet.mjs`)
  fails when a raw colour, typeface, unguarded animation or core-frame selector is added; exceptions go in
  `dev/style/allowlist.json` with a reason. Rules: [PLAN_m9_style.md](PLAN_m9_style.md) §2–§4 (→ `DESIGN.md` after E3).
- **Sandbox mirror:** the sandbox copy of this module junctions each top-level folder at `fvtt sandbox:init`; a new
  top-level folder (like `fonts/`) is served there only after another `fvtt sandbox:init` (it adds what is missing).

## Practicalities

- Python is `python` (the campaign vault's `.venv` comes first on PATH); `python3` is the
  Windows Store stub. Python printing Polish text into a pipe needs `PYTHONUTF8=1`.
- Files containing Polish quotes („”) or regex escapes (`\r\n`): write them with the file/edit
  tool, not shell heredocs — quoting mangles them silently.
- An agent inside VS Code inherits `ELECTRON_RUN_AS_NODE=1`; launch Foundry via `fvtt start`, not
  the executable.
- Windows checkout: git converts LF to CRLF; generators write LF — compare text, not bytes.
- Commits: small, imperative subject (`Area: what changed`), body says why; LevelDB churn in
  `packs/` after a world start is compaction, not content — `fvtt packs` + commit when records change.
