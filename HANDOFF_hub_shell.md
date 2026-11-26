# Hand-off: one shared shell for the local dev tools (desk, review, graphics reviewers)

Date: 2026-11-23. Status: **implemented and verified in the working tree** (the beta does not depend on it: all of this is dev
tooling excluded from `module.zip`). Baseline: `master` at the commit that adds this file; the K6 review registry is already
committed (`0b9e3a0e`, `44ec9665`, `0d444cb7`), so the tree is clean — keep your diff reviewable on its own.

Read first: `AGENTS.md`, `dev/hub/README.md`, `dev/review/README.md`, `dev/icons/review/README.md`, `dev/art/creatures/README.md`.
The public-repo rules apply: **no ports, hosts, personal paths or secrets in any file**; runtime URLs live in memory only.

## 1. Goal and non-goals

The GM wants the tools they open every day to feel like one product and to be reachable from each other:

- the **desk** (`dev/hub/`: Foundry status, launcher, reports, galleries) and the **Przegląd** page (`/review`, K6),
- the **icon reviewer** (`dev/icons/review/`: queue, library, 5e reference, M9 pages),
- the **portrait/token reviewer** (`dev/art/creatures/`, mounted at `/creatures/`; the vault's private wrapper mounts a copy at `/campaign/`).

They stay **separate servers with separate stores** (single-port merge was judged low ROI). What changes: one navigation bar and
status strip on every page, one look for the bar and the desk/review pages, one set of HTTP helpers, a stronger guard on the art servers.

**Non-goals** (put them in the report as follow-ups, do not start them): a shared queue/decision component for the creature reviewer and
the review page; a write token on the art servers; changing any art-workflow logic, store schema or approval rule; redesigning page
bodies; the Poligon panel (it lives inside Foundry); the 5e reference page's Foundry-styled body (it is deliberate).

## 2. Decisions already taken (GM, 2026-11-23)

| ID | Decision |
|---|---|
| S-D1 | **Look: the desk's graphite + mint** (`--bg #15191c`, `--panel #1c2125`, `--mint #a6cbb7`, Roboto Mono face). Icon/creature/review pages adopt it; the 5e reference body stays Foundry-styled |
| S-D2 | **Polish chrome**: nav labels, headings and button captions are Polish; code and comments stay English |
| S-D3 | **Do it now**, before K1 (the GM wants working project-wide tooling for the review) |
| S-D4 | Art servers get **Host + Origin** checking, no write token (token is a follow-up) |
| S-D5 | **Status strip on every page** the hub launched (Foundry campaign / Poligon / Chrome / mode); standalone servers show the nav only |
| S-D6 | **Shell only**; the shared queue component is a later task |
| S-D7 | Standalone graphics server (`npm run review:icons`, tests): **hub links hidden**, tabs kept; hub address arrives only as an in-memory option |
| S-D8 | At the end, **when no hub job is running**, you may stop the registry-less hub, set `hub.registry` in the private local config and restart the GM's registry hub (§7) |

Defaults the planner chose — **veto-able, say so in the report if you change them**: folder `dev/shell/`; the bar is a Shadow-DOM custom
element injected server-side into every HTML response; one tab list in `dev/shell/tabs.mjs`; the old per-page tab rows and
`navigation.mjs/.css` are deleted; the ledger writer reuses the shared atomic-write helper (P5).

## 3. What exists (verified 2026-11-23)

- Hub: `dev/hub/server.mjs` (routes, host/origin check on every request, token on POST), `files.mjs` (`json`, `sendFile`, `inside`,
  `bodyJson`), `public/` (desk: `index.html`, `app.mjs`, `style.css`), K6's `review.mjs`, `noe.mjs`, `public/review.*`.
  `startGraphics()` builds the sibling via `createReviewServer({ moduleRoot })` or the registry's private `graphicsFactory`
  (`createPrivateGraphicsReview({ moduleRoot, workspaceRoot })`) and listens on a safe port **in the same process**.
  `overview()` already yields the status the strip needs: `mode`, `freeze`, `profiles.campaign|poligon` (`active`, `reachable`, `world`),
  `chrome.up`, `graphics.href`.
- Icon server: `dev/icons/review/server.mjs` — own `json`, `sendFile`, `safePath`; POST check = Origin only; **no Host check**. Mounts the
  creature handler at `/creatures/`. Serves generated pages too (`/m9-finishes.html` ← `dev/finish/preview/index.html`, git-ignored),
  so tabs cannot be hand-edited into every file.
- Creature handler: `dev/art/creatures/server.mjs` — own `inside`, `json`; `basePath` option; its client is `review/` (`index.html`, `app.mjs`).
- Vault wrapper `Integracje/graphics-review/server.mjs` (private, **not in git**): composes both, copies the creature client into the vault,
  patches titles by string replace **and patches `navigation.mjs` by string replace** to add the "Kampania / ZGG" tab.
- Eight pages load `/navigation.mjs`; six also hard-code `<nav class="asset-tabs">`; `graphics.test.mjs` and the vault's `server.test.mjs`
  assert on the navigation.
- Duplicated helpers: hub 4, icon server 3, review-store 1, creature server 2.
- **Two hub instances can run**: the GM's (shortcut, with the vault registry) and any started by a bare `npm run fvtt -- hub` (identity =
  module root + registry file + user). The local fvtt config has no `hub.registry`.

## 4. Design

**`dev/shell/kit.mjs`** (Node, no dependencies) — the one set of helpers: `json`, `fail`, `inside` (jail incl. junction check, from
`hub/files.mjs`), `sendFile` (+ HTML injection below), `bodyJson`, `guardRequest(req, { allowOrigin })`, `writeTextAtomic`, `withFileLock`
(moved from `dev/review/ledger.mjs`). `guardRequest`: `Host` must be `127.0.0.1:<local port>` or `localhost:<local port>`; for anything but
GET/HEAD the `Origin` must equal `http://<host>` and `Sec-Fetch-Site` must not be `cross-site`. The hub keeps its extra token. Hub, icon
server and creature handler all import the kit; behaviour of existing routes does not change.

**`dev/shell/public/`** (browser, served by every server under `/_shell/`): `tokens.css` (the S-D1 palette as `--ds-*` custom properties —
neutral names, **not** the game's `--noe-*`, so the M9 style ratchet does not apply), `shell.css` for the desk/review pages, and
`shell.mjs`, which defines `<neuro-shell>`: a **Shadow-DOM** bar (so it cannot disturb, or be disturbed by, any page's CSS) with the tab row,
the status dots and an `aria-current` marker. It reads `/_shell/context.json` from its own server.

**Injection**: `kit.sendFile` adds `<script type="module" src="/_shell/shell.mjs"></script>` before `</body>` of every `text/html` response
(once; skipped when the page has `<meta name="neuro-shell" content="off">`). This covers generated and vault-private pages without
editing them. The desk and review pages also link `tokens.css`/`shell.css` directly.

**`dev/shell/tabs.mjs`** — the single tab list (Polish). Hub origin: `Pulpit /`, `Przegląd /review`, and `Pracownia grafik` (link when the
graphics server runs, otherwise a button that starts it through the existing `graphics-start` job). Graphics origin: `Ikony — ocena /`,
`Biblioteka ikon /browser.html`, `M9 — braki ikon /m9-audit.html`, `M9 — następny krok /m9-process.html`, `M9 — wykończenia
/m9-finishes.html`, `Portrety i żetony /creatures/`, `Referencje 5e /dnd5e.html`, `Zanurzenie /overlays/water/preview.html`, `Dźwięki
pojazdów /audio/pojazdy/index.html`; plus `shell.extraTabs` from the host (the private wrapper adds `Kampania / ZGG /campaign/`).

**`/_shell/context.json`** → `{ self: "hub"|"graphics", hubUrl|null, graphicsUrl|null, tabs, extraTabs, status|null }`. Servers get a
`shell` option: `{ self, hubUrl, status: () => ({ mode, campaign, poligon, chrome }), extraTabs }`. Cross-server links are plain anchors with
absolute addresses (no cross-origin `fetch`, no CORS). The hub builds `shell` for the sibling at `startGraphics()` time from its own
`server.address()` (it is listening by then) and its cached `overview()`; standalone servers pass none → `hubUrl` and `status` are `null`
and the bar shows tabs only (S-D7).

## 5. Work plan — gate after every phase (`npm test`, `npm run test:hub`, `npm run test:agent`, `npm run test:graphics-review`, `npm run test:creature-art`)

| Phase | Work | Done when |
|---|---|---|
| P0 | Run all five suites, note counts; open the desk, review, icon, library and creature pages in a **new** Chrome tab and save "before" screenshots to your scratchpad (never in the repo; never touch the Foundry tab) | baseline recorded in your report |
| P1 | Write `dev/shell/kit.mjs` + `dev/shell/shell.test.mjs` (guard matrix: good/foreign Host, same/foreign/missing Origin on POST, `Sec-Fetch-Site: cross-site`; `inside` traversal and junction; injection once / opt-out / JSON untouched). Move hub `files.mjs`, the icon server and the creature handler onto it; delete their private copies | the five suites green with no behaviour change; the art servers now refuse a foreign Host |
| P2 | `dev/shell/public/*`, `tabs.mjs`, the `/_shell/` routes and `context.json` on hub, icon server and creature handler; injection live | every page shows the bar (screenshot); `context.json` correct for hub, graphics, standalone |
| P3 | Adopt the shell: desk and review page link `tokens.css`/`shell.css` and drop their own header chrome (`← pulpit` goes); translate desk labels (S-D2); delete `navigation.mjs`/`navigation.css` and every `<nav class="asset-tabs">`; update `graphics.test.mjs` | no page has two tab rows; tests updated, not weakened |
| P4 | Plumbing: hub passes `shell` (hub URL, in-process status, extra tabs) into `createReviewServer` / the private factory; **vault wrapper**: accept and forward `shell`, supply `extraTabs: [["/campaign/","Kampania / ZGG"]]`, delete the `navigation.mjs` string patch (**back up the file first**, e.g. `server.mjs.bak-<date>` beside it; keep the title patches and the client sync); update the vault `server.test.mjs` | the Campaign tab appears via `extraTabs`; the strip shows live status on graphics pages launched from the hub |
| P5 | `dev/review/ledger.mjs` uses `kit.withFileLock` and `kit.writeTextAtomic` instead of its own copies (output format unchanged: sorted keys); `review-store.mjs` re-exports what it can | `npm run test:review` and `test:hub` green; ledger bytes unchanged for a fixed input |
| P6 | Stretch, only if low risk: map icon/creature page headers, buttons and backgrounds onto `--ds-*` (before/after screenshots per page; skip any page where it is not trivial) | list what was and was not done |
| P7 | Docs and wrap-up (§7) | report delivered |

## 6. Acceptance

- One bar on **every** HTML page of desk, review, icon server (all nine tab targets) and creature reviewers (`/creatures/`, `/campaign/` when the
  registry is present); `aria-current` on the active tab; keyboard focus visible; contrast ≥ 4.5:1; no animation without a reduced-motion guard;
  no external URLs anywhere (offline-safe).
- Status dots on pages launched from the hub reflect `overview()` within one refresh; absent (not broken) when standalone.
- Foreign `Host` → 403 on the art servers; foreign `Origin` on a POST → 403 on every server; existing hub token behaviour unchanged.
- No new ports, hosts or personal paths in any tracked file (`grep` before you finish); no change to any store schema, approval rule or
  decision file (`feedback.json`, `manifest.json`, `ledger.json` contents untouched by tests or by you).
- Suites: all five green. Test counts may rise, never fall; a changed assertion is justified in the report.
- Browser check in a new tab: the nine graphics pages, desk, review, creatures, plus the Campaign tab if the registry hub is the one running.

## 7. Wrap-up

1. Docs: `dev/hub/README.md` (the shell, the `shell` option, the status strip), `dev/icons/review/README.md` (nav now comes from the shell),
   `AGENTS.md` (one line: how to launch the desk — `npm run fvtt -- hub` once `hub.registry` is set), this file marked **done** with the commit list.
2. **Hubs (S-D8)**: `npm run fvtt -- hub --stop` (registry-less instance), then set `hub.registry` in the private local config via `fvtt`'s config
   helpers (`loadConfig`/`writeJson`; the registry path is the vault's `Integracje/project-start/registry.json`), then restart the GM's instance
   with that registry (`--stop`, then start). Refuse and report if any hub job is running. Never touch Foundry or Chrome processes. Verify
   `/review` and the bar on the GM's instance in a new tab.
3. Commits: small, one per phase, subject `Area: what changed`, trailer as in the repo; **do not push**; no release.
4. Report to the GM: what was done per phase, the before/after screenshots (paths in your scratchpad), counts before/after, the defaults you
   changed, the follow-ups (§1 non-goals), and anything you stopped on.

## 8. Stop and ask the GM

- A change would alter an art-workflow decision, a store schema or what a verdict means.
- A page cannot take the bar without breaking (e.g. a full-viewport canvas page): propose the `neuro-shell` opt-out, do not hack the page.
- The private wrapper needs more than the `shell`/`extraTabs` options and the removed string patch.
- A test must be weakened, deleted or skipped.
- You are about to restart anything other than the desk hubs.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Injection breaks a page that streams or sets its own CSP | inject only `text/html` file responses, never JSON/stream; opt-out meta; test with all nine pages |
| Host check rejects a legitimate local access (e.g. a custom hostname) | accept only loopback names; report any page that needs more |
| Two hub instances confuse "which code am I looking at" | §7 step 2; the footer of the bar shows the source revision the hub already knows (`overview().revision`) |
| The vault wrapper and its test live outside git | backup copy before editing; the vault test is part of the gate |
| Scope creep into the queue component | non-goal; list it, do not start it |

## 10. Implementation result — 2026-11-23

The GM clarified that practical integration takes priority over visual unification, and the existing desktop shortcut remains the main entrance. The implementation therefore keeps the graphics page bodies and existing review workflows. Changes are local and uncommitted; there was no push or release.

| Phase | Result |
|---|---|
| P0 | All five baseline gates green. Desk before-screenshot retained in private scratch storage. Full before-screenshot coverage was not obtained: the old registry hub did not yet serve `/review`; final browser coverage includes every target. |
| P1 | `dev/shell/kit.mjs` owns request guards, file serving, JSON bodies, junction-aware paths, atomic writes and locking. Hub, graphics and creature servers use it. |
| P2 | Shadow-DOM shell, one tab catalog, same-origin context/assets, bundled font, status polling and lazy graphics launch implemented. Standalone servers omit hub links and status. |
| P3 | Desk/review adopt shared tokens and Polish chrome. Retired navigation files and per-page tab rows removed; generator templates updated. Existing generated finish previews are cleaned in the HTTP response until regenerated. |
| P4 | Hub context reaches the private wrapper through options. The wrapper appends its campaign tab and exposes effective `server.shell` options so that the same private destination also appears on the desk/review. Wrapper and test backed up before editing. |
| P5 | Ledger and art stores use shared persistence helpers. Fixed-input ledger bytes, sorted keys, backup recovery, concurrency and workflow isolation checked. No real verdict, manifest or approval data changed. |
| P6 | Body restyling skipped on the GM's priority. Small-screen navigation/status rows scroll horizontally; the review queue and verdict controls remain reachable through a narrow-layout correction. |
| P7 | Shared-shell, hub, icon-review and review-registry docs updated. Private `hub.registry` configured with a backup; idle duplicate hubs replaced with one current desktop registry hub. Default CLI launch verified to reuse it. |

Verification:

- `npm test`: static/style/language/migration checks, 7 scenery tests and 14 review tests pass.
- `test:hub`: 16 → 25 tests; `test:agent`: 53 → 53; `test:graphics-review`: 20 → 20; `test:creature-art`: 7 Node + 4 Python → unchanged. Private wrapper: 4 → 5.
- Browser: desk, review, all nine graphics destinations and the private campaign reviewer; one shell, one active marker, no old tab row, live status, zero broken image sources and no horizontal page overflow. Six main pages additionally checked in a narrow viewport; screenshots retained in private scratch storage.
- Shell text contrast measured at 7.86:1 or higher; visible keyboard focus confirmed. No shell animations or external resources added.
- Registry smoke: 20 galleries, 144 resources, 10 documents, 4 reports, diagnostics and graphics startup pass. The pre-existing optional legacy Font Awesome compatibility font remains absent and unused.
- Instruction link audit: 1,849 references across 21 instruction files, zero dead references. Release include list still excludes `dev/`.

Assertion changes strengthen the new guard contract: art foreign-Origin and traversal responses are now explicitly 403; valid fixture writes supply a matching Origin; navigation assertions cover every shell target and require exactly one injected module. No tests were skipped or removed. Full gates were run at baseline and integration/final milestones rather than redundantly after each editing step.

Additional integration fix: stopping an idle hub now closes incomplete HTTP requests and browser connections, preventing a half-stopped instance during replacement. A regression test covers it; active jobs still prevent shutdown. No Foundry or Chrome process was restarted.

Follow-ups remain as scoped in §1: shared queue/decision components, an art-server write token, store/workflow redesign and any broader page-body styling. No Poligon station or Foundry runtime change was needed for this local tooling.
