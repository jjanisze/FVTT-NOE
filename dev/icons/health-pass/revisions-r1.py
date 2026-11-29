"""Two selected-source edits for each of the nine GM revision notes."""
import argparse
import sys
from PIL import Image, ImageOps
from prepare import ROOT, HERE, REVIEW, read, write, sha

NUMBERS = [165, 166]
REQUESTS = {
    "syndrom-draculi": [
        "Keep the selected sun at UPPER LEFT. Turn the HUMAN FACE to the RIGHT, looking DIRECTLY AWAY from the sun: the BACK OF THE HEAD faces LEFT toward the light. Raise ONE coherent hand behind the left/back side of the head to block sunlight. Sun behind skull, nose points RIGHT, shielding palm at LEFT. Preserve plain adult bust and sparse stencil detail; no second hand, vampire or fang.",
        "Sun remains at UPPER LEFT, while the human head turns to a clean RIGHT-FACING PROFILE. The back of the head and raised LEFT-SIDE shielding hand face the sun, the nose points RIGHT away from it. One forearm curves naturally behind the skull, palm toward the light, all complete. Preserve simple ordinary adult proportions and existing plain clothes; no face toward the sun, extra arm or vampire."
    ],
    "syndrom-thurmana": [
        "Preserve the selected neutral RIGHT-FACING HUMAN HEAD OUTLINE, but make its upper cranium one large BLACK EMPTY CAVITY. Replace the old brain symbol entirely with ONE small WHITE CYMBAL-BANGING TOY MONKEY INSIDE that cavity: round ears, one round head, simple torso, two coherent bent arms, ONE broad CYMBAL in each hand nearly meeting in front. Exactly two cymbals and one monkey, large gaps and very spare cuts; no writing, gruff face, detailed fur, extra arms or exposed organ. The toy-monkey shorthand is explicitly requested.",
        "Keep the selected plain RIGHT-FACING HUMAN HEAD OUTLINE and black hollow cranial space. Inside place ONE simplified WHITE TOY MONKEY in three-quarter pose CLAPPING TWO LARGE CYMBALS, one in each coherent hand. Two round ears, small head, one torso and two short arms; cymbals are broad separate discs with a gap. Remove the old brain symbol. Readable spare silhouette within head, no text, fur texture, wound or extra limbs."
    ],
    "szalenstwo-bostonskie": [
        "RECONCEPTUALIZE as ONE HUMAN HEAD IN PROFILE whose ROUND DOMED CRANIUM is shaped like a simple classic cartoon BOMB. Retain a short ordinary nose, chin and complete neck so it clearly remains a head. ONE SHORT CURVED LIT FUSE sprouts from the crown, ending in exactly THREE broad short white spark rays. Remove the fist and lightning bolt entirely. Symbolic head-bomb silhouette explicitly requested by GM, no separate bomb object, weapon mechanism, text, flame cloud or tiny sparks.",
        "ONE plain HUMAN HEAD PROFILE with a very ROUND BOMB-LIKE CRANIUM, short recognisable nose, chin and neck, and ONE SHORT STOUT LIT FUSE tilted from the rear crown. A compact three-point spark at its end. Head and round bomb shape are ONE coherent symbol; remove the old fist and bolt. Bold sparse stencil style, no separate explosive object, technical details, fuse text, fine sparks or exaggerated angry face."
    ],
    "osteoporoza": [
        "Preserve the selected diagonal BONE, its rounded ends, THREE porosity holes, pose and complete outline. Replace ONLY the transverse crack with ONE LONGITUDINAL CRACK running LENGTHWISE along the bone shaft from near one end toward the other, following the bone's long diagonal axis. Broad black zigzag fissure, not crossing sideways and not severing the bone. No extra fragments, wound or texture.",
        "Keep the selected full BONE silhouette, diagonal pose, rounded ends and THREE large holes. Change its fracture to ONE broad uneven LENGTHWISE SPLIT extending along roughly TWO THIRDS of the shaft. Crack runs parallel to the shaft's long axis, with one short branch also angled lengthwise. No crosswise break, disconnected pieces, extra holes, blood or fine cracks."
    ],
    "paranoja": [
        "Preserve the selected ordinary adult head-and-shoulders bust, but ensure the FACE AND NOSE POINT LEFT. Put ONE large watchful EYE at UPPER RIGHT BEHIND the back of the head, outside the person's line of sight. There are NO eyes in the empty area to the LEFT where the person looks. Head looks LEFT, observer eye is RIGHT. Sparse neutral face and plain jacket, no grin, text or extra head.",
        "Selected adult bust looks decisively LEFT, nose pointing LEFT. Place exactly TWO large WATCHFUL EYES at DIFFERENT HEIGHTS on the RIGHT, behind the skull and shoulder, where the person IS NOT LOOKING. Keep the entire LEFT gaze direction empty black. Preserve plain clothing and natural head shape, no eyes in front of face, extra face, fine details or villain expression."
    ],
    "popromienna": [
        "Preserve the selected intact front-facing HUMAN UPPER TORSO and exact chest RADIATION TREFOIL. Add exactly SIX broad short WHITE RADIATING LIGHT STROKES around the outside of the head/shoulders/torso, separated by clear black gaps, making the person appear to GLOW. Only solid white ray shapes, no blur, gray glow, gradients, change to face or trefoil, injury or tiny sparks.",
        "Keep the selected HUMAN TORSO silhouette and large RADIATION TREFOIL on its chest unchanged. Surround the upper body with EIGHT stout clean WHITE GLOW RAYS, four on each side at different heights, all separate from the body. Simple radiant outline notation, pure white only, no halo shading, gradients, thin rays, extra symbols, burns or lesions."
    ],
    "death-breath": [
        "Preserve the selected HEAD at LEFT facing RIGHT and the BLACK SKULL inside the white cloud at RIGHT. WIDEN the mouth opening slightly. Replace the triangular speech-bubble pointer entirely with a SOFT ROUND BREATH PLUME emerging naturally from the open mouth and expanding into the broad THREE-LOBED CLOUD. Rounded neck of vapour, no pointed corner, arrow, straight speech-bubble tail, text, smoke texture or gore.",
        "Keep the chosen head profile LEFT and black skull inside the cloud RIGHT. Enlarge the open mouth gap modestly. Make ONE rounded EXHALED BREATH CLOUD flow directly OUT OF THE MOUTH through TWO broad soft rounded vapour lobes, swelling into the large cloud. No angular pointer or speech-bubble tail anywhere. Broad solid white mass, sparse black skull cuts, no gray smoke, thin curls, particles, writing or injury."
    ],
    "mutkofobia": [
        "Preserve the selected mutant's large rounded CRANIAL DOME, exact THREE eye openings, profile and neck. Add ONE simple WHITE ROUND PUPIL INSIDE EACH of the THREE BLACK EYE HOLES. Add ONE short BLACK CLOSED-MOUTH LINE and exactly TWO broad branching BLACK VEIN CUTS following the upper skull. Keep all new marks large and sparse for 16 pixels; no teeth, open mouth, tiny veins, hair, extra eyes, exposed brain, wound or gore.",
        "Keep the selected bulging mutant skull, three eye positions and natural profile unchanged. Each of the THREE black eyes gains one bold WHITE PUPIL. Add a small restrained CLOSED MOUTH as one black curve, and TWO simple stout Y-shaped BLACK VEINS on the bald upper cranium, following its surface. Broad clean cuts only; no grin, teeth, texture, tiny branches, extra features, exposed organ or injury."
    ],
    "rodentofobia": [
        "Preserve the chosen RAT'S complete side-profile body, four natural paws and long curved tail, facing RIGHT. Make it slightly FIERCER with a more alert sloping brow and modestly open jaw. Add ONE complete adult HAND entering from RIGHT, its INDEX FINGERTIP gently CLAMPED IN THE RAT'S MOUTH to clearly show a bite. Coherent thumb and other three fingers curled safely back, short complete wrist. Clear black separation at contact, NO blood, puncture, wound, severing, gore, cute grin, giant fangs or extra fingers.",
        "Keep the selected natural RAT facing RIGHT, full body, four paws and one tail. Add ONE adult HAND from RIGHT in palm-down three-quarter pose, and show the rat's slightly open JAW CLOSING ON THE SIDE OF THAT HAND near the index knuckle. One small visible incisor and a slightly angled alert brow make the rat fiercer; preserve natural proportions. Non-graphic bite contact only, intact skin, no blood, wounds, extra fingers, exaggerated teeth or cartoon grin."
    ]
}


def prepare():
    manifest = read(REVIEW / "manifest.json")
    feedback = read(REVIEW / "feedback.json")["items"]
    cards = [c for c in manifest["items"] if c["id"].startswith("health-20261129-") and feedback.get(c["id"], {}).get("decision") == "revise"]
    assert len(cards) == 9
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in NUMBERS)
    archived = {c["id"]: feedback[c["id"]] for c in cards}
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
            with Image.open(source) as original:
                rgba = original.convert("RGBA")
                rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (308, 308), Image.Resampling.LANCZOS)
                row, col = divmod(cell - 1, 3)
                reference.paste(rgba, (col * 512 + (512 - rgba.width) // 2, row * 512 + (512 - rgba.height) // 2), rgba)
            frozen.append(dict(key=key, name=card["name"], cell=cell, itemId=card["id"], target=card["target"],
                prospectiveTargets=card["prospectiveTargets"], deliveryTargets=[], request=REQUESTS[key][option],
                revisionOf=dict(feedback=saved, candidateId=saved["candidateId"], selectedSource=selected["src"], sourceSha256=sha(source))))
        reference.save(directory / "raw/selected-reference.png")
        prompt = (
            "Use case: precise-object-edit. EDIT the NINE exact selected WHITE GLYPHS in the attached 3x3 reference atlas. "
            "Preserve each subject and arrangement except for its specific requested change below. ONE SQUARE 3x3 atlas, NINE EQUAL INVISIBLE cells in the SAME ROW-MAJOR ORDER. "
            "Pure solid WHITE #FFFFFF on perfectly clean BLACK #000000, very broad sparse BLACK negative-space cuts, legible at 16/24/32 pixels. "
            "Keep every complete subject centred in its own cell, at least 20 percent black margin on ALL four sides, no cell crossing or clipping. "
            "No text, labels, numbers, grid, frame, gray, gradient, blurred glow, shading, hatching, dithering, speckles, thin veins, tiny details, anime or repeated bearded portraits. "
            "The toy cymbal monkey and cartoon-bomb HEAD in cells 2 and 3 are EXPLICIT GM requests for symbolic motifs, so include them in the same sober stencil style. "
            "Any rat bite is NON-GRAPHIC contact with INTACT skin: no blood, wound, severing or gore.\nROW-MAJOR EDITS:\n"
            + "\n".join(f"{s['cell']}. {s['key']}: {s['request']}" for s in frozen)
        )
        write(directory / "batch.json", dict(batch=number, date="2026-11-29", variant="AB"[option], purpose="Nine GM-requested health icon revisions", subjects=frozen))
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, atlas=prompt,
            reference="raw/selected-reference.png", referenceRoles=["Exact selected sources in matching cells; follow saved GM edits"], targetedCorrections=[]))
        jobs.append(dict(batch=number, prompt=prompt, references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE / "revision-feedback-before-r1.json", archived)
    write(HERE / "revision-jobs-r1.json", jobs)
    print("Prepared 18 revision options for nine saved GM requests in Batches 165-166")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--register", action="store_true")
    args = p.parse_args()
    if args.register:
        sys.path.insert(0, str(ROOT / "dev/icons/kit-pass"))
        import revisions as merger
        merger.HERE = HERE
        merger.register(NUMBERS, 9, "-r1", date="2026-11-29", title="Choroby i Fobie · 9 poprawek · 13 grafik dostarczonych")
    else:
        prepare()
