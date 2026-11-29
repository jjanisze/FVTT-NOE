/** Save the sandbox health-sheet check and its screenshot without creating documents. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, cdpUrl } from "../../agent/lib/config.mjs";
import { browserSession, pages, evaluate, withPage } from "../../agent/lib/cdp.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const round = Number(process.argv.find(a => a.startsWith("--round="))?.slice(8) ?? 1);
const expected = Number(process.argv.find(a => a.startsWith("--expected="))?.slice(11) ?? 13);
if (!Number.isInteger(round) || round < 1 || !Number.isInteger(expected) || expected < 1 || expected > 22) throw new Error("Invalid capture arguments");
const browser = await browserSession(cdpUrl(loadConfig()));
try {
  let found = false;
  for (const target of await pages(browser)) {
    if (!target.url.includes("/game")) continue;
    const active = await evaluate(browser, target.targetId, `(() => {
      if (!game?.ready || !game.user.isGM || !game.world.id.startsWith("agent-")) return false;
      const actor = game.actors.getName("TEST — glify Chorób i Fobii");
      if (!actor?.sheet?.rendered) return false;
      for (const img of actor.sheet.element.querySelectorAll(".noe-glyph img")) img.loading = "eager";
      return true;
    })()`, { timeoutMs: 5000 }).catch(() => false);
    if (!active) continue;
    let report;
    for (let attempt = 0; attempt < 30; attempt++) {
      report = await evaluate(browser, target.targetId, "globalThis.healthArtCheckReport ?? null", { timeoutMs: 5000 });
      if (report) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (!report) throw new Error("Health verification did not finish");
    if (report.detailedGlyphs !== expected || report.stripGlyphs !== expected || !report.identitiesAligned) throw new Error("Unexpected health UI");
    const image = await withPage(browser, target.targetId, p => p.send("Page.captureScreenshot", { format: "png" }));
    const screenshot = `logs/recording-prep/health-icons-20261129-r${round}.png`;
    fs.mkdirSync(path.dirname(path.join(root, screenshot)), { recursive: true });
    fs.writeFileSync(path.join(root, screenshot), Buffer.from(image.data, "base64"));
    fs.writeFileSync(path.join(root, `dev/icons/health-pass/sandbox-check-r${round}.json`), JSON.stringify({ ...report, screenshot }, null, 2) + "\n");
    console.log(JSON.stringify({ ...report, screenshot }));
    found = true;
    break;
  }
  if (!found) throw new Error("No sandbox health preview found");
} finally { browser.close(); }
