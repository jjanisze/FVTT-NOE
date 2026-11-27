/**
 * Neuroshima 5e — compendium pack builder.
 *
 * Builds four LevelDB packs from `scripts/config/classes-data.mjs` +
 * `class-features-data.mjs`. The data modules are the source of truth; the packs
 * are a build artifact and must never be hand-edited.
 *
 *   node dev/packs/build-packs.mjs
 *
 * Uses `classic-level` from the FoundryVTT install (no npm install needed).
 *
 * Schemas verified live against FVTT 14.369 / dnd5e 6.0.6 (actor records equal `new Actor(record).toObject()`):
 *   ItemGrant   { items: [{uuid, optional}], optional, spell }
 *   ItemChoice  { allowDrops, choices: {<lvl>:{count}}, pool: [{uuid}], restriction, type }
 *   ScaleValue  { identifier, type, scale: {<lvl>: <entry>} }   dice entry = {number, faces}
 *   Trait       { allowReplacements, choices: [{count, pool}], grants, mode }
 *   feat.system { type:{value,subtype}, requirements, uses:{max,spent,recovery[]}, activities{} }
 */

import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

import {
  CLASSES, PROFESSIONS, SZTUCZKA, PROFESJA, PROFESJA_LUB_SZTUCZKA, POCHODZENIE
} from "../../scripts/config/classes-data.mjs";
import {
  CLASS_FEATURES, CHOICE_POOLS, FEATURE_REPEATS, resolveGrant
} from "../../scripts/config/class-features-data.mjs";
import { featureStatus, featureCoverageHtml } from "../../scripts/config/class-features-coverage.mjs";
import { CHEMIA, chemiaItemData } from "../../scripts/config/chemia-data.mjs";
import { SZTUCZKI, sztuczkaItemData } from "../../scripts/config/sztuczki-data.mjs";
import { EFEKTY, BIEGLOSCI } from "../../scripts/config/zdolnosci-efekty.mjs";
import { ORIGIN_ABILITIES, originAbilityItemData, POCHODZENIA, pochodzenieItemData, abilitiesOf, attrBonus } from "../../scripts/config/pochodzenia-data.mjs";
import { AMMO_CALIBERS, GRENADE_TYPES, grenadeDescription, buildAmmoItemData } from "../../scripts/config/ammo-data.mjs";
import { WEAPONS, WEAPON_MAP, buildWeaponItemData } from "../../scripts/config/weapons-data.mjs";
import { MAGAZINES, buildMagazineItemData } from "../../scripts/config/magazines-data.mjs";
import { POCHODNIA_VARIANTS, buildPochodniaItemData } from "../../scripts/wkk/items/pochodnia.mjs";
import { LATARKA_FORMS, buildLatarkaItemData } from "../../scripts/items/latarka.mjs";
import { buildBaterieItemData } from "../../scripts/items/baterie.mjs";
import { buildKwasItemData } from "../../scripts/items/kwas.mjs";
import { buildStazaItemData } from "../../scripts/items/staza.mjs";
import { buildDetonatorItemData, buildElectricFuzeItemData } from "../../scripts/items/detonator.mjs";
import { GOGLE_VARIANTS, buildGogleItemData } from "../../scripts/items/gogle.mjs";
import { buildKontrolerItemData } from "../../scripts/items/kontroler.mjs";
import { KONTROLERY } from "../../scripts/config/towarzysze-data.mjs";
import { PRODUCTION_GEAR, buildProductionGearItemData } from "../../scripts/items/production-gear.mjs";
import { FANTY, fantItemData, ikonaFantu, idFantu } from "../../scripts/config/fanty-data.mjs";
import { PRZEDMIOTY_PLECAKOW, przedmiotPlecakaItemData } from "../../scripts/wkk/config/zawartosc-plecakow.mjs";
import { ARMORS, buildArmorItemData } from "../../scripts/config/armor-data.mjs";
import { TOOLKITS, INSTRUMENTS, buildToolkitItemData, buildToolkitCheckActivity } from "../../scripts/config/toolkits-data.mjs";
import { TOOL_DEFS } from "../../scripts/config/tools.mjs";
import { TOOLKIT_CHECK_ACTIVITY_TYPE } from "../../scripts/items/toolkit-check-activity.mjs";
import { przepisySchematow, schematItemData, kategoriaSchematu } from "../../scripts/config/schematy-data.mjs";
import { BESTIARY } from "../../scripts/config/bestiary-data.mjs";
import { BLOOD_TYPES, NEUROSHIMA_CREATURE_TYPES } from "../../scripts/config/creature-types.mjs";
import { computeFovAngle } from "../../scripts/config/fov.mjs";
import { szablonyTowarzyszy, klasaTowarzysza } from "./build-towarzysze.mjs";
import { szablonyPojazdow } from "./build-pojazdy.mjs";
import { budujTabele, bledyTabel, zapiszTabele } from "./tabele.mjs";
import { finisher } from "../finish/lib/apply.mjs";

const MODULE_ID = "neuroshima-2026-overrides";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MODULE_ROOT = path.resolve(HERE, "../..");
// `--out=<dir>` writes the packs somewhere else — diffing a build against what Foundry has on
// disk (while it runs and holds `packs/` open) needs a second copy, not an overwrite.
const OUT = process.argv.slice(2).find(a => a.startsWith("--out="))?.slice("--out=".length);
const PACKS_ROOT = OUT ? path.resolve(OUT) : path.join(MODULE_ROOT, "packs");

/** Wykończone ikony z silnika (`npm run build:finish`, PLAN_m9 §7.5): manifest wskazuje dokumenty po id. */
const FINISH = finisher();

const FOUNDRY_NM = "C:/Program Files/Foundry Virtual Tabletop/resources/app/node_modules";
const require = createRequire(import.meta.url);
const { ClassicLevel } = require(path.join(FOUNDRY_NM, "classic-level"));

const PACK = {
  klasy: "klasy",
  profesje: "profesje",
  features: "zdolnosci-klasowe",
  sztuczki: "sztuczki",
  pochodzenia: "zdolnosci-pochodzenia",
  origins: "pochodzenia",
  lekarstwa: "lekarstwa",
  amunicja: "amunicja",
  granaty: "granaty",
  narzedzia: "narzedzia",
  bestiariusz: "bestiariusz",
  bron: "bron",
  magazynki: "magazynki",
  sprzet: "sprzet",
  pancerze: "pancerze",
  schematy: "schematy",
  towarzysze: "towarzysze",
  pojazdy: "pojazdy",
  tabele: "tabele"
};

/* -------------------------------------------- */
/*  Deterministic ids                            */
/* -------------------------------------------- */

const ID_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Stable 16-char Foundry id derived from a slug, so rebuilds keep UUIDs valid. */
function idFor(kind, slug) {
  const h = createHash("sha1").update(`${MODULE_ID}:${kind}:${slug}`).digest();
  let out = "";
  for (let i = 0; i < 16; i++) out += ID_CHARS[h[i] % ID_CHARS.length];
  return out;
}

const featureUuid = id => `Compendium.${MODULE_ID}.${PACK.features}.Item.${idFor("feature", id)}`;
const professionUuid = id => `Compendium.${MODULE_ID}.${PACK.profesje}.Item.${idFor("profession", id)}`;
const sztuczkaUuid = id => `Compendium.${MODULE_ID}.${PACK.sztuczki}.Item.${idFor("sztuczka", id)}`;
const originAbilityUuid = id => `Compendium.${MODULE_ID}.${PACK.pochodzenia}.Item.${idFor("origin-ability", id)}`;

/** Every Sztuczka, as an ItemChoice pool. Requirements stay the player's problem: */
/* dnd5e cannot express "ZRC 15+" as an advancement restriction, so the pool offers */
/* all 53 and `system.requirements` prints the gate on the item itself. */
const SZTUCZKI_POOL = Object.keys(SZTUCZKI).map(id => ({ uuid: sztuczkaUuid(id) }));

/** Wszystkie 36 zdolności z Pochodzeń — pula dla Speca poz. 5 i Sztuczki `Patriota`. */
const ORIGIN_ABILITIES_POOL = Object.keys(ORIGIN_ABILITIES).map(id => ({ uuid: originAbilityUuid(id) }));

/* -------------------------------------------- */
/*  Helpers                                      */
/* -------------------------------------------- */

const ACTIVATION = { A: "action", B: "bonus", R: "reaction", S: "special" };

/** Usage-card line of a `komenda` ability (PLAN_m3 D2) — the latch itself is combat/towarzysze-walka.mjs. */
const KOMENDA_CHAT = "Komenda [B] — towarzysz działa w swojej turze, zaraz po tobie. Bez komendy unika walki (s. 99–100).";

function html(text) {
  return `<p>${String(text ?? "").trim()}</p>`;
}

function iconFor(kind, id) {
  const file = `modules/${MODULE_ID}/icons/${kind}/${id}.svg`;
  const abs = path.join(MODULE_ROOT, "icons", kind, `${id}.svg`);
  return fs.existsSync(abs) ? file : "icons/svg/upgrade.svg";
}

/** Emit a ScaleValue scale map, only where the value changes from the previous level. */
function scaleMap(type, values) {
  const scale = {};
  let prev;
  values.forEach((v, i) => {
    const lvl = i + 1;
    const key = JSON.stringify(v);
    if (key === prev) return;
    prev = key;
    if (v === null) return;          // level not yet reached — leave unset
    if (type === "dice") {
      const [n, faces] = String(v).split("d");
      scale[lvl] = { number: Number(n) || null, faces: Number(faces) };
    } else if (type === "number") {
      scale[lvl] = { value: Number(v) };
    } else {
      scale[lvl] = { value: String(v) };
    }
  });
  return scale;
}

/** dnd5e 6.0 stores advancement as an object keyed by id (`AdvancementCollectionField`), 5.3 as an array. */
function advancementById(list) {
  return Object.fromEntries(list.map(a => [a._id, a]));
}

function advancement(type, level, title, configuration, seed, { classRestriction, flags } = {}) {
  return {
    _id: idFor("adv", seed),
    type,
    configuration,
    value: {},
    level,
    // dnd5e 6.0 names these `name`/`img` (5.3: `title`/`icon`).
    name: title,
    img: null,
    hint: "",
    // `primary` / `secondary` — first class only / later classes only (`Advancement#appliesToClass`). Set only where
    // it means something, so every other record stays byte-identical.
    ...(classRestriction ? { classRestriction } : {}),
    flags: flags ?? {}
  };
}

/** dnd5e upgrades only traits with expertise (`TraitAdvancement#actorSelected`) — skills and tools. */
const UPGRADABLE = new Set(["skills", "tool"]);

/**
 * `tool:chemika` → `tool:tool:chemika`, `tool:akordeon` → `tool:music:akordeon`. With base items dnd5e files every
 * tool under its category (`config/tools.mjs`), and `SelectChoices#filter` matches only the full key: a short one still
 * writes the value on `apply`, but never matches a choice — so `upgrade` and `default` silently grant nothing
 * (found by e2e `postac`, PLAN_m6 E1). Data stays short; the packs carry dnd5e's key.
 */
function traitKey(k) {
  const parts = k.split(":");
  if (parts[0] !== "tool" || parts.length !== 2 || parts[1] === "*") return k;
  const def = TOOL_DEFS[parts[1]];
  if (!def) throw new Error(`unknown tool key "${k}"`);
  return `tool:${def.type}:${parts[1]}`;
}

/**
 * One proficiency group (`PROFESSIONS[pid].bieglosci`, `SZTUCZKI[key].bieglosci`) as a `Trait` advancement. The
 * flag names the source for the D1 warning (`actors/bieglosci.mjs`) and the audit.
 */
function traitGroup(level, group, seed, source) {
  const keys = [...(group.nadania ?? []), ...(group.wybory ?? []).flatMap(w => w.pula)];
  if (group.tryb !== "default" && keys.some(k => !UPGRADABLE.has(k.split(":")[0]))) {
    throw new Error(`${seed}: mode ${group.tryb} on a trait without expertise (${keys.join(", ")})`);
  }
  const title = group.tytul ?? (group.tryb === "upgrade" ? "Biegłości (albo Specjalizacja)" : "Biegłości");
  return advancement("Trait", level, title, {
    allowReplacements: false,
    grants: (group.nadania ?? []).map(traitKey),
    choices: (group.wybory ?? []).map(w => ({ count: w.ile, pool: w.pula.map(traitKey) })),
    mode: group.tryb
  }, seed, { flags: { [MODULE_ID]: { bieglosci: source } } });
}

/** Class tool data → Trait grants and choices: fixed keys, a named pool, any N instruments, any N kits. */
function toolTraits(tools) {
  const grants = (tools?.fixed ?? []).map(t => traitKey(`tool:${t}`));
  const choices = [];
  if (tools?.choice) choices.push({ count: tools.choice.count, pool: tools.choice.pool.map(t => traitKey(`tool:${t}`)) });
  if (tools?.instruments) choices.push({ count: tools.instruments, pool: ["tool:music:*"] });
  if (tools?.any) choices.push({ count: tools.any, pool: ["tool:tool:*"] });
  return { grants, choices };
}

/* -------------------------------------------- */
/*  Feature items                                */
/* -------------------------------------------- */

/**
 * Zdolność jako dane (PLAN_m7 E3, `scripts/config/zdolnosci-efekty.mjs`): Efekty Aktywne przenoszone na aktora
 * (reguły dnd5e 6, niewrażliwości, odporności) i awanse `Trait` z biegłościami — poziom 0, chyba że grupa mówi inaczej.
 */
function efektyZdolnosci(kind, id, img) {
  return (EFEKTY[id] ?? []).map((e, i) => ({
    _id: idFor(`${kind}-effect`, `${id}.${i}`),
    name: e.name, img, type: "base", transfer: true, disabled: false,
    system: { changes: e.zmiany, ...(e.warunki ? { conditions: e.warunki } : {}) },
    flags: { [MODULE_ID]: { zdolnoscEfekt: id } }
  }));
}

function bieglosciZdolnosci(kind, id) {
  return (BIEGLOSCI[id] ?? []).map((g, i) => traitGroup(g.poziom ?? 0, g, `${kind}-${id}-traits-${i}`, kind));
}

function buildFeature(f) {
  const activities = {};
  // Anything with an action tag or limited uses gets a clickable utility activity,
  // so it can be rolled from the sheet and from the auto-managed hotbar macro.
  // `heal` makes it a dnd5e heal instead (Kondycha) — same shape as stock Second Wind.
  // `komenda` (Partner, Oswajanie zwierząt): a "Komenda" [B] that latches the companion's turn (PLAN_m3 D2).
  // `activityName`/`activityAction`: a tagged part of an untagged ability — Celowanie [B] of Jeden strzał, Promocja [B]
  // of Maszyna do zabijania (PLAN_m7 E4, `combat/zdolnosci-akcje.mjs`).
  const action = f.action ?? f.activityAction ?? null;
  if (action || f.uses || f.komenda) {
    const aid = idFor("activity", f.id);
    activities[aid] = {
      _id: aid,
      type: f.heal ? "heal" : "utility",
      name: f.komenda ? "Komenda" : (f.activityName ?? f.label),
      activation: f.komenda ? { type: "bonus", value: 1 }
        : action && action !== "S" ? { type: ACTIVATION[action], value: 1 } : { type: "special", value: null },
      consumption: f.uses
        ? { targets: [{ type: "itemUses", value: "1", target: "" }] }
        : { targets: [] },
      description: {},
      ...(f.heal ? {
        range: { units: "self" },
        target: { affects: { type: "self" } },
        healing: {
          number: f.heal.number, denomination: f.heal.denomination, bonus: f.heal.bonus,
          types: ["healing"], custom: { enabled: false }, scaling: { number: 1 }
        }
      } : {})
    };
  }

  const owner = f.source === "klasa" ? CLASSES[f.owner] : PROFESSIONS[f.owner];
  const requirements = f.source === "klasa"
    ? `${owner?.label ?? f.owner} ${f.level ?? 1}`
    : (owner?.label ?? f.owner);

  return {
    _id: idFor("feature", f.id),
    name: f.label,
    type: "feat",
    img: iconFor("abilities", f.id),
    system: {
      // Coverage badge (PLAN_beta B5) — `config/class-features-coverage.mjs`.
      // Komenda is used every round — the usage card gets one line, not the whole ability with its statblocks.
      description: { value: html(f.text) + featureCoverageHtml(f.id), chat: f.komenda ? html(KOMENDA_CHAT) : "" },
      source: { custom: f.kobalt ? "Neuroshima RPG — Kolor Kobaltu" : "Neuroshima RPG", rules: "2024" },
      type: { value: "class", subtype: "" },
      requirements,
      properties: [],
      prerequisites: {},
      uses: f.uses
        ? {
            max: String(f.uses.max),
            spent: 0,
            recovery: f.uses.period === "combat"
              ? []                                     // per-combat: handled by class-state.mjs
              : [{ period: f.uses.period, type: "recoverAll" }]
          }
        : { max: "", spent: 0, recovery: [] },
      activities,
      ...(BIEGLOSCI[f.id] ? { advancement: advancementById(bieglosciZdolnosci("zdolnosc", f.id)) } : {})
    },
    ...(EFEKTY[f.id] ? { effects: efektyZdolnosci("feature", f.id, iconFor("abilities", f.id)) } : {}),
    flags: {
      [MODULE_ID]: {
        abilityId: f.id,
        source: f.source,
        owner: f.owner,
        level: f.level ?? null,
        hotbar: f.hotbar === true,
        toggle: f.toggle ?? null,
        exclusiveGroup: f.exclusiveGroup ?? null,
        resource: f.resource ?? null,
        requiresState: f.requiresState ?? null,
        oncePerTurn: f.oncePerTurn === true,
        legacyAbilityKey: f.legacyAbilityKey ?? null,
        coverage: featureStatus(f.id),
        // Only on WKK entries, so rulebook features keep byte-identical records.
        ...(f.kobalt ? { kobalt: true } : {})
      }
    },
    _key: null   // filled by the writer
  };
}

/* -------------------------------------------- */
/*  Profession (subclass) items                  */
/* -------------------------------------------- */

function buildProfession(pid, p) {
  const parent = CLASSES[p.klasa];
  const advancements = [];

  // Ability choices at the parent class's profession levels.
  //
  // Levels marked "Zdolność z profesji / Sztuczka" are a single either/or pick, not
  // two grants. The subclass owns that choice; `buildClass` deliberately emits
  // nothing at those levels (see below). At those levels the pool is the profession's
  // own abilities PLUS every Sztuczka, which is exactly what the either/or means.
  for (const lvl of parent.professionLevels) {
    const entry = parent.levels[lvl] ?? [];
    const orSztuczka = entry.includes(PROFESJA_LUB_SZTUCZKA);

    advancements.push(advancement("ItemChoice", lvl,
      orSztuczka ? "Zdolność z profesji / Sztuczka" : "Zdolność z profesji", {
        allowDrops: orSztuczka,
        choices: { [lvl]: { count: 1 } },
        pool: orSztuczka
          ? [...p.abilities.map(a => ({ uuid: featureUuid(a) })), ...SZTUCZKI_POOL]
          : p.abilities.map(a => ({ uuid: featureUuid(a) })),
        restriction: orSztuczka ? { type: "feat" } : {},
        type: "feat"
      }, `${pid}-choice-${lvl}`));
  }

  // "BIEGŁOŚCI <PROFESJI>" — granted on taking the profession (PLAN_m6 §5.1). A subclass applies its advancement at
  // the parent class's level, so the first profession level is "when you take it".
  (p.bieglosci ?? []).forEach((group, i) => {
    advancements.push(traitGroup(parent.professionLevels[0], group, `${pid}-traits-${i}`, "profesja"));
  });

  return {
    _id: idFor("profession", pid),
    name: p.label,
    type: "subclass",
    img: iconFor("profesje", pid),
    system: {
      description: {
        value: html(`Profesja klasy ${parent.label}. Zdolności do wyboru na poziomach `
          + `${parent.professionLevels.join(", ")}.`),
        chat: ""
      },
      source: { custom: "Neuroshima RPG", rules: "2024" },
      identifier: pid,
      classIdentifier: p.klasa,
      advancement: advancementById(advancements),
      spellcasting: { progression: "none", ability: "" }
    },
    flags: { [MODULE_ID]: { professionId: pid, klasa: p.klasa } },
    _key: null
  };
}

/* -------------------------------------------- */
/*  Class items                                  */
/* -------------------------------------------- */

function buildClass(cid, c) {
  const adv = [];

  // Hit dice — PW itself is overridden in actors/pw.mjs, but HD drives KW spending.
  adv.push(advancement("HitPoints", 1, "Kość Wytrzymałości", {}, `${cid}-hp`));

  // Level 1 proficiencies: the starting kit for the first class, the multiclass part for every later one (s. 59,
  // "Jako postać wieloklasowa" in each class — PLAN_m6 Z14). Hit dice stay in HitPoints; a later class gives no saves.
  const tools = toolTraits(c.tools);
  adv.push(advancement("Trait", 1, "Biegłości", {
    allowReplacements: false,
    grants: [
      ...c.saves.map(s => `saves:${s}`),
      ...c.weapons.map(w => `weapon:${w}`),
      ...c.armor.map(a => `armor:${a}`),
      ...tools.grants
    ],
    choices: [{ count: c.skills.count, pool: c.skills.pool.map(s => `skills:${s}`) }, ...tools.choices],
    mode: "default"
  }, `${cid}-traits`, { classRestriction: "primary" }));

  const m = c.multiclass ?? {};
  const mTools = toolTraits(m.tools);
  const mWeaponChoice = /^choice:(\d+)$/.exec(String(m.weapons ?? ""))?.[1];
  adv.push(advancement("Trait", 1, "Biegłości (postać wieloklasowa)", {
    allowReplacements: false,
    grants: [
      ...(Array.isArray(m.weapons) ? m.weapons : []).map(w => `weapon:${w}`),
      ...(m.armor ?? []).map(a => `armor:${a}`),
      ...mTools.grants
    ],
    choices: [
      ...(m.skills ? [{ count: m.skills.count, pool: c.skills.pool.map(s => `skills:${s}`) }] : []),
      // "dwie kategorie broni" — a part of the class's own starting categories (s. 59).
      ...(mWeaponChoice ? [{ count: Number(mWeaponChoice), pool: c.weapons.map(w => `weapon:${w}`) }] : []),
      ...mTools.choices
    ],
    mode: "default"
  }, `${cid}-traits-multiclass`, { classRestriction: "secondary" }));

  // Scale values.
  for (const [key, sv] of Object.entries(c.scale ?? {})) {
    adv.push(advancement("ScaleValue", 1, sv.label, {
      identifier: key,
      type: sv.type,
      distance: { units: "" },
      scale: scaleMap(sv.type, sv.values)
    }, `${cid}-scale-${key}`));
  }

  // Subclass pick at the first profession level.
  adv.push(advancement("Subclass", c.professionLevels[0], "Profesja", {}, `${cid}-subclass`));

  // Per-level grants.
  for (const [lvlStr, ids] of Object.entries(c.levels)) {
    const level = Number(lvlStr);
    const fixed = [];

    for (const id of ids) {
      if (id === PROFESJA) continue;                // handled by the Subclass advancement

      // Spec poz. 5: druga zdolność z listy własnego Pochodzenia. Pula to wszystkie 36,
      // bo advancement nie umie jej zawęzić do backgroundu, który postać już nosi.
      if (id === POCHODZENIE) {
        adv.push(advancement("ItemChoice", level, "Zdolność z Twojego Pochodzenia", {
          allowDrops: true,
          choices: { [level]: { count: 1 } },
          pool: ORIGIN_ABILITIES_POOL,
          restriction: { type: "feat" },
          type: "feat"
        }, `${cid}-${level}-pochodzenie`));
        continue;
      }

      // "Zdolność z profesji / Sztuczka" is ONE either/or pick. The subclass owns it
      // (see buildProfession); emitting a class-side choice here too would hand the
      // player two grants at that level.
      if (id === PROFESJA_LUB_SZTUCZKA) continue;

      if (id === SZTUCZKA) {
        adv.push(advancement("ItemChoice", level, "Sztuczka", {
          allowDrops: true,
          choices: { [level]: { count: 1 } },
          pool: SZTUCZKI_POOL,
          restriction: { type: "feat" },
          type: "feat"
        }, `${cid}-${level}-sztuczka`));
        continue;
      }

      const g = resolveGrant(id);
      if (!g) throw new Error(`${cid} L${level}: unresolved grant "${id}"`);

      if (g.type === "feature") { fixed.push(id); continue; }

      if (g.type === "featureWithChoice") {
        fixed.push(id);
        adv.push(advancement("ItemChoice", level, `${g.feature.label} — wybierz jedną`, {
          allowDrops: false,
          choices: { [level]: { count: 1 } },
          pool: g.pool.map(o => ({ uuid: featureUuid(o) })),
          restriction: {}, type: "feat"
        }, `${cid}-${level}-${id}-choice`));
        continue;
      }

      if (g.type === "repeat") {
        if (g.kind === "upgrade") continue;                   // no item; base feature changes
        if (g.kind === "trait") {
          adv.push(advancement("Trait", level, "Specjalizacja", {
            allowReplacements: false, grants: [],
            choices: [{ count: 1, pool: CLASSES[cid].skills.pool.map(s => `skills:${s}`) }],
            mode: "expertise"
          }, `${cid}-${level}-${id}`));
          continue;
        }
        // "Wyjadacz (2)", "Mój wróg (3)" — the rulebook's own naming for a repeat pick.
        const baseLabel = CLASS_FEATURES[g.repeatOf]?.label ?? g.repeatOf;
        const ordinal = /-(\d+)$/.exec(id)?.[1];
        adv.push(advancement("ItemChoice", level,
          ordinal ? `${baseLabel} (${ordinal})` : baseLabel, {
            allowDrops: false,
            choices: { [level]: { count: 1 } },
            pool: (g.pool ?? []).map(o => ({ uuid: featureUuid(o) })),
            restriction: {}, type: "feat"
          }, `${cid}-${level}-${id}`));
        continue;
      }

      if (g.type === "choice") {
        adv.push(advancement("ItemChoice", level, id, {
          allowDrops: false,
          choices: { [level]: { count: 1 } },
          pool: g.pool.map(o => ({ uuid: featureUuid(o) })),
          restriction: {}, type: "feat"
        }, `${cid}-${level}-${id}`));
      }
    }

    if (fixed.length) {
      adv.push(advancement("ItemGrant", level, "Zdolności klasowe", {
        items: fixed.map(id => ({ uuid: featureUuid(id), optional: false })),
        optional: false,
        spell: null
      }, `${cid}-${level}-grant`));
    }
  }

  return {
    _id: idFor("class", cid),
    name: c.label,
    type: "class",
    img: iconFor("klasy", cid),
    system: {
      description: {
        value: html(`Klasa Neuroshimy. Ulubiona Cecha Bazowa: ${c.primaryAbility.toUpperCase()}. `
          + `Wymaganie wstępne: ${c.requirement.value}+.`),
        chat: ""
      },
      source: { custom: "Neuroshima RPG", rules: "2024" },
      identifier: cid,
      levels: 1,
      hd: { denomination: c.pw.hd, spent: 0, additional: "" },
      primaryAbility: { value: [c.primaryAbility], all: false },
      advancement: advancementById(adv),
      startingEquipment: [],
      spellcasting: { progression: "none", ability: "", preparation: {} },
      properties: []
    },
    flags: {
      [MODULE_ID]: {
        classId: cid,
        pw: c.pw,
        professionLevels: c.professionLevels,
        requirement: c.requirement,
        multiclass: c.multiclass,
        startingEquipment: c.startingEquipment
      }
    },
    _key: null
  };
}

/* -------------------------------------------- */
/*  Lekarstwa / chemia / narkotyki                */
/* -------------------------------------------- */

/**
 * Leki i używki są zwykłymi consumable'ami, więc dziedziczą cały natywny
 * pipeline przedmiotu. `chemia-data.mjs` trzyma treść; tutaj tylko stemplujemy
 * deterministyczne id. Materiały pirotechniczne wychodzą z tego samego katalogu
 * jako `loot`.
 *
 * Aktywność „Zażyj" i wszystkie Aktywne Efekty jadą razem z dokumentem — mapa
 * `activities` przechodzi poprawnie, o ile siedzi pod `system.activities`
 * (weryfikowane na żywo w dnd5e 5.3; na najwyższym poziomie dokumentu jest
 * cicho wyrzucana, bo nie jest polem schematu). Dzięki temu przedmiot z packa
 * działa od razu po przeciągnięciu, bez kroku „dobuduj aktywności".
 */
function buildChemia(key) {
  return { ...chemiaItemData(key, { _id: idFor("medicine", key) }), _key: null };
}

/* -------------------------------------------- */
/*  Sztuczki                                     */
/* -------------------------------------------- */

/**
 * Sztuczki to opisowe `feat`y: treść, wymagania i jawna informacja o tym, czy
 * system cokolwiek z nich egzekwuje (patrz `sztuczki-data.mjs`).
 */
const ABILITIES = ["str", "dex", "con", "int", "wis", "cha"];

/**
 * „Rozwój Cechy” Sztuczki (`SZTUCZKI[key].cechy`, PLAN_m7 E3) as dnd5e's feat ASI — the 2024 shape (Grappler:
 * `points: 1`, `cap: 1`, the rest `locked`). One ability → `fixed`, nothing to click; „dowolna” → one point anywhere;
 * `{ punkty, cap }` → Ćwiczenie czyni mistrza (the stock „Ability Score Improvement” feat). Max 20 — dnd5e's default.
 */
function asiSztuczki(key, cechy) {
  const zero = Object.fromEntries(ABILITIES.map(a => [a, 0]));
  let configuration;
  if (Array.isArray(cechy) && cechy.length === 1) {
    configuration = { points: 0, cap: 1, fixed: { ...zero, [cechy[0]]: 1 }, locked: [] };
  } else if (Array.isArray(cechy)) {
    configuration = { points: 1, cap: 1, fixed: zero, locked: ABILITIES.filter(a => !cechy.includes(a)) };
  } else if (cechy === "dowolna") {
    configuration = { points: 1, cap: 1, fixed: zero, locked: [] };
  } else {
    configuration = { points: cechy.punkty, cap: cechy.cap, fixed: zero, locked: [] };
  }
  return advancement("AbilityScoreImprovement", 0, "Rozwój Cechy", { ...configuration, max: null, recommendation: null },
    `sztuczka-${key}-asi`);
}

/** Aktywność Sztuczki z `SZTUCZKI[key].aktywnosci`: atak naturalny (wręcz, bez broni) albo przycisk (utility). */
function aktywnoscSztuczki(aid, a) {
  const flags = { [MODULE_ID]: { sztuczkaAkcja: a.id, ...(a.cechy?.length > 1 ? { cechyAtaku: a.cechy } : {}), ...(a.flagi ?? {}) } };
  const base = {
    _id: aid, type: a.typ, name: a.nazwa, sort: 0, flags,
    activation: { type: a.aktywacja, value: 1, condition: "", override: false },
    consumption: { targets: [], scaling: { allowed: false, max: "" }, spellSlot: false },
    description: { chatFlavor: "" }
  };
  const zasieg = {
    range: { value: "1.5", long: "", units: "m", special: "", override: true },
    target: {
      template: { count: "", contiguous: false, type: "", size: "", width: "", height: "", units: "" },
      affects: { count: "1", type: "creature", choice: false, special: "" }, prompt: true, override: false
    }
  };
  // Obrażenia bez Testu Ataku (Wrestler, Duszenie): wzór z karty postaci, jeden typ.
  if (a.typ === "damage") {
    return {
      ...base, ...zasieg,
      damage: {
        critical: { allow: false, bonus: "" },
        parts: [{ number: null, denomination: null, bonus: "", types: [a.typObrazen],
          custom: { enabled: true, formula: a.formula }, scaling: { mode: "", number: null, formula: "" } }]
      }
    };
  }
  if (a.typ !== "attack") return base;
  return {
    ...base, ...zasieg,
    attack: {
      // Jedna cecha — wprost; kilka (Karateka) — dnd5e bierze wyższą, okno ataku pozwala wybrać (`cechyAtaku`).
      ability: a.cechy?.length === 1 ? a.cechy[0] : "", bonus: "", critical: { threshold: null }, flat: false,
      type: { value: "melee", classification: "unarmed" }
    },
    damage: {
      critical: { bonus: "" }, includeBase: false,
      parts: [{ number: 1, denomination: a.kosc, bonus: "@mod", types: ["bludgeoning"],
        custom: { enabled: false, formula: "" }, scaling: { mode: "", number: null, formula: "" } }]
    }
  };
}

function buildSztuczka(key) {
  const doc = sztuczkaItemData(key, { _id: idFor("sztuczka", key) });
  const def = SZTUCZKI[key];
  // Level 0: a feat has no level, dnd5e runs it when the feat lands on the character, from a class's Sztuczka pick
  // or a drop (PLAN_m7 E0 spike a — the synthetic steps of AdvancementManager).
  const adv = [];
  if (def.cechy) adv.push(asiSztuczki(key, def.cechy));
  // Proficiencies the Sztuczka grants (Muzyk: two instruments — PLAN_m6 §5.1).
  (def.bieglosci ?? []).forEach((g, i) => adv.push(traitGroup(0, g, `sztuczka-${key}-traits-${i}`, "sztuczka")));
  // Patriota: „dodatkowa zdolność z listy zdolności swojego Pochodzenia” — the pool of all 36, like Spec 5 (the
  // advancement cannot narrow it to the background the character carries).
  if (key === "patriota") {
    // Bez upuszczania spoza puli: krok wyszarza zdolności cudzych Pochodzeń (`combat/sztuczki-walka.mjs`, PLAN_m7 8c).
    adv.push(advancement("ItemChoice", 0, "Zdolność z Twojego Pochodzenia", {
      allowDrops: false, choices: { 0: { count: 1 } }, pool: ORIGIN_ABILITIES_POOL, restriction: { type: "feat" }, type: "feat"
    }, "sztuczka-patriota-pochodzenie"));
  }
  if (adv.length) doc.system.advancement = advancementById(adv);
  // Activities (PLAN_beta 8b): natural attacks and buttons of the Sztuczka — feat activities, like the Bestiary's
  // natural attacks (no weapon pipeline: jams, magazines, wear). Runtime: `combat/sztuczki-ataki.mjs`.
  if (def.aktywnosci?.length) doc.system.activities = Object.fromEntries(def.aktywnosci.map(a => {
    const aid = idFor("activity", `sztuczka-${key}-${a.id}`);
    return [aid, aktywnoscSztuczki(aid, a)];
  }));
  // Effects the Sztuczka carries (Szybki Bill — Inicjatywa, Człowiek-pająk — wspinaczka), shape of `EFEKTY`.
  if (def.efekty?.length) {
    doc.effects = def.efekty.map((e, i) => ({
      _id: idFor("sztuczka-effect", `${key}.${i}`),
      name: e.name, img: doc.img, type: "base", transfer: true, disabled: false,
      system: { changes: e.zmiany, ...(e.warunki ? { conditions: e.warunki } : {}) },
      flags: { [MODULE_ID]: { sztuczkaEfekt: key } }
    }));
  }
  return { ...doc, _key: null };
}

/* -------------------------------------------- */
/*  Pochodzenia i ich zdolności                  */
/* -------------------------------------------- */

function buildOriginAbility(key) {
  const doc = originAbilityItemData(key, { _id: idFor("origin-ability", key) });
  const img = iconFor("abilities", key);
  if (BIEGLOSCI[key]) doc.system.advancement = advancementById(bieglosciZdolnosci("pochodzenie", key));
  // `aktywnosc` (Wierzę): klikalna aktywność, która zjada licznik — okno i kartę daje `combat/zdolnosci-karty.mjs`.
  const def = ORIGIN_ABILITIES[key];
  if (def?.aktywnosc) {
    const aid = idFor("activity", `origin-${key}`);
    doc.system.activities = {
      [aid]: {
        _id: aid, type: "utility", name: def.aktywnosc, activation: { type: "special", value: null },
        consumption: def.uses ? { targets: [{ type: "itemUses", value: "1", target: "" }] } : { targets: [] },
        description: {}
      }
    };
  }
  return { ...doc, img, ...(EFEKTY[key] ? { effects: efektyZdolnosci("origin-ability", key, img) } : {}), _key: null };
}

/**
 * Pochodzenie jako natywny `background`.
 *
 * Reguły 2024 dają background dokładnie to, czego Neuroshima chce od Pochodzenia:
 * podbicie Cech (`AbilityScoreImprovement.fixed`, `points: 0` — gracz nie rozdziela
 * nic sam) i jedną zdolność z zamkniętej listy (`ItemChoice`). Poziom 0, bo dnd5e
 * ustawia `level: 1` tylko klasom i podklasom.
 *
 * `allowDrops: true`, bo tę samą pulę trzeba móc dobrać drugi raz — Spec na poz. 5
 * i Sztuczka `Patriota` dokładają kolejne zdolności z listy własnego Pochodzenia,
 * a advancement nie potrafi warunkować puli od tego, co postać już ma.
 */
function buildPochodzenie(key) {
  const doc = pochodzenieItemData(key, { _id: idFor("origin", key) });

  doc.system.advancement = advancementById([
    advancement("AbilityScoreImprovement", 0, "Premia do Cech Bazowych", {
      cap: 1, fixed: attrBonus(key), locked: [], points: 0
    }, `${key}-asi`),
    advancement("ItemChoice", 0, "Zdolność z Pochodzenia", {
      allowDrops: true,
      choices: { 0: { count: 1 } },
      pool: abilitiesOf(key).map(a => ({ uuid: originAbilityUuid(a.id) })),
      restriction: { type: "feat" },
      type: "feat"
    }, `${key}-ability`)
  ]);

  const icon = iconFor("pochodzenia", key);
  return { ...doc, img: icon.includes(MODULE_ID) ? icon : doc.img, _key: null };
}

/* -------------------------------------------- */
/*  Amunicja / granaty / narzędzia               */
/* -------------------------------------------- */

/**
 * Amunicja — luźne naboje jako `consumable` typu `ammo`, po jednej sztuce.
 * `subtype` to id kalibru, czyli dokładnie ten sam klucz, którym magazynki i
 * broń dobierają amunicję (`flags.<mod>.mag.ammoType`), więc przedmiot z packa
 * jest natychmiast rozpoznawany przez `actors/ammo-inventory.mjs`.
 */
function buildAmmo(c) {
  // Kształt przedmiotu żyje w `ammo-data.mjs` — ten sam dla paczki i dla produkcji.
  return { _id: idFor("ammo", c.id), ...buildAmmoItemData(c, MODULE_ID), _key: null };
}

/**
 * Granaty, miny i ładunki. Też `ammo`, bo `actors/grenade-inventory.mjs` szuka
 * ich po `system.type.subtype` w GRENADE_MAP i dokłada własny przycisk rzutu —
 * własny typ konsumpcyjny odciąłby je od tego panelu.
 */
function buildGrenade(g) {
  const desc = grenadeDescription(g);

  return {
    _id: idFor("grenade", g.id),
    name: g.label,
    type: "consumable",
    img: `modules/${MODULE_ID}/icons/weapons/${g.icon}`,
    system: {
      description: { value: desc, chat: "" },
      source: { custom: "Neuroshima RPG", rules: "2024" },
      type: { value: "ammo", subtype: g.id },
      quantity: 1,
      weight: { value: g.weight, units: "kg" },
      price: { value: g.price, denomination: "gb" },
      properties: [],
      uses: { max: "", spent: 0, recovery: [], autoDestroy: false },
      activities: {}
    },
    flags: { [MODULE_ID]: { grenade: g.id, availability: g.avail } },
    _key: null
  };
}

/**
 * Zestawy narzędzi. Kształt itemu pochodzi z `buildToolkitItemData`, żeby pack i
 * `createToolkits()` nie rozjechały się w opisach; tutaj dochodzą deterministyczne
 * id oraz aktywności typu `check` — po jednej na każde ST z tabeli użycia. Zestaw z `nativeCheck` (kowal) dostaje
 * to samo co z `createToolkits()`: `NeuroToolCheckActivity` z bramkami (Naostrzenie, Naprawa) — bez tego kopia
 * z kompendium albo z Produkcji wołała gołe testy (PLAN_migracja_dnd5e6.md, PM14).
 */
function buildToolkit(kit) {
  const base = buildToolkitItemData(kit);
  const activities = {};

  const actions = kit.actions?.length ? kit.actions : [{ name: "Test narzędzi", dc: null }];
  for (const action of actions) {
    const aid = idFor("activity", `tool:${kit.id}:${action.name}`);
    if (kit.nativeCheck) {
      activities[aid] = {
        ...buildToolkitCheckActivity(kit, action),
        _id: aid,
        type: TOOLKIT_CHECK_ACTIVITY_TYPE,
        activation: { type: "action", value: 1, condition: "" },
        consumption: { targets: [], scaling: { allowed: false } }
      };
      continue;
    }
    activities[aid] = {
      _id: aid,
      type: "check",
      name: action.dc == null ? action.name : `${action.name} (ST ${action.dc})`,
      activation: { type: "action", value: 1, condition: "" },
      consumption: { targets: [], scaling: { allowed: false } },
      check: {
        ability: kit.ability,
        associated: [kit.id],
        dc: { calculation: "", formula: action.dc == null ? "" : String(action.dc) }
      }
    };
  }

  return {
    ...base,
    _id: idFor("toolkit", kit.id),
    system: { ...base.system, activities },
    _key: null
  };
}

/* -------------------------------------------- */
/*  Broń i pancerze                              */
/* -------------------------------------------- */

/**
 * Broń. Kształt itemu w całości pochodzi z `buildWeaponItemData`, tego samego,
 * którym `createWeapons()` zasila Zbrojownię — pack i aktor nie mogą się
 * rozjechać. Tutaj dochodzi wyłącznie deterministyczne id.
 *
 * `system.activities` zostaje puste celowo: tryby ognia buduje na żywo
 * `weapons/fire-modes.mjs` z właściwości broni, więc zapisanie ich do packa
 * zamroziłoby wynik i podwoiło aktywności po pierwszym przeliczeniu.
 */
/**
 * Magazynki, tasmy, kolczany i szybkoladowarki — po jednej sztuce, PUSTE.
 *
 * Puste, bo magazynek jest fizycznym pojemnikiem: naboje wklada sie do niego osobno
 * (`openLoadWindow`), a „magazynek przychodzi pelny" to dokladnie model kwantowy, ktory
 * PLAN_magazynki.md wycofuje. `system.quantity` zostaje na 1 i nie wolno tego zmieniac —
 * dwa magazynki o roznej zawartosci to dwa osobne dokumenty Item.
 */
function buildMagazine(def) {
  return { ...buildMagazineItemData(def), _id: idFor("magazine", def.id), _key: null };
}

function buildWeapon(w) {
  return { ...buildWeaponItemData(w), _id: idFor("weapon", w.id), _key: null };
}

/**
 * Pochodnia (torch) — not a `WEAPONS` catalog entry, so it doesn't flow through
 * `buildWeapon()` above. `buildPochodniaItemData` is the same shared builder
 * `weapons/pochodnia.mjs`'s own `createPochodniaItem` calls at runtime, so the
 * compendium copy and a freshly-scripted one can't drift apart. Activities are
 * empty here for the identical reason `buildWeapon()`'s comment gives for fire
 * modes — `ensurePochodniaActivities()` backfills Zapal/Zgaś the moment this is
 * dragged out of the compendium, via the same `createItem` hook fire-modes.mjs uses.
 */
function buildPochodnia(variantKey) {
  return { ...buildPochodniaItemData(variantKey), _id: idFor("weapon", `pochodnia-${variantKey}`), _key: null };
}

/**
 * Latarka (flashlight) forms and Baterie — same shared-builder discipline as Pochodnia above,
 * `buildLatarkaItemData`/`buildBaterieItemData` are the exact functions `items/latarka.mjs` and
 * `items/baterie.mjs` call at runtime. Live in the `sprzet` pack, not `bron`: a flashlight is
 * equipment first, weapon never — unlike Pochodnia, which stays in `bron` because it genuinely
 * is a weapon (1k4 obuchowe) that happens to also give light. `sprzet` is the general home for
 * utility gear that isn't a `narzedzia`-style skill-check toolkit either (2026-09-04).
 */
function buildLatarka(formKey) {
  return { ...buildLatarkaItemData(formKey), _id: idFor("equipment", `latarka-${formKey}`), _key: null };
}
function buildKwas() {
  return { ...buildKwasItemData({ quantity: 1 }), _id: idFor("consumable", "kwas"), _key: null };
}
function buildStaza() {
  return { ...buildStazaItemData({ quantity: 1 }), _id: idFor("consumable", "staza"), _key: null };
}
// Pilot bez `kitId`, z `kitNew` — na karcie aktora sam dokłada 10 zapalników radiowych swojego
// zestawu (`items/detonator.mjs`). Zapalników radiowych w paczce nie ma: RAW sprzedaje je tylko w zestawie.
function buildDetonator() {
  return { ...buildDetonatorItemData(), _id: idFor("equipment", "detonator-radiowy"), _key: null };
}
function buildElectricFuze() {
  return { ...buildElectricFuzeItemData({ quantity: 1 }), _id: idFor("consumable", "zapalnik-elektryczny"), _key: null };
}

function buildBaterie() {
  return { ...buildBaterieItemData({ quantity: 1 }), _id: idFor("loot", "baterie"), _key: null };
}
function buildProductionGear(id) {
  return { ...buildProductionGearItemData(id), _id: idFor("loot", id), _key: null };
}

/**
 * Gogle (NVG/thermal goggles) — same shared-builder discipline, `buildGogleItemData` is the exact
 * function `items/gogle.mjs` calls at runtime. See `PLAN_nvg_thermal.md`; also lives in `sprzet`,
 * same "equipment first" reasoning as Latarka above.
 */
function buildGogle(variantKey) {
  return { ...buildGogleItemData(variantKey), _id: idFor("equipment", `gogle-${variantKey}`), _key: null };
}

/** Kontrolery zdalnego sterowania (PLAN_m3_towarzysze.md D32) — `buildKontrolerItemData` jak w produkcji. */
function buildKontroler(rodzaj) {
  return { ...buildKontrolerItemData(rodzaj), _id: idFor("equipment", `kontroler-${rodzaj}`), _key: null };
}

/**
 * Pancerze. Jak wyżej — `buildArmorItemData` jest wspólne z `createArmors()`.
 * Efekty aktywne (bonus do KP z akcesoriów, odporność kinetyczna) przychodzą
 * stamtąd bez `_id`, bo tylko builder potrafi nadać im id stabilne między
 * przebudowami; `writePack` wymaga id na każdym efekcie.
 */
function buildArmor(a) {
  const base = buildArmorItemData(a);
  const effects = (base.effects ?? []).map((e, i) => ({
    ...e,
    _id: idFor("armor-effect", `${a.id}.${i}`)
  }));
  return { ...base, _id: idFor("armor", a.id), effects, _key: null };
}

/* -------------------------------------------- */
/*  Bestiariusz — NPC actors                     */
/* -------------------------------------------- */
/**
 * Token footprint per size. Neuroshima's six sizes map 1:1 onto dnd5e's.
 */
const TOKEN_SIZE = { tiny: 0.5, sm: 1, med: 1, lg: 2, huge: 3, grg: 4 };

function abilityMod(score) {
  return Math.floor((Number(score ?? 10) - 10) / 2);
}

/** Skill -> governing ability, mirroring scripts/config/skills.mjs. */
const SKILL_ABILITY = {
  akr: "dex", atl: "str", his: "int", int: "wis", med: "int", osz: "cha",
  prc: "wis", per: "cha", poj: "wis", prz: "int", skr: "dex", sur: "wis",
  sle: "int", tch: "int", tre: "wis", wys: "cha", zas: "cha", zwi: "dex"
};

const artMisses = [];
const tokenSources = { own: [], alias: [], placeholder: [] };
const aliasMisses = [];

/** The Foundry data root this module is installed in (`<data>/modules/<id>`) — where `systems/dnd5e/` lives. */
const FVTT_DATA = path.resolve(MODULE_ROOT, "../..");

/**
 * Optional map of creature id -> token image path, relative to the Foundry data
 * root. Lets a creature borrow art that already lives in the data directory
 * (e.g. `systems/dnd5e/tokens/beast/DireWolf.webp`) without copying the file.
 * Edit `tokens/aliases.json`; missing file is fine.
 */
const TOKEN_ALIASES = (() => {
  const p = path.join(MODULE_ROOT, "tokens", "aliases.json");
  if (!fs.existsSync(p)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8"));
    // Allow "//" comment keys so the file can document itself.
    return Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith("//")));
  } catch (err) {
    console.error(`  tokens/aliases.json is not valid JSON — ignoring (${err.message})`);
    return {};
  }
})();

/**
 * Creature id -> token scale, the SINGLE source of truth for
 * `prototypeToken.texture.scaleX/scaleY`. One file, one mechanism — deliberately
 * no size-tier lookup in here to fall back on (`PLAN_monster_closet.md` §7, option
 * (b)), because a default hiding behind an override is a second place to look
 * when a token comes out the wrong size. A creature missing from the file ships
 * at 1.0 and gets named in the build report, with the tier default to paste in.
 *
 * Values are calibrated by eye in the Monster Closet scene and harvested from the
 * placed tokens — never from an actor, see `scripts/dev/monster-closet.mjs`.
 */
const TOKEN_SCALES = (() => {
  const p = path.join(MODULE_ROOT, "tokens", "scale-overrides.json");
  if (!fs.existsSync(p)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8"));
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      if (k.startsWith("//")) continue;
      const n = Number(v);
      // A zero or negative scale renders nothing at all, and silently: the token
      // is there, selectable, with no art. Refuse it at build time instead.
      if (!Number.isFinite(n) || n <= 0) {
        console.error(`  tokens/scale-overrides.json: "${k}" is not a positive number (${v}) — ignoring`);
        continue;
      }
      out[k] = n;
    }
    return out;
  } catch (err) {
    console.error(`  tokens/scale-overrides.json is not valid JSON — ignoring (${err.message})`);
    return {};
  }
})();

const scaleMisses = [];

function tokenScaleFor(c) {
  const scale = TOKEN_SCALES[c.id];
  if (scale !== undefined) return scale;
  // No value invented here on purpose. The seeder measures the creature's actual
  // art (`dev/icons/gen_scale_defaults.py`); a flat size-tier guess baked in at
  // build time would silently disagree with it, and the builder has no business
  // being the second opinion on a number the file owns.
  scaleMisses.push(`${c.id} (${c.size ?? "med"})`);
  return 1;
}

/**
 * The portrait shipped with the module (`tokens/portraits/<id>.webp`): the drone templates
 * (PLAN_m3_towarzysze.md) and the Bestiariusz creatures' portraits from the campaign's Roll20 import, each
 * with its source in CREDITS.md. Without one the actor's portrait is its token art.
 *
 * Never a world path (`worlds/<world>/characters/` is where those portraits used to be read from): it is a
 * 404 in every other world (PLAN_human_testing.md §11). `validate-packs` refuses any pack image outside this
 * module, `systems/dnd5e/` and core `icons/`.
 */
function portraitFor(c) {
  const own = `tokens/portraits/${c.id}.webp`;
  if (fs.existsSync(path.join(MODULE_ROOT, own))) return `modules/${MODULE_ID}/${own}`;
  artMisses.push(c.id);
  return null;
}

/**
 * Purpose-made top-down token art, dropped in by hand at `tokens/<id>.webp`.
 *
 * Its presence flips the token from the portrait stopgap to the real thing:
 * rotation is unlocked (top-down art is *meant* to rotate — that is the whole
 * reason the Roll20 circular crops were discarded) and the dynamic ring comes
 * off, since proper token art carries its own silhouette.
 *
 * @returns {string|null} path relative to the Foundry data root
 */
function tokenArtFor(c) {
  // 1. Purpose-made art, dropped into tokens/<id>.webp. Deliberately the
  //    HIGHEST priority: the asset pipeline can drop files in and they take
  //    effect on the next build with no cleanup. If aliases outranked it, a
  //    freshly delivered token would be silently ignored.
  for (const ext of ["webp", "png"]) {
    const rel = `tokens/${c.id}.${ext}`;
    if (fs.existsSync(path.join(MODULE_ROOT, rel))) {
      return { src: `modules/${MODULE_ID}/${rel}`, source: "own" };
    }
  }

  // 2. Borrowed art already present in the Foundry data dir. The dnd5e system
  //    ships 662 Forgotten Adventures tokens whose licence permits use inside
  //    Foundry but forbids redistribution — referencing the path is legitimate
  //    where copying the file would not be.
  const alias = TOKEN_ALIASES[c.id];
  if (alias) {
    if (fs.existsSync(path.join(FVTT_DATA, alias))) return { src: alias, source: "alias" };
    aliasMisses.push(`${c.id} -> ${alias}`);
  }

  // 3. Generated stand-in (dev/icons/gen_token_placeholders.py). Obviously fake,
  //    but correctly sized and with a visible facing notch, so encounters can be
  //    built and rotation tested before the real assets land.
  const ph = `tokens/_placeholder/${c.id}.webp`;
  if (fs.existsSync(path.join(MODULE_ROOT, ph))) {
    return { src: `modules/${MODULE_ID}/${ph}`, source: "placeholder" };
  }

  return null;
}

function loreHtml(c) {
  const p = [];
  const add = (label, text) => { if (text) p.push(`<p><strong>${label}.</strong> ${text}</p>`); };
  add("Występowanie", c.lore.wystepowanie);
  add("Wygląd", c.lore.wyglad);
  add("Informacje", c.lore.informacje);
  add("Taktyka", c.lore.taktyka);
  return p.join("\n");
}

/**
 * Attack activity for a Bestiariusz action.
 *
 * The rulebook prints an explicit to-hit ("+4"), not an ability + proficiency
 * expression, so `attack.flat = true` — otherwise dnd5e would add the creature's
 * ability modifier on top and every monster would hit harder than written.
 */
function attackActivity(c, atk) {
  const aid = idFor("activity", `${c.id}.${atk.id}`);
  const melee = atk.kind === "mwak";
  const dmg = atk.damage ?? {};
  const parts = [];

  if (dmg.formula) {
    const m = /^(\d+)d(\d+)(?:\s*\+\s*(\d+))?$/.exec(dmg.formula.trim());
    if (m) {
      parts.push({
        number: Number(m[1]), denomination: Number(m[2]),
        bonus: m[3] ?? "", types: dmg.type ? [dmg.type] : [],
        custom: { enabled: false, formula: "" },
        scaling: { mode: "", number: null, formula: "" }
      });
    } else {
      // multi-die riders like "2d8 + 2d6 + 4" — keep the literal formula
      parts.push({
        number: null, denomination: null, bonus: "",
        types: dmg.type ? [dmg.type] : [],
        custom: { enabled: true, formula: dmg.formula },
        scaling: { mode: "", number: null, formula: "" }
      });
    }
  } else if (dmg.avg) {
    // flat damage, no dice ("Obrażenia: 4 kłute")
    parts.push({
      number: null, denomination: null, bonus: "",
      types: dmg.type ? [dmg.type] : [],
      custom: { enabled: true, formula: String(dmg.avg) },
      scaling: { mode: "", number: null, formula: "" }
    });
  }

  return {
    _id: aid,
    type: "attack",
    name: atk.name,
    activation: { type: atk.section === "legendary" ? "legendary" : "action", value: 1, condition: "", override: false },
    consumption: { targets: [], scaling: { allowed: false, max: "" }, spellSlot: false },
    description: { chatFlavor: "" },
    duration: { concentration: false, value: "", units: "", special: "", override: false },
    effects: [],
    range: {
      value: atk.range != null ? String(atk.reach) : (atk.reach != null ? String(atk.reach) : ""),
      long: atk.range != null ? String(atk.range) : "",
      units: "m", special: "", override: true
    },
    target: {
      template: { count: "", contiguous: false, type: "", size: "", width: "", height: "", units: "" },
      affects: { count: "1", type: "creature", choice: false, special: "" },
      prompt: true, override: false
    },
    uses: { spent: 0, max: "", recovery: [] },
    attack: {
      ability: "", bonus: String(atk.bonus), critical: { threshold: null },
      flat: true,
      type: { value: melee ? "melee" : "ranged", classification: "natural" }
    },
    damage: { critical: { bonus: "" }, includeBase: false, parts },
    sort: 0
  };
}

/** Save activity, for abilities phrased as "RO na <Cecha> o ST N". */
function saveActivity(c, feat, auto) {
  const aid = idFor("activity", `${c.id}.${feat.id}`);
  return {
    _id: aid,
    type: "save",
    name: feat.name,
    activation: { type: auto.activation === "special" ? "special" : (auto.activation ?? "action"), value: null, condition: "", override: false },
    consumption: { targets: [], scaling: { allowed: false, max: "" }, spellSlot: false },
    description: { chatFlavor: "" },
    duration: { concentration: false, value: "", units: "", special: "", override: false },
    effects: [],
    range: { value: "", units: "", special: "", override: false },
    target: {
      template: { count: "", contiguous: false, type: "", size: "", width: "", height: "", units: "" },
      affects: { count: "", type: "creature", choice: false, special: "" },
      prompt: true, override: false
    },
    uses: { spent: 0, max: "", recovery: [] },
    save: { ability: auto.ability, dc: { calculation: "", formula: String(auto.dc) } },
    damage: { onSave: "none", parts: [] },
    sort: 0
  };
}

/**
 * An action with nothing to roll on its own (Detonacja): just an activity, so the GM can use it from the
 * sheet. The effect is the module's hook (`dnd5e.postUseActivity` → scripts/combat/autodestrukcja.mjs).
 */
function utilityActivity(c, feat, auto) {
  return {
    _id: idFor("activity", `${c.id}.${feat.id}`),
    type: "utility",
    name: feat.name,
    activation: { type: auto.activation ?? "action", value: null, condition: "", override: false },
    consumption: { targets: [], scaling: { allowed: false, max: "" }, spellSlot: false },
    description: { chatFlavor: "" },
    duration: { concentration: false, value: "", units: "inst", special: "", override: false },
    effects: [],
    range: { value: "", units: "self", special: "", override: false },
    target: {
      template: { count: "", contiguous: false, type: "", size: "", width: "", height: "", units: "" },
      affects: { count: "", type: "", choice: false, special: "" },
      prompt: false, override: false
    },
    uses: { spent: 0, max: "", recovery: [] },
    roll: { formula: "", name: "", prompt: false, visible: false },
    sort: 0
  };
}

/** Polish condition names, mirroring scripts/config/conditions.mjs. */
const CONDITION_LABEL = {
  grappled: "Pochwycenie", restrained: "Unieruchomienie", prone: "Powalenie",
  blinded: "Oślepienie", frightened: "Przerażenie", poisoned: "Zatrucie",
  stunned: "Ogłuszenie", incapacitated: "Obezwładnienie", unconscious: "Nieprzytomność",
  deafened: "Ogłuchnięcie", paralyzed: "Sparaliżowanie", charmed: "Zauroczenie",
  invisible: "Niewidoczność"
};

/**
 * An ActiveEffect that applies a status, so the chat card offers it on the
 * target rather than the GM applying it from the token HUD by hand.
 *
 * dnd5e never applies these automatically — the damage/save card renders an
 * "apply effect" control and waits for a click. That is already the
 * GM-in-the-loop shape the house doctrine asks for, at no code cost.
 */
function conditionEffect(c, entry, spec, kind) {
  const label = CONDITION_LABEL[spec.condition] ?? spec.condition;
  const notes = [];
  if (spec.escapeDC) notes.push(`Wyzwolenie się: ST ${spec.escapeDC}.`);
  if (spec.maxSize) notes.push(`Tylko cel rozmiaru ${spec.maxSize === "med" ? "średniego" : spec.maxSize} lub mniejszego.`);

  return {
    _id: idFor("bestiary-effect", `${c.id}.${entry.id}.${spec.condition}`),
    name: label,
    img: `systems/dnd5e/icons/svg/statuses/${spec.condition}.svg`,
    system: { changes: [] },
    statuses: [spec.condition],
    disabled: false,
    transfer: false,          // applies to the target, not to the creature itself
    duration: {},
    description: notes.join(" "),
    flags: {
      [MODULE_ID]: {
        bestiary: { creature: c.id, entryId: entry.id, trigger: kind, ...spec }
      }
    }
  };
}

/**
 * Every Bestiariusz action becomes a `feat` carrying an activity, not a
 * `weapon`. Natural attacks are not manufactured weapons: routing claws and
 * bites through the weapon pipeline would subject them to jams.mjs,
 * magazine.mjs and melee-degradation.mjs, none of which apply to a claw. It
 * also sidesteps `weaponTypes`, which this module has restricted to the seven
 * manufactured Neuroshima categories with no "natural" among them.
 */
/**
 * Budzet amunicji NPC — *Notatnik Lowcy*, sekcja LICZENIE AMUNICJI.
 *
 * > **Jeden magazynek.** Przeciwnicy, ktorzy uzywaja broni palnej, maja jeden pelny magazynek
 * > lub bebenek. […] **Serie oprozniaja magazynek.** […] **Boss jest wart liczenia.**
 *
 * To jest implementacja RAW, nie nasze uzupelnienie. NPC sa poza systemem magazynkow (zadnych
 * przedmiotow, kalibrow, komory ani luznej amunicji — patrz `inMagazineSystem()`), wiec budzet
 * jest po prostu licznikiem uzyc na itemie: magazynek bierze sie z powietrza, a stary znika.
 *
 * `period: "initiative"` to natywny okres dnd5e (`config.mjs`, `limitedUsePeriods.initiative`,
 * `type: "special"`) — odnawia sie przy rzucie na inicjatywe, czyli raz na walke. Zero kodu
 * runtime, sama zmiana w builderze.
 *
 * Link `attacks[].id` → `WEAPONS` juz istnieje w danych: `id: "ar"` w bestiariuszu to ten sam
 * slug co `id: "ar"` w tabeli broni. Atak bez odpowiednika w tabeli (pazury, kly, „karabin"
 * jako nazwa rodzajowa) nie dostaje limitu — nie zgadujemy.
 */
function bestiaryAmmoBudget(entry, kind) {
  /* Seria: budzet jest WYDRUKOWANY w nazwie („AR dluga seria (2/walke)") i to jest liczba
     z podrecznika. Nie wyprowadzamy jej z pojemnosci magazynka — dla AR wyszloby 3 serie
     (30 naboi / 10 na serie), a statblock mowi 2. Tam, gdzie RAW podaje liczbe, RAW wygrywa. */
  if (kind !== "attack") {
    const printed = /\((\d+)\s*\/\s*walk/i.exec(entry.name ?? "");
    if (!printed) return null;
    return { max: String(Number(printed[1])), spent: 0, recovery: [{ period: "initiative", type: "recoverAll" }] };
  }

  const weapon = WEAPON_MAP[entry.id];
  const capacity = weapon?.mag?.max;
  if (!Number.isFinite(capacity)) return null;
  /* Tasmy i bebny na 100+ naboi to nie budzet, tylko ozdoba — walka rzadko trwa dluzej niz
     6 rund, wiec licznik, ktorego nikt nie wyczerpie, jest samym szumem na karcie. */
  if (capacity > 60) return null;
  return { max: String(capacity), spent: 0, recovery: [{ period: "initiative", type: "recoverAll" }] };
}

/**
 * Czy ta cecha to „Szybkie palce" — akcja bonusowa, ktora wymienia oprozniony magazynek.
 *
 * Oznaczamy ja flaga zamiast po nazwie, zeby `weapons/npc-ammo.mjs` mial co czytac w runtime.
 * Bez tego budzet wyzej dawalby sie odnowic dopiero w nastepnej walce, a RAW daje tej cesze
 * dokladnie to zadanie.
 */
function isAmmoResetFeature(entry) {
  return entry.section === "bonus" && /magazynek/i.test(entry.text ?? "");
}

const BESTIARY_ITEM_ICONS = Object.freeze({
  // Existing approved art for remaining bestiary and companion actions.
  "alahama.piesc": `modules/${MODULE_ID}/icons/weapons/atak_bez_broni.svg`,
  "biodroid.karabin-dluga-seria-4-walke": `modules/${MODULE_ID}/icons/weapons/karabin_laserowy.svg`,
  "biodroid.karabin-laserowy": `modules/${MODULE_ID}/icons/weapons/karabin_laserowy.svg`,
  "biodroid.zadlo": `modules/${MODULE_ID}/icons/weapons/zadlo.svg`,
  "bit-boy-przewodnik.pazury": `modules/${MODULE_ID}/icons/weapons/pazury.svg`,
  "bit-boys.pazury": `modules/${MODULE_ID}/icons/weapons/pazury.svg`,
  "bit-boys.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "cyngiel.desert-eagle": `modules/${MODULE_ID}/icons/weapons/desert_eagle.svg`,
  "cyngiel.noz-taktyczny": `modules/${MODULE_ID}/icons/weapons/combat_knife.svg`,
  "cyngiel.szabla": `modules/${MODULE_ID}/icons/weapons/saber.svg`,
  "cywil.rura-stalowa": `modules/${MODULE_ID}/icons/weapons/iron_pipe_club.svg`,
  "cywil.trzydziestka-osemka": `modules/${MODULE_ID}/icons/weapons/m642_revolver.svg`,
  "cywil.widly-tylko-farmer": `modules/${MODULE_ID}/icons/weapons/pitchfork.svg`,
  "gangus-boss.atak-bez-broni": `modules/${MODULE_ID}/icons/weapons/atak_bez_broni.svg`,
  "gangus-boss.utwardzony-crash": `modules/${MODULE_ID}/icons/weapons/crash_halberd.svg`,
  "gangus-kapo.bejsbol": `modules/${MODULE_ID}/icons/weapons/baseball_bat.svg`,
  "gangus-kapo.uzi": `modules/${MODULE_ID}/icons/weapons/uzi.svg`,
  "gangus-kapo.uzi-dluga-seria-2-walke": `modules/${MODULE_ID}/icons/weapons/uzi.svg`,
  "gangus-zolnierz.bejsbol": `modules/${MODULE_ID}/icons/weapons/baseball_bat.svg`,
  "gangus-zolnierz.peacemaker": `modules/${MODULE_ID}/icons/weapons/peacemaker_revolver.svg`,
  "generacja-i-nocny-ghul.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "generacja-ii-genotyp-gadzi.ogon": `modules/${MODULE_ID}/icons/weapons/atak_ogonem.svg`,
  "generacja-ii-genotyp-wilczy.pazury": `modules/${MODULE_ID}/icons/weapons/pazury.svg`,
  "generacja-ii-genotyp-wilczy.zeby": `modules/${MODULE_ID}/icons/weapons/zeby.svg`,
  "generacja-iii-grubas.lancuch": `modules/${MODULE_ID}/icons/weapons/chain.svg`,
  "generacja-iii-grubas.maczuga": `modules/${MODULE_ID}/icons/weapons/maczuga.svg`,
  "generacja-iii-grubas.oszczep-dystans": `modules/${MODULE_ID}/icons/weapons/spear.svg`,
  "generacja-iii-grubas.oszczep-wrecz": `modules/${MODULE_ID}/icons/weapons/spear.svg`,
  "gigamut.rogi": `modules/${MODULE_ID}/icons/weapons/atak_glowa.svg`,
  "gigantyczny-pajak.odnoze": `modules/${MODULE_ID}/icons/weapons/odnoze_gigantyczny_pajak.svg`,
  "gigantyczny-pajak.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "harpie-aka-wampiry.pazury": `modules/${MODULE_ID}/icons/weapons/pazury.svg`,
  "harpie-aka-wampiry.ugryzienie-jesli-cel-jest-pochwycony": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "juggernaut.karabin-dluga-seria-4-walke": `modules/${MODULE_ID}/icons/weapons/heavy_machine_gun.svg`,
  "juggernaut.karabin-krotka-seria-6-walke": `modules/${MODULE_ID}/icons/weapons/heavy_machine_gun.svg`,
  "juggernaut.pila-tarczowa": `modules/${MODULE_ID}/icons/weapons/pily.svg`,
  "kanibal.kamienny-noz": `modules/${MODULE_ID}/icons/weapons/kamienny_noz.svg`,
  "kanibal.luk-tradycyjny": `modules/${MODULE_ID}/icons/weapons/bow.svg`,
  "kanibal.maczuga": `modules/${MODULE_ID}/icons/weapons/maczuga.svg`,
  "kanibal.oszczep": `modules/${MODULE_ID}/icons/weapons/javelin.svg`,
  "kidnaper.paralizator": `modules/${MODULE_ID}/icons/weapons/paralyzer.svg`,
  "kitchin.zadlo": `modules/${MODULE_ID}/icons/weapons/zadlo.svg`,
  "kon-skazony.kopyta": `modules/${MODULE_ID}/icons/weapons/atak_kopytem.svg`,
  "kon-teksanczyk.kopyta": `modules/${MODULE_ID}/icons/weapons/atak_kopytem.svg`,
  "kon-zdrowy.kopyta": `modules/${MODULE_ID}/icons/weapons/atak_kopytem.svg`,
  "konwojent-straznik.palka-policyjna": `modules/${MODULE_ID}/icons/weapons/palka_policyjna.svg`,
  "konwojent-straznik.tommy-gun": `modules/${MODULE_ID}/icons/weapons/tommy_gun.svg`,
  "konwojent-straznik.tommy-gun-dluga-seria-2-walke": `modules/${MODULE_ID}/icons/weapons/tommy_gun.svg`,
  "kurczak.karabin-krotka-seria-10-walke": `modules/${MODULE_ID}/icons/weapons/mag_assault_rifle.svg`,
  "lowca.ostre-odnoze": `modules/${MODULE_ID}/icons/weapons/atak_odnogiem_spawacz.svg`,
  "megator.ogon": `modules/${MODULE_ID}/icons/weapons/atak_ogonem.svg`,
  "megator.paszcza": `modules/${MODULE_ID}/icons/abilities/paszcza.svg`,
  "megator.ruch": `modules/${MODULE_ID}/icons/abilities/ruch.svg`,
  "mrokoszczur.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "myslacy-szczur.luk": `modules/${MODULE_ID}/icons/weapons/bow.svg`,
  "myslacy-szczur.sztylet": `modules/${MODULE_ID}/icons/weapons/sztylet.svg`,
  "neogator.ogon": `modules/${MODULE_ID}/icons/weapons/atak_ogonem.svg`,
  "neogator.paszcza": `modules/${MODULE_ID}/icons/abilities/paszcza.svg`,
  "neokot.pazury": `modules/${MODULE_ID}/icons/weapons/pazury.svg`,
  "neoniedzwiedz.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "obronca.karabin-ppanc": `modules/${MODULE_ID}/icons/weapons/heavy_sniper_rifle.svg`,
  "obronca.karabin-ppanc-dluga-seria-3-walke": `modules/${MODULE_ID}/icons/weapons/heavy_sniper_rifle.svg`,
  "pajak.uklucie": `modules/${MODULE_ID}/icons/weapons/zadlo.svg`,
  "pies-bojowy.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "pies-mutek.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "roj-szczurow.ugryzienie-pw-50": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "szeryf.44-magnum": `modules/${MODULE_ID}/icons/weapons/magnum_44.svg`,
  "szeryf.kastet": `modules/${MODULE_ID}/icons/weapons/brass_knuckles.svg`,
  "szeryf.lewar-m95": `modules/${MODULE_ID}/icons/weapons/lever_action_rifle.svg`,
  "taran.ogon": `modules/${MODULE_ID}/icons/weapons/atak_ogonem.svg`,
  "techmorwa-malutka.macka": `modules/${MODULE_ID}/icons/weapons/macka.svg`,
  "techmorwa-srednia.macka": `modules/${MODULE_ID}/icons/weapons/macka.svg`,
  "towarzysz-dron-kroczacy.atak": `modules/${MODULE_ID}/icons/abilities/atak-drona.svg`,
  "towarzysz-dron-kroczacy.modyfikacje": `modules/${MODULE_ID}/icons/abilities/modyfikacje-drona.svg`,
  "towarzysz-dron-latajacy.atak": `modules/${MODULE_ID}/icons/abilities/atak-drona.svg`,
  "towarzysz-dron-latajacy.modyfikacje": `modules/${MODULE_ID}/icons/abilities/modyfikacje-drona.svg`,
  "towarzysz-psi-partner.psi-bohater": `modules/${MODULE_ID}/icons/abilities/psi-bohater.svg`,
  "towarzysz-psi-partner.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "towarzysz-zmutowany-gad.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "towarzysz-zmutowany-gad.ziemnowodny": `modules/${MODULE_ID}/icons/abilities/ziemnowodny.svg`,
  "towarzysz-zmutowany-owad.kopacz": `modules/${MODULE_ID}/icons/abilities/kopacz.svg`,
  "towarzysz-zmutowany-owad.ukaszenie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "towarzysz-zmutowany-ssak.atak-konczyna": `modules/${MODULE_ID}/icons/weapons/lapa_neoniedzwiedzia.svg`,
  "zolnierz-posterunku.ar": `modules/${MODULE_ID}/icons/weapons/armalite_carbine.svg`,
  "zolnierz-posterunku.ar-dluga-seria-2-walke": `modules/${MODULE_ID}/icons/weapons/armalite_carbine.svg`,
  "zolnierz-posterunku.mlotek": `modules/${MODULE_ID}/icons/weapons/mlotek.svg`,
  "zombie-nakladka-death-breath.macka": `modules/${MODULE_ID}/icons/weapons/macka.svg`,
  "zombie-nakladka-death-breath.macki": `modules/${MODULE_ID}/icons/weapons/macki.svg`,
  "zombie-nakladka-death-breath.ugryzienie": `modules/${MODULE_ID}/icons/weapons/ugryzienie.svg`,
  "alahama.miazdzenie": `modules/${MODULE_ID}/icons/weapons/miazdzenie.svg`,
  "alahama.ryjossawka": `modules/${MODULE_ID}/icons/weapons/ryjossawka.svg`,
  "biodroid.autodestrukcja-30": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "generacja-i-nocny-ghul.poswiata": `modules/${MODULE_ID}/icons/abilities/poswiata.svg`,
  "generacja-ii-genotyp-gadzi.jadowite-zeby": `modules/${MODULE_ID}/icons/weapons/jadowite_zeby.svg`,
  "generacja-iii-szpieg.stalowe-piesci": `modules/${MODULE_ID}/icons/weapons/stalowe_piesci.svg`,
  "generacja-iii-szpieg.wiele-twarzy": `modules/${MODULE_ID}/icons/abilities/wiele_twarzy.svg`,
  "generacja-iii-techmutas.atak-psychiczny": `modules/${MODULE_ID}/icons/abilities/atak-psychiczny.svg`,
  "gladiator.autodestrukcja-80": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "gladiator.pily": `modules/${MODULE_ID}/icons/weapons/pily.svg`,
  "gladiator.stalowe-maczugi": `modules/${MODULE_ID}/icons/weapons/stalowe_maczugi.svg`,
  "generacja-i-nocny-ghul.pochwycenie": `modules/${MODULE_ID}/icons/abilities/pochwycenie.svg`,
  "gigamut.taranowanie": `modules/${MODULE_ID}/icons/abilities/taranowanie.svg`,
  "juggernaut.miotacz-ognia-4-walke": `modules/${MODULE_ID}/icons/weapons/miotacz_ognia.svg`,
  "juggernaut.autodestrukcja-100": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "kidnaper.miotacz-strzalek": `modules/${MODULE_ID}/icons/weapons/miotacz_strzalek.svg`,
  "kidnaper.autodestrukcja-70": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "kidnaper.taranowanie": `modules/${MODULE_ID}/icons/abilities/taranowanie.svg`,
  "korzec.konar": `modules/${MODULE_ID}/icons/weapons/konar.svg`,
  "korzec.korzen": `modules/${MODULE_ID}/icons/weapons/korzen.svg`,
  "kurczak.wspinaczka-po-metalu": `modules/${MODULE_ID}/icons/abilities/wspinaczka-po-metalu.svg`,
  "lowca.spluniecie-kwasem": `modules/${MODULE_ID}/icons/weapons/spluniecie_kwasem.svg`,
  "lowca.autodestrukcja-50": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "lowca.pochwycenie": `modules/${MODULE_ID}/icons/abilities/pochwycenie.svg`,
  "megator.atak-ogonem": `modules/${MODULE_ID}/icons/weapons/atak_ogonem.svg`,
  "megator.polkniecie": `modules/${MODULE_ID}/icons/abilities/polkniecie.svg`,
  "megator.zioniecie-2-walke": `modules/${MODULE_ID}/icons/weapons/zioniecie_radioaktywne.svg`,
  "mrokoszczur.zakazenie": `modules/${MODULE_ID}/icons/abilities/zakazenie.svg`,
  "mrokoszczur.czuly-wech": `modules/${MODULE_ID}/icons/abilities/czuly-wech.svg`,
  "mobsprzet.atak": `modules/${MODULE_ID}/icons/abilities/atak-mobsprzet.svg`,
  "mobsprzet.autodestrukcja-100": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "myslacy-szczur.szczurze-nozki": `modules/${MODULE_ID}/icons/abilities/szczurze-nozki.svg`,
  "neogator.miazdzenie": `modules/${MODULE_ID}/icons/weapons/miazdzenie.svg`,
  "neoniedzwiedz.lapa": `modules/${MODULE_ID}/icons/weapons/lapa_neoniedzwiedzia.svg`,
  "neoniedzwiedz.rozszarpanie": `modules/${MODULE_ID}/icons/weapons/rozszarpanie.svg`,
  "obronca.autodestrukcja-80": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "pulser.eksplodujace-czyraki-10-dzien": `modules/${MODULE_ID}/icons/abilities/eksplodujace-czyraki.svg`,
  "pulser.autodestrukcja-20": `modules/${MODULE_ID}/icons/abilities/autodestrukcja.svg`,
  "pies-mutek.czuly-wech": `modules/${MODULE_ID}/icons/abilities/czuly-wech.svg`,
  "pies-mutek.pochwycenie": `modules/${MODULE_ID}/icons/abilities/pochwycenie.svg`,
  "roj-szczurow.czuly-wech": `modules/${MODULE_ID}/icons/abilities/czuly-wech.svg`,
  "szczekowij.pochwycenie": `modules/${MODULE_ID}/icons/abilities/pochwycenie.svg`,
  "szczekowij.szczeki": `modules/${MODULE_ID}/icons/weapons/szczeki.svg`,
  "taran.natarcie": `modules/${MODULE_ID}/icons/abilities/natarcie.svg`,
  "techmorwa-malutka.macki": `modules/${MODULE_ID}/icons/weapons/macki.svg`,
  "techmorwa-srednia.macki": `modules/${MODULE_ID}/icons/weapons/macki.svg`,
  "techmorwa-srednia.pochwycenie": `modules/${MODULE_ID}/icons/abilities/pochwycenie.svg`
});

const BESTIARY_SHARED_ITEM_ICONS = Object.freeze({
  "dmuchawka": `modules/${MODULE_ID}/icons/weapons/dmuchawka.svg`,
  "wrazliwosc-na-swiatlo": `modules/${MODULE_ID}/icons/abilities/wrazliwosc-na-swiatlo.svg`,
  "wymagania": `modules/${MODULE_ID}/icons/abilities/wymagania.svg`,
  "tylko-zwarcie": `modules/${MODULE_ID}/icons/abilities/tylko-zwarcie.svg`,
  "pierwsze-spotkanie": `modules/${MODULE_ID}/icons/abilities/pierwsze-spotkanie.svg`,
  "atak-wielokrotny": `modules/${MODULE_ID}/icons/abilities/atak-wielokrotny.svg`,
  "algorytm-czuwania": `modules/${MODULE_ID}/icons/abilities/algorytm-czuwania.svg`,
  "wspolpraca": `modules/${MODULE_ID}/icons/abilities/wspolpraca.svg`,
  "swiatlowstret": `modules/${MODULE_ID}/icons/abilities/swiatlowstret.svg`,
  "wstrzymanie-oddechu": `modules/${MODULE_ID}/icons/abilities/wstrzymanie-oddechu.svg`,
  "nie-do-zabicia": `modules/${MODULE_ID}/icons/abilities/nie-do-zabicia.svg`,
  "brak-glowy": `modules/${MODULE_ID}/icons/abilities/brak-glowy.svg`,
  "niewykrywalnosc": `modules/${MODULE_ID}/icons/abilities/niewykrywalnosc.svg`,
  "telepatia": `modules/${MODULE_ID}/icons/abilities/telepatia.svg`,
  "neozmysly": `modules/${MODULE_ID}/icons/abilities/neozmysly.svg`,
  "pajecza-wspinaczka": `modules/${MODULE_ID}/icons/abilities/pajecza-wspinaczka.svg`,
  "tkacz-sieci": `modules/${MODULE_ID}/icons/abilities/tkacz-sieci.svg`,
  "oplatanie": `modules/${MODULE_ID}/icons/abilities/oplatanie.svg`,
  "groza": `modules/${MODULE_ID}/icons/abilities/groza.svg`,
  "kolec-jadowy": `modules/${MODULE_ID}/icons/weapons/kolec_jadowy.svg`,
  "regeneracja": `modules/${MODULE_ID}/icons/abilities/regeneracja.svg`,
  "kamuflaz": `modules/${MODULE_ID}/icons/abilities/kamuflaz-bestii.svg`,
  "nadludzki-refleks": `modules/${MODULE_ID}/icons/abilities/nadludzki-refleks.svg`,
  "szarza": `modules/${MODULE_ID}/icons/abilities/szarza.svg`,
  "manewry": `modules/${MODULE_ID}/icons/abilities/manewry.svg`,
  "agresja": `modules/${MODULE_ID}/icons/abilities/agresja.svg`,
  "chwytak": `modules/${MODULE_ID}/icons/abilities/chwytak.svg`,
  "czaszkohelm": `modules/${MODULE_ID}/icons/abilities/czaszkohelm.svg`,
  "iluzoryczna-niewidzialnosc": `modules/${MODULE_ID}/icons/abilities/iluzoryczna-niewidzialnosc.svg`,
  "kontakt-molocha": `modules/${MODULE_ID}/icons/abilities/kontakt-molocha.svg`,
  "legendarna-odpornosc-3-dzien": `modules/${MODULE_ID}/icons/abilities/legendarna-odpornosc.svg`,
  "malutki": `modules/${MODULE_ID}/icons/abilities/malutki.svg`,
  "malo-zwrotny": `modules/${MODULE_ID}/icons/abilities/malo-zwrotny.svg`,
  "oblazenie": `modules/${MODULE_ID}/icons/abilities/oblazenie.svg`,
  "przejechanie": `modules/${MODULE_ID}/icons/abilities/przejechanie.svg`,
  "szum-mentalny": `modules/${MODULE_ID}/icons/abilities/szum-mentalny.svg`,
  "sciana-zaru": `modules/${MODULE_ID}/icons/abilities/sciana-zaru.svg`,
  "burzyciel": `modules/${MODULE_ID}/icons/abilities/burzyciel.svg`,
  "druga-linia": `modules/${MODULE_ID}/icons/abilities/druga-linia.svg`,
  "iluzoryczny-cel": `modules/${MODULE_ID}/icons/abilities/iluzoryczny-cel.svg`,
  "najechanie": `modules/${MODULE_ID}/icons/abilities/najechanie.svg`,
  "niezniszczalnosc": `modules/${MODULE_ID}/icons/abilities/niezniszczalnosc.svg`,
  "ofiara": `modules/${MODULE_ID}/icons/abilities/ofiara.svg`,
  "przewidywanie": `modules/${MODULE_ID}/icons/abilities/przewidywanie.svg`,
  "psychiczny-krzyk": `modules/${MODULE_ID}/icons/abilities/psychiczny-krzyk.svg`,
  "zauroczenie": `modules/${MODULE_ID}/icons/abilities/zauroczenie.svg`,
  "sluga-molocha": `modules/${MODULE_ID}/icons/abilities/sluga-molocha.svg`,
  "stoj": `modules/${MODULE_ID}/icons/abilities/stoj.svg`,
  "strach-przed-ogniem": `modules/${MODULE_ID}/icons/abilities/strach-przed-ogniem.svg`,
  "wytrwaly": `modules/${MODULE_ID}/icons/abilities/wytrwaly.svg`,
  "zacieklosc": `modules/${MODULE_ID}/icons/abilities/zacieklosc.svg`,
  "zastepcy-szeryfa": `modules/${MODULE_ID}/icons/abilities/zastepcy-szeryfa.svg`,
  "upiorne-wycie": `modules/${MODULE_ID}/icons/abilities/upiorne-wycie.svg`,
  "skora-gekona": `modules/${MODULE_ID}/icons/abilities/skora-gekona.svg`,
  "ucieczka": `modules/${MODULE_ID}/icons/abilities/ucieczka.svg`,
  "porywacz": `modules/${MODULE_ID}/icons/abilities/porywacz.svg`,
  "paraliz-umyslu": `modules/${MODULE_ID}/icons/abilities/paraliz-umyslu.svg`,
  "wszedolaz": `modules/${MODULE_ID}/icons/abilities/wszedolaz.svg`,
  "zadymienie": `modules/${MODULE_ID}/icons/abilities/zadymienie.svg`,
  "zamaszysty-atak": `modules/${MODULE_ID}/icons/abilities/zamaszysty-atak.svg`,
  "paralizujacy-bol": `modules/${MODULE_ID}/icons/abilities/paralizujacy-bol.svg`,
  "poddaj-sie": `modules/${MODULE_ID}/icons/abilities/poddaj-sie.svg`,
  "posilki-2-dzien": `modules/${MODULE_ID}/icons/abilities/posilki.svg`,
  "potega-tlumu": `modules/${MODULE_ID}/icons/abilities/potega-tlumu.svg`,
  "pulp-fiction": `modules/${MODULE_ID}/icons/abilities/pulp-fiction.svg`,
  "rzut": `modules/${MODULE_ID}/icons/abilities/rzut.svg`,
  "slaby-punkt": `modules/${MODULE_ID}/icons/abilities/slaby-punkt.svg`,
  "spawanie": `modules/${MODULE_ID}/icons/abilities/spawanie.svg`,
  "szybkie-palce": `modules/${MODULE_ID}/icons/abilities/szybkie-palce.svg`,
  "taktyka": `modules/${MODULE_ID}/icons/abilities/taktyka.svg`,
  "kuloodporny": `modules/${MODULE_ID}/icons/abilities/kuloodporny.svg`,
  "stratowanie": `modules/${MODULE_ID}/icons/abilities/stratowanie.svg`,
  "parowanie": `modules/${MODULE_ID}/icons/abilities/parowanie.svg`,
  "pikowanie": `modules/${MODULE_ID}/icons/abilities/pikowanie.svg`,
  "poklon-sie": `modules/${MODULE_ID}/icons/abilities/poklon-sie.svg`,
  "pokrycie-maskujace": `modules/${MODULE_ID}/icons/abilities/pokrycie-maskujace.svg`,
  "stabilizator": `modules/${MODULE_ID}/icons/abilities/stabilizator.svg`,
  "doskonale-zmysly": `modules/${MODULE_ID}/icons/abilities/doskonale-zmysly.svg`,
  "furia": `modules/${MODULE_ID}/icons/abilities/furia.svg`,
  "gunfight": `modules/${MODULE_ID}/icons/abilities/gunfight.svg`,
  "owipozycja": `modules/${MODULE_ID}/icons/abilities/owipozycja.svg`,
  "pelna-obrona": `modules/${MODULE_ID}/icons/abilities/pelna-obrona.svg`,
  "to-moje-miasto": `modules/${MODULE_ID}/icons/abilities/to-moje-miasto.svg`,
  "tropiciel": `modules/${MODULE_ID}/icons/abilities/tropiciel.svg`,
  "wataha": `modules/${MODULE_ID}/icons/abilities/wataha.svg`,
  "tarcza-umyslu": `modules/${MODULE_ID}/icons/abilities/tarcza-umyslu.svg`,
  "szosty-zmysl": `modules/${MODULE_ID}/icons/abilities/szosty-zmysl.svg`,
  "tylko-drasniecie": `modules/${MODULE_ID}/icons/abilities/tylko-drasniecie.svg`,
  "celowanie": `modules/${MODULE_ID}/icons/abilities/celowanie.svg`,
  "naprawianie": `modules/${MODULE_ID}/icons/abilities/naprawianie.svg`,
  "roznorodne-ataki": `modules/${MODULE_ID}/icons/abilities/roznorodne-ataki.svg`,
  "skok-lowcy": `modules/${MODULE_ID}/icons/abilities/skok-lowcy.svg`,
  "tanczace-pily": `modules/${MODULE_ID}/icons/abilities/tanczace-pily.svg`,
  "trzeba-dobic": `modules/${MODULE_ID}/icons/abilities/trzeba-dobic.svg`,
  "wrog-molocha": `modules/${MODULE_ID}/icons/abilities/wrog-molocha.svg`,
  "bolesny-atak": `modules/${MODULE_ID}/icons/abilities/bolesny-atak.svg`,
  "odporny": `modules/${MODULE_ID}/icons/abilities/odporny.svg`,
  "przyspieszenie": `modules/${MODULE_ID}/icons/abilities/przyspieszenie.svg`,
  "skoczek": `modules/${MODULE_ID}/icons/abilities/skoczek.svg`,
  "szarpanie": `modules/${MODULE_ID}/icons/abilities/szarpanie.svg`,
  "tchorzliwosc": `modules/${MODULE_ID}/icons/abilities/tchorzliwosc.svg`,
  "udzwig": `modules/${MODULE_ID}/icons/abilities/udzwig.svg`,
  "unieruchomienie": `modules/${MODULE_ID}/icons/abilities/unieruchomienie.svg`,
  "wirujace-kiscienie": `modules/${MODULE_ID}/icons/abilities/wirujace-kiscienie.svg`,
  "zasadzka": `modules/${MODULE_ID}/icons/abilities/zasadzka.svg`,
  "zamarcie": `modules/${MODULE_ID}/icons/abilities/zamarcie.svg`,
  "palcozerca": `modules/${MODULE_ID}/icons/abilities/palcozerca.svg`,
  "odstapienie": `modules/${MODULE_ID}/icons/abilities/odstapienie.svg`,
  "skakun-opcjonalnie": `modules/${MODULE_ID}/icons/abilities/skakun.svg`,
  "skok": `modules/${MODULE_ID}/icons/abilities/skok.svg`,
  "wycofanie-sie": `modules/${MODULE_ID}/icons/abilities/wycofanie-sie.svg`,
  "zmysly": `modules/${MODULE_ID}/icons/abilities/zmysly.svg`,
  "aura-pogardy": `modules/${MODULE_ID}/icons/abilities/aura-pogardy.svg`,
  "mistrz-taktyki": `modules/${MODULE_ID}/icons/abilities/mistrz-taktyki.svg`,
  "zasloniecie-helmu": `modules/${MODULE_ID}/icons/abilities/zasloniecie-helmu.svg`,
  "prog-awarii": `modules/${MODULE_ID}/icons/abilities/prog-awarii.svg`,
  "tryb-turbo": `modules/${MODULE_ID}/icons/abilities/tryb-turbo.svg`,
  "wielonozny": `modules/${MODULE_ID}/icons/abilities/wielonozny.svg`,
  "rozkaz-likwidacji": `modules/${MODULE_ID}/icons/abilities/rozkaz-likwidacji.svg`,
  "szara-eminencja": `modules/${MODULE_ID}/icons/abilities/szara-eminencja.svg`,
  "zimna-krew": `modules/${MODULE_ID}/icons/abilities/zimna-krew.svg`,
  "zywa-tarcza": `modules/${MODULE_ID}/icons/abilities/zywa-tarcza.svg`,
  "twierdzenie-kata-prostego": `modules/${MODULE_ID}/icons/abilities/twierdzenie-kata-prostego.svg`,
  "taca-i-w-nogi": `modules/${MODULE_ID}/icons/abilities/taca-i-w-nogi.svg`,
  "tylko-jedno-w-glowie-mam": `modules/${MODULE_ID}/icons/abilities/tylko-jedno-w-glowie-mam.svg`,
  "dzialo-ppanc": `modules/${MODULE_ID}/icons/weapons/dzialo_ppanc.svg`,
  "brutalny-cios": `modules/${MODULE_ID}/icons/abilities/brutalny-cios.svg`,
  "gola-klata": `modules/${MODULE_ID}/icons/abilities/gola-klata.svg`
});

/**
 * @param {{idKey?: string}} [o]  klucz id zamiast `entry.id` — atak, który dzieli id z cechą tej samej istoty (piła
 *   tarczowa Juggernauta: atak i akcja legendarna); bez tego druga pozycja nadpisywała pierwszą i ataku nie było.
 */
function buildBestiaryItem(c, entry, kind, { idKey = entry.id } = {}) {
  const isAttack = kind === "attack";
  const activities = {};
  const effects = [];

  if (isAttack) {
    const act = attackActivity(c, entry);
    if (entry.onHit?.condition) {
      const eff = conditionEffect(c, entry, entry.onHit, "onHit");
      effects.push(eff);
      act.effects = [{ _id: eff._id }];
    }
    activities[act._id] = act;
  } else if (entry.automation?.kind === "detonacja") {
    const act = utilityActivity(c, entry, entry.automation);
    activities[act._id] = act;
  } else if (entry.automation?.kind === "save") {
    const act = saveActivity(c, entry, entry.automation);
    if (entry.automation.onFail?.condition) {
      const eff = conditionEffect(c, entry, entry.automation.onFail, "onFail");
      effects.push(eff);
      act.effects = [{ _id: eff._id }];
    }
    activities[act._id] = act;
  }

  const sectionLabel = {
    traits: "Zdolność", actions: "Akcja", bonus: "Akcja bonusowa",
    reaction: "Reakcja", legendary: "Akcja legendarna"
  }[entry.section] ?? "Zdolność";

  const text = isAttack
    ? [entry.rider ? `<p>${entry.rider}</p>` : ""].join("")
    : `<p>${entry.text}</p>`;

  return {
    _id: idFor("bestiary-item", `${c.id}.${idKey}`),
    name: entry.name,
    type: "feat",
    img: BESTIARY_ITEM_ICONS[`${c.id}.${entry.id}`]
      ?? BESTIARY_SHARED_ITEM_ICONS[entry.id]
      ?? "icons/svg/upgrade.svg",
    system: {
      description: { value: text, chat: "" },
      source: { custom: "Neuroshima RPG — Bestiariusz", rules: "2024" },
      type: { value: "monster", subtype: "" },
      requirements: sectionLabel,
      properties: [],
      prerequisites: {},
      uses: bestiaryAmmoBudget(entry, kind) ?? { max: "", spent: 0, recovery: [] },
      activities
    },
    effects,
    flags: {
      [MODULE_ID]: {
        bestiary: {
          creature: c.id,
          entryId: entry.id,
          section: entry.section,
          automation: entry.automation ?? null,
          onHit: isAttack ? (entry.onHit ?? null) : null,
          ammoReset: isAmmoResetFeature(entry) || undefined
        }
      }
    }
  };
}

function buildNpc(c) {
  const _id = idFor("bestiary", c.id);
  const dexMod = abilityMod(c.abilities?.dex);
  const pb = c.pb ?? 2;

  // --- abilities + saves -------------------------------------------------
  const abilities = {};
  for (const key of ["str", "dex", "con", "int", "wis", "cha"]) {
    const value = c.abilities?.[key] ?? 10;
    // dnd5e 6.0 shape: per-roll config under `attack|check|save.roll` (5.3 had `bonuses: {check, save}`).
    const roll = () => ({ min: null, max: null, mode: 0 });
    const entry = { value, proficient: 0, max: null, attack: { roll: roll() }, check: { roll: roll() }, save: { roll: roll() } };
    const printed = c.saves?.[key];
    if (printed != null) {
      entry.proficient = 1;
      // The rulebook prints a save total. Where it disagrees with
      // mod + PB, carry the difference as a bonus rather than silently
      // shipping a save that doesn't match the book.
      const delta = printed - (abilityMod(value) + pb);
      if (delta !== 0) entry.save.roll = { bonus: String(delta), ...roll() };
    }
    abilities[key] = entry;
  }

  // --- skills ------------------------------------------------------------
  const skills = {};
  for (const [key, printed] of Object.entries(c.skills ?? {})) {
    const ability = SKILL_ABILITY[key] ?? "int";
    const mod = abilityMod(c.abilities?.[ability]);
    let value = 1;
    if (printed === mod + 2 * pb) value = 2;              // expertise
    else if (printed === mod) value = 0;
    // dnd5e 6.0 shape: the check bonus under `roll`, `bonuses` keeps only the passive one.
    const entry = { value, ability, bonuses: { passive: "" }, roll: { min: null, max: null, mode: 0 } };
    const delta = printed - (mod + value * pb);
    if (delta !== 0) entry.roll = { bonus: String(delta), ...entry.roll };
    skills[key] = entry;
  }

  // --- senses ------------------------------------------------------------
  const senseNotes = [];
  if (c.senses?.termowizja) senseNotes.push(`Termowizja ${c.senses.termowizja} m`);
  for (const [k, q] of Object.entries(c.senseQualifiers ?? {})) senseNotes.push(`${k}: ${q}`);

  // Every trait and action becomes an item. Ones the automation layer didn't
  // claim still carry their rulebook text, so the sheet is complete even where
  // nothing is mechanised.
  // Cecha zachowuje swoje id (kopie w świecie już je mają), atak o tym samym id dostaje przyrostek.
  const idCech = new Set(c.features.map(f => f.id));
  const items = [
    ...c.attacks.map(a => buildBestiaryItem(c, a, "attack", { idKey: idCech.has(a.id) ? `${a.id}.atak` : a.id })),
    ...c.features.map(f => buildBestiaryItem(c, f, "feature"))
  ];

  const art = portraitFor(c);
  const token = tokenArtFor(c);
  const tokenArt = token?.src ?? null;
  const blood = BLOOD_TYPES[c.blood];
  const tokenScale = tokenScaleFor(c);
  if (token) tokenSources[token.source].push(c.id);

  const actor = {
    _id,
    name: c.name,
    type: "npc",
    img: art ?? tokenArt ?? "icons/svg/mystery-man.svg",
    system: {
      abilities,
      skills,
      attributes: {
        // dnd5e 6.0 shape of 5.3's `calc: "flat"` (its own migration): the printed TT as an override.
        ac: { flat: c.ac ?? 10, calcs: ["unarmored", "armored"], formulas: [], override: c.ac ?? 10 },
        hp: { value: c.hp.avg, max: c.hp.avg, temp: 0, tempmax: 0, formula: c.hp.formula ?? "" },
        // dnd5e adds the Dex modifier itself; the book prints the total.
        init: { ability: "", roll: { min: null, max: null, mode: 0, bonus: String((c.initiative ?? 0) - dexMod) } },
        // dnd5e 6.0 shape: speeds under `speeds`, as formulas.
        movement: {
          units: "m", hover: false,
          speeds: {
            walk: String(c.speed?.walk ?? 0), burrow: String(c.speed?.burrow ?? 0), climb: String(c.speed?.climb ?? 0),
            fly: String(c.speed?.fly ?? 0), swim: String(c.speed?.swim ?? 0)
          },
          ignoredDifficultTerrain: []
        },
        // dnd5e 5.3 nests these under `ranges`; the flat keys on the shipped
        // 2014 monster packs are legacy data that gets migrated on load. Write
        // the canonical shape so nothing depends on that migration.
        senses: {
          ranges: {
            darkvision: c.senses?.darkvision ?? 0,
            blindsight: c.senses?.blindsight ?? 0,
            tremorsense: c.senses?.tremorsense ?? 0,
            truesight: 0
          },
          units: "m",
          special: senseNotes.join("; ")
        }
      },
      details: {
        biography: { value: loreHtml(c), public: "" },
        // Siła Przeciwnika lives here: it is the number the GM budgets
        // encounters with. The proficiency bonus dnd5e would derive from it is
        // overridden back to the rulebook value by actors/sp.mjs.
        cr: c.sp ?? 0,
        type: {
          value: NEUROSHIMA_CREATURE_TYPES[c.creatureType] ? c.creatureType : "",
          subtype: c.typeNote ?? "",
          swarm: c.creatureType === "rojZwierzat" ? (c.size ?? "") : "",
          custom: ""
        }
      },
      traits: {
        size: c.size ?? "med",
        dr: { value: c.resistances ?? [], bypasses: [], custom: "" },
        di: { value: c.immunities ?? [], bypasses: [], custom: "" },
        dv: { value: c.vulnerabilities ?? [], bypasses: [], custom: "" },
        ci: { value: c.conditionImmunities ?? [], custom: "" }
      },
      resources: {
        legact: { max: c.features.some(f => f.section === "legendary") ? 3 : 0, spent: 0 },
        legres: { max: 0, spent: 0 },
        lair: { value: false, initiative: null, inside: false }
      }
    },
    prototypeToken: {
      name: c.name,
      displayName: 20,
      actorLink: false,
      width: TOKEN_SIZE[c.size] ?? 1,
      height: TOKEN_SIZE[c.size] ?? 1,
      // Roll20 token art is a circular crop of the portrait, and FVTT rotates
      // tokens, so it is deliberately never used. With real top-down art the
      // token behaves normally; without it, the portrait stands in inside a
      // dynamic ring with rotation locked so it never renders upside down.
      lockRotation: !tokenArt,
      rotation: 0,
      disposition: -1,
      texture: {
        src: tokenArt ?? art ?? "icons/svg/mystery-man.svg",
        tint: "#ffffff", scaleX: tokenScale, scaleY: tokenScale, anchorX: 0.5, anchorY: 0.5,
        fit: "contain", alphaThreshold: 0.75
      },
      ring: {
        enabled: !tokenArt,
        colors: { ring: null, background: null },
        effects: 1,
        subject: { scale: 1, texture: null }
      },
      sight: {
        enabled: true, range: c.senses?.darkvision ?? 0,
        // 220° facing cone by default (podręcznik, "Zmysły") — full 360° only for Ślepowidzenie
        // and Moloch's camera-driven machines. See `config/fov.mjs` for the exemption rules.
        angle: computeFovAngle({
          blindsightRange: c.senses?.blindsight ?? 0,
          typeValue: NEUROSHIMA_CREATURE_TYPES[c.creatureType] ? c.creatureType : "",
          typeSubtype: c.typeNote ?? "",
        }),
        visionMode: "basic", color: null, attenuation: 0.1, saturation: 0, brightness: 0
      },
      // Termowizja has no slot in the dnd5e senses schema, so it lives on the
      // token as a real canvas detection mode (config/detection-termowizja.mjs).
      detectionModes: c.senses?.termowizja
        ? [{ id: "neuroshimaTermowizja", enabled: true, range: c.senses.termowizja }]
        : [],
      flags: blood ? { splatter: { bloodColor: blood.color } } : {}
    },
    items: items.map(i => i._id),
    effects: [],
    folder: idFor("bestiary-folder", c.creatureType ?? "inne"),
    sort: (c.sp ?? 0) * 1000,
    ownership: { default: 0 },
    flags: {
      [MODULE_ID]: {
        bestiary: {
          id: c.id,
          sp: c.sp,
          pb: c.pb,
          blood: c.blood,
          morale: c.morale ?? null,
          usesZranienie: c.usesZranienie,
          // Nota przy TT („tytanowy pancerz”): Emiter EMP ignoruje TT z opancerzenia maszyny (PLAN_m3 D27).
          acNote: c.acNote ?? null,
          damageThreshold: c.damageThreshold ?? null,
          failureThreshold: c.failureThreshold ?? null,
          gear: c.gear ?? null,
          carry: c.carry ?? null,
          overlay: c.overlay,
          randomized: c.randomized,
          // Only purpose-made art counts as done. Borrowed and generated art
          // both still want replacing, and this is how you find them:
          //   game.actors.filter(a => a.getFlag(MODULE_ID,"bestiary.tokenArtPending"))
          tokenArtPending: token?.source !== "own",
          tokenArtSource: token?.source ?? "portrait"
        },
        // Nośnik jadących (M4 §6.3): koń wiezie widocznego jeźdźca tym samym kodem co pickup.
        ...(c.wierzchowiec ? { wierzchowiec: c.wierzchowiec } : {})
      }
    }
  };

  return { actor, items };
}

/* -------------------------------------------- */
/*  Writer                                       */
/* -------------------------------------------- */

/* -------------------------------------------- */
/*  v14 record shapes                            */
/* -------------------------------------------- */

/**
 * Emit records exactly as Foundry v14 stores them, so loading the world does not rewrite the packs.
 *
 * Foundry migrates a pack record on load when `_stats.coreVersion` is missing or older than the
 * document's `schemaVersion` (`dist/database/backend/server-document.mjs`, `_migrateRecord`), and
 * then persists the cleaned record — which is the `.log` churn that showed up after every launch.
 * Its migration functions only run for versions newer than the stamp, so stamping `coreVersion`
 * alone would be worse than nothing: a legacy `duration: {seconds}` would never get converted.
 * The stamp and the v14 shapes go together; the defaults below are what `clean` fills in, taken
 * from a diff of this builder's output against the migrated packs (2026-09-24, core 14.364).
 * Re-run that diff after a core update: `node dev/packs/build-packs.mjs --out=<tmp>`.
 */
const CORE_VERSION = (() => {
  const { release } = JSON.parse(fs.readFileSync(path.join(FOUNDRY_NM, "../package.json"), "utf8"));
  return `${release.generation}.${release.build}`;
})();

const v14Stats = () => ({
  coreVersion: CORE_VERSION, systemId: null, systemVersion: null, createdTime: null,
  modifiedTime: null, lastModifiedBy: null, compendiumSource: null, duplicateSource: null,
  exportSource: null
});

/** Item / Actor / embedded Item: the four root fields `clean` fills in. */
function v14Doc(doc) {
  return { folder: null, sort: 0, ownership: { default: 0 }, ...doc, _stats: doc._stats ?? v14Stats() };
}

/**
 * ActiveEffect. `duration: {seconds: N}` → `{value, units, expiry, expired}` (core `#migrateDuration`
 * plus the `expiry` initial); an effect with statuses shows its icon always (`migrateTemporary`).
 */
function v14Effect(eff) {
  const d = eff.duration ?? {};
  let duration = d;
  if (!("units" in d)) {
    const unit = ["seconds", "turns", "rounds"].find(u => typeof d[u] === "number");
    const value = unit ? d[unit] : (typeof d.value === "number" ? d.value : null);
    duration = { value, units: unit ?? "seconds", expiry: typeof value === "number" ? "turnStart" : null, expired: false };
  }
  return {
    type: "base", description: "", origin: null, start: null, tint: "#ffffff",
    showIcon: eff.statuses?.length ? 2 : 1, statuses: [], flags: {}, folder: null, sort: 0,
    ...eff, duration, _stats: eff._stats ?? v14Stats()
  };
}

/** Prototype token defaults, and `detectionModes` as an object keyed by id (core `migrateDetectionModes`). */
function v14PrototypeToken(pt = {}) {
  const modes = Array.isArray(pt.detectionModes)
    ? Object.fromEntries(pt.detectionModes.map(({ id, ...rest }) => [id, rest]))
    : (pt.detectionModes ?? {});
  return {
    depth: Math.min(pt.width ?? 1, pt.height ?? 1), // core `migrateDepthAndLevel`
    alpha: 1, displayBars: 0,
    bar1: { attribute: "attributes.hp" }, bar2: { attribute: null },
    light: {
      negative: false, priority: 0, alpha: 0.5, angle: 360, bright: 0, color: null, coloration: 1,
      dim: 0, attenuation: 0.5, luminosity: 0.5, saturation: 0, contrast: 0, shadows: 0,
      animation: { type: null, speed: 5, intensity: 5, reverse: false }, darkness: { min: 0, max: 1 }
    },
    occludable: { radius: 0 },
    turnMarker: { mode: 1, animation: null, src: null, disposition: false },
    movementAction: null, randomImg: false, appendNumber: false, prependAdjective: false,
    ...pt,
    sight: { contrast: 0, ...pt.sight },
    detectionModes: modes
  };
}

/**
 * Write an Item pack.
 *
 * Active Effects do NOT ride inside the item document. `effects` is a
 * *hierarchical* field (`EmbeddedCollectionField.hierarchical === true`, see
 * `common/data/fields.mjs`), and Foundry gives every hierarchical field its own
 * key prefix — the same reason `writeActorPack` splits `!actors.items!` out of
 * the actor. An inline `effects: [{...}]` array is silently read back as empty,
 * which is exactly how the chemia items first shipped with no effects at all.
 *
 *   !items!<itemId>
 *   !items.effects!<itemId>.<effectId>
 *
 * and the item's own `effects` field holds ids, not documents.
 */
async function writePack(name, docs, folders = []) {
  const dir = path.join(PACKS_ROOT, name);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (err) {
    if (err.code === "EPERM" || err.code === "EBUSY") {
      console.error(
        `\nCannot rewrite packs/${name} — FoundryVTT is running and holds the LevelDB open.`
        + `\nClose FoundryVTT (fully quit the server, not just the browser tab) and re-run.`
        + `\n\nFor content-only tweaks you can instead edit the live compendium from the`
        + `\nbrowser console, which writes to the same database:`
        + `\n  const p = game.packs.get("${MODULE_ID}.${name}"); await p.configure({locked:false});`);
      process.exit(2);
    }
    throw err;
  }
  fs.mkdirSync(dir, { recursive: true });

  const db = new ClassicLevel(dir, { keyEncoding: "utf8", valueEncoding: "json" });
  await db.open();
  const batch = db.batch();
  let effectCount = 0;
  for (const doc of docs) {
    // Temat z gotowym eksportem dostaje wykończoną ikonę; reszta zostaje na białym masterze.
    FINISH.apply(name, doc);
    const { _key, effects = [], ...rest } = doc;
    batch.put(`!items!${doc._id}`, v14Doc({ ...rest, effects: effects.map(e => e._id) }));
    for (const eff of effects) {
      batch.put(`!items.effects!${doc._id}.${eff._id}`, v14Effect(eff));
      effectCount++;
    }
  }
  for (const folder of folders) batch.put(`!folders!${folder._id}`, { ...folder, _stats: folder._stats ?? v14Stats() });
  await batch.write();
  await db.close();
  console.log(`  ${name.padEnd(20)} ${String(docs.length).padStart(3)} documents`
    + (effectCount ? `, ${effectCount} effects` : "")
    + (folders.length ? `, ${folders.length} folders` : ""));
}

/**
 * Actor packs are multi-level: the actor document does not embed its items.
 * Verified against the shipped dnd5e `monsters` pack, whose keys are
 *
 *   !actors!<actorId>
 *   !actors.items!<actorId>.<itemId>
 *   !actors.items.effects!<actorId>.<itemId>.<effectId>
 *   !folders!<folderId>
 *
 * and whose actor `items` field holds ids, not documents.
 */
async function writeActorPack(name, entries, folders = []) {
  const dir = path.join(PACKS_ROOT, name);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (err) {
    if (err.code === "EPERM" || err.code === "EBUSY") {
      console.error(
        `\nCannot rewrite packs/${name} — FoundryVTT is running and holds the LevelDB open.`
        + `\nClose FoundryVTT (fully quit the server, not just the browser tab) and re-run.`);
      process.exit(2);
    }
    throw err;
  }
  fs.mkdirSync(dir, { recursive: true });

  const db = new ClassicLevel(dir, { keyEncoding: "utf8", valueEncoding: "json" });
  await db.open();
  const batch = db.batch();

  for (const folder of folders) batch.put(`!folders!${folder._id}`, folder);

  let itemCount = 0;
  for (const { actor, items } of entries) {
    batch.put(`!actors!${actor._id}`, v14Doc({ ...actor, prototypeToken: v14PrototypeToken(actor.prototypeToken) }));
    for (const item of items) {
      FINISH.apply(name, item, { parentId: actor._id });
      const { effects = [], ...rest } = item;
      batch.put(`!actors.items!${actor._id}.${item._id}`, v14Doc({ ...rest, effects: effects.map(e => e._id) }));
      for (const eff of effects) {
        batch.put(`!actors.items.effects!${actor._id}.${item._id}.${eff._id}`, v14Effect(eff));
      }
      itemCount++;
    }
  }

  await batch.write();
  await db.close();
  console.log(`  ${name.padEnd(20)} ${String(entries.length).padStart(3)} actors, ${itemCount} items, ${folders.length} folders`);
}

/* -------------------------------------------- */
/*  Main                                         */
/* -------------------------------------------- */

// `--only=bestiariusz` rebuilds a subset. A pack FoundryVTT has never seen (a
// brand new directory) can be written while the server is up, so this makes
// iterating on one pack possible without shutting the game down; rebuilding an
// existing pack still requires Foundry to be closed.
const ONLY = process.argv.slice(2)
  .find(a => a.startsWith("--only="))?.slice("--only=".length).split(",");
const wanted = name => !ONLY || ONLY.includes(name);

console.log("Neuroshima 5e — building compendium packs\n");

const featureDocs = Object.values(CLASS_FEATURES).map(buildFeature);
const professionDocs = Object.entries(PROFESSIONS).map(([pid, p]) => buildProfession(pid, p));
const classDocs = Object.entries(CLASSES).map(([cid, c]) => buildClass(cid, c));
// Klasa „Towarzysz” (PLAN_m3 §7.8) — w folderze „Towarzysze”, poza wyborem klasy BG.
const towarzyszKlasa = klasaTowarzysza({ advancement, advancementById, idFor, html, SZTUCZKI_POOL, MODULE_ID });
classDocs.push(towarzyszKlasa.doc);
const medicineDocs = Object.keys(CHEMIA).map(buildChemia);
const sztuczkaDocs = Object.keys(SZTUCZKI).map(buildSztuczka);
const originAbilityDocs = Object.keys(ORIGIN_ABILITIES).map(buildOriginAbility);
const originDocs = Object.keys(POCHODZENIA).map(buildPochodzenie);
const ammoDocs = AMMO_CALIBERS.map(buildAmmo);
const grenadeDocs = GRENADE_TYPES.map(buildGrenade);
// Instruments are base items of the "music" tool category, in the same pack and id space ("toolkit:<id>").
const toolkitDocs = [...TOOLKITS.filter(k => !k.skip), ...INSTRUMENTS].map(buildToolkit);
const weaponDocs = [
  ...WEAPONS.map(buildWeapon),
  ...Object.keys(POCHODNIA_VARIANTS).map(buildPochodnia),
];
const sprzetDocs = [
  ...Object.keys(LATARKA_FORMS).map(buildLatarka),
  buildBaterie(),
  buildKwas(),
  buildStaza(),
  buildDetonator(),
  buildElectricFuze(),
  ...Object.keys(PRODUCTION_GEAR).map(buildProductionGear),
  ...Object.keys(GOGLE_VARIANTS).map(buildGogle),
  ...Object.keys(KONTROLERY).map(buildKontroler),
];
// Fanty (NOE s. 132–133, PLAN_m5_postoj U25) — folder „Fanty” w paczce `sprzet`. Ikona grupy, gdy plik jest
// (`icons/fanty/<grupa>.svg`, zamówienie w MISSING.md), inaczej zapas z `GRUPY_FANTOW`.
const FANTY_FOLDER = idFor("sprzet-folder", "fanty");
for (const f of FANTY) {
  const img = ikonaFantu(f, { istnieje: rel => fs.existsSync(path.join(MODULE_ROOT, rel)) });
  sprzetDocs.push({ ...fantItemData(f, { _id: idFor("fant", idFantu(f)), img }), folder: FANTY_FOLDER, _key: null });
}
const sprzetFolders = [{
  _id: FANTY_FOLDER, name: "Fanty", type: "Item", folder: null,
  sorting: "a", sort: 0, color: null, flags: {}, description: ""
}];
// Zawartość plecaków klas bez wiersza w Sprzęcie (WKK „zawsze”, docs/Kobalt.md zasada 48; PLAN_tworzenie_postaci D17).
const PLECAKI_FOLDER = idFor("sprzet-folder", "zawartosc-plecakow");
for (const id of Object.keys(PRZEDMIOTY_PLECAKOW)) {
  sprzetDocs.push({ ...przedmiotPlecakaItemData(id, { _id: idFor("zawartosc-plecaka", id) }), folder: PLECAKI_FOLDER, _key: null });
}
sprzetFolders.push({
  _id: PLECAKI_FOLDER, name: "Zawartość plecaków", type: "Item", folder: null,
  sorting: "a", sort: 100000, color: null, flags: {}, description: ""
});
const armorDocs = ARMORS.map(buildArmor);

// Schematy (PLAN_produkcja §7) — jeden na przepis standardowy wymagający schematu, foldery wg kategorii.
// Waga 0 w paczce: prawdziwą (D15, zależną od WKK) liczy `production/schematy.mjs` w danych pochodnych.
const schematFolderMap = new Map();
const schematDocs = przepisySchematow().map(p => {
  const kat = kategoriaSchematu(p);
  if (!schematFolderMap.has(kat.id)) schematFolderMap.set(kat.id, kat.label);
  return {
    ...schematItemData(p),
    _id: idFor("schemat", p.wynik.ref),
    folder: idFor("schemat-folder", kat.id),
    _key: null
  };
});
const schematFolders = [...schematFolderMap.entries()]
  .sort((a, b) => a[1].localeCompare(b[1], "pl"))
  .map(([id, label], i) => ({
    _id: idFor("schemat-folder", id), name: label, type: "Item", folder: null,
    sorting: "a", sort: i * 100000, color: null, flags: {}, description: ""
  }));
const magazineDocs = MAGAZINES.map(buildMagazine);

// sanity: every uuid referenced from an advancement must resolve to a built doc
const built = new Set([
  ...featureDocs.map(d => d._id),
  ...professionDocs.map(d => d._id),
  ...sztuczkaDocs.map(d => d._id),
  ...originAbilityDocs.map(d => d._id)
]);
const dangling = [];
for (const doc of [...classDocs, ...professionDocs, ...originDocs]) {
  for (const a of Object.values(doc.system.advancement ?? {})) {
    const uuids = [
      ...(a.configuration.items ?? []).map(i => i.uuid),
      ...(a.configuration.pool ?? []).map(i => i.uuid)
    ];
    for (const u of uuids) {
      const id = u.split(".").pop();
      if (!built.has(id)) dangling.push(`${doc.name} L${a.level} -> ${u}`);
    }
  }
}
if (dangling.length) {
  console.error("DANGLING UUID REFERENCES:\n" + dangling.join("\n"));
  process.exit(1);
}

// --- Bestiariusz ---------------------------------------------------------
// The Zombie overlay is not a creature: it is a modifier applied to a host
// ("bez zmian (jak u nosiciela)" for half its fields), so it has no place in an
// actor pack and is handled separately.
const bestiaryEntries = Object.values(BESTIARY)
  .filter(c => !c.overlay)
  .map(buildNpc);

const bestiaryFolders = Object.entries(NEUROSHIMA_CREATURE_TYPES)
  .filter(([key]) => bestiaryEntries.some(e => e.actor.folder === idFor("bestiary-folder", key)))
  .map(([key, def], i) => ({
    _id: idFor("bestiary-folder", key),
    name: def.plural,
    type: "Actor",
    folder: null,
    sorting: "m",
    sort: i * 100000,
    color: null,
    flags: {}
  }));

fs.mkdirSync(PACKS_ROOT, { recursive: true });
if (wanted(PACK.features)) await writePack(PACK.features, featureDocs);
if (wanted(PACK.profesje)) await writePack(PACK.profesje, professionDocs);
if (wanted(PACK.klasy)) await writePack(PACK.klasy, classDocs, [towarzyszKlasa.folder]);
if (wanted(PACK.sztuczki)) await writePack(PACK.sztuczki, sztuczkaDocs);
if (wanted(PACK.pochodzenia)) await writePack(PACK.pochodzenia, originAbilityDocs);
if (wanted(PACK.origins)) await writePack(PACK.origins, originDocs);
if (wanted(PACK.lekarstwa)) await writePack(PACK.lekarstwa, medicineDocs);
if (wanted(PACK.amunicja)) await writePack(PACK.amunicja, ammoDocs);
if (wanted(PACK.granaty)) await writePack(PACK.granaty, grenadeDocs);
if (wanted(PACK.narzedzia)) await writePack(PACK.narzedzia, toolkitDocs);
if (wanted(PACK.bron)) await writePack(PACK.bron, weaponDocs);
if (wanted(PACK.magazynki)) await writePack(PACK.magazynki, magazineDocs);
if (wanted(PACK.sprzet)) await writePack(PACK.sprzet, sprzetDocs, sprzetFolders);
if (wanted(PACK.pancerze)) await writePack(PACK.pancerze, armorDocs);
if (wanted(PACK.schematy)) await writePack(PACK.schematy, schematDocs, schematFolders);
if (wanted(PACK.bestiariusz)) await writeActorPack(PACK.bestiariusz, bestiaryEntries, bestiaryFolders);

if (wanted(PACK.bestiariusz)) {
  const n = bestiaryEntries.length;
  console.log(`\n  token art:`);
  console.log(`    własna        ${String(tokenSources.own.length).padStart(2)}/${n}`
    + (tokenSources.own.length ? `  ${tokenSources.own.join(", ")}` : ""));
  console.log(`    pożyczona     ${String(tokenSources.alias.length).padStart(2)}/${n}  (aliases.json)`);
  console.log(`    placeholder   ${String(tokenSources.placeholder.length).padStart(2)}/${n}  (do wymiany)`);
  if (aliasMisses.length) {
    console.log(`    aliasy wskazujące na brakujące pliki (${aliasMisses.length}): ${aliasMisses.join(", ")}`);
  }
  console.log(`  portret z tokens/portraits/: ${n - artMisses.length}/${n}`
    + (artMisses.length ? `; reszta bierze grafikę żetonu (${artMisses.length})` : ""));
  const scaled = n - scaleMisses.length;
  console.log(`  skala żetonów: ${scaled}/${n} z tokens/scale-overrides.json`);
  if (scaleMisses.length) {
    console.log(`    bez wpisu, jadą na 1.0 (${scaleMisses.length}): ${scaleMisses.join(", ")}`);
    console.log(`    uzupełnij: npm run seed:token-scales`);
  }
}

// Szablony zwierząt-towarzyszy (PLAN_m3 §7.8) — ten sam builder co Bestiariusz, po jego statystykach żetonów.
if (wanted(PACK.towarzysze)) {
  const towarzysze = szablonyTowarzyszy({ buildNpc, idFor, MODULE_ID });
  await writeActorPack(PACK.towarzysze, towarzysze.entries, towarzysze.folders);
}

// Pojazdy (PLAN_m4_pojazdy §5, E1) — 14 podwozi z s. 262 i katalogu M4.
if (wanted(PACK.pojazdy)) {
  const pojazdy = szablonyPojazdow({ idFor, MODULE_ID, MODULE_ROOT });
  await writeActorPack(PACK.pojazdy, pojazdy.entries, pojazdy.folders);
}

// Tabele (PLAN_m5_postoj §7.17, U14) — RollTable z danych szabrowania i Fantów; domknięcia przed zapisem.
if (wanted(PACK.tabele)) {
  const tabele = await budujTabele({ idFor, MODULE_ID });
  const bledy = bledyTabel(tabele.tables);
  if (bledy.length) {
    console.error(`TABELE — ZAKRESY:\n${bledy.join("\n")}`);
    process.exit(1);
  }
  await zapiszTabele(path.join(PACKS_ROOT, PACK.tabele), tabele, { ClassicLevel, stats: v14Stats });
}

const advCount = classDocs.reduce((n, d) => n + Object.keys(d.system.advancement).length, 0)
  + professionDocs.reduce((n, d) => n + Object.keys(d.system.advancement).length, 0)
  + originDocs.reduce((n, d) => n + Object.keys(d.system.advancement).length, 0);
console.log(`\n  advancements built: ${advCount}`);
console.log("  dangling uuids    : none");
console.log(`  finished icons    : ${FINISH.applied} (icons/finished/, PLAN_m9 §7.5)`);
console.log("\nDone. Reload the world to see the packs.");
