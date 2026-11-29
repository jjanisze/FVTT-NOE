"""Prepare 2 disease and 3 phobia options with the established atlas/review tools."""
import argparse
import hashlib
import json
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
DATE = "2026-11-29"
BATCHES = list(range(156, 163))


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def write(file, value):
    file.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def prepare():
    subjects = read(HERE / "subjects.json")
    diseases = [s for s in subjects if s["kind"] == "disease"]
    phobias = [s for s in subjects if s["kind"] == "phobia"]
    assert len(diseases) == 13 and len(phobias) == 9
    assert len({s["key"] for s in subjects}) == 22
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in BATCHES)
    assert all(not (ROOT / f"dev/icons/in/Batch_{n}.png").exists() for n in BATCHES)
    refs = ["icons/defaults/character.webp", "icons/statuses/krwawienie-hemofilia.webp", "icons/items/loot/manierka.png"]
    style = Image.new("RGB", (768, 256), "black")
    for i, file in enumerate(refs):
        with Image.open(ROOT / file) as source:
            alpha = source.convert("RGBA").getchannel("A")
            alpha = ImageOps.contain(alpha.crop(alpha.getbbox()), (204, 204), Image.Resampling.LANCZOS)
            glyph = Image.new("RGBA", alpha.size, "white")
            glyph.putalpha(alpha)
            style.paste(glyph, (i * 256 + (256 - glyph.width) // 2, (256 - glyph.height) // 2), glyph)
    groups = [(diseases[:9], 0), (diseases[:9], 1), (diseases[9:], 0), (diseases[9:], 1),
              (phobias, 0), (phobias, 1), (phobias, 2)]
    jobs = []
    for number, (group, option) in zip(BATCHES, groups):
        directory = REVIEW / f"candidates/batch-{number}"
        (directory / "raw").mkdir(parents=True)
        style.save(directory / "raw/style-reference.png")
        frozen = []
        for cell, subject in enumerate(group, 1):
            folder = "choroby" if subject["kind"] == "disease" else "fobie"
            target = f"icons/{folder}/{subject['key']}.svg"
            assert all(not (ROOT / target).with_suffix(ext).exists() for ext in [".svg", ".webp"])
            concept, request = subject["concepts"][option]
            frozen.append(dict(key=subject["key"], name=subject["name"], cell=cell, target=target,
                catalogKey=subject["catalogKey"], kind=subject["kind"], source=subject["source"],
                itemId=f"health-20261129-{subject['key']}", deliveryTargets=[],
                prospectiveTargets=[target, target.replace(".svg", ".webp")], concept=concept, request=request))
        prompt = (
            "Use case: stylized-concept. Asset type: tiny monochrome HEALTH/FEAR GLYPHS for the fictional post-apocalyptic Neuroshima tabletop game.\n"
            "Create ONE SQUARE 3x3 ATLAS of NINE EQUAL INVISIBLE CELLS in STRICT ROW-MAJOR ORDER. "
            "Pure solid WHITE #FFFFFF silhouettes on perfectly clean solid BLACK #000000, only a few broad black negative-space cuts. "
            "Each complete glyph stays within the middle 60 percent of its cell with at least 20 percent empty black padding on ALL four sides. "
            "Never cross cell boundaries; all heads, limbs, fingers, tails, weapons and objects complete. "
            "Attached three-image strip is STYLE ONLY: match broad sober stencil masses, simple shapes and generous gaps, never its strip layout or existing subjects. "
            "Readability at 16/24/32 pixels matters more than source detail: use robust silhouettes and VERY SPARSE cuts. "
            "Where people are required use ordinary neutral ADULT proportions and restrained or featureless faces; hands have coherent anatomy. "
            "Show fictional conditions and phobia triggers symbolically, without ridicule, clinical stereotypes or portraits of actual patients. "
            "NO text, labels, numbers, logos, grid, frame, watermark, gray, gradients, shading, hatching, dithering, stippling, distress, speckles, tiny texture, hair strands, thin lines, anime, chibi, cute mascots, spiky hair, exaggerated faces or repeated gruff bearded busts. "
            "No gore, exposed organs, open wounds or injury scenes. Black remains entirely empty outside glyphs.\nROW-MAJOR CONTENTS:\n"
            + "\n".join(f"{s['cell']}. {s['key']}: {s['request']}" for s in frozen)
            + "\n" + "\n".join(f"{n}. COMPLETELY EMPTY BLACK; no glyph or filler." for n in range(len(frozen) + 1, 10))
        )
        batch = dict(batch=number, date=DATE, variant="ABC"[option], purpose="Choroby / Fobie review concepts", subjects=frozen)
        if len(frozen) < 9:
            batch.update(partialAtlas=True, emptyCells=list(range(len(frozen) + 1, 10)))
        write(directory / "batch.json", batch)
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, date=DATE,
            reference="raw/style-reference.png", referenceRoles=["Style only: approved traveller, haemophilia status and canteen glyphs"],
            atlas=prompt, targetedCorrections=[]))
        write(directory / "style-reference.json", dict(sources=[dict(source=r, sha256=sha(ROOT / r)) for r in refs]))
        jobs.append(dict(batch=number, variant="ABC"[option], count=len(frozen), prompt=prompt,
            reference=directory.relative_to(ROOT).as_posix() + "/raw/style-reference.png"))
    write(HERE / "jobs.json", jobs)
    print(json.dumps(dict(batches=BATCHES, diseases=13, phobias=9, candidates=53)))


def register():
    before = read(REVIEW / "manifest.json")
    feedback = (REVIEW / "feedback.json").read_bytes()
    old_ids = {c["id"] for c in before["items"]}
    incoming = {}
    for number in BATCHES:
        directory = REVIEW / f"candidates/batch-{number}"
        batch, checked = read(directory / "batch.json"), read(directory / "validated.json")
        assert checked["batch"] == number and checked["validatedMasks"] == len(batch["subjects"])
        atlas = directory / f"raw/batch-{number}-atlas-a.png"
        write(directory / "generation-status.json", dict(tool="OpenAI built-in image_gen", result="success",
            raw=atlas.relative_to(directory).as_posix(), rawSha256=sha(atlas), validatedMasks=len(batch["subjects"])))
        for s in batch["subjects"]:
            key = s["key"]
            assert all(not (ROOT / target).exists() for target in s["prospectiveTargets"])
            assert sha(directory / f"{key}.png") == checked["candidateHashes"][key]
            if key not in incoming:
                incoming[key] = dict(id=s["itemId"], name=s["name"], batch=number, batches=[],
                    tier=("Choroby · dwa warianty A/B" if s["kind"] == "disease" else "Fobie · trzy koncepcje A/B/C") + " · " + s["source"],
                    target=s["target"], prospectiveTargets=s["prospectiveTargets"], deliveryTargets=[],
                    catalogKey=s["catalogKey"], context=f"{s['source']}; panel Choroby/Fobie, krok tworzenia postaci; "
                        + ("znacznik choroby i jej efektów, nie ikona leku." if s["kind"] == "disease" else "lęk przed bodźcem; glif fobii, nie stan Przerażenie."),
                    request="Wybierz koncepcję albo zapisz uwagi. Ocena w 64/32/16 px; integracja po zatwierdzeniu.",
                    current=dict(emptyLabel="Wspólny biohazard; brak osobnej grafiki choroby" if s["kind"] == "disease" else "Wspólny symbol mózgu; brak osobnej grafiki fobii",
                                 note="Obecny panel używa symboli ogólnych i etykiet tekstowych."), candidates=[])
            incoming[key]["batches"].append(number)
            incoming[key]["candidates"].append(dict(id=f"batch{number}-{key}", label=f"{batch['variant']} · {s['concept']}",
                src=f"candidates/batch-{number}/{key}.png", note=s["request"],
                prompt=f"candidates/batch-{number}/prompts.json", sha256=checked["candidateHashes"][key]))
    assert len(incoming) == 22 and sum(len(c["candidates"]) for c in incoming.values()) == 53
    assert not old_ids.intersection(c["id"] for c in incoming.values())
    write(HERE / "manifest-items.json", dict(title="Choroby i Fobie · 22 tematy · 53 kandydatów", updated=DATE, items=list(incoming.values())))
    shutil.copyfile(REVIEW / "manifest.json", HERE / "manifest-before-registration.json.bak")
    subprocess.run(["node", "dev/icons/review/merge_batch_manifest.mjs", "dev/icons/health-pass/manifest-items.json"], cwd=ROOT, check=True)
    after = read(REVIEW / "manifest.json")
    assert all(next(c for c in after["items"] if c["id"] == old["id"]) == old for old in before["items"])
    assert (REVIEW / "feedback.json").read_bytes() == feedback
    write(HERE / "registered.json", dict(date=DATE, batches=BATCHES, subjects=22, candidates=53,
        diseases=13, diseaseVariants=2, phobias=9, phobiaVariants=3, generator="OpenAI built-in image_gen",
        generationCalls=9, correctedCandidates=3, rejectedCorrectionBatches=[163], finalCorrectionBatch=164,
        olderCardsPreserved=len(before["items"]), olderCardsUnchanged=True, feedbackUnchanged=True,
        feedbackSha256=hashlib.sha256(feedback).hexdigest(), installed=0))
    print("Registered 22 new review cards / 53 candidates; older cards and feedback preserved")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register", action="store_true")
    args = parser.parse_args()
    register() if args.register else prepare()
