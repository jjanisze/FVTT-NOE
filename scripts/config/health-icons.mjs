/**
 * Disease / phobia identities. The white masters below are the approved glyphs; what the UI shows is their finished
 * plate (profile noe-m9-r08: olive Choroby, pink Fobie — dev/icons/health-pass/finish-approval.json), resolved through
 * `finishedIcon()`. Without an export the white master stays. Custom and unapproved entries keep their fallback.
 */
import { finishedIcon } from "./finished-icons.mjs";

export const DISEASE_ICONS = Object.freeze({
  hemofilia: "modules/neuroshima-2026-overrides/icons/choroby/hemofilia.svg",
  niewydolnoscKrazenia: "modules/neuroshima-2026-overrides/icons/choroby/niewydolnosc-krazenia.svg",
  syndromDraculi: "modules/neuroshima-2026-overrides/icons/choroby/syndrom-draculi.svg",
  syndromThurmana: "modules/neuroshima-2026-overrides/icons/choroby/syndrom-thurmana.svg",
  szalenstwoBostonskie: "modules/neuroshima-2026-overrides/icons/choroby/szalenstwo-bostonskie.svg",
  osteoporoza: "modules/neuroshima-2026-overrides/icons/choroby/osteoporoza.svg",
  paranoja: "modules/neuroshima-2026-overrides/icons/choroby/paranoja.svg",
  popromienna: "modules/neuroshima-2026-overrides/icons/choroby/popromienna.svg",
  deathBreath: "modules/neuroshima-2026-overrides/icons/choroby/death-breath.svg",
  zaburzeniaBledinka: "modules/neuroshima-2026-overrides/icons/choroby/zaburzenia-blednika.svg",
  szczurzaGoraczka: "modules/neuroshima-2026-overrides/icons/choroby/szczurza-goraczka.svg",
  zakazna: "modules/neuroshima-2026-overrides/icons/choroby/zakazna.svg",
  schizofreniaParanoidalna: "modules/neuroshima-2026-overrides/icons/choroby/schizofrenia-paranoidalna.svg"
});

export const PHOBIA_ICONS = Object.freeze({
  akrofobia: "modules/neuroshima-2026-overrides/icons/fobie/akrofobia.svg",
  arachnofobia: "modules/neuroshima-2026-overrides/icons/fobie/arachnofobia.svg",
  klaustrofobia: "modules/neuroshima-2026-overrides/icons/fobie/klaustrofobia.svg",
  mutkofobia: "modules/neuroshima-2026-overrides/icons/fobie/mutkofobia.svg",
  nyktofobia: "modules/neuroshima-2026-overrides/icons/fobie/nyktofobia.svg",
  pirofobia: "modules/neuroshima-2026-overrides/icons/fobie/pirofobia.svg",
  robofobia: "modules/neuroshima-2026-overrides/icons/fobie/robofobia.svg",
  rodentofobia: "modules/neuroshima-2026-overrides/icons/fobie/rodentofobia.svg",
  mizoofobia: "modules/neuroshima-2026-overrides/icons/fobie/mizoofobia.svg"
});

const FAMILY = Object.freeze({ choroba: "disease", disease: "disease", fobia: "phobia", phobia: "phobia" });

/** The approved white master (no finish), or null for a custom / unknown key. */
export function whiteHealthIcon(kind, key) {
  const family = FAMILY[kind];
  return (family === "disease" ? DISEASE_ICONS : family === "phobia" ? PHOBIA_ICONS : null)?.[key] ?? null;
}

/** One result for the health panel, the Stan strip, creation step 7 and disease effects: the finished plate. */
export function getHealthIcon(kind, key) {
  const white = whiteHealthIcon(kind, key);
  return white ? finishedIcon(white, { family: FAMILY[kind] }) : null;
}

export function diseaseEffectIcon(key) {
  return getHealthIcon("disease", key) ?? "icons/svg/biohazard.svg";
}

/** Artwork the module set on a disease effect (core biohazard, a white master, a finished plate) — custom art is kept. */
export function isManagedDiseaseIcon(src) {
  const path = String(src ?? "");
  return path === "icons/svg/biohazard.svg"
    || path.startsWith("modules/neuroshima-2026-overrides/icons/choroby/")
    || path.startsWith("modules/neuroshima-2026-overrides/icons/finished/disease/");
}
