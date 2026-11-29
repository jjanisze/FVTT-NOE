"""Emphasize the selected fox's bulging mutant cranium, preserving its long ears."""
import argparse
from PIL import Image, ImageOps
from revisions import ROOT, HERE, REVIEW, read, write, sha, register

NUMBERS = [154, 155]
REQUESTS = [
    "Make the FOX'S BARE CRANIUM unmistakably MUTATED AND BULGING. Enlarge ONLY the forehead and upper cranial vault: a HIGH CONVEX BALD DOME protrudes strongly upward BETWEEN the long ears, about 1.4 times the selected forehead height and 1.25 times its width, rounded swollen temples bulging behind the brows. Preserve THREE broad curved black skin-fold grooves following the larger dome. The eyes, brows, muzzle, nose and cheek markings stay the same size and shape and now sit visibly LOW beneath the enlarged cranium. Keep BOTH selected long pointed ears, their outward angle, widths, black inner cutouts and natural attachment; move their roots outward only as much as the swollen skull needs. A brainy mutated FOX, not a rabbit, cat, human or cartoon mascot. Skin remains closed and intact: no exposed brain, wound or gore.",
    "Push the FOX'S MUTANT CRANIUM further: ONE prominently SWOLLEN ROUNDED CRANIAL VAULT, with a tall broad bald forehead and TWO gently bulging upper-temple contours. Forehead height about 1.6 times the selected source, large convex dome projects above the brow and ear-root line, THREE broad curved black skin-fold cuts follow the distended skin. Make the oversized braincase the dominant head mass while retaining EXACTLY the selected fox eyes, brows, nose, narrow muzzle, cheek markings and their relative facial arrangement. Keep the selected LONG pointed fox ears, outward angles and inner-ear shapes; attach them naturally beside the expanded dome. Broad simple closed-skin mutation, no exposed brain, thin veins, texture, injury, gore, antlers, extra ears or cutesy caricature."
]


def prepare():
    manifest = read(REVIEW / "manifest.json")
    feedback = read(REVIEW / "feedback.json")["items"]
    card = next(c for c in manifest["items"] if c["id"] == "kit-20261127-inteligencja")
    saved = feedback[card["id"]]
    assert saved["decision"] == "revise" and saved["candidateId"] == "batch150-inteligencja"
    selected = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
    source = REVIEW / selected["src"]
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in NUMBERS)
    jobs = []
    for option, number in enumerate(NUMBERS):
        directory = REVIEW / f"candidates/batch-{number}"
        (directory / "raw").mkdir(parents=True)
        reference = Image.new("RGB", (1536, 1536), "black")
        with Image.open(source) as original:
            rgba = original.convert("RGBA")
            rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (380, 380), Image.Resampling.LANCZOS)
            reference.paste(rgba, ((512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
        reference.save(directory / "raw/selected-reference.png")
        subject = dict(key="inteligencja", name=card["name"], target=card["target"], itemId=card["id"], cell=1,
            request=REQUESTS[option], deliveryTargets=[], prospectiveTargets=card["prospectiveTargets"],
            revisionOf=dict(feedback=saved, candidateId=saved["candidateId"], selectedSource=selected["src"], sourceSha256=sha(source)))
        prompt = (
            "Use case: precise-object-edit. EDIT the exact selected WHITE mutant FOX glyph in reference cell 1. "
            "The GM asks for a more protruding, bulging mutated cranium. Change ONLY the skull/forehead mass and the grooves following it; retain the long fox ears and selected face. "
            "ONE SQUARE 3x3 atlas of NINE EQUAL INVISIBLE cells, same layout as the square reference. ONLY CELL 1 at TOP LEFT contains the revised fox. "
            "Pure solid WHITE #FFFFFF on perfectly clean BLACK #000000, very broad simple cuts legible at 24 and 16 pixels. "
            "Keep the complete enlarged head and long ears safely INSIDE cell 1, with at least 18 percent black margin on ALL four sides, no clipping or cell crossing. "
            "No gray, gradient, shading, hatching, texture, tiny lines, labels, borders, text or visible grid.\nCELL 1: "
            + REQUESTS[option] + "\nCELLS 2 THROUGH 9 MUST REMAIN COMPLETELY EMPTY BLACK. No duplicates or filler."
        )
        write(directory / "batch.json", dict(batch=number, date="2026-11-29", purpose="Fox bulging mutant cranium revision",
            variant="AB"[option], subjects=[subject], partialAtlas=True, emptyCells=[2, 3, 4, 5, 6, 7, 8, 9]))
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None,
            reference="raw/selected-reference.png", referenceRoles=["Exact selected long-eared fox; enlarge mutant cranium only"],
            atlas=prompt, targetedCorrections=[]))
        jobs.append(dict(batch=number, prompt=prompt, references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE / "revision-jobs-r6.json", jobs)
    write(HERE / "revision-feedback-before-r6.json", {card["id"]: saved})
    print("Prepared Batches 154-155: two bulging-cranium edits of the selected long-eared fox")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register", action="store_true")
    args = parser.parse_args()
    register(NUMBERS, 1, "-r6", date="2026-11-29",
             title="Inteligencja · dwie poprawki czaszki · 5 grafik domyślnych dostarczonych") if args.register else prepare()
