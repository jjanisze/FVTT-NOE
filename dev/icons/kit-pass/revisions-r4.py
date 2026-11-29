"""Add the requested healed-eye mark and restrained mutant forehead detail."""
import argparse
from PIL import Image, ImageOps
from revisions import ROOT,HERE,REVIEW,read,write,sha,register

NUMBERS=[147,148]
SUBJECTS=[
    ("kondycja",
     "BEAR: change ONLY the existing smooth healed missing-eye patch on the VIEWER'S LEFT. Put ONE unmistakable broad X-shaped healed scar mark at the former eye position, made from exactly TWO short crossing BLACK diagonal strokes cut into the blank pale SKIN PATCH. The X belongs to exposed healed skin, never to fur. Keep that eye absent and closed, keep the other eye, both ears, forehead, nose, muzzle, fur outline, proportions and expression EXACTLY as selected. No pupil, iris, open socket, eye-patch accessory, stitches, blood or other new scars.",
     "BEAR: change ONLY the blank fully healed missing-eye patch on the VIEWER'S LEFT. Add ONE slightly asymmetric X-like healed skin crease, TWO stout gently curved crossing BLACK strokes, centred where the eye used to be. Broad enough to read at 16-24 pixels, no extra marks. Preserve the smooth bald patch around it and all remaining selected bear pixels and facial shapes. No eye opening, pupil, accessory, fresh wound, blood or scars drawn on fur."),
    ("inteligencja",
     "FOX: add ONLY sparse detail to the enlarged bare FOREHEAD/CRANIAL DOME. Show THREE bold short gently curved skin-fold grooves, following the rounded surface of the large cranium. Broad BLACK negative-space creases separated by large WHITE skin areas, a restrained brainy-mutant forehead. Keep both widely spaced ears, their attachment, skull silhouette, large eyes, brows, nose, muzzle and cheek markings EXACTLY as selected. No exposed brain, thin wrinkles, texture, added fur or changes to anatomy.",
     "FOX: add ONLY sparse visible VASCULATURE to the enlarged bare cranial dome. TWO thick simple branching vein motifs represented by broad BLACK curved Y-shaped cuts, one on either upper side of the forehead, with a large clean WHITE middle. The veins follow the skull curvature and remain readable at 24 and 16 pixels. Preserve the selected skull shape, wide ear spacing, ear bases, eyes and entire lower face. No exposed brain, gore, lightning bolts, thin vein networks, text or extra facial features.")
]


def prepare():
    cards={c["id"]:c for c in read(REVIEW/"manifest.json")["items"]}
    feedback=read(REVIEW/"feedback.json")["items"]
    assert all(not (REVIEW/f"candidates/batch-{n}").exists() for n in NUMBERS)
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
            selected=next(c for c in card["candidates"] if c["id"]==saved["candidateId"])
            source=REVIEW/selected["src"]
            with Image.open(source) as original:
                rgba=original.convert("RGBA")
                rgba=ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()),(400,400),Image.Resampling.LANCZOS)
                reference.paste(rgba,(index*512+(512-rgba.width)//2,(512-rgba.height)//2),rgba)
            subjects.append(dict(key=key,name=card["name"],target=card["target"],itemId=card["id"],cell=index+1,
                request=[a,b][option],deliveryTargets=[],prospectiveTargets=card["prospectiveTargets"],
                revisionOf=dict(feedback=saved,candidateId=saved["candidateId"],selectedSource=selected["src"],sourceSha256=sha(source))))
        reference.save(directory/"raw/selected-reference.png")
        prompt=(
            "Use case: precise-object-edit. EDIT the TWO selected WHITE animal glyphs in the attached exact-reference atlas. "
            "Make ONLY the very small additions below. Preserve both selected animal identities, face positions, proportions, outer silhouettes, eye directions, fox ear spacing and all other existing features. "
            "ONE SQUARE 3x3 atlas, nine equal INVISIBLE cells in exact row-major order; glyphs ONLY in cells 1 and 2, centred with generous BLACK margins. "
            "Pure solid WHITE on perfectly clean solid BLACK. Broad restrained negative-space marks that read at 24 and 16 px. No gray, shading, gradients, noise, texture, tiny lines, words, badges, grid or border. "
            "These are monochrome game UI symbols. The bear's mark is an OLD HEALED skin scar over a missing eye, no injury happening, open wound, blood, gore or tissue. "
            "The fox's enlarged head remains intact, no exposed brain.\n"
            +"\n".join(f"CELL {s['cell']} (row 1, column {s['cell']}): {s['request']}" for s in subjects)
            +"\nCELLS 3, 4, 5, 6, 7, 8, 9 MUST BE COMPLETELY EMPTY BLACK. No duplicates or filler."
        )
        write(directory/"batch.json",dict(batch=number,date="2026-11-28",purpose="Fourth GM animal revision",variant="AB"[option],
            subjects=subjects,partialAtlas=True,emptyCells=[3,4,5,6,7,8,9]))
        write(directory/"prompts.json",dict(tool="OpenAI built-in image_gen",model=None,reference="raw/selected-reference.png",
            referenceRoles=["Exact selected healed-eye bear and wider-eared fox edit targets"],atlas=prompt,targetedCorrections=[]))
        jobs.append(dict(batch=number,prompt=prompt,references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE/"revision-jobs-r4.json",jobs)
    write(HERE/"revision-feedback-before-r4.json",{c["id"]:feedback[c["id"]] for c in cards.values() if c["id"].startswith("kit-20261127-") and feedback[c["id"]]["decision"]=="revise"})
    missing=ROOT/"dev/icons/MISSING.md"
    missing.write_text(missing.read_text(encoding="utf-8").replace("**Next batch number: 147**","**Next batch number: 149**",1),encoding="utf-8")
    print("Prepared Batches 147-148: healed-eye X mark and fox forehead folds/veins")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register",action="store_true")
    args=parser.parse_args()
    register(NUMBERS,2,"-r4") if args.register else prepare()
