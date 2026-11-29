"""One targeted diagonal-fracture correction for revision B; keep the original atlas."""
import argparse
import shutil
from PIL import Image, ImageOps
from prepare import ROOT, HERE, REVIEW, read, write, sha

NUMBER = 169
PROMPT = (
    "Use case: precise-object-edit. Reference is a square 3x3 atlas containing ONE white long-bone glyph in the TOP LEFT cell. "
    "Make a second restrained variation of this SAME COMPLETE BONE. Preserve its diagonal pose, balanced double-lobed rounded ends and narrow white shaft. "
    "Keep the fracture SHORT and ACROSS the shaft at its midpoint, like the reference: a single oblique black separation running from ONE SIDE EDGE TO THE OTHER SIDE EDGE, "
    "roughly perpendicular to the bone's long axis. Give that short crossing fracture ONE small angular jog. The fracture must occupy only the central quarter of the shaft length. "
    "Both bone ends are solid white, no holes or dots anywhere. No longitudinal central slit, no lengthwise zigzag, no extra fissures, debris, detached fragments, blood, texture or shadows. "
    "Output ONE SQUARE 3x3 atlas with NINE EQUAL INVISIBLE CELLS. ONLY TOP LEFT CELL contains this one complete bone centred with at least 20 percent black padding on all four sides. "
    "The other EIGHT CELLS are completely empty black. Pure solid WHITE #FFFFFF shapes on clean BLACK #000000, broad sparse black cuts legible at 16/24/32 px. "
    "No text, labels, grid, frame, gray, gradients, fine detail or extra subjects."
)


def prepare():
    directory = REVIEW / f"candidates/batch-{NUMBER}"
    assert not directory.exists()
    (directory / "raw").mkdir(parents=True)
    source = REVIEW / "candidates/batch-167/osteoporoza.png"
    canvas = Image.new("RGB", (1536, 1536), "black")
    with Image.open(source) as image:
        rgba = image.convert("RGBA")
        rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (308, 308), Image.Resampling.LANCZOS)
        canvas.paste(rgba, ((512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
    canvas.save(directory / "raw/selected-reference.png")
    write(directory / "batch.json", dict(batch=NUMBER, date="2026-11-29", purpose="Short crossing bone-fracture correction", variant="correction",
        partialAtlas=True, emptyCells=list(range(2, 10)), subjects=[dict(key="osteoporoza", name="Osteoporoza · korekta ukośnego pęknięcia", cell=1,
        deliveryTargets=[], request=PROMPT, parentBatch=168, originalSource=source.relative_to(ROOT).as_posix(), originalSha256=sha(source))]))
    write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, atlas=PROMPT, reference="raw/selected-reference.png", targetedCorrections=[]))
    write(HERE / "bone-correction-169.json", dict(batch=NUMBER, prompt=PROMPT, reference=f"dev/icons/review/candidates/batch-{NUMBER}/raw/selected-reference.png", parent=168))
    print("Prepared Batch 169: one short crossing fracture")


def apply():
    directory = REVIEW / f"candidates/batch-{NUMBER}"
    assert read(directory / "validated.json")["validatedMasks"] == 1
    source = directory / "osteoporoza.png"
    target = REVIEW / "candidates/batch-168"
    shutil.copyfile(source, target / "raw/standalone-osteoporoza.png")
    shutil.copyfile(directory / "raw/selected-reference.png", target / "raw/bone-correction-reference.png")
    prompts = read(target / "prompts.json")
    assert not prompts["targetedCorrections"]
    prompts["targetedCorrections"] = [dict(key="osteoporoza", output="raw/standalone-osteoporoza.png", reference="raw/bone-correction-reference.png",
        prompt=PROMPT, correctionBatch=NUMBER, correctionSource=source.relative_to(ROOT).as_posix(), sha256=sha(source))]
    write(target / "prompts.json", prompts)
    write(directory / "generation-status.json", dict(tool="OpenAI built-in image_gen", result="success", validatedMasks=1,
        rawSha256=sha(directory / f"raw/batch-{NUMBER}-atlas-a.png"), parentBatch=168, replacesLengthwiseFracture=True))
    print("Staged Batch 169 bone in Batch 168; re-run its normalizer")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--apply", action="store_true")
    apply() if p.parse_args().apply else prepare()
