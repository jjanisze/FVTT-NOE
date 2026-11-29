"""Correct all three spider anatomies through one targeted image edit atlas."""
import argparse
import json
import shutil
from pathlib import Path
from PIL import Image, ImageOps
from prepare import ROOT, HERE, REVIEW, read, write, sha

NUMBER = 164
PARENTS = [160, 161, 162]
PROMPT = (
    "Use case: precise-object-edit. Reference contains THREE EXACT selected WHITE icon designs in the TOP ROW of a square 3x3 atlas. "
    "Correct ONLY THE SPIDER ANATOMY in each of those three icons; preserve all other subjects, head/hand shapes, composition and broad stencil style. "
    "Each spider MUST have EXACTLY EIGHT LEGS: FOUR separately visible complete jointed legs on its LEFT and FOUR separately visible complete jointed legs on its RIGHT. "
    "Use a top-down spider silhouette with ONE small front body section and ONE larger abdomen, no antennae. "
    "On EACH side show leg 1 angled up/out, leg 2 angled slightly up/out, leg 3 angled slightly down/out, leg 4 angled down/out. "
    "Eight distinct leg tips, large BLACK gaps between all four legs on each side. Each leg is thick and has one broad elbow joint. "
    "Do NOT produce an insect with six legs or three legs per side. Count FOUR LEFT AND FOUR RIGHT. No extra legs, tiny joints, hairs or eyes. "
    "CELL 1 top left: isolated spider with TWO short broad alarm strokes above it, preserve other design. "
    "CELL 2 top centre: preserve complete recoiling adult HAND at LEFT and corrected EIGHT-LEGGED spider at RIGHT. "
    "CELL 3 top right: preserve exact adult HEAD PROFILE at LEFT, corrected EIGHT-LEGGED spider at RIGHT hanging on ONE stout vertical thread. "
    "Keep all complete objects inside their own cells with at least 20 percent black margins on all four sides. "
    "ONE SQUARE 3x3 atlas, equal invisible cells; CELLS 4 THROUGH 9 COMPLETELY EMPTY BLACK. "
    "PURE SOLID WHITE #FFFFFF on perfectly clean BLACK #000000, broad sparse negative-space cuts legible at 16/24/32 px. "
    "No letters, text, numbers, grid, labels, frame, shading, gray, gradients, hatching, speckles, thin lines, cute or cartoon styling."
)
PROMPT = read(HERE / "spider-retry.json")["prompt"]


def prepare():
    directory = REVIEW / f"candidates/batch-{NUMBER}"
    assert not directory.exists()
    (directory / "raw").mkdir(parents=True)
    reference = Image.new("RGB", (1536, 1536), "black")
    subjects = []
    for index, parent in enumerate(PARENTS):
        source = REVIEW / f"candidates/batch-{parent}/arachnofobia.png"
        with Image.open(source) as original:
            rgba = original.convert("RGBA")
            rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (308, 308), Image.Resampling.LANCZOS)
            reference.paste(rgba, (index * 512 + (512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
        subjects.append(dict(key=f"arachnofobia-{'abc'[index]}", name="Arachnofobia · korekta anatomii",
            cell=index + 1, deliveryTargets=[], request=PROMPT, parentBatch=parent,
            originalSource=source.relative_to(ROOT).as_posix(), originalSha256=sha(source)))
    reference.save(directory / "raw/selected-reference.png")
    write(directory / "batch.json", dict(batch=NUMBER, date="2026-11-29", purpose="Spider eight-leg correction",
        variant="correction", partialAtlas=True, emptyCells=[4, 5, 6, 7, 8, 9], subjects=subjects))
    write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None,
        reference="raw/selected-reference.png", referenceRoles=["Comparison only: previous A/B/C; retry used no image references"], imageReferencesSupplied=False,
        atlas=PROMPT, targetedCorrections=[]))
    write(HERE / "spider-correction-164.json", dict(batch=NUMBER, prompt=PROMPT,
        reference=f"dev/icons/review/candidates/batch-{NUMBER}/raw/selected-reference.png", parents=PARENTS))
    print("Prepared Batch 164: eight-legged tarantula variants")


def apply():
    directory = REVIEW / f"candidates/batch-{NUMBER}"
    checked = read(directory / "validated.json")
    assert checked["validatedMasks"] == 3
    for index, parent in enumerate(PARENTS):
        target = REVIEW / f"candidates/batch-{parent}"
        source = directory / f"arachnofobia-{'abc'[index]}.png"
        shutil.copyfile(source, target / "raw/standalone-arachnofobia.png")
        shutil.copyfile(directory / "raw/selected-reference.png", target / "raw/spider-correction-reference.png")
        prompts = read(target / "prompts.json")
        prompts["targetedCorrections"] = [dict(key="arachnofobia", output="raw/standalone-arachnofobia.png",
            reference="raw/spider-correction-reference.png", prompt=PROMPT + f" Use corrected cell {index + 1}.",
            correctionBatch=NUMBER, correctionSource=source.relative_to(ROOT).as_posix(), sha256=sha(source))]
        write(target / "prompts.json", prompts)
    write(directory / "generation-status.json", dict(tool="OpenAI built-in image_gen", result="success",
        validatedMasks=3, rawSha256=sha(directory / f"raw/batch-{NUMBER}-atlas-a.png"), replacesOriginalSpiderAnatomy=True))
    print("Staged corrected spiders in Batches 160-162; re-run their normalizer")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--apply", action="store_true")
    args = p.parse_args()
    apply() if args.apply else prepare()
