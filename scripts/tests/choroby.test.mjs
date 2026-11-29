/**
 * Neuroshima 5e — choroby: drabina stopni i jej niezmienniki.
 *
 * `disease-effects.mjs` deklaruje w nagłówku regułę, na której cały ten podsystem stoi:
 * **stopień nigdy nie jest łagodniejszy od niższego**. Bierze się to stąd, że naraz żyje
 * tylko jeden Active Effect na chorobę, więc każdy stopień musi podawać sumę, a nie
 * przyrost. Tekst z podręcznika tak nie działa — opisuje nowy objaw i milczy o starych.
 *
 * Ta reguła była już siedem razy złamana i za każdym razem wyszło to dopiero przy ręcznym
 * audycie: stopień „gorszy" leczył ból pleców, bo nikt nie przepisał zmiany z niższego.
 * Awaria jest cicha — postać po prostu dostaje za mało kar. To jest dokładnie ten rodzaj
 * błędu, dla którego pisze się testy.
 *
 * Ważne, czego tu NIE sprawdzamy: `conditional`. Sytuacyjne kary bywają wymieniane między
 * stopniami (Syndrom Draculi zamienia karę do Percepcji na obrażenia od światła) i nie da
 * się ich porównywać co do siły. Pilnujemy tylko, żeby nie zniknęły bez śladu.
 */

import { DISEASE_EFFECTS } from "../config/disease-effects.mjs";
import {
  ALL_DISEASES, CHRONIC_DISEASES, KOBALT_DISEASES, DISEASE_STAGES,
  diseaseStages, hasStageLadder, diseaseOptions, getDisease
} from "../config/diseases-data.mjs";
import {
  PHOBIAS, KOBALT_PHOBIAS, PHOBIA_SAVE, phobiaOptions, phobiaSaveDc, getPhobia
} from "../config/phobias-data.mjs";
import { CHEMIA, chemiaForDisease } from "../config/chemia-data.mjs";
import { CHANGE_TYPE } from "../config/effect-changes.mjs";
import { MODULE_ID, SCRATCH_PREFIX, scratchActor, scratchCleanup, waitFor } from "./helpers.mjs";
import { DISEASE_ICONS, PHOBIA_ICONS, getHealthIcon, whiteHealthIcon, isManagedDiseaseIcon } from "../config/health-icons.mjs";
import { healthGlyph } from "../ui/health-icons.mjs";
import { addDisease, getChoroby } from "../actors/health-panel.mjs";
import { syncDiseaseEffects } from "../actors/disease-effects.mjs";

const SPEED_KEY = "system.attributes.movement.speeds.walk";

/** Ranga kary do Szybkości: brak < połowa < zero. */
function speedRank(changes = []) {
  const speed = changes.filter(change => change.key === SPEED_KEY);
  if (speed.some(change => change.type === CHANGE_TYPE.override && Number(change.value) === 0)) return 2;
  if (speed.some(change => change.type === CHANGE_TYPE.multiply && Number(change.value) < 1)) return 1;
  return 0;
}

/** Ranga kary do Testów Ataku: brak < jedna Cecha < wszystkie. */
function attackRank(spec) {
  if (!spec?.attack) return 0;
  return spec.attack === "all" ? 2 : 1;
}

/** Ujemne modyfikatory trybu rzutu, jako mapa klucz → wartość (najniższa wygrywa). */
function penalties(changes = []) {
  const out = new Map();
  for (const change of changes) {
    if (change.type !== CHANGE_TYPE.add || !change.key.endsWith(".roll.mode")) continue;
    const value = Number(change.value);
    if (value >= 0) continue;
    out.set(change.key, Math.min(out.get(change.key) ?? 0, value));
  }
  return out;
}

/** Cechy, których wartość stopień nadpisuje w dół — zastępuje to karę do rzutów tej Cechy. */
function overriddenAbilities(changes = []) {
  const out = new Set();
  for (const change of changes) {
    const match = /^system\.abilities\.(\w+)\.value$/.exec(change.key);
    if (match && change.type === CHANGE_TYPE.override) out.add(match[1]);
  }
  return out;
}

/**
 * Czy `next` nadal wymusza karę `key` z niższego stopnia.
 *
 * Kara do umiejętności jest pokryta także przez karę do jej Cechy — dnd5e składa
 * `abilities.X.check.roll.mode` z `skills.Y.roll.mode` przy każdym rzucie umiejętnością.
 * Nadpisanie wartości Cechy w dół (Syndrom Thurmana: INT → 6) też się liczy: to jest
 * zamiana Utrudnienia na trwałą stratę modyfikatora, nie zdjęcie kary.
 */
function isCovered(key, value, nextPenalties, nextOverrides) {
  if ((nextPenalties.get(key) ?? 0) <= value) return true;

  const ability = /^system\.abilities\.(\w+)\./.exec(key)?.[1];
  if (ability && nextOverrides.has(ability)) return true;

  const skill = /^system\.skills\.(\w+)\.roll\.mode$/.exec(key)?.[1];
  if (skill) {
    const owner = CONFIG.DND5E.skills[skill]?.ability;
    if (owner && (nextPenalties.get(`system.abilities.${owner}.check.roll.mode`) ?? 0) <= value) return true;
    if (owner && nextOverrides.has(owner)) return true;
  }
  return false;
}

export function registerDiseaseTests(quench) {
  quench.registerBatch(`${MODULE_ID}.choroby`, context => {
    const { describe, it, expect, after } = context;

    const ladders = Object.entries(DISEASE_EFFECTS)
      .map(([key, stages]) => [key, Object.keys(stages).map(Number).sort((a, b) => a - b)])
      .filter(([, stages]) => stages.length > 1);

    /* ---------------------------------------------------------------- */

    describe("Niezmiennik drabiny — stopień nie bywa łagodniejszy", function () {
      it("kary do rzutów przechodzą na wyższy stopień", function () {
        const broken = [];
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = DISEASE_EFFECTS[disease][stages[i - 1]];
            const higher = DISEASE_EFFECTS[disease][stages[i]];
            const nextPenalties = penalties(higher.changes);
            const nextOverrides = overriddenAbilities(higher.changes);
            for (const [key, value] of penalties(lower.changes)) {
              if (!isCovered(key, value, nextPenalties, nextOverrides)) {
                broken.push(`${disease} ${stages[i - 1]}→${stages[i]}: gubi ${key} (${value})`);
              }
            }
          }
        }
        expect(broken, broken.join("; ")).to.be.empty;
      });

      it("kara do Szybkości nie maleje", function () {
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = speedRank(DISEASE_EFFECTS[disease][stages[i - 1]].changes);
            const higher = speedRank(DISEASE_EFFECTS[disease][stages[i]].changes);
            expect(higher, `${disease} ${stages[i - 1]}→${stages[i]}`).to.be.at.least(lower);
          }
        }
      });

      it("kara do Testów Ataku nie maleje ani nie zmienia Cechy", function () {
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = DISEASE_EFFECTS[disease][stages[i - 1]];
            const higher = DISEASE_EFFECTS[disease][stages[i]];
            const label = `${disease} ${stages[i - 1]}→${stages[i]}`;
            expect(attackRank(higher), label).to.be.at.least(attackRank(lower));
            if (lower.attack && lower.attack !== "all" && higher.attack !== "all") {
              expect(higher.attack, `${label}: kara przeniosła się na inną Cechę`).to.equal(lower.attack);
            }
          }
        }
      });

      it("nadane stany utrzymują się na wyższych stopniach", function () {
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = DISEASE_EFFECTS[disease][stages[i - 1]].statuses ?? [];
            const higher = DISEASE_EFFECTS[disease][stages[i]].statuses ?? [];
            for (const status of lower) {
              expect(higher, `${disease} ${stages[i - 1]}→${stages[i]}: gubi stan "${status}"`).to.include(status);
            }
          }
        }
      });

      it("mnożnik obrażeń od upadku i szansa na szał nie maleją", function () {
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = DISEASE_EFFECTS[disease][stages[i - 1]];
            const higher = DISEASE_EFFECTS[disease][stages[i]];
            const label = `${disease} ${stages[i - 1]}→${stages[i]}`;
            expect(higher.fallMultiplier ?? lower.fallMultiplier ?? 0, `${label}: upadek`)
              .to.be.at.least(lower.fallMultiplier ?? 0);
            if (lower.rage) {
              expect(higher.rage?.chance ?? 0, `${label}: szał`).to.be.at.least(lower.rage.chance);
            }
          }
        }
      });

      it("sytuacyjna kara nie znika — albo zostaje, albo staje się bezwarunkowa", function () {
        for (const [disease, stages] of ladders) {
          for (let i = 1; i < stages.length; i++) {
            const lower = DISEASE_EFFECTS[disease][stages[i - 1]];
            const higher = DISEASE_EFFECTS[disease][stages[i]];
            if (!lower.conditional || higher.conditional) continue;
            const label = `${disease} ${stages[i - 1]}→${stages[i]}`;
            const nextPenalties = penalties(higher.changes);
            const nextOverrides = overriddenAbilities(higher.changes);
            for (const [key, value] of penalties(lower.conditional.changes)) {
              expect(isCovered(key, value, nextPenalties, nextOverrides),
                `${label}: zdjęto warunek, a kara ${key} nie stała się bezwarunkowa`).to.be.true;
            }
            if (lower.conditional.attack) {
              expect(attackRank(higher), `${label}: kara do ataku zniknęła razem z warunkiem`)
                .to.be.at.least(lower.conditional.attack === "all" ? 2 : 1);
            }
          }
        }
      });
    });

    /* ---------------------------------------------------------------- */

    describe("Efekty a dane chorób", function () {
      it("każda choroba z efektami istnieje w tabeli chorób", function () {
        for (const key of Object.keys(DISEASE_EFFECTS)) {
          expect(ALL_DISEASES, key).to.have.property(key);
        }
      });

      it("żaden efekt nie opisuje stopnia, którego choroba nie ma", function () {
        for (const [key, stages] of Object.entries(DISEASE_EFFECTS)) {
          const count = diseaseStages(ALL_DISEASES[key]).length;
          for (const stage of Object.keys(stages).map(Number)) {
            expect(stage, `${key}: stopień ${stage} przy ${count} opisanych`).to.be.below(count);
          }
        }
      });

      it("choroby przewlekłe mają albo pełną drabinę, albo jeden stan ogólny", function () {
        for (const [key, entry] of Object.entries(CHRONIC_DISEASES)) {
          const count = entry.stages.length;
          expect([1, DISEASE_STAGES.length], `${key}: ${count} stopni`).to.include(count);
          expect(hasStageLadder(entry), `${key}: hasStageLadder`).to.equal(count > 1);
        }
      });

      it("numery na tabeli k8 są unikalne i mieszczą się w zakresie", function () {
        const rolls = Object.values(CHRONIC_DISEASES).map(entry => entry.roll);
        expect(new Set(rolls).size, "powtórzone wyniki k8").to.equal(rolls.length);
        for (const roll of rolls) expect(roll).to.be.within(1, 8);
      });

      it("statusy nadawane przez choroby są zarejestrowanymi stanami", function () {
        for (const [key, stages] of Object.entries(DISEASE_EFFECTS)) {
          for (const spec of Object.values(stages)) {
            for (const status of spec.statuses ?? []) {
              expect(CONFIG.DND5E.conditionTypes, `${key} → ${status}`).to.have.property(status);
            }
          }
        }
      });

      it("obrażenia okresowe mają poprawną formułę i znany typ", function () {
        for (const [key, stages] of Object.entries(DISEASE_EFFECTS)) {
          for (const spec of Object.values(stages)) {
            const tick = spec.tick ?? spec.conditional?.tick;
            if (!tick) continue;
            expect(Roll.validate(tick.formula), `${key}: "${tick.formula}"`).to.be.true;
            expect(CONFIG.DND5E.damageTypes, `${key} → ${tick.type}`).to.have.property(tick.type);
          }
        }
      });

      it("klucze umiejętności i Cech w zmianach istnieją w CONFIG", function () {
        for (const [key, stages] of Object.entries(DISEASE_EFFECTS)) {
          const all = Object.values(stages).flatMap(spec => [
            ...(spec.changes ?? []), ...(spec.conditional?.changes ?? [])
          ]);
          for (const change of all) {
            const skill = /^system\.skills\.(\w+)\./.exec(change.key)?.[1];
            if (skill) expect(CONFIG.DND5E.skills, `${key} → skills.${skill}`).to.have.property(skill);
            const ability = /^system\.abilities\.(\w+)\./.exec(change.key)?.[1];
            if (ability) expect(CONFIG.DND5E.abilities, `${key} → abilities.${ability}`).to.have.property(ability);
          }
        }
      });
    });

    /* ---------------------------------------------------------------- */

    describe("Lekarstwa", function () {
      it("każda choroba przewlekła ma lek, który ją leczy", function () {
        for (const key of Object.keys(CHRONIC_DISEASES)) {
          expect(chemiaForDisease(key), `brak leku na ${key}`).to.not.be.empty;
        }
      });

      it("`treats` nie wskazuje na nieistniejącą chorobę", function () {
        for (const [key, def] of Object.entries(CHEMIA)) {
          for (const disease of def.treats ?? []) {
            expect(ALL_DISEASES, `${key} leczy nieistniejące "${disease}"`).to.have.property(disease);
          }
        }
      });

      it("nazwa leku z karty choroby zgadza się z nazwą w tabeli chemii", function () {
        const names = new Set(Object.values(CHEMIA).map(def => def.label ?? def.name));
        for (const [key, entry] of Object.entries(CHRONIC_DISEASES)) {
          expect(names.has(entry.medicine), `${key}: "${entry.medicine}" nie występuje w CHEMIA`).to.be.true;
        }
      });
    });

    /* ---------------------------------------------------------------- */
    /*  Kolor Kobaltu — treść kampanijna, IMPLEMENTATION.md (22)          */
    /* ---------------------------------------------------------------- */

    describe("Treść Koloru Kobaltu", function () {
      const KOBALT_SETTING = "kobaltEnabled";
      let original;

      before(function () { original = game.settings.get(MODULE_ID, KOBALT_SETTING); });
      after(async function () { await game.settings.set(MODULE_ID, KOBALT_SETTING, original); });

      it("tabele podręcznikowe zostają nietknięte", function () {
        // k8 musi zostać k8 — dziewiąty wpis zepsułby zarówno kość, jak i zgodność z RAW.
        expect(Object.keys(CHRONIC_DISEASES), "choroby przewlekłe").to.have.lengthOf(8);
        expect(Object.keys(PHOBIAS), "fobie").to.have.lengthOf(8);
        for (const t of [CHRONIC_DISEASES, PHOBIAS]) {
          expect(Object.values(t).map(e => e.roll).sort((a, b) => a - b))
            .to.deep.equal([1, 2, 3, 4, 5, 6, 7, 8]);
        }
      });

      it("wpisy Kobaltu nie mają `roll` — nie losuje się ich", function () {
        for (const e of [...Object.values(KOBALT_DISEASES), ...Object.values(KOBALT_PHOBIAS)]) {
          expect(e).to.not.have.property("roll");
          expect(e.kobalt).to.be.true;
        }
      });

      it("picker pokazuje grupę Kobaltu tylko przy włączonym przełączniku", async function () {
        await game.settings.set(MODULE_ID, KOBALT_SETTING, true);
        const onD = diseaseOptions().filter(g => g.group === "Kolor Kobaltu");
        const onP = phobiaOptions().filter(g => g.group === "Kolor Kobaltu");
        expect(onD, "choroby, Kobalt on").to.have.lengthOf(1);
        expect(onP, "fobie, Kobalt on").to.have.lengthOf(1);

        await game.settings.set(MODULE_ID, KOBALT_SETTING, false);
        expect(diseaseOptions().filter(g => g.group === "Kolor Kobaltu"), "choroby, off").to.be.empty;
        expect(phobiaOptions().filter(g => g.group === "Kolor Kobaltu"), "fobie, off").to.be.empty;
      });

      it("karta, która już ma treść Kobaltu, nie traci jej po wyłączeniu przełącznika", async function () {
        // Przełącznik decyduje, co da się WYBRAĆ — nie kasuje tego, co postać już ma.
        await game.settings.set(MODULE_ID, KOBALT_SETTING, false);
        expect(getDisease("schizofreniaParanoidalna"), "choroba").to.be.an("object");
        expect(getPhobia("mizoofobia"), "fobia").to.be.an("object");
      });

      it("Schizofrenia paranoidalna ma efekty, więc przepięcie z Paranoi nic nie zabiera", function () {
        expect(DISEASE_EFFECTS).to.have.property("schizofreniaParanoidalna");
        expect(DISEASE_EFFECTS.schizofreniaParanoidalna)
          .to.deep.equal(DISEASE_EFFECTS.paranoja);
      });

      it("tabelka Kobaltu pokrywa cały zakres k20 bez dziur i zakładek", function () {
        const t = KOBALT_DISEASES.schizofreniaParanoidalna.kobaltTable;
        const covered = new Set();
        for (const r of t.results) {
          for (let i = r.range[0]; i <= r.range[1]; i++) {
            expect(covered.has(i), `wynik ${i} opisany dwa razy`).to.be.false;
            covered.add(i);
          }
        }
        expect(covered.size, "1–20 bez dziur").to.equal(20);
      });

      it("Mizoofobia ma własne ST, a reszta fobii bierze domyślne", function () {
        expect(phobiaSaveDc({ key: "mizoofobia" })).to.equal(16);
        expect(phobiaSaveDc({ key: "akrofobia" })).to.equal(PHOBIA_SAVE.dc);
        expect(phobiaSaveDc({ key: null }), "fobia własna").to.equal(PHOBIA_SAVE.dc);
      });
    });

    // Profil noe-m9-r08 (dev/icons/health-pass/finish-approval.json): panel, pasek Stan, krok 7 i efekty choroby
    // pokazują wykończoną tabliczkę; biały master zostaje źródłem, własna grafika i wyłączenie efektu — nietknięte.
    describe("Ikony: tabliczki Chorób i Fobii (noe-m9-r08)", function () {
      after(scratchCleanup);
      const PREFIX = "modules/neuroshima-2026-overrides/";

      it("każda Choroba i Fobia ma wykończoną tabliczkę, która się wczytuje; biały master zostaje źródłem", async function () {
        this.timeout(20000);
        const braki = [];
        for (const [rodzaj, ikony, folder] of [["choroba", DISEASE_ICONS, "disease"], ["fobia", PHOBIA_ICONS, "phobia"]]) {
          for (const [key, white] of Object.entries(ikony)) {
            const src = getHealthIcon(rodzaj, key);
            if (whiteHealthIcon(rodzaj, key) !== white) braki.push(`${key}: biały master`);
            if (!src?.startsWith(`${PREFIX}icons/finished/${folder}/`)) { braki.push(`${key}: ${src}`); continue; }
            const res = await fetch(src, { method: "HEAD" });
            if (!res.ok) braki.push(`${key}: ${res.status}`);
          }
        }
        expect(Object.keys(DISEASE_ICONS).length + Object.keys(PHOBIA_ICONS).length, "13 Chorób i 9 Fobii").to.equal(22);
        expect(braki, braki.join("; ")).to.have.length(0);
        expect(getHealthIcon("fobia", "nieznana"), "własny wpis — bez ikony").to.equal(null);
        expect(healthGlyph("fobia", "klaustrofobia"), "glif w panelu i kroku 7").to.contain("icons/finished/phobia/klaustrofobia.webp");
      });

      it("efekt choroby: nowy dostaje tabliczkę; dawny biały master — tabliczkę bez ruszania wyłączenia; własna grafika zostaje", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} tabliczki chorób` });
        const efekt = () => pc.effects.find(e => e.getFlag(MODULE_ID, "diseaseEffect"));
        await addDisease(pc, "syndromThurmana"); // stopień 0 ma zmiany — efekt powstaje (Hemofilia: tylko krwawienie)
        await waitFor(() => efekt(), { label: "efekt choroby" }); // synchronizuje hook zapisu flagi
        const plate = `${PREFIX}icons/finished/disease/syndrom-thurmana.webp`;
        expect(efekt().img, "nowy efekt").to.equal(plate);
        expect(isManagedDiseaseIcon(plate), "tabliczka jest grafiką modułu").to.equal(true);
        // Dawny efekt z białym masterem, wyłączony ręcznie: odświeżenie zmienia tylko obraz.
        await efekt().update({ img: `${PREFIX}icons/choroby/syndrom-thurmana.svg`, disabled: true });
        await syncDiseaseEffects(pc);
        await waitFor(() => efekt()?.img === plate, { label: "biały master → tabliczka" });
        expect(efekt().disabled, "ręczne wyłączenie zostaje").to.equal(true);
        // Własna grafika MG nie jest nadpisywana.
        await efekt().update({ img: "icons/svg/skull.svg" });
        await syncDiseaseEffects(pc);
        expect(efekt().img, "własna grafika").to.equal("icons/svg/skull.svg");
      });

      // Usterka zgłoszona 2026-11-29: odświeżenie pisało `disabled: false`, a zmiana stopnia (nowy klucz efektu) tworzyła
      // nowy, włączony efekt — kary, które MG wyłączył ręcznie, wracały po cichu.
      it("ręczne wyłączenie efektu przeżywa odświeżenie i zmianę stopnia; włączony zostaje włączony", async function () {
        this.timeout(20000);
        const pc = await scratchActor({ name: `${SCRATCH_PREFIX} wyłączony efekt choroby` });
        const efekty = () => pc.effects.filter(e => e.getFlag(MODULE_ID, "diseaseEffect") && !e.getFlag(MODULE_ID, "diseaseEffect").conditional);
        const naStopniu = s => efekty().length === 1 && efekty()[0].getFlag(MODULE_ID, "diseaseEffect").key.endsWith(`:${s}`);
        const stopien = s => pc.setFlag(MODULE_ID, "choroby", getChoroby(pc).map(e => ({ ...e, stage: s })));
        await addDisease(pc, "niewydolnoscKrazenia");
        await waitFor(() => naStopniu(0), { label: "efekt stopnia 0" });
        await stopien(1);
        await waitFor(() => naStopniu(1), { label: "stopień 1" });
        expect(efekty()[0].disabled, "kontrola: włączony zostaje włączony").to.equal(false);
        await efekty()[0].update({ disabled: true });
        await pc.setFlag(MODULE_ID, "choroby", getChoroby(pc).map(e => ({ ...e, name: `${e.name} (zmieniona)` })));
        await waitFor(() => efekty()[0]?.name.includes("(zmieniona)"), { label: "efekt odświeżony" });
        expect(efekty()[0].disabled, "odświeżenie tego samego stopnia").to.equal(true);
        await stopien(2);
        await waitFor(() => naStopniu(2), { label: "stopień 2" });
        expect(efekty()[0].disabled, "zmiana stopnia").to.equal(true);
      });
    });
  }, { displayName: "Neuroshima: Choroby — drabina stopni" });
}
