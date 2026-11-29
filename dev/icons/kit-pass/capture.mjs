/** Save read-only screenshot evidence for the temporary sandbox icon sheet. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, cdpUrl } from "../../agent/lib/config.mjs";
import { browserSession, pages, evaluate, withPage } from "../../agent/lib/cdp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const expected = Number(process.argv.find(a => a.startsWith("--count="))?.slice(8) ?? 24);
const suffix = process.argv.find(a => a.startsWith("--suffix="))?.slice(9) ?? "";
if (!Number.isInteger(expected) || expected < 1 || !/^(?:-r[0-9]+)?$/.test(suffix)) throw new Error("Invalid capture arguments");
const browser = await browserSession(cdpUrl(loadConfig()));
try {
  let found;
  for (const target of await pages(browser)) {
    if (!target.url.includes("/game")) continue;
    const metrics = await evaluate(browser, target.targetId, `(() => {
      if (!game?.user?.isGM || !game.world.id.startsWith("agent-") || !globalThis.kitGraphicsProbeActorId) return null;
      const actor = game.actors.get(globalThis.kitGraphicsProbeActorId);
      if (!actor || actor.getFlag("neuroshima-2026-overrides", "graphicsProbe") !== "kit-20261128") return null;
      const icons = [...actor.sheet.element.querySelectorAll('dnd5e-icon[src*="icons/items/loot/"]')];
      return { world: game.world.id, approvedItems: actor.items.size, inventoryGlyphs: icons.length,
        glyphWidths: [...new Set(icons.map(icon => icon.getBoundingClientRect().width))],
        inventoryTab: actor.sheet.tabGroups.primary, sandboxOnly: true };
    })()`, { timeoutMs: 5000 }).catch(() => null);
    if (!metrics) continue;
    found = metrics;
    if (metrics.approvedItems !== expected || metrics.inventoryGlyphs !== expected || metrics.glyphWidths[0] !== 44) throw new Error("Inventory rendering differs");
    const shot = await withPage(browser, target.targetId, page => page.send("Page.captureScreenshot", { format: "png" }));
    const output = `logs/recording-prep/kit-icons-20261128-sandbox${suffix}.png`;
    fs.mkdirSync(path.dirname(path.join(root, output)), { recursive: true });
    fs.writeFileSync(path.join(root, output), Buffer.from(shot.data, "base64"));
    fs.writeFileSync(path.join(root, `dev/icons/kit-pass/sandbox-check${suffix}.json`), JSON.stringify({ date: "2026-11-28", ...metrics, screenshot: output }, null, 2) + "\n");
    console.log(JSON.stringify({ ...metrics, screenshot: output }));
    break;
  }
  if (!found) throw new Error("The temporary sandbox validation sheet is not open");
} finally {
  browser.close();
}
