import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { Readable } from "node:stream";
import { guardRequest, inside, injectShell, sendFile, json, bodyJson, writeTextAtomic, withFileLock } from "./kit.mjs";
import { createReviewServer } from "../icons/review/server.mjs";
import { createCreatureReviewServer } from "../art/creatures/server.mjs";

function temporary(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "neuro-shell-"));
  t.after(() => {
    assert.equal(path.dirname(root), os.tmpdir()); assert.ok(path.basename(root).startsWith("neuro-shell-"));
    fs.rmSync(root, { recursive: true, force: true });
  });
  return root;
}
async function listen(t, server) {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  return `http://127.0.0.1:${server.address().port}`;
}
const status = (base, headers, method = "GET") => new Promise((resolve, reject) => {
  const request = http.request(base, { method, headers }, response => { response.resume(); response.on("end", () => resolve(response.statusCode)); });
  request.on("error", reject); request.end();
});

test("guard matrix: local Host, matching required write Origin, and fetch-site restrictions", async t => {
  const server = http.createServer((req, res) => {
    try { guardRequest(req); json(res, 200, { ok: true }); }
    catch (error) { json(res, error.status, { error: error.message }); }
  });
  const base = await listen(t, server), port = server.address().port;
  for (const host of [`127.0.0.1:${port}`, `localhost:${port}`]) {
    assert.equal(await status(base, { host }), 200);
    assert.equal(await status(base, { host, origin: `http://${host}` }, "POST"), 200);
    assert.equal(await status(base, { host }, "HEAD"), 200);
    for (const method of ["POST", "PUT", "DELETE"]) {
      assert.equal(await status(base, { host }, method), 403);
      assert.equal(await status(base, { host, origin: "null" }, method), 403);
      assert.equal(await status(base, { host, origin: "https://untrusted.invalid" }, method), 403);
      assert.equal(await status(base, { host, origin: `http://${host}`, "sec-fetch-site": "cross-site" }, method), 403);
    }
    assert.equal(await status(base, { host, "sec-fetch-site": "cross-site" }), 403);
    assert.equal(await status(base, { host, origin: "https://untrusted.invalid" }), 403);
  }
  for (const host of ["untrusted.invalid", `untrusted.invalid:${port}`, "localhost", `localhost:${port + 1}`]) assert.equal(await status(base, { host }), 403);
});

test("path jail rejects traversal, absolute paths and existing or missing files under escaped junctions", t => {
  const root = temporary(t), base = path.join(root, "assets"), outside = path.join(root, "private");
  fs.mkdirSync(base); fs.mkdirSync(outside); fs.writeFileSync(path.join(outside, "secret.json"), "{}");
  fs.symlinkSync(outside, path.join(base, "escape"), process.platform === "win32" ? "junction" : "dir");
  assert.equal(inside(base, "ok.svg"), path.join(base, "ok.svg"));
  for (const relative of ["../private/secret.json", path.resolve(outside, "secret.json"), "a\\b", "x:y", "\0", "escape/secret.json", "escape/missing/file.svg"]) assert.throws(() => inside(base, relative), { status: 403 }, relative);
});

test("HTML injection is once-only, supports opt-out, and retires cached generated navigation", () => {
  const html = "<!doctype html><body><h1>Preview</h1></body>";
  const injected = injectShell(html);
  assert.match(injected, /shell\.mjs.*<\/body>/);
  assert.equal(injectShell(injected), injected);
  for (const meta of ['<meta name="neuro-shell" content="off">', "<meta content='off' name='neuro-shell'>"]) assert.equal(injectShell(meta + html), meta + html);
  assert.match(injectShell("<title>Fragment</title>"), /shell\.mjs/);
  const inline = '<body><script>const sample="</body>";</script></body>';
  assert.ok(injectShell(inline).startsWith('<body><script>const sample="</body>";</script>'), "inline examples are not split by injection");
  const old = '<body><nav class="asset-tabs"><a>Old</a></nav><script type="module" src="/navigation.mjs"></script></body>';
  assert.doesNotMatch(injectShell(old), /asset-tabs|navigation\.mjs/);
});

test("file responses inject HTML, preserve JSON and binary bytes, and HEAD has no body", async t => {
  const root = temporary(t);
  const sources = { "page.html": Buffer.from("<body>Preview</body>"), "data.json": Buffer.from('{"text":"</body>"}'), "image.webp": Buffer.from([0, 1, 2, 255]) };
  for (const [name, bytes] of Object.entries(sources)) fs.writeFileSync(path.join(root, name), bytes);
  const base = await listen(t, http.createServer((req, res) => sendFile(req, res, path.join(root, req.url.slice(1)))));
  assert.match(await (await fetch(base + "/page.html")).text(), /shell\.mjs/);
  for (const name of ["data.json", "image.webp"]) assert.deepEqual(Buffer.from(await (await fetch(base + "/" + name)).arrayBuffer()), sources[name]);
  assert.equal(await (await fetch(base + "/page.html", { method: "HEAD" })).text(), "");
});

test("JSON parsing preserves UTF-8 and caller-specific bounds", async () => {
  const request = text => Object.assign(Readable.from([Buffer.from(text)]), { headers: { "content-type": "application/json" } });
  assert.deepEqual(await bodyJson(request('{"note":"żółć"}')), { note: "żółć" });
  await assert.rejects(bodyJson(request('"' + "x".repeat(8192) + '"')), { status: 413 });
  assert.equal((await bodyJson(request('"' + "x".repeat(10000) + '"'), { limit: 65536 })).length, 10000);
  await assert.rejects(bodyJson(request("{")), { status: 400 });
});

test("atomic writes retain exact bytes and backups; concurrent locked updates all survive", async t => {
  const root = temporary(t), file = path.join(root, "ledger.json"), lock = path.join(root, ".lock");
  const bytes = '{\n  "entries": {},\n  "version": 1\n}\n';
  writeTextAtomic(file, bytes); assert.equal(fs.readFileSync(file, "utf8"), bytes);
  writeTextAtomic(file, "0", { backup: true }); assert.equal(fs.readFileSync(file + ".bak", "utf8"), bytes);
  await Promise.all(Array.from({ length: 8 }, () => withFileLock(lock, async () => {
    const value = Number(fs.readFileSync(file)); await new Promise(resolve => setTimeout(resolve, 2));
    writeTextAtomic(file, String(value + 1));
  })));
  assert.equal(fs.readFileSync(file, "utf8"), "8");
  assert.deepEqual(fs.readdirSync(root).sort(), ["ledger.json", "ledger.json.bak"]);
});

test("standalone reviewers expose only their own tools and no hub status or launcher", async t => {
  for (const server of [createReviewServer(), createCreatureReviewServer()]) {
    const base = await listen(t, server);
    const context = await (await fetch(base + "/_shell/context.json")).json();
    assert.equal(context.self, "graphics"); assert.equal(context.hubUrl, null); assert.equal(context.status, null);
    assert.ok(context.tabs.length); assert.ok(context.tabs.every(tab => tab.group === "graphics" && new URL(tab.href).origin === base));
    assert.ok(context.tabs.every(tab => !tab.action));
    for (const asset of ["shell.mjs", "tokens.css", "shell.css", "roboto-mono.woff2"]) assert.equal((await fetch(base + "/_shell/" + asset)).status, 200);
    assert.equal((await fetch(base + "/_shell/../kit.mjs")).status, 404);
    assert.equal(await status(base, { host: "untrusted.invalid" }), 403);
    assert.equal(await status(base, {}, "POST"), 403);
  }
});
