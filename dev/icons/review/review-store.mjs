/** Shared local review persistence. Validators and schemas belong to each asset workflow. */
import fs from "node:fs";
import { bodyJson as parseBody, writeTextAtomic } from "../../shell/kit.mjs";

export function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return fallback; throw error; }
}

export function readWithBackup(file, fallback) {
  return fs.existsSync(file) ? readJson(file, fallback) : readJson(file + ".bak", fallback);
}

export function writeJsonAtomic(file, value) {
  writeTextAtomic(file, JSON.stringify(value, null, 2) + "\n", { backup: true });
}

export async function bodyJson(req) {
  return parseBody(req, { limit: 64 * 1024 });
}
