"""Revise the selected original bear and brainy fox, preserving the chosen subjects."""
import argparse
import base64
from PIL import Image, ImageOps
from revisions import ROOT, HERE, REVIEW, read, write, sha, register

NUMBERS=[145,146]
SUBJECTS=[
    ("kondycja",
     "ORIGINAL BEAR from reference cell 1: replace ONLY the eye on the VIEWER'S LEFT with a BLANK, FULLY HEALED SKIN PATCH from a long-ago lost eye. This is closed smooth skin, not an open socket. Remove that eye's pupil, iris, eye hole and eyelid opening entirely. One broad smooth pale blank area occupies the left eye position; fur stays outside its boundary. Keep the other eye, both ears, nose, muzzle, expression, original fur outline and head proportions unchanged. No boil, cheek scar, eye patch accessory, blood, fresh wound or bandage.",
     "ORIGINAL BEAR from reference cell 1: the eye on the VIEWER'S LEFT is absent and covered by OLD COMPLETELY CLOSED HEALED SKIN. Use a slightly broader smooth bare-skin region replacing the entire left eye and socket detail, with at most one broad curved boundary contour. The region itself is BLANK: no black pupil, iris, hole, stitch, wink or eyelid slit. Preserve the right eye and all other original facial features and outline. No eye-patch accessory, boils, scar across fur, blood or open wound."),
    ("inteligencja",
     "SELECTED BRAINY FOX from reference cell 2: correct ONLY its skull-and-ear anatomy. Move BOTH pointed ears OUTWARD so each grows naturally from the lateral side of the enlarged skull, with broad integral ear roots placed to either side of the forehead dome. The upper skull is one continuous sensibly shaped rounded cranial vault that tapers smoothly through the temples into the cheeks. Retain the enlarged eyes and small fox muzzle, nose, frontal pose and ragged cheek markings. No disconnected ears, pasted triangles, narrow ear roots, separate balloon on top of the head or human bald scalp.",
     "SELECTED BRAINY FOX from reference cell 2: keep the large eyes, original fox muzzle and enlarged brain case, but spread both ears farther apart and angle them slightly outward. Attach each ear by a broad anatomically coherent base at the outer temples. Give the cranial vault a wider gently flattened oval dome with natural sloping transitions to the sides of the head. It must look like ONE integrated mutant fox skull, not a separate round lump squeezed between close-set ears. Preserve the frontal face and broad graphic cutouts; no extra face details or human anatomy.")
]


def prepare():
    manifest=read(REVIEW/"manifest.json")
    feedback=read(REVIEW/"feedback.json")["items"]
    cards={c["id"]:c for c in manifest["items"]}
    assert all(not (REVIEW/f"candidates/batch-{n}").exists() for n in NUMBERS)
    bear_file=REVIEW/"audits/bear-original-r3.png"
    bear_file.write_bytes(base64.b64decode((REVIEW/"audits/bear-original-r3.base64").read_text(encoding="ascii")))
    jobs=[]
    for option,number in enumerate(NUMBERS):
        directory=REVIEW/f"candidates/batch-{number}"
        (directory/"raw").mkdir(parents=True)
        reference=Image.new("RGB",(1536,1536),"black")
        subjects=[]
        for index,(key,a,b) in enumerate(SUBJECTS):
            card=cards[f"kit-20261127-{key}"]
            saved=feedback[card["id"]]
            assert saved["decision"]=="revise"
            selected=card["current"] if saved["candidateId"]=="current" else next(c for c in card["candidates"] if c["id"]==saved["candidateId"])
            source=REVIEW/selected["src"]
            with Image.open(bear_file if key=="kondycja" else source) as im:
                rgba=im.convert("RGBA")
                if key!="kondycja":
                    rgba=rgba.crop(rgba.getchannel("A").getbbox())
                rgba=ImageOps.contain(rgba,(420,420),Image.Resampling.LANCZOS)
                reference.paste(rgba,(index*512+(512-rgba.width)//2,(512-rgba.height)//2),rgba)
            subjects.append(dict(key=key,name=card["name"],target=card["target"],itemId=card["id"],cell=index+1,
                request=[a,b][option],deliveryTargets=[],prospectiveTargets=card["prospectiveTargets"],
                revisionOf=dict(feedback=saved,candidateId=saved["candidateId"],selectedSource=selected["src"],sourceSha256=sha(source))))
        reference.save(directory/"raw/selected-reference.png")
        prompt=(
            "Use case: precise-object-edit. EDIT the TWO selected WHITE animal glyphs in the attached exact reference atlas. "
            "Reference cell 1 is the ORIGINAL bear selected by the GM as the edit target; reference cell 2 is the selected brainy mutant fox. "
            "ONE SQUARE 3x3 canvas, NINE EQUAL INVISIBLE cells, exact row-major placement. ONLY cells 1 and 2 contain glyphs. "
            "Maintain a VERY CLOSE MATCH to the selected faces, poses, original graphic style, solid visual weight and large negative-space cuts. "
            "Make ONLY the eye or skull/ear corrections below. Pure solid WHITE on clean solid BLACK, bold utilitarian UI glyphs readable at 24 and 16 pixels. "
            "Keep generous black padding around each face. No grey, shading, texture, speckles, fine lines, lettering, labels, badges, grid or border. "
            "The bear is a survivor with an OLD HEALED loss of an eye: no depiction of injury happening, no blood, raw socket, gore or exposed tissue.\n"
            +"\n".join(f"CELL {s['cell']} (row 1, column {s['cell']}): {s['request']}" for s in subjects)
            +"\nCELLS 3, 4, 5, 6, 7, 8, 9 MUST BE COMPLETELY EMPTY BLACK. Do not add other animals, repeats or filler."
        )
        write(directory/"batch.json",dict(batch=number,date="2026-11-28",purpose="Third GM animal revision",variant="AB"[option],
            subjects=subjects,partialAtlas=True,emptyCells=[3,4,5,6,7,8,9]))
        write(directory/"prompts.json",dict(tool="OpenAI built-in image_gen",model=None,reference="raw/selected-reference.png",
            referenceRoles=["Exact original bear and selected brainy fox edit targets"],atlas=prompt,targetedCorrections=[]))
        jobs.append(dict(batch=number,prompt=prompt,references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE/"revision-jobs-r3.json",jobs)
    write(HERE/"revision-feedback-before-r3.json",{c["id"]:feedback[c["id"]] for c in cards.values() if c["id"].startswith("kit-20261127-") and feedback[c["id"]]["decision"]=="revise"})
    missing=ROOT/"dev/icons/MISSING.md"
    missing.write_text(missing.read_text(encoding="utf-8").replace("**Next batch number: 145**","**Next batch number: 147**",1),encoding="utf-8")
    print("Prepared Batches 145-146: original bear eye edit and selected fox skull/ear correction")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register",action="store_true")
    args=parser.parse_args()
    register(NUMBERS,2,"-r3") if args.register else prepare()
