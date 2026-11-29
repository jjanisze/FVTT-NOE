"""Freeze and register two revised options using the existing atlas processor."""
import argparse
import base64
import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
NUMBERS = [139, 140, 141, 142]
ITEMS = [
    ("butelka_smaru", "Polish TOWOT-style solid grease in a WIDE CYLINDRICAL TIN with a thick rolled rim, OPEN top and one broad mound of heavy paste visible. Tin height roughly equals width. A single plain label cut. No nozzle, bottle, liquid drops or text.", "Polish workshop TOWOT solid-grease can: squat wide metal tub, its thick round lid propped against its side, open top with one broad peak of stiff grease. Bold physical forms, no text or logo, nozzle or squeeze bottle."),
    ("flaszka_oleju", "CONTEMPORARY household-oil bottle: tall rectangular supermarket plastic bottle, short threaded screw cap, broad shoulders and two thick grip ribs. No round belly, handle, cork, antique flask or precision nozzle.", "CONTEMPORARY oil container: flattened oval plastic bottle with a short screw cap and a clearly moulded side grip indentation, one large blank label panel. No pottery jug, stopper, long applicator nozzle or antique outline."),
    ("nozyczki", "Real contemporary utility SCISSORS, two visibly separate natural finger holes and two straight short sharp blades open about 35 degrees around ONE central pivot. Stable balanced silhouette, thick handles, no merged or extra blades.", "Sturdy contemporary SCISSORS in side view, one larger oval finger loop and one smaller round thumb loop, two broad sharp blades slightly open with a clear pivot. Natural tool geometry, no extra holes, tangled handles or decorative form."),
    ("suwak_logarytmiczny", "READABLE analog SLIDE RULE, HORIZONTAL: one long broad rectangular ruler body, central sliding strip projects noticeably from the RIGHT end, ONE oversized rectangular cursor frame over the LEFT-middle. Three chunky scale notches; no fine ticks, digits or abstract stacked rectangles.", "Mechanical SLIDE RULE at a shallow 15-degree diagonal: broad double-rail body, a long central slide clearly projects from the LEFT end and ONE large square cursor window sits near the RIGHT. Only four wide edge ticks, broad separations, no fine engraving or numbers."),
    ("termometr", "READABLE THERMOMETER: upright broad stem and round bulb, continuous thick black inner liquid channel from bulb up stem, FOUR large clear horizontal scale marks on the RIGHT side, well separated. Not a blank capsule. No digits or fine ticks.", "Analog THERMOMETER in slight diagonal view: large round bulb, stout glass stem, one thick continuous inner channel and FIVE bold widely separated scale notches along one side. Strong distinction between liquid column and scale, no small numerals."),
    ("waga_stolowa", "CONTEMPORARY DIGITAL POCKET SCALE, shallow three-quarter view, squat rectangular slab, ONE broad weighing platform occupies the top two-thirds, ONE large black LCD window and TWO chunky buttons on the lower edge. Portable modern electric scale; no balance beam, hanging pans, pedestal or weighing weights.", "MODERN compact ELECTRONIC POCKET SCALE in three-quarter view, rectangular hinged cover open behind the flat weighing platform, one broad LCD window and two large buttons at the front. Low thin body, broad plain forms; no balance pans, chains or antique apparatus."),
    ("odrdzewiacz", "Correct the selected rectangular RUST-REMOVER CAN to ONE coherent shallow THREE-QUARTER perspective: top and right side planes visible, integral thick HANDLE has a visible top surface and side thickness, short angled screw spout is ATTACHED continuously to the can shoulder. No disconnected cap, flat pasted handle or mixed perspectives. Broad simple cuts only.", "Rectangular rust-remover can in consistent THREE-QUARTER view from the opposite side, stout integral moulded handle has matching perspective and thickness, short capped pouring neck joins the shoulder with an uninterrupted solid base. ONE large plain label cut. No floating spout or flat side-view handle."),
    ("pancerz-lekki", "Edit the selected MODERN padded JACKET only slightly: KEEP collar, body, waist and broad shoulder pads. Exactly ONE attached LONG SLEEVE on image LEFT with ONE broad ELBOW GUARD. Opposite side ends in a clearly empty sleeveless armhole. Restrained motorcycle armour, no person, medieval stitching, extra sleeve or tactical vest.", "Close variation of selected modern motorcycle JACKET: retain collar, body and padded shoulder silhouette. Exactly ONE long sleeve on image RIGHT with a clear broad elbow-protection patch; other arm is absent, ending at one open sleeveless shoulder. Only slight armour reinforcement, no head, body, two sleeves or medieval ornament.")
]
ANIMALS = [
    ("sila", "bull/ox head; preserve its frontal head, both sweeping horns, ear positions, eyes and broad muzzle", "slightly shaggy forehead and jaw edges; one small chipped horn edge and a restrained broad scar cut", "slightly uneven horn-tip growth, a small blunt horn nub beside one horn root, and ragged chin fur"),
    ("zrecznosc", "cat head; preserve frontal ears, large watchful eyes, nose, cheek proportions and whisker direction", "coarse shaggy cheek and chin tufts, one subtly notched ear", "slightly asymmetric ear tuft growth and a broad forehead scar cut; keep normal two eyes and feline face"),
    ("kondycja", "bear head; preserve its frontal rounded ears, heavy brow, eye shapes, broad nose and muzzle", "ragged jaw fur and one notched ear edge, one broad restrained scar", "slightly overgrown asymmetric cheek fur and one small deformed ear rim; retain the familiar broad bear face"),
    ("inteligencja", "fox head; preserve the frontal long pointed ears, triangular face, inward eyes and small rounded muzzle", "shaggy cheek outline and a subtle notch in one ear", "slightly uneven overgrown ear tufts, one broad scar cut and ragged lower cheek edges"),
    ("madrosc", "owl head; preserve frontal symmetrical eye disks, two angular brow tufts, small central beak and compact tapering feather outline", "a few coarser ragged feather tips and a subtle nick in one brow tuft", "one slightly overgrown asymmetric brow-feather tuft and a sparse broad feather scar; retain both large round eye disks"),
    ("charyzma", "eagle head; preserve LEFT-facing PROFILE, hooked beak, single watchful eye and sweeping neck-feather mass", "coarser shaggy neck-feather edges and one small nick on the beak edge", "slightly uneven overgrown neck feathers, one broad scar behind the eye, and one small extra hooked beak-edge growth")
]


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def write(file, data):
    file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def prepare():
    manifest, feedback = read(REVIEW / "manifest.json"), read(REVIEW / "feedback.json")["items"]
    cards = {c["id"]: c for c in manifest["items"]}
    assert all(not (REVIEW / f"candidates/batch-{n}").exists() for n in NUMBERS)
    jobs = []
    for number in NUMBERS:
        animals = number >= 141
        option = (number - 139) % 2
        variant = "A" if option == 0 else "B"
        rows = ANIMALS if animals else ITEMS
        directory = REVIEW / f"candidates/batch-{number}"
        (directory / "raw").mkdir(parents=True)
        reference = Image.new("RGB", (1536, 1536), "black")
        subjects = []
        for index, row in enumerate(rows):
            key = row[0]
            card = cards[f"kit-20261127-{key}"]
            saved = feedback[card["id"]]
            assert saved["decision"] == "revise"
            selected = card["current"] if saved["candidateId"] == "current" else next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
            source = REVIEW / selected["src"]
            request = (f"EDIT ONLY the existing {row[1]}. Add {row[2 + option]}. Keep a VERY CLOSE MATCH to the ORIGINAL animal, pose, facial structure and icon design. Do not replace it with a new animal or human symbol." if animals else row[1 + option])
            if not animals:
                with Image.open(source) as image:
                    rgba = image.convert("RGBA")
                    rgba = ImageOps.contain(rgba.crop(rgba.getchannel("A").getbbox()), (400, 400), Image.Resampling.LANCZOS)
                    reference.paste(rgba, (index % 3 * 512 + (512-rgba.width)//2, index//3 * 512 + (512-rgba.height)//2), rgba)
            subjects.append(dict(key=key, name=card["name"], target=card["target"], cell=index+1,
                itemId=card["id"], request=request, deliveryTargets=[], prospectiveTargets=card["prospectiveTargets"],
                revisionOf=dict(feedback=saved, candidateId=saved["candidateId"], selectedSource=selected["src"], sourceSha256=sha(source))))
        if animals:
            (directory / "raw/original-animals.base64").write_text("", encoding="ascii")
        else:
            reference.save(directory / "raw/selected-reference.png")
        shutil.copyfile(REVIEW / "candidates/batch-129/raw/style-reference.png", directory / "raw/style-reference.png")
        prompt = (
            "Use case: precise-object-edit. Asset: one 3x3 WHITE GLYPH ATLAS for a serious post-apocalyptic tabletop game. "
            "Reference image 1 is the EXACT SELECTED EDIT TARGET ATLAS, in the SAME fixed row-major cells requested below. "
            + ("The six original dnd5e ANIMAL heads are the required identities. KEEP their poses, directions, face proportions, eyes, muzzle/beak placement and broad internal graphic structure; make ONLY subtle post-apocalyptic fur/feather wear and slight mutation edits. A close match, not a fresh heraldry design. " if animals else
               "Use the selected objects as edit references. Apply the GM's corrections below; preserve their broad white visual weight. Reference image 2 supplies the shipped loot STYLE ONLY. ")
            + "ONE SQUARE canvas, NINE equal INVISIBLE cells. Every glyph centered with generous BLACK margins. Pure solid WHITE on perfectly clean solid BLACK. "
            "Broad negative-space cuts, no shading, gray, texture, dither, speckles, hairlines, text, brands, digits, labels, borders or grid. "
            "All detail must read at 24 and 16 pixels. Do not add badges, skull ornaments, radiation symbols, equipment, gore or cartoon faces.\n"
            + "\n".join(f"CELL {s['cell']} (row {(s['cell']-1)//3+1}, column {(s['cell']-1)%3+1}): {s['request']}" for s in subjects)
            + "\nCELLS " + ", ".join(str(n) for n in range(len(subjects)+1,10)) + " MUST BE COMPLETELY EMPTY BLACK. Never fill unused cells."
        )
        write(directory / "batch.json", dict(batch=number, date="2026-11-28", purpose="GM-requested revisions", variant=variant,
            subjects=subjects, partialAtlas=True, emptyCells=list(range(len(subjects)+1,10))))
        reference_file = "raw/original-animals.png" if animals else "raw/selected-reference.png"
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, reference=reference_file,
            atlas=prompt, targetedCorrections=[], referenceRoles=["Exact selected revision sources, same row-major order", "Shipped loot style only"] if not animals else ["Original dnd5e animal glyphs, exact pose and identity edit targets"]))
        jobs.append(dict(batch=number, prompt=prompt, references=[f"dev/icons/review/candidates/batch-{number}/{reference_file}"]
            + ([] if animals else [f"dev/icons/review/candidates/batch-{number}/raw/style-reference.png"])))
    write(HERE / "revision-jobs.json", jobs)
    write(HERE / "revision-feedback-before.json", {key:value for key,value in feedback.items() if key.startswith("kit-20261127-") and value["decision"] == "revise"})
    missing = ROOT / "dev/icons/MISSING.md"
    text = missing.read_text(encoding="utf-8").replace("**Next batch number: 139**", "**Next batch number: 143**", 1)
    missing.write_text(text, encoding="utf-8")
    print("Prepared Batches 139-142: two revised options for eight objects and six original animal edits")


def register(numbers=NUMBERS, expected=14, suffix="", date="2026-11-28", title=None):
    manifest_file, feedback_file = REVIEW / "manifest.json", REVIEW / "feedback.json"
    manifest_bytes, feedback_bytes = manifest_file.read_bytes(), feedback_file.read_bytes()
    manifest, stored = json.loads(manifest_bytes), json.loads(feedback_bytes)
    cards = {c["id"]: c for c in manifest["items"]}
    revisions = {}
    for number in numbers:
        directory = REVIEW / f"candidates/batch-{number}"
        batch, validation = read(directory / "batch.json"), read(directory / "validated.json")
        assert validation["validatedMasks"] == len(batch["subjects"])
        write(directory / "generation-status.json", dict(result="success", tool="OpenAI built-in image_gen", rawSha256=sha(directory / f"raw/batch-{number}-atlas-a.png")))
        for subject in batch["subjects"]:
            assert stored["items"][subject["itemId"]] == subject["revisionOf"]["feedback"]
            assert sha(REVIEW / subject["revisionOf"]["selectedSource"]) == subject["revisionOf"]["sourceSha256"]
            assert sha(directory / f"{subject['key']}.png") == validation["candidateHashes"][subject["key"]]
            revisions.setdefault(subject["itemId"], []).append(dict(id=f"batch{number}-{subject['key']}", label=f"Nowy {batch['variant']} · Batch {number}",
                src=f"candidates/batch-{number}/{subject['key']}.png", note=subject["request"],
                prompt=f"candidates/batch-{number}/prompts.json", sha256=validation["candidateHashes"][subject["key"]]))
    assert len(revisions) == expected and all(len(options)==2 for options in revisions.values())
    for item_id, options in revisions.items():
        card = cards[item_id]
        assert not any(c["id"] in {o["id"] for o in options} for c in card["candidates"]), "Revisions already registered"
        card["candidates"] = options + card["candidates"]
        card.update(batch=int(options[0]["id"].split("-")[0][5:]), status="pending", tier="Poprawki MG · dwa nowe warianty A/B",
            request=stored["items"][item_id]["notes"] or "Nowe, czytelniejsze nożyczki z poprawną geometrią uchwytów i ostrzy.")
        stored["items"][item_id] = {**stored["items"][item_id], "decision":"pending", "candidateId":options[0]["id"], "updatedAt":datetime.now(timezone.utc).isoformat()}
    original = json.loads(feedback_bytes)
    assert all(v == stored["items"][k] for k,v in original["items"].items() if k not in revisions)
    assert feedback_file.read_bytes() == feedback_bytes and manifest_file.read_bytes() == manifest_bytes
    (HERE / f"revision-registration-feedback{suffix}.json.bak").write_bytes(feedback_bytes)
    (HERE / f"revision-registration-manifest{suffix}.json.bak").write_bytes(manifest_bytes)
    delivered=sum(c["id"].startswith("kit-20261127-") and c.get("status")=="resolved" for c in manifest["items"])
    manifest.update(title=title or f"{expected} poprawek · po dwa nowe warianty A/B · {delivered} grafiki dostarczone", updated=date)
    write(manifest_file, manifest)
    write(feedback_file, stored)
    write(HERE / f"revision-registration{suffix}.json", dict(date=date, cards=expected, newCandidates=expected*2, oldCandidatesPreserved=True,
        approvedDecisionsUnchanged=True, originalRevisionNotes=f"revision-feedback-before{suffix}.json", batches=numbers))
    print(f"Registered {expected*2} new options on {expected} revision cards; notes and earlier candidates retained, other decisions unchanged")


if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--register", action="store_true")
    a=p.parse_args()
    register() if a.register else prepare()
