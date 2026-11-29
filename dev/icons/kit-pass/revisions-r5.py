"""The final requested fox edit: longer ears, all other selected features retained."""
import argparse
from PIL import Image,ImageOps
from revisions import ROOT,HERE,REVIEW,read,write,sha,register

NUMBERS=[149,150]
REQUESTS=[
    "Extend BOTH pointed fox ears to about 1.45 times their selected length, growing outward/upward along their existing axes. Keep the same widely spaced ear roots, base widths and natural attachment to the skull; extend the inner black ear cutouts coherently. Keep the enlarged cranium, THREE forehead-fold grooves, large eyes, brows, nose, muzzle, cheek markings and all face proportions unchanged. Long fox ears, not antlers, rabbit tubes or floppy ears.",
    "Extend BOTH pointed fox ears to about 1.65 times their selected length, preserving their outward angle and wide-set broad bases. The ears remain slim tapered FOX ears with natural elongated black inner-ear cutouts. Preserve the entire selected forehead dome and its THREE folds, eyes, eyebrows, muzzle, nose and cheek markings exactly. No enlargement or shrinking of the skull or eyes, no added fur, veins or other details."
]


def prepare():
    manifest=read(REVIEW/"manifest.json")
    feedback=read(REVIEW/"feedback.json")["items"]
    card=next(c for c in manifest["items"] if c["id"]=="kit-20261127-inteligencja")
    saved=feedback[card["id"]]
    assert saved["decision"]=="revise"
    selected=next(c for c in card["candidates"] if c["id"]==saved["candidateId"])
    source=REVIEW/selected["src"]
    assert all(not (REVIEW/f"candidates/batch-{n}").exists() for n in NUMBERS)
    jobs=[]
    for option,number in enumerate(NUMBERS):
        directory=REVIEW/f"candidates/batch-{number}"
        (directory/"raw").mkdir(parents=True)
        reference=Image.new("RGB",(1536,1536),"black")
        with Image.open(source) as original:
            rgba=original.convert("RGBA")
            rgba=ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()),(380,380),Image.Resampling.LANCZOS)
            reference.paste(rgba,((512-rgba.width)//2,(512-rgba.height)//2),rgba)
        reference.save(directory/"raw/selected-reference.png")
        subject=dict(key="inteligencja",name=card["name"],target=card["target"],itemId=card["id"],cell=1,
            request=REQUESTS[option],deliveryTargets=[],prospectiveTargets=card["prospectiveTargets"],
            revisionOf=dict(feedback=saved,candidateId=saved["candidateId"],selectedSource=selected["src"],sourceSha256=sha(source)))
        prompt=(
            "Use case: precise-object-edit. EDIT ONLY THE EAR LENGTH of the selected WHITE mutant fox glyph in reference cell 1. "
            "This is the exact chosen design with forehead folds. Keep a close match: every other facial feature and skull shape stays unchanged. "
            "ONE SQUARE 3x3 atlas with NINE EQUAL INVISIBLE cells. Only CELL 1 (top-left) contains the fox. "
            "Pure solid WHITE on perfectly clean BLACK, broad simple negative-space cuts readable at 24 and 16 pixels. "
            "Keep the ENTIRE longer-eared head centered inside cell 1, with generous black padding on all sides; no clipping or overhang into neighbouring cells. "
            "No grey, gradients, shading, texture, tiny lines, labels, borders, text or visible grid.\n"
            "CELL 1: "+REQUESTS[option]+
            "\nCELLS 2, 3, 4, 5, 6, 7, 8, 9 MUST REMAIN COMPLETELY EMPTY BLACK. No duplicate foxes or filler."
        )
        write(directory/"batch.json",dict(batch=number,date="2026-11-28",purpose="Final fox ear-length revision",variant="AB"[option],
            subjects=[subject],partialAtlas=True,emptyCells=[2,3,4,5,6,7,8,9]))
        write(directory/"prompts.json",dict(tool="OpenAI built-in image_gen",model=None,reference="raw/selected-reference.png",
            referenceRoles=["Exact selected fox with forehead folds; change ear length only"],atlas=prompt,targetedCorrections=[]))
        jobs.append(dict(batch=number,prompt=prompt,references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png"]))
    write(HERE/"revision-jobs-r5.json",jobs)
    write(HERE/"revision-feedback-before-r5.json",{card["id"]:saved})
    missing=ROOT/"dev/icons/MISSING.md"
    missing.write_text(missing.read_text(encoding="utf-8").replace("**Next batch number: 149**","**Next batch number: 151**",1),encoding="utf-8")
    print("Prepared Batches 149-150: two ear-length-only revisions of the selected fox")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register",action="store_true")
    args=parser.parse_args()
    register(NUMBERS,1,"-r5") if args.register else prepare()
