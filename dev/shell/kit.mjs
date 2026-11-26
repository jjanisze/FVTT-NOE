/** Shared HTTP and filesystem primitives for the local developer tools. */
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const fail = (message, status = 400) => Object.assign(new Error(message), { status });

export function inside(root, relative) {
  if (!root || typeof relative !== "string" || /[\0:\\]/.test(relative)) throw fail("Invalid asset path", 403);
  const base = path.resolve(root), file = path.resolve(base, relative);
  const under = (parent, child) => {
    const rel = path.relative(parent, child);
    return rel === "" || (rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
  };
  if (!under(base, file)) throw fail("Path outside permitted root", 403);
  // Check the nearest existing ancestor too, including missing files under a junction.
  let ancestor = file;
  while (!fs.existsSync(ancestor) && ancestor !== base) ancestor = path.dirname(ancestor);
  if (fs.existsSync(base) && !under(fs.realpathSync(base), fs.realpathSync(ancestor))) throw fail("Asset link outside permitted root", 403);
  return file;
}

export function guardRequest(req, { allowOrigin } = {}) {
  const port = req.socket.localPort, host = req.headers.host;
  if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(host)) throw fail("Invalid host", 403);
  const origin = req.headers.origin, expected = allowOrigin ?? `http://${host}`;
  if ((origin && origin !== expected) || req.headers["sec-fetch-site"] === "cross-site" ||
      (!["GET", "HEAD"].includes(req.method) && origin !== expected)) throw fail("Invalid request origin", 403);
}

export const TYPES = new Map(Object.entries({
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".md": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".avif": "image/avif",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg"
}));

export function injectShell(html) {
  if (/<meta\b(?=[^>]*\bname\s*=\s*["']neuro-shell["'])(?=[^>]*\bcontent\s*=\s*["']off["'])[^>]*>/i.test(html)) return html;
  // Older local generated previews remain valid until their next generation. Their
  // generators no longer emit the retired navigation; do not rewrite cached artwork.
  html = html.replace(/<nav\b[^>]*class=["']asset-tabs["'][^>]*>[\s\S]*?<\/nav>/gi, "")
    .replace(/<script\b[^>]*src=["']\/navigation\.mjs["'][^>]*>\s*<\/script>/gi, "")
    .replace(/if\(location\.pathname==='\/m9-finishes\.html'\)import\('\/navigation\.mjs'\);/g, "");
  if (/<script\b[^>]*\bsrc\s*=\s*["']\/_shell\/shell\.mjs["']/i.test(html)) return html;
  const script = '<script type="module" src="/_shell/shell.mjs"></script>';
  const closing = [...html.matchAll(/<\/body\s*>/gi)].at(-1);
  return closing ? html.slice(0, closing.index) + script + html.slice(closing.index) : html + script;
}

export function sendFile(req, res, file) {
  const type = TYPES.get(path.extname(file).toLowerCase());
  if (!type) throw fail("This file type is not served", 403);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw fail("File is not available", 404);
  res.writeHead(200, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" });
  if (req.method === "HEAD") return res.end();
  if (type.startsWith("text/html")) return res.end(injectShell(fs.readFileSync(file, "utf8")));
  fs.createReadStream(file).on("error", () => res.destroy()).pipe(res);
}

export function json(res, status, value) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
  res.end(JSON.stringify(value));
}

export async function bodyJson(req, { limit = 8192 } = {}) {
  if (!req.headers["content-type"]?.startsWith("application/json")) throw fail("Expected JSON", 415);
  const chunks = []; let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > limit) throw fail("Request is too large", 413);
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw fail("Invalid JSON"); }
}

/** A fresh temporary file per writer; optional backup preserves the art stores' recovery format. */
export function writeTextAtomic(file, text, { backup = false } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  try {
    fs.writeFileSync(tmp, text, "utf8");
    if (backup && fs.existsSync(file)) fs.copyFileSync(file, file + ".bak");
    fs.renameSync(tmp, file);
  } finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}

export async function withFileLock(lock, run, { timeoutMs = 8000, staleMs = 15000 } = {}) {
  const started = Date.now();
  for (;;) {
    try { fs.closeSync(fs.openSync(lock, "wx")); break; }
    catch (error) {
      if (error.code !== "EEXIST") throw error;
      let age;
      try { age = Date.now() - fs.statSync(lock).mtimeMs; } catch { continue; }
      if (age > staleMs) { try { fs.unlinkSync(lock); } catch { /* Another writer moved it. */ } continue; }
      if (Date.now() - started > timeoutMs) throw new Error("ledger is locked by another writer; try again");
      await new Promise(resolve => setTimeout(resolve, 40));
    }
  }
  try { return await run(); }
  finally { try { fs.unlinkSync(lock); } catch { /* Already removed. */ } }
}
