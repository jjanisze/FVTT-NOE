/** Same-origin shell assets and context; no cross-origin API requests. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inside, json, sendFile } from "./kit.mjs";
import { navigation } from "./tabs.mjs";

const PUBLIC = fileURLToPath(new URL("./public/", import.meta.url));
const ASSETS = new Set(["shell.mjs", "tokens.css", "shell.css"]);

export async function serveShell(req, res, shell = {}) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (!url.pathname.startsWith("/_shell/")) return false;
  if (!["GET", "HEAD"].includes(req.method)) return false;
  if (url.pathname === "/_shell/roboto-mono.woff2") {
    sendFile(req, res, path.resolve(PUBLIC, "../../../fonts/roboto-mono/roboto-mono-latin-400-normal.woff2"));
    return true;
  }
  if (url.pathname === "/_shell/context.json") {
    const origin = url.origin + "/", self = shell.self ?? "graphics";
    const hubUrl = self === "hub" ? origin : shell.hubUrl ?? null;
    const graphicsUrl = self === "hub" ? (await shell.graphicsUrl?.()) ?? null : origin;
    const extraTabs = shell.extraTabs ?? [];
    const context = { self, hubUrl, graphicsUrl, extraTabs,
      tabs: navigation({ hubUrl, graphicsUrl, extraTabs, graphicsTabs: shell.graphicsTabs }),
      status: hubUrl && shell.status ? await shell.status() : null };
    json(res, 200, context);
  } else {
    const name = url.pathname.slice("/_shell/".length);
    if (!ASSETS.has(name)) json(res, 404, { error: "Unknown shell asset" });
    else sendFile(req, res, inside(PUBLIC, name));
  }
  return true;
}
