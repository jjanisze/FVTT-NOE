# Shared local-tool shell

The desktop hub (`npm run fvtt -- hub`) is the entrance to the desk, **Przegląd** and graphics tools. Set `hub.registry` in the private local fvtt configuration to reuse the desktop shortcut's registry and instance. Registry contents and runtime addresses stay outside this repository.

Every HTML file served by the hub, icon reviewer or creature reviewer receives one `/_shell/shell.mjs` module. It prepends a `<neuro-shell>` element with isolated Shadow DOM styles. `tabs.mjs` owns the Polish navigation catalog; `public/tokens.css` owns the graphite/mint palette. Page layouts, review forms and approval rules remain independent. Generated previews receive the shell at response time; their generators do not need a navigation template. Cached previews containing the retired graphics navigation have it removed in the response, without rewriting generated artwork.

`/_shell/context.json` is served on each listener. The browser only fetches its own origin; links to sibling tools are ordinary anchors. A standalone graphics server exposes graphics tabs with `hubUrl: null` and `status: null`. The standalone creature compatibility server exposes its own reviewer. Nothing discovers a hub by scanning ports or persisting its address.

The graphics factories accept an optional `shell` object:

```js
{
  self: "graphics",
  hubUrl, // supplied in memory by the listening hub
  status: async () => ({ mode, freeze, campaign, poligon, chrome, revision }),
  extraTabs: [["/additional-review/", "Dodatkowy przegląd"]]
}
```

Private factories forward this option to both servers and append their own extra tabs. The returned listener exposes its effective options as `server.shell`, so the hub can also include the private tabs in its navigation. The hub supplies status from its in-process overview cache. Visible pages refresh every six seconds and when focused; the cache lasts four seconds. State text accompanies the dots, the active destination uses `aria-current`, and keyboard focus is visible. Small screens use horizontally scrollable navigation and status rows; the active tab scrolls into view. The shell can start graphics through the existing token-protected hub job API. It never starts Foundry merely by opening a page.

For a page that needs an explicit opt-out, add `<meta name="neuro-shell" content="off">`. Ordinary file pages, including galleries, use the shell automatically. JSON, image, font, audio and streaming responses are not injected. Shared assets, including the bundled font, work offline.

`kit.mjs` contains the HTTP helpers, the path jail (including junction ancestors), request guard, bounded JSON reader, atomic text writer and file lock. The art stores retain their existing backups and payload limit; the ledger retains sorted JSON and its locking policy. All listeners check local Host and same-origin writes; the hub additionally requires its action token. Direct HTTP clients must send Origin for mutations.

`npm run test:hub` includes the shell's temporary-fixture checks. Graphics, creature and private-wrapper tests exercise their respective integrations. All of this lives under `dev/` and is excluded from the module release ZIP. The tool shell does not require a Poligon station because it is never rendered inside Foundry.
