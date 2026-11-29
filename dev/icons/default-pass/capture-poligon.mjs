/** Record the completed placeholder rollout in the GM's Poligon without changing it. */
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
    const report = await evaluate(browser, target.targetId, `(() => {
      if (!game?.ready || game.world.id !== "poligon" || !game.user.isGM) return null;
      return globalThis.poligonDefaultArtworkResult ?? null;
    })()`, { timeoutMs: 5000 }).catch(() => null);
    if (!report) continue;
    if (report.remainingLegacyActors || report.remainingLegacyTokens || report.remainingVisibleOldImages) throw new Error("Old defaults remain");
    const image = await withPage(browser, target.targetId, p => p.send("Page.captureScreenshot", { format: "png" }));
    const screenshot = "logs/recording-prep/default-artwork-poligon-20261129.png";
    fs.mkdirSync(path.dirname(path.join(root, screenshot)), { recursive: true });
    fs.writeFileSync(path.join(root, screenshot), Buffer.from(image.data, "base64"));
    fs.writeFileSync(path.join(root, "dev/icons/default-pass/poligon-rollout-20261129.json"), JSON.stringify({ ...report, screenshot }, null, 2) + "\n");
    console.log(JSON.stringify({ ...report, screenshot }));
    found = true;
    break;
  }
  if (!found) throw new Error("No completed Poligon rollout found");
} finally {
  browser.close();
}
