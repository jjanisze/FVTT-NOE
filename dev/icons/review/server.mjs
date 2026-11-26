/**
 * Local icon-review server. No dependencies; binds to loopback only.
 *
 *   node dev/icons/review/server.mjs
 *   node dev/icons/review/server.mjs --port=41741
 */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalog, saveStyleFeedback } from "./catalog.mjs";
import { buildReferenceCatalog, referenceAsset, referenceRoots } from "./dnd5e-reference.mjs";
import { createCreatureReviewHandler } from "../../art/creatures/server.mjs";
import { readJson, readWithBackup, writeJsonAtomic, bodyJson } from "./review-store.mjs";
import { inside as safePath, sendFile, json, guardRequest } from "../../shell/kit.mjs";
import { serveShell } from "../../shell/http.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MODULE_ROOT = path.resolve(HERE, "../../..");
const PORT = Number(process.argv.find(a => a.startsWith("--port="))?.slice(7) ?? 41741);
const HOST = "127.0.0.1";
function validateFeedback(input, manifest) {
  const item = manifest.items.find(x => x.id === input.itemId);
  if (!item) throw new Error("Unknown itemId");
  if (!["pending", "approve", "revise", "reject"].includes(input.decision)) throw new Error("Invalid decision");
  const candidateId = String(input.candidateId ?? "");
  if (candidateId && candidateId !== "current" && !item.candidates.some(x => x.id === candidateId)) {
    throw new Error("Unknown candidateId");
  }
  const notes = String(input.notes ?? "").slice(0, 10000);
  return { itemId: item.id, decision: input.decision, candidateId, notes, updatedAt: new Date().toISOString() };
}

export function createReviewServer({ moduleRoot = MODULE_ROOT, reviewRoot = path.join(moduleRoot, "dev/icons/review"), artRoot, dnd5eRoots, shell } = {}) {
const ICON_ROOT = path.join(moduleRoot, "icons");
const MANIFEST = path.join(reviewRoot, "manifest.json");
const FEEDBACK = path.join(reviewRoot, "feedback.json");
const creatureHandler = createCreatureReviewHandler({moduleRoot,artRoot,basePath:"/creatures",shell});
let localReferenceRoots = dnd5eRoots;
const getReferenceRoots = () => localReferenceRoots ??= referenceRoots(moduleRoot);
const server = http.createServer(async (req, res) => {
  try {
    guardRequest(req);
    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    if (await serveShell(req, res, shell)) return;
    if(url.pathname==="/creatures") { res.writeHead(302,{location:"/creatures/"}); return res.end(); }
    if(url.pathname.startsWith("/creatures/")) return await creatureHandler(req,res);
    if (req.method === "POST") {
      if (!req.headers["content-type"]?.startsWith("application/json")) throw new Error("Expected JSON payload");
    }
    if (req.method === "GET" && url.pathname === "/api/catalog") return json(res, 200, buildCatalog(moduleRoot, reviewRoot));
    if (req.method === "GET" && url.pathname === "/m9-finishes.html") return sendFile(req, res, path.join(moduleRoot, "dev/finish/preview/index.html"));
    if (req.method === "GET" && url.pathname.startsWith("/ui/noe/")) return sendFile(req, res, safePath(path.join(moduleRoot, "ui/noe"), decodeURIComponent(url.pathname.slice(8))));
    if (req.method === "GET" && url.pathname === "/api/dnd5e-reference") return json(res, 200, buildReferenceCatalog(getReferenceRoots()));
    if (req.method === "GET" && url.pathname.startsWith("/reference-assets/")) {
      const file = referenceAsset(decodeURIComponent(url.pathname.slice("/reference-assets/".length)), getReferenceRoots());
      return file ? sendFile(req, res, file) : json(res, 404, { error: "Reference image is not installed" });
    }
    if (req.method === "POST" && url.pathname === "/api/style-feedback") {
      return json(res, 200, saveStyleFeedback(moduleRoot, reviewRoot, await bodyJson(req)));
    }
    if (req.method === "GET" && url.pathname === "/api/manifest") return json(res, 200, readJson(MANIFEST, { items: [] }));
    if (req.method === "GET" && url.pathname === "/api/feedback") {
      return json(res, 200, readWithBackup(FEEDBACK, { version: 1, items: {} }));
    }
    if (req.method === "POST" && url.pathname === "/api/feedback") {
      const manifest = readJson(MANIFEST, { items: [] });
      const entry = validateFeedback(await bodyJson(req), manifest);
      const feedback = readWithBackup(FEEDBACK, { version: 1, items: {} });
      feedback.items[entry.itemId] = entry;
      writeJsonAtomic(FEEDBACK, feedback);
      return json(res, 200, entry);
    }
    if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });
    if (url.pathname.startsWith("/icons/")) return sendFile(req, res, safePath(ICON_ROOT, decodeURIComponent(url.pathname.slice(7))));
    const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
    return sendFile(req, res, safePath(reviewRoot, relative));
  } catch (err) {
    if (!err.status || err.status >= 500) console.error(err);
    return json(res, err.status ?? 400, { error: err.message });
  }
});
server.shell = shell;
return server;
}

export function startGraphicsReview({port=PORT,...options}={}) {
  const server=createReviewServer(options);
  server.listen(port,HOST,()=>{
    const url=`http://${HOST}:${server.address().port}/`;
    console.log(JSON.stringify({url,creaturesUrl:url+"creatures/",kind:"graphics-review"}));
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) startGraphicsReview();
