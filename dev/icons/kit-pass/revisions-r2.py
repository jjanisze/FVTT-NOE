"""Two stronger mutant-animal edits per remaining GM revision."""
import argparse
import shutil
from PIL import Image, ImageOps
from revisions import ROOT, HERE, REVIEW, read, write, sha, register

NUMBERS=[143,144]
SUBJECTS=[
    ("sila",
     "BULL: make the fur conspicuously ASYMMETRIC and PATCHY. Keep the frontal face, horns, eyes and muzzle. One cheek has long coarse drooping ragged tufts, the opposite cheek is visibly shorter with a broad SMOOTH BALD patch and one missing-fur notch. Uneven patchy forehead coat, no mirrored fur arrangement and no scar slashes drawn across fur.",
     "BULL: same recognizable horns and face, but one side of the forehead and jaw has sparse exposed smooth skin, the opposite side has a much longer uneven tangled fur fringe. Broad bare-skin contour cuts and coarse asymmetric tufts, no symmetrical mane or cuts pretending fur can scar."),
    ("zrecznosc",
     "CAT: markedly more RAGGED, unkempt survivor appearance. Keep the selected frontal cat face, ears, nose and eye locations. Make the cheek tufts coarse, uneven and clumped, one ear edge torn and notched, and remove a broad patch of fur on one lower cheek. No neat symmetrical barbered beard, scars over fur or extra eyes.",
     "CAT: preserve the selected facial proportions and two ears, but add a longer ragged fringe on one cheek, a short bald notch on the opposite jaw, a crooked forehead tuft and two broad missing-fur gaps. Rough, matted and asymmetrical rather than fluffy or cartoon-cute."),
    ("kondycja",
     "BEAR: REMOVE the straight SCAR SLASH THROUGH FUR entirely. Scars are hidden by fur. Replace that area with ONE unmistakable LARGE SMOOTH BALD SKIN PATCH on the cheek: a rounded broad exposed-skin region outlined by one wide curved black cut, surrounded by coarse fur tips. ONE small rounded BOIL sits on this bare patch, no blood or open wound. Keep the original bear face, eyes, ears, nose and muzzle.",
     "BEAR: remove ALL scars drawn across hair. Show TWO asymmetric smooth hairless patches interrupting the cheek and forehead fur, using broad curved negative-space borders. Add one small blunt raised boil on the exposed cheek skin. Keep the same recognisable rounded-ear bear face and two eyes; ragged fur surrounds bare skin, no slash marks or gore."),
    ("inteligencja",
     "FOX: lean into the BRAINY MUTANT trope while preserving the original frontal fox identity, pointed ears, nose and small muzzle. Make the UPPER CRANIUM visibly BULGING, about one third wider and taller above the brows, and make BOTH EYES noticeably LARGER, about 40 percent larger. Wide rounded forehead dome between the ears, eyes sit clearly below it. Serious natural mutated animal, broad stencil cutouts; no exposed brain, glasses, human face or anime glints.",
     "FOX: same selected fox face, but an exaggerated smoothly domed swollen cranium rises prominently between the long pointed ears; enlarge the two watchful eyes and eye sockets substantially while keeping the fox nose and muzzle small. Clearly intelligent megacephalic mutant silhouette, still recognisably a fox. Sparse broad cuts only; no glasses, extra eyes, brain texture or cartoon sparkle."),
    ("madrosc",
     "OWL: make the selected owl markedly MORE RAGGED. Keep both large circular eye disks, angular brows and central beak in their existing positions. Break the smooth feather outline into several broad uneven torn feather clumps, one long drooping side tuft and a conspicuous missing-feather gap on the other side. A lopsided battered feather coat, no clean mirrored ornamental fringe and no scar symbol on feathers.",
     "OWL: same original frontal owl face and two big eye disks, but severe asymmetrical ragged plumage: chipped irregular brow tufts, one partly bare side of the head bounded by a broad negative-space notch, and several coarse broken neck-feather tips of unequal lengths. Rugged survivor, sparse large shapes, no extra eyes or decorative scars.")
]


def prepare():
    manifest=read(REVIEW/"manifest.json")
    feedback=read(REVIEW/"feedback.json")["items"]
    cards={c["id"]:c for c in manifest["items"]}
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
            with Image.open(source) as im:
                rgba=im.convert("RGBA")
                rgba=ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()),(400,400),Image.Resampling.LANCZOS)
                reference.paste(rgba,(index%3*512+(512-rgba.width)//2,index//3*512+(512-rgba.height)//2),rgba)
            subjects.append(dict(key=key,name=card["name"],target=card["target"],itemId=card["id"],cell=index+1,
                request=[a,b][option],deliveryTargets=[],prospectiveTargets=card["prospectiveTargets"],
                revisionOf=dict(feedback=saved,candidateId=saved["candidateId"],selectedSource=selected["src"],sourceSha256=sha(source))))
        reference.save(directory/"raw/selected-reference.png")
        shutil.copyfile(REVIEW/"candidates/batch-141/raw/original-animals.png",directory/"raw/original-animals.png")
        prompt=(
            "Use case: precise-object-edit. EDIT the FIVE existing WHITE animal glyphs in REFERENCE IMAGE 1. "
            "Preserve their identities, facial structure, pose and broad white/black graphic design, changing ONLY the requested mutant traits below. "
            "Reference image 2 is the original dnd5e animal family, for ancestry and identity only, NOT a request to restore its clean fur. "
            "ONE SQUARE 3x3 atlas, nine equal INVISIBLE cells, EXACT row-major order. Active cells are 1-5 only. "
            "The GM wants the mutations and ragged coat MORE VISIBLE than in reference 1. "
            "Pure solid WHITE on perfectly clean BLACK; coarse bold silhouettes and sparse broad negative-space cuts, readable at 24 and 16 px. "
            "Keep generous black margins in each cell. No gray, gradients, shading, grain, dither, flecks, tiny hair lines, text, badges, labels or grid. "
            "No mirrored ornamental fur. Bare skin has smooth broad edges; fur has clumped ragged edges. NEVER draw a scar over fur. "
            "No gore, blood, open wounds, exposed brain, cheerful cartoon faces or anime eyes.\n"
            +"\n".join(f"CELL {s['cell']} (row {(s['cell']-1)//3+1}, column {(s['cell']-1)%3+1}): {s['request']}" for s in subjects)
            +"\nCELLS 6, 7, 8, 9 MUST BE COMPLETELY EMPTY BLACK. Do not reproduce the eagle or add any filler."
        )
        write(directory/"batch.json",dict(batch=number,date="2026-11-28",purpose="Second GM animal revision",variant="AB"[option],
            subjects=subjects,partialAtlas=True,emptyCells=[6,7,8,9]))
        write(directory/"prompts.json",dict(tool="OpenAI built-in image_gen",model=None,reference="raw/selected-reference.png",
            referenceRoles=["Exact selected five animal glyphs to edit","Original animal ancestry only"],atlas=prompt,targetedCorrections=[]))
        jobs.append(dict(batch=number,prompt=prompt,references=[f"dev/icons/review/candidates/batch-{number}/raw/selected-reference.png",
            f"dev/icons/review/candidates/batch-{number}/raw/original-animals.png"]))
    write(HERE/"revision-jobs-r2.json",jobs)
    write(HERE/"revision-feedback-before-r2.json",{c["id"]:feedback[c["id"]] for c in cards.values() if c["id"].startswith("kit-20261127-") and feedback[c["id"]]["decision"]=="revise"})
    missing=ROOT/"dev/icons/MISSING.md"
    missing.write_text(missing.read_text(encoding="utf-8").replace("**Next batch number: 143**","**Next batch number: 145**",1),encoding="utf-8")
    print("Prepared Batches 143-144: two targeted edits for each of five remaining animal glyphs")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register",action="store_true")
    args=parser.parse_args()
    register(NUMBERS,5,"-r2") if args.register else prepare()
