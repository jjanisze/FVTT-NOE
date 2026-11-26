/** The one navigation catalog. Addresses are supplied by the running servers only. */
export const GRAPHICS_TABS = [
  ["/", "Ikony — ocena"],
  ["/browser.html", "Biblioteka ikon"],
  ["/m9-audit.html", "M9 — braki ikon"],
  ["/m9-process.html", "M9 — następny krok"],
  ["/m9-finishes.html", "M9 — wykończenia"],
  ["/creatures/", "Portrety i żetony"],
  ["/dnd5e.html", "Referencje 5e"],
  ["/overlays/water/preview.html", "Zanurzenie"],
  ["/audio/pojazdy/index.html", "Dźwięki pojazdów"]
];

export function navigation({ hubUrl, graphicsUrl, extraTabs = [], graphicsTabs = GRAPHICS_TABS }) {
  const tabs = [];
  if (hubUrl) {
    tabs.push({ href: new URL("/", hubUrl).href, label: "Pulpit", group: "hub", home: true });
    tabs.push({ href: new URL("/review", hubUrl).href, label: "Przegląd", group: "hub" });
    tabs.push(graphicsUrl ? { href: graphicsUrl, label: "Pracownia grafik", group: "hub", overview: true } : { action: "graphics-start", label: "Uruchom pracownię grafik", group: "hub" });
  }
  if (graphicsUrl) for (const [relative, label] of [...graphicsTabs, ...extraTabs]) {
    if (typeof relative !== "string" || !relative.startsWith("/") || relative.startsWith("//") || relative.includes("\\") || typeof label !== "string") throw new Error("Invalid shell tab");
    tabs.push({ href: new URL(relative, graphicsUrl).href, label, group: "graphics" });
  }
  return tabs;
}
