/** GM-selected artwork for new documents and native creation/category pickers. */
export const DEFAULT_ACTOR_ARTWORK = {
  character: "modules/neuroshima-2026-overrides/icons/defaults/character.svg",
  npc: "modules/neuroshima-2026-overrides/icons/defaults/npc.svg",
  encounter: "modules/neuroshima-2026-overrides/icons/defaults/encounter.svg"
};

export const DEFAULT_ITEM_ARTWORK = {
  class: "modules/neuroshima-2026-overrides/icons/defaults/class.svg",
  subclass: "modules/neuroshima-2026-overrides/icons/defaults/profession.svg"
};

export function applyDefaultArtwork() {
  Object.assign(CONFIG.DND5E.defaultArtwork.Actor, DEFAULT_ACTOR_ARTWORK);
  Object.assign(CONFIG.DND5E.defaultArtwork.Item, DEFAULT_ITEM_ARTWORK);

  // Native browser tabs store literal SVGs separately from document defaults.
  const tabs = globalThis.dnd5e?.applications?.CompendiumBrowser?.TABS ?? [];
  const categoryIcons = {
    classes: DEFAULT_ITEM_ARTWORK.class,
    subclasses: DEFAULT_ITEM_ARTWORK.subclass,
    monsters: DEFAULT_ACTOR_ARTWORK.npc,
    actors: DEFAULT_ACTOR_ARTWORK.npc
  };
  for (const tab of tabs) {
    if (categoryIcons[tab.tab]) tab.svg = categoryIcons[tab.tab];
  }
}

export function registerDefaultArtwork() {
  applyDefaultArtwork();
  Hooks.once("setup", applyDefaultArtwork);
}
