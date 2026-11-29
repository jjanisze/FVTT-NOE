/** Exact approved disease/phobia glyphs; custom and unapproved entries keep their fallback. */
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

export function getHealthIcon(kind, key) {
  const icons = kind === "choroba" || kind === "disease" ? DISEASE_ICONS
    : kind === "fobia" || kind === "phobia" ? PHOBIA_ICONS : null;
  return icons?.[key] ?? null;
}

export function diseaseEffectIcon(key) {
  return getHealthIcon("disease", key) ?? "icons/svg/biohazard.svg";
}

export function isManagedDiseaseIcon(src) {
  return src === "icons/svg/biohazard.svg"
    || String(src ?? "").startsWith("modules/neuroshima-2026-overrides/icons/choroby/");
}
