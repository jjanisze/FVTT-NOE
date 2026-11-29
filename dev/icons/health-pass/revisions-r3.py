"""Two anatomical redraws of the remaining short-temper head; preserve all approvals."""
import argparse
import sys
from PIL import Image, ImageOps
from prepare import ROOT, HERE, REVIEW, read, write, sha

NUMBERS = [170, 171]
REQUESTS = [
    "Natural adult human HEAD IN TRUE SIDE PROFILE facing right, bald rounded skull, a realistic forehead slope, brow ridge, correctly set single eye, proportional projecting nose, upper lip, lower lip, chin, jaw angle, visible ear at eye-to-nose height and complete neck. "
    "Make the expression unmistakably IRRITABLE AND MEAN through a heavy lowered brow, narrow naturally positioned eye, tense cheek and compressed downturned CLOSED lips. "
    "Use a few substantial BLACK anatomical cuts: eye and brow region, ear bowl, nostril, closed lip crease and one jaw/cheek plane. The facial features belong to the head rather than floating on a circle. "
    "Keep ONE short curved lit FUSE at the crown with a compact three-stroke spark, signifying a short temper. The skull is a HUMAN SKULL shape, not a spherical ball with an attached nose. No exaggerated hooked nose, tiny receding chin or cartoon proportions.",
    "Natural adult human HEAD IN THREE-QUARTER VIEW, turned slightly right, intact bald rounded cranium and complete short neck. "
    "Use believable adult craniofacial proportions: both eyes at one level with the far eye properly foreshortened, natural nose bridge and tip, two small nostrils, closed lips clearly below the nose, substantial chin, coherent cheekbones and jaw, and one visible correctly placed ear. "
    "Convey SHORT TEMPER with lowered inward-sloping brows, focused eyes, tense cheek planes and firmly compressed CLOSED lips. Black shapes describe eye sockets and brow tension, ear interior, under-nose plane, lip crease and one restrained cheek/jaw cut. "
    "Keep ONE short lit FUSE with a compact three-stroke spark emerging from the upper left crown. Use a natural head shape rather than a round bomb ball; no caricature, grin, oversized muscles, heroic portrait styling or tiny wrinkle networks."
]


def prepare():
    manifest = read(REVIEW / "manifest.json")
    feedback = read(REVIEW / "feedback.json")["items"]
    card = next(c for c in manifest["items"] if c["id"] == "health-20261129-szalenstwo-bostonskie")
    saved = feedback[card["id"]]
    assert card.get("status") != "resolved" and saved["decision"] in {"pending", "revise"} and saved["notes"].strip()
    assert len([c for c in manifest["items"] if c["id"].startswith("health-20261129-") and c.get("status") != "resolved"]) == 1
    selected = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
    source = REVIEW / selected["src"]
    assert sha(source) == selected["sha256"]
    jobs = []
    for option, number in enumerate(NUMBERS):
        directory = REVIEW / f"candidates/batch-{number}"
        assert not directory.exists()
        (directory / "raw").mkdir(parents=True)
        canvas = Image.new("RGB", (1536, 1536), "black")
        with Image.open(source) as image:
            rgba = image.convert("RGBA")
            rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (308, 308), Image.Resampling.LANCZOS)
            canvas.paste(rgba, ((512 - rgba.width) // 2, (512 - rgba.height) // 2), rgba)
        canvas.save(directory / "raw/selected-reference.png")
        prompt = (
            "Use case: anatomical icon redesign. The reference is a REJECTED earlier short-temper glyph in the TOP LEFT cell. "
            "It supplies ONLY the human-head-with-short-lit-fuse concept, white/black format and cell placement. REDRAW its anatomy and expression from scratch; do NOT trace the cartoon circle or facial proportions. "
            "Make a serious utilitarian post-apocalyptic game glyph with convincing human structure and restrained stencil detail. "
            "OUTPUT ONE SQUARE 3x3 atlas, NINE EQUAL INVISIBLE CELLS. ONLY CELL 1 TOP LEFT contains the one complete head-and-neck glyph. "
            "CELLS 2 THROUGH 9 stay completely EMPTY BLACK. Keep at least 20 percent clear black padding around every side of the complete subject, including fuse and neck. "
            "Pure solid WHITE #FFFFFF on pure solid BLACK #000000. Broad intentional negative-space cuts, clean connected silhouettes. "
            "No shading, gray, gradients, texture, crosshatching, fine hair, speckles, text, labels, borders or grid. No open mouth, teeth, gore, injury, weapon or extra body parts. "
            "The anatomy should remain recognisable at 16/24/32 px, with a clear angry expression at 32/64 px. More anatomical care, not a cute cartoon and not a photorealistic tonal portrait.\n"
            + REQUESTS[option]
        )
        subject = dict(key="szalenstwo-bostonskie", name=card["name"], cell=1, itemId=card["id"], target=card["target"],
            prospectiveTargets=card["prospectiveTargets"], deliveryTargets=[], request=REQUESTS[option],
            revisionOf=dict(feedback=saved, candidateId=saved["candidateId"], selectedSource=selected["src"], sourceSha256=sha(source)))
        write(directory / "batch.json", dict(batch=number, date="2026-11-29", variant="AB"[option], purpose="Final short-temper anatomy redraw",
            partialAtlas=True, emptyCells=list(range(2, 10)), subjects=[subject]))
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, atlas=prompt,
            reference="raw/selected-reference.png", referenceRoles=["Rejected concept and layout; replace anatomy and expression"], targetedCorrections=[]))
        jobs.append(dict(batch=number, prompt=prompt, references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE / "revision-feedback-before-r3.json", {card["id"]: saved})
    write(HERE / "revision-jobs-r3.json", jobs)
    print("Prepared Batches 170-171: profile and three-quarter anatomical redraws; original pending note preserved")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--register", action="store_true")
    if p.parse_args().register:
        sys.path.insert(0, str(ROOT / "dev/icons/kit-pass"))
        import revisions as merger
        merger.HERE = HERE
        merger.register(NUMBERS, 1, "-r3", date="2026-11-29", title="Choroby i Fobie · ostatnia poprawka · 21 grafik dostarczonych")
    else:
        prepare()
