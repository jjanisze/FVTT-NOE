/** Save native creation-dialog evidence from the sandbox already open in Chrome. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, cdpUrl } from "../../agent/lib/config.mjs";
import { browserSession, pages, evaluate, withPage } from "../../agent/lib/cdp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const browser = await browserSession(cdpUrl(loadConfig()));
try {
  let found = false;
  for (const target of await pages(browser)) {
    if (!target.url.includes("/game")) continue;
    const result = await evaluate(browser, target.targetId, `(() => {
      const dialogs = globalThis.defaultArtworkDialogs;
      if (!game?.user?.isGM || !game.world.id.startsWith("agent-") || dialogs?.length !== 2 || dialogs.some(d => !d.rendered)) return null;
      const icons = dialogs.flatMap(d => [...d.element.querySelectorAll("dnd5e-icon")]);
      return { world: game.world.id, nativeDialogs: 2, components: icons.length,
        paths: icons.map(i => i.getAttribute("src")),
        remainingScratchDocuments: game.actors.filter(a => a.name.startsWith("TEST — grafika") || a.name === "TEST — własna grafika").length
          + game.items.filter(i => i.name.startsWith("TEST — grafika")).length };
    })()`, { timeoutMs: 5000 }).catch(() => null);
    if (!result) continue;
    if (result.components !== 5 || result.remainingScratchDocuments !== 0) throw new Error("Unexpected native preview state");
    const image = await withPage(browser, target.targetId, p => p.send("Page.captureScreenshot", { format: "png" }));
    const screenshot = "logs/recording-prep/default-artwork-20261129.png";
    fs.mkdirSync(path.dirname(path.join(root, screenshot)), { recursive: true });
    fs.writeFileSync(path.join(root, screenshot), Buffer.from(image.data, "base64"));
    fs.writeFileSync(path.join(root, "dev/icons/default-pass/ui-check-20261129.json"), JSON.stringify({ date: "2026-11-29", ...result, screenshot }, null, 2) + "\n");
    console.log(JSON.stringify({ ...result, screenshot }));
    found = true;
    break;
  }
  if (!found) throw new Error("No sandbox creation-dialog preview found");
} finally {
  browser.close();
}
