"""Freeze 38 missing glyph subjects as two variants in the existing atlas pipeline."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
DATE = "2026-11-27"
BATCHES = list(range(129, 139))


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def write(file, value):
    file.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def prepare():
    subjects = json.loads((HERE / "subjects.json").read_text(encoding="utf-8"))
    assert len(subjects) == 38 and len({s[0] for s in subjects}) == 38
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in BATCHES), "Batch already allocated"
    refs = ["icons/items/loot/manierka.png", "icons/items/loot/menazka.png", "icons/items/loot/kompas.png"]
    canvas = Image.new("RGB", (768, 256), "black")
    for index, name in enumerate(refs):
        with Image.open(ROOT / name) as original:
            mask = original.convert("RGBA").getchannel("A")
            mask = ImageOps.contain(mask.crop(mask.getbbox()), (208, 208), Image.Resampling.LANCZOS)
            glyph = Image.new("RGBA", mask.size, "white")
            glyph.putalpha(mask)
            canvas.paste(glyph, (index * 256 + (256 - glyph.width) // 2, (256 - glyph.height) // 2), glyph)
    groups = [subjects[:9], subjects[9:18], subjects[18:27], subjects[27:31], subjects[31:]]
    jobs = []
    for group_index, group in enumerate(groups):
        for variant_index, variant in enumerate(["A", "B"]):
            number = 129 + group_index * 2 + variant_index
            directory = REVIEW / f"candidates/batch-{number}"
            (directory / "raw").mkdir(parents=True)
            canvas.save(directory / "raw/style-reference.png")
            frozen = []
            for cell, (key, name, a, b) in enumerate(group, 1):
                folder = "icons/cechy" if key in [s[0] for s in subjects[31:37]] else "icons/armor" if key == "pancerz-lekki" else "icons/items/loot"
                target = f"{folder}/{key}.svg"
                assert not (ROOT / target).exists(), f"Requested target already exists: {target}"
                frozen.append(dict(key=key, name=name, target=target, request=[a, b][variant_index], cell=cell,
                    itemId=f"kit-20261127-{key}", deliveryTargets=[],
                    prospectiveTargets=[target, target[:-4] + ".webp"],
                    context="Confirmed open request in MISSING.md, 2026-11-27; review both variants at inventory sizes before delivery."))
            batch = dict(batch=number, date=DATE, purpose="Missing backpack, ability and light-armour glyphs", variant=variant, subjects=frozen)
            if len(group) < 9:
                batch.update(partialAtlas=True, emptyCells=list(range(len(group) + 1, 10)))
            prompt = (
                "Use case: stylized-concept. Asset type: WHITE inventory glyph atlas for a serious utilitarian post-apocalyptic tabletop game.\n"
                "Create ONE SQUARE 3-by-3 atlas, with NINE EQUAL invisible square cells in exact row-major order. "
                "Each active cell contains ONLY its requested complete object or gesture, centred in that cell with at least 18 percent BLACK padding on every side. "
                "Perfectly clean solid BLACK background. Pure solid WHITE silhouettes, with a handful of broad BLACK negative-space cuts. "
                "Match the attached shipped loot icons for STYLE and SIMPLICITY ONLY; do not reproduce their subjects or three-cell layout. "
                "These will be tiny 24 and 16 pixel inventory glyphs: bold mass, broad gaps, very few details. "
                "No gradients, shading, gray, colour, outline-only drawing, distressed texture, noise, dithering, detached flecks, thin lines, visible grid, frames, text, numbers, logos or labels. "
                "Sober physical objects and natural neutral adult gestures; no animals, heraldry, fantasy, oversized generic cogs, cartoon symbols or decorative motifs.\n"
                + "\n".join(f"CELL {s['cell']} (row {(s['cell']-1)//3+1}, column {(s['cell']-1)%3+1}): {s['request']}" for s in frozen)
                + ("\nCELLS " + ", ".join(map(str, batch["emptyCells"])) + " MUST BE COMPLETELY EMPTY BLACK. No filler or repeated icons." if len(group) < 9 else "")
                + "\nAll glyphs must remain inside their own invisible cell. Keep consistent solid visual weight, generous empty margins and recognizable silhouettes."
            )
            write(directory / "batch.json", batch)
            write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, date=DATE,
                reference="raw/style-reference.png", referenceRoles=["Style only: existing manierka, menazka and kompas loot glyphs"],
                atlas=prompt, targetedCorrections=[]))
            write(directory / "style-reference.json", dict(sources=[dict(source=name, sha256=sha(ROOT / name)) for name in refs]))
            jobs.append(dict(batch=number, variant=variant, count=len(group), prompt=prompt,
                reference=directory.relative_to(ROOT).as_posix() + "/raw/style-reference.png"))
    production = {}
    for folder in ["icons", "scripts", "packs"]:
        for file in (ROOT / folder).rglob("*"):
            if file.is_file() and file.name != "LOCK":
                production[file.relative_to(ROOT).as_posix()] = sha(file)
    write(HERE / "production-before.json.bak", production)
    shutil.copyfile(REVIEW / "manifest.json", HERE / "manifest-before.json.bak")
    shutil.copyfile(REVIEW / "feedback.json", HERE / "feedback-before.json.bak")
    write(HERE / "jobs.json", jobs)
    missing = ROOT / "dev/icons/MISSING.md"
    text = missing.read_text(encoding="utf-8")
    assert "**Next batch number: 129**" in text
    text = text.replace("**Next batch number: 129**", "**Next batch number: 139**", 1)
    text = text.replace("(M9 delivered 124, 127 and deterministic cleanup 128; attempted 125–126 remain reserved).",
        "(129–138 reserved for two variants of all 38 open subjects; [generation and review](kit-pass/README.md)).")
    missing.write_text(text, encoding="utf-8")
    print(json.dumps(dict(batches=BATCHES, subjects=38, candidates=76)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jobs", action="store_true")
    args = parser.parse_args()
    print((HERE / "jobs.json").read_text(encoding="utf-8")) if args.jobs else prepare()
