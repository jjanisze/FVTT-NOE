import fs from "node:fs";
import path from "node:path";
export { fail, inside, TYPES, sendFile, json, bodyJson } from "../shell/kit.mjs";
import { fail, inside } from "../shell/kit.mjs";

export const MODULE_ID = "neuroshima-2026-overrides";
export const webPath = value => value.split(path.sep).join("/");
export const encodePath = value => webPath(value).split("/").map(encodeURIComponent).join("/");
export function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); }
  catch (error) { if (error.code === "ENOENT") return fallback; throw error; }
}
export function loadRegistry(moduleRoot, registryFile) {
  const registry = registryFile ? readJson(registryFile) : {};
  if (!registry || typeof registry !== "object") throw fail("Cannot read the hub registry");
  const base = registryFile ? path.dirname(path.resolve(registryFile)) : moduleRoot;
  const roots = { module: moduleRoot };
  for (const [key, value] of Object.entries(registry.roots ?? {})) {
    if (!/^[a-z][a-z0-9-]*$/.test(key) || key === "module" || typeof value !== "string") throw fail("Invalid registry root");
    roots[key] = path.resolve(base, value);
  }
  return { ...registry, roots, base, entries: registry.entries ?? [], graphicsFactory: registry.graphicsFactory ? path.resolve(base, registry.graphicsFactory) : null };
}

export function assetUrl(root, relative) {
  const prefix = root === "module" ? `/modules/${MODULE_ID}/` : `/files/${encodeURIComponent(root)}/`;
  return prefix + encodePath(relative);
}

const moduleGalleries = [
  ["components", "Elementy interfejsu", "dev/visual/m9-components/index.html", false],
  ["finished-icons", "Wykończone rodziny ikon", "dev/finish/preview/index.html", false],
  ["sheet-art", "Grafiki kart", "dev/art/m9/index.html", false],
  ["sheet-art-r02", "Grafiki kart · runda 2", "dev/art/m9/r02/index.html", true],
  ["sheet-art-r03", "Grafiki kart · runda 3", "dev/art/m9/r03/index.html", true],
  ["vehicles", "Grafiki pojazdów", "dev/art/m4/review.html", true],
  ["hammer", "Hammer · dach i wnętrze", "dev/art/m4/hammer/review.html", true],
  ["motorcycle", "Grafiki motocykla", "dev/art/m4/motocykl/review.html", true],
  ["truck", "Grafiki ciężarówki", "dev/art/m4/ciezarowka/review.html", true],
  ["bradley", "Bradley · warstwy", "dev/art/m4/bwp/layers-review.html", true],
  ["tank", "Czołg · warstwy", "dev/art/m4/czolg/layers-review.html", true]
];

export function destinations(registry) {
  const entries = moduleGalleries.map(([id, label, relative, historical]) => ({ id, label, path: relative, historical, root: "module", kind: "gallery", group: "Grafika" }));
  const reference = path.join(registry.roots.module, "dev/visual/reference");
  const dates = fs.existsSync(reference) ? fs.readdirSync(reference).filter(name => /^\d{4}-\d{2}-\d{2}$/.test(name)).sort().reverse() : [];
  for (const [i, date] of dates.entries()) entries.push({ id: `reference-${date}`, label: `Zrzuty interfejsu · ${date}`, root: "module", path: `dev/visual/reference/${date}/index.html`, historical: i > 0, kind: "gallery", group: "Grafika" });
  for (const file of ["IMPLEMENTATION.md", "PLAN_beta.md", "dev/agent/README.md", "dev/poligon/README.md"]) entries.push({ id: `doc-${file.replaceAll("/", "-")}`, label: ({ "IMPLEMENTATION.md": "Stan implementacji", "PLAN_beta.md": "Droga do bety", "dev/agent/README.md": "Polecenia Foundry", "dev/poligon/README.md": "Instrukcja Poligonu" })[file], root: "module", path: file, kind: "document", group: "Materiały" });
  for (const [file, label] of [["AUDIT_m9_ui.md", "Audyt źródeł interfejsu"], ["PLAN_m9_style.md", "Plan stylu graficznego"], ["CREDITS.md", "Autorzy materiałów"]]) entries.push({ id: `doc-${file}`, label, root: "module", path: file, kind: "document", group: "Materiały" });
  entries.push(...registry.entries);
  for (const [alias, relative] of Object.entries(registry.mapGalleries ?? {})) {
    const folder = inside(registry.roots[alias], relative);
    if (fs.existsSync(folder)) for (const name of fs.readdirSync(folder).filter(name => /^batch-[a-z0-9-]+$/i.test(name)).sort().reverse()) {
      const candidate = `${relative}/${name}/review/index.html`;
      if (fs.existsSync(inside(registry.roots[alias], candidate))) entries.push({ id: `map-${alias}-${name}`, label: `Grafiki map · ${name}`, root: alias, path: candidate, kind: "gallery", group: "Mapy", historical: true });
    }
  }
  const seen = new Set();
  return entries.map(entry => {
    if (!/^[a-zA-Z0-9._-]+$/.test(entry.id) || seen.has(entry.id) || !["gallery", "document", "obsidian"].includes(entry.kind)) throw fail("Invalid or duplicate registry entry");
    seen.add(entry.id);
    const file = inside(registry.roots[entry.root], entry.path);
    const available = fs.existsSync(file) && fs.statSync(file).isFile();
    const href = entry.kind === "obsidian" ? `obsidian://open?vault=${encodeURIComponent(path.basename(registry.roots[entry.root]))}&file=${encodeURIComponent(entry.path.replace(/\.md$/i, ""))}` : entry.kind === "gallery" ? assetUrl(entry.root, entry.path) : null;
    return { ...entry, available, href, historical: !!entry.historical };
  });
}

export function permittedAsset(registry, entries, root, relative) {
  const file = inside(registry.roots[root], relative);
  const normalized = webPath(path.relative(registry.roots[root], file));
  if (entries.some(entry => entry.root === root && entry.kind === "document" && entry.path === normalized)) return file;
  const resourceRoots = ["icons/", "styles/", "ui/", "fonts/", "tokens/", "sounds/"];
  const prefixes = entries.filter(e => e.root === root && e.kind === "gallery").map(e => webPath(path.dirname(e.path)) + "/");
  for (const prefix of registry.assetRoots?.[root] ?? []) prefixes.push(webPath(prefix).replace(/\/$/, "") + "/");
  if (root === "module") prefixes.push(...resourceRoots);
  if (!prefixes.some(prefix => normalized.startsWith(prefix))) throw fail("Asset is outside the gallery roots", 403);
  return file;
}
