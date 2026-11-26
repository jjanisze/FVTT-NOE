/** Poligon probes (`proba:<station>/<probe>`) — one item per `p(...)` entry in `dev/poligon/stations/`. */

import fs from "node:fs";
import path from "node:path";
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import { fingerprint } from "../model.mjs";

let hooked = false;

export async function probeItems({ root }) {
  if (!hooked) { register("./browser-imports-hook.mjs", import.meta.url); hooked = true; }
  const { STATIONS } = await import(pathToFileURL(path.join(root, "dev/poligon/stations/index.mjs")).href);
  const items = [];
  for (const station of STATIONS) {
    const own = `dev/poligon/stations/${station.id}.mjs`;
    const file = fs.existsSync(path.join(root, own)) ? own : "dev/poligon/stations/index.mjs";
    for (const probe of station.proby ?? []) {
      items.push({
        id: `proba:${station.id}/${probe.id}`, kind: "proba", title: probe.tekst, group: station.name,
        file, ref: probe.grupa ?? null, noe: null, layer: probe.warstwa ?? null, wave: null,
        fp: fingerprint({ tekst: probe.tekst, jak: probe.jak, grupa: probe.grupa, warstwa: probe.warstwa ?? null }),
        // Hidden from items.json (build.mjs keeps ITEM_FIELDS only): the hub's probe card reads them.
        text: [probe.tekst, probe.jak].filter(Boolean).join("\n\n"),
        station: station.id, stationName: station.name, how: probe.jak ?? "", seats: station.gracze ?? 0
      });
    }
  }
  return items;
}
