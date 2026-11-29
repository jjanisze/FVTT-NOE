"""Two precise edits each for the remaining fuse-head, bone and mutant face."""
import argparse
import shutil
import sys
from PIL import Image, ImageOps
from prepare import ROOT, HERE, REVIEW, read, write, sha

NUMBERS = [167, 168]
REQUESTS = {
    "szalenstwo-bostonskie": [
        "Preserve the selected ROUND BOMB-SHAPED HUMAN HEAD profile, nose, chin, neck and SHORT LIT FUSE with its spark. Add ONLY a clearly MEAN, SHORT-TEMPERED EXPRESSION: ONE narrow BLACK EYE under ONE heavy downward-angled BLACK BROW, and ONE short downturned CLOSED MOUTH on the lower face. All three marks broad enough for 16 pixels. The profile still has only one visible eye. No grin, teeth, open mouth, beard, hair, extra face, weapon, injury or thin wrinkles.",
        "Keep the selected round human fuse-head silhouette and lit fuse EXACTLY. Add an IRRITABLE SCOWL using ONE stout sharply tilted EYEBROW above ONE small narrow BLACK EYE, and ONE short BLACK CLOSED-LIP FROWN low on the face. Face looks mean and impatient, symbolic short temper, not a smile. Exactly three broad facial marks, no teeth, tongue, second eye, beard, extra head, flame cloud or fine details."
    ],
    "osteoporoza": [
        "Preserve the selected complete recognisable DIAGONAL LONG BONE with equal broad double-lobed rounded ends and a narrow shaft. REMOVE ALL THREE ROUND DOT/HOLE CUTOUTS and fill them solid WHITE. Replace the lengthwise crack with ONE broad short DIAGONAL FRACTURE CROSSING THE MIDDLE OF THE SHAFT obliquely at about 45 degrees to its long axis. No central longitudinal slit, no dots or holes, no detached fragments, no extra lobes, no wound or texture.",
        "Keep the selected complete long BONE, both broad symmetrical double-lobed ends, narrow shaft and diagonal pose. Fill EVERY former circular hole solid WHITE: absolutely NO DOTS OR HOLES remain. Put ONE clean broad DIAGONAL ZIGZAG CRACK ACROSS the central shaft at an oblique angle, never running lengthwise. Plain balanced medical bone symbol, no central vertical slit, disconnected pieces, extra shapes, blood or fine cracks."
    ],
    "mutkofobia": [
        "Preserve the selected bulging mutant cranium, THREE eyes with WHITE PUPILS, TWO broad black forehead veins, ear, neck and profile. RESTORE the recognisable projecting NOSE from supporting Image 2: a short natural nose protrudes from the face contour BELOW the eyes, with one broad black under-nose cut. MOVE the small CLOSED MOUTH DOWN, clearly below the nose and above the chin. Nose and mouth must be two separate features with a visible white skin gap. Keep the mouth short and restrained, no teeth, grin, extra eyes, tiny veins, injury or changes to the dome.",
        "Keep the selected three-pupilled mutant face, enlarged bald dome and two broad Y-shaped veins. Restore the ORIGINAL NOSE from Image 2 as a clear small protruding profile shape and one simple black nostril/under-nose cut BELOW the three eyes. Place the CLOSED MOUTH noticeably LOWER on the lower face, leaving ample white space between nose and mouth and a small chin below. Preserve all other proportions, eye positions, pupils, veins and ear. No open mouth, teeth, smile, fine wrinkles or extra features."
    ]
}


def prepare():
    manifest = read(REVIEW / "manifest.json")
    feedback = read(REVIEW / "feedback.json")["items"]
    cards = [c for c in manifest["items"] if c["id"].startswith("health-20261129-") and c.get("status") != "resolved"
             and feedback.get(c["id"], {}).get("decision") == "revise"]
    assert len(cards) == 3
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in NUMBERS)
    nose_source = REVIEW / "candidates/batch-160/mutkofobia.png"
    jobs = []
    for option, number in enumerate(NUMBERS):
        directory = REVIEW / f"candidates/batch-{number}"
        (directory / "raw").mkdir(parents=True)
        reference = Image.new("RGB", (1536, 1536), "black")
        frozen = []
        for cell, card in enumerate(cards, 1):
            saved = feedback[card["id"]]
            selected = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
            source = REVIEW / selected["src"]
            key = source.stem
            assert key in REQUESTS and sha(source) == selected["sha256"]
            with Image.open(source) as image:
                rgba = image.convert("RGBA")
                rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (308, 308), Image.Resampling.LANCZOS)
                reference.paste(rgba, ((cell - 1) * 512 + (512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
            frozen.append(dict(key=key, name=card["name"], cell=cell, itemId=card["id"], target=card["target"],
                prospectiveTargets=card["prospectiveTargets"], deliveryTargets=[], request=REQUESTS[key][option],
                revisionOf=dict(feedback=saved, candidateId=saved["candidateId"], selectedSource=selected["src"], sourceSha256=sha(source))))
        reference.save(directory / "raw/selected-reference.png")
        nose = Image.new("RGB", (512, 512), "black")
        with Image.open(nose_source) as image:
            rgba = image.convert("RGBA")
            rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (380, 380), Image.Resampling.LANCZOS)
            nose.paste(rgba, ((512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
        nose.save(directory / "raw/original-nose-reference.png")
        prompt = (
            "Use case: precise-object-edit. Image 1 is the EXACT THREE SELECTED WHITE GLYPHS in the TOP ROW of a square 3x3 atlas. "
            "Image 2 is a SUPPORTING ORIGINAL MUTANT NOSE reference ONLY for cell 3: copy its nose feature, not the older eyes or forehead. "
            "EDIT only the requested face expression, bone fracture/holes and mutant nose/mouth positions. Preserve everything else. "
            "Output ONE SQUARE 3x3 atlas with NINE EQUAL INVISIBLE CELLS. ONLY CELLS 1, 2 and 3 contain the corresponding edited glyphs; CELLS 4 THROUGH 9 COMPLETELY EMPTY BLACK. "
            "Pure solid WHITE #FFFFFF on clean BLACK #000000, broad sparse negative-space cuts legible at 16/24/32 px. "
            "Every complete subject stays centred in its own cell with at least 20 percent black padding on ALL sides. No cell crossing, clipping or extra filler. "
            "No text, labels, numbers, grid, frame, gradient, gray, shading, tiny texture, speckles, hatching, hair strands, extra eyes, teeth, gore or wounds.\nTOP ROW:\n"
            + "\n".join(f"{s['cell']}. {s['key']}: {s['request']}" for s in frozen)
        )
        write(directory / "batch.json", dict(batch=number, date="2026-11-29", variant="AB"[option],
            purpose="Three remaining GM health icon revisions", partialAtlas=True, emptyCells=[4, 5, 6, 7, 8, 9], subjects=frozen))
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, atlas=prompt,
            reference="raw/selected-reference.png", additionalReferences=["raw/original-nose-reference.png"],
            referenceRoles=["Exact selected targets", "Original mutant nose only; preserve new pupils and veins"],
            supportingSource=dict(path=nose_source.relative_to(ROOT).as_posix(), sha256=sha(nose_source)), targetedCorrections=[]))
        jobs.append(dict(batch=number, prompt=prompt, references=[f"dev/icons/review/candidates/batch-{number}/raw/{name}"
            for name in ["selected-reference.png", "original-nose-reference.png"]]))
    write(HERE / "revision-feedback-before-r2.json", {c["id"]: feedback[c["id"]] for c in cards})
    write(HERE / "revision-jobs-r2.json", jobs)
    print("Prepared six options for three subjects in Batches 167-168")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--register", action="store_true")
    args = p.parse_args()
    if args.register:
        sys.path.insert(0, str(ROOT / "dev/icons/kit-pass"))
        import revisions as merger
        merger.HERE = HERE
        merger.register(NUMBERS, 3, "-r2", date="2026-11-29", title="Choroby i Fobie · 3 poprawki · 19 grafik dostarczonych")
    else:
        prepare()
