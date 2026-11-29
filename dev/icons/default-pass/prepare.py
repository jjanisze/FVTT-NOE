"""Freeze and register three concepts per default in the existing atlas pipeline."""
import argparse
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
DATE = "2026-11-28"
BATCHES = [151, 152, 153]
SUBJECTS = [
    dict(key="character", name="Domyślna postać · wędrowiec", source="actors/character.svg",
         config="Actor.character", concepts=[
             ("Wędrowiec z plecakiem", "ONE generic adult WASTELAND TRAVELLER as a three-quarter HEAD-AND-SHOULDERS BUST. Plain unarmoured field jacket, ONE compact backpack visible behind one shoulder and ONE broad diagonal equipment strap. Small neutral face with just a nose cut, smooth short hair, natural adult proportions. No weapon, walking staff, rolled bedroll, beard, anime face or tiny buckles."),
             ("W drodze", "ONE complete generic adult WASTELAND TRAVELLER walking calmly to the right, full natural body and both complete boots visible. Plain knee-length practical coat, ONE compact rectangular backpack, one arm resting naturally on a broad shoulder strap, other arm loose. Small featureless head, no weapon, staff, cloak, fantasy hood, beard, scenery, detailed hands or tiny straps."),
             ("Szlak i szal", "ONE generic adult WASTELAND TRAVELLER as a frontal upper-torso BUST, plain short scarf around the neck, a pair of simple protective GOGGLES resting ON THE FOREHEAD, ONE broad pack strap over each shoulder. Ordinary close-cropped hair and featureless calm face, practical jacket with two large collar cuts. No face mask, armour, weapon, beard, spiky hair, fantasy styling or tiny details.")]),
    dict(key="npc", name="Domyślny BN · mieszkaniec pustkowi", source="actors/npc.svg",
         config="Actor.npc", concepts=[
             ("Robocza czapka", "ONE anonymous ordinary adult WASTELAND INHABITANT as a frontal head-and-shoulders BUST, plain soft WORK CAP with a short natural brim and a simple broad work-jacket collar. Gender-neutral face shown only by a nose cut and one brow gap, no beard. No backpack, weapon, uniform insignia, rank, peaked officer cap, dragon, fantasy race or tiny face detail."),
             ("Cywil w kurtce", "ONE anonymous ordinary adult WASTELAND CIVILIAN as a three-quarter head-and-shoulders BUST looking left, smooth short ordinary hair, plain zip-front jacket with broad turned collar and one large diagonal seam cut. Neutral adult proportions, sparse face with a simple nose. No backpack, weapon, cap, scarf, beard, spiky hair, fantasy race or detailed portrait."),
             ("Kaptur przeciwdeszczowy", "ONE anonymous ordinary adult WASTELAND INHABITANT as a frontal head-and-shoulders BUST wearing a plain practical rounded RAIN HOOD attached to a short jacket. Open face is a single calm featureless oval with one nose cut, broad hood opening and one large jacket fastening cut. Clearly ordinary rainwear, no pointed hood, assassin mask, cloak, weapon, backpack, fantasy species, beard or sinister cartoon eyes.")]),
    dict(key="encounter", name="Domyślne spotkanie · zasadzka", source="actors/encounter.svg",
         config="Actor.encounter", concepts=[
             ("Blokada drogi", "ONE stout salvaged ROAD BARRIER on two stable feet, a broad plain horizontal plank with TWO large diagonal black cuts. ONE complete compact modern RIFLE leans diagonally against its right side, recognisable intact stock, barrel and broad empty trigger guard. Barrier and rifle remain clearly distinct. No people, firing, bullets, swords, text, road scenery, tiny weapon controls or debris."),
             ("Barykada z opon", "ONE compact BARRICADE made from exactly TWO broad salvaged CAR TYRES stacked slightly offset, each with one large black centre hole, beside ONE complete plain PUMP SHOTGUN standing diagonally with full stock and barrel visible. Two broad pump cuts only. Clear gaps separate weapon from tyre holes. No people, firing, ammunition, swords, spikes, rubble, text, tiny tread or fine weapon parts."),
             ("Punkt oporu", "ONE low improvised ROAD BARRICADE of exactly THREE broad SANDBAGS, two at the base and one above. ONE complete simple modern CARBINE lies diagonally along the top, intact stock and barrel extend beyond the bags but remain inside the cell, clear broad negative-space separation. Sparse broad silhouettes only. No people, firing, bullets, swords, flag, text, tiny stitching, sand texture or scenery.")]),
    dict(key="class", name="Domyślna Klasa · rola ocaleńca", source="items/class.svg",
         config="Item.class", concepts=[
             ("Kurtka i nieśmiertelnik", "ONE plain HEADLESS UPPER-TORSO FIELD JACKET with natural shoulders and only two broad lapel cuts, beside ONE large BLANK IDENTIFICATION DOG TAG with a single broad hole and short thick chain loop. Jacket and tag are TWO distinct elements separated by black space. Generic survivor role, no armour plates, weapon, head, military rank, letters, numerals, emblem or tiny chain links."),
             ("Wiedza i tożsamość", "ONE broad OPEN FIELD MANUAL with exactly TWO blank page blocks and a thick central spine, beside ONE large BLANK IDENTIFICATION DOG TAG with one clear hole and a short stout loop. Two complete distinct objects with a broad black gap. Manual represents any survivor career, no writing, numbers, magic, quill, weapon, class-specific tools or tiny page lines."),
             ("Uprząż ocaleńca", "ONE simple complete UPPER-TORSO UTILITY SHOULDER HARNESS shown frontally WITHOUT a body: exactly TWO broad vertical straps join ONE broad horizontal chest strap, one large plain RECTANGULAR BLANK ROLE PATCH centered on the chest strap. ONE large blank DOG TAG hangs below on a short stout loop. Broad empty black interior and at most two large strap cuts. No armour, tactical plate, weapon, head, uniform rank, letters, numbers, tiny buckles or chain links.")]),
    dict(key="profession", name="Domyślna Profesja · fach", source="items/subclass.svg",
         config="Item.subclass", concepts=[
             ("Identyfikator na kieszeni", "ONE broad WORK-JACKET POCKET with a simple pointed bottom and ONE plain rectangular OCCUPATIONAL ID BADGE clipped to its top edge. Badge has ONE large blank black name bar and ONE broad clip, no portrait and no text. Pocket has one broad flap seam only. Distinct compact profession credential, no dog tag, full torso, helmet, letters, numbers, insignia or tiny stitching."),
             ("Karta fachowca", "ONE stout rectangular OCCUPATIONAL ID CARD on ONE short broad LANYARD LOOP, with ONE complete plain thick CARPENTER PENCIL diagonally beside it. Card contains ONE large blank black name bar and no other markings. Two objects separated clearly, ordinary practical credential suggesting any learned trade, no person, dog tag, helmet, letters, numbers, tiny details or fine lanyard braid."),
             ("Fach w ręku", "ONE natural ADULT HAND with one short complete rolled work-shirt cuff holds ONE plain rectangular OCCUPATIONAL ID CARD between a coherent thumb and four fingers. Show only hand, cuff and card, simple broad anatomy, card has ONE large blank black name bar and one broad corner cut. No portrait, letters, numbers, rank, dog tag, helmet, full person, fine fingernails or extra fingers.")])
]


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def write(file, value):
    file.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def prepare():
    for number in BATCHES:
        assert not (REVIEW / f"candidates/batch-{number}").exists(), "Batch already allocated"
        assert not (ROOT / f"dev/icons/in/Batch_{number}.png").exists(), "Input already exists"
    refs = ["icons/abilities/szkolenie-w-broni.webp", "icons/proficiencies/umiejetnosci.webp",
            "icons/items/loot/manierka.png"]
    canvas = Image.new("RGB", (768, 256), "black")
    for index, source in enumerate(refs):
        with Image.open(ROOT / source) as original:
            mask = original.convert("RGBA").getchannel("A")
            mask = ImageOps.contain(mask.crop(mask.getbbox()), (204, 204), Image.Resampling.LANCZOS)
            canvas.paste("white", (index * 256 + (256 - mask.width) // 2,
                                  (256 - mask.height) // 2,
                                  index * 256 + (256 - mask.width) // 2 + mask.width,
                                  (256 - mask.height) // 2 + mask.height), mask)
    jobs = []
    for index, number in enumerate(BATCHES):
        directory = REVIEW / f"candidates/batch-{number}"
        (directory / "raw").mkdir(parents=True)
        canvas.save(directory / "raw/style-reference.png")
        frozen = []
        for cell, subject in enumerate(SUBJECTS, 1):
            key = subject["key"]
            label, request = subject["concepts"][index]
            target = f"icons/defaults/{key}.svg"
            assert not (ROOT / target).exists() and not (ROOT / target.replace(".svg", ".webp")).exists()
            frozen.append(dict(key=key, name=subject["name"], concept=label, cell=cell,
                target=target, prospectiveTargets=[target, target.replace(".svg", ".webp")],
                deliveryTargets=[], itemId=f"default-20261128-{key}",
                request=request, context=f"CONFIG.DND5E.defaultArtwork.{subject['config']}",
                currentSource=f"systems/dnd5e/icons/svg/{subject['source']}"))
        prompt = (
            "Use case: stylized-concept. Asset type: tiny WHITE inventory and default-document GLYPHS for Neuroshima, a serious utilitarian post-apocalyptic tabletop game.\n"
            "Create ONE SQUARE 3-by-3 ATLAS with NINE EQUAL INVISIBLE CELLS in STRICT ROW-MAJOR ORDER. "
            "ONLY cells 1 through 5 contain a glyph; cells 6 through 9 must remain COMPLETELY EMPTY BLACK. "
            "Each complete subject must fit within the middle 60 PERCENT of its cell, with at least 20 percent BLACK padding on every side. "
            "Never cross a cell boundary. Perfectly clean solid BLACK #000000 background, PURE SOLID WHITE #FFFFFF silhouettes, only a few BROAD BLACK negative-space cuts. "
            "Attached image is a STYLE-ONLY reference strip of three approved existing glyphs. Match their sober broad masses and restrained stencil detail; do NOT reproduce their subjects or their three-cell strip layout. "
            "These assets must read at 16/24/32 px. SIMPLIFY RUTHLESSLY: silhouette first, large gaps, no fine detail. "
            "Natural neutral ADULT human proportions wherever people appear. Plain practical clothes, restrained or featureless faces. "
            "NO anime, manga, chibi, pretty hero faces, spiky hair, repeated bearded macho portraits, medieval fantasy, decorative frame, visible grid, labels, text, letters, numbers, logos, gradient, gray, shading, hatching, dithering, distress, speckles, tiny lines or watermark. "
            "All limbs, hands, weapons and objects complete. No gore or injury. No filler symbols in unused cells.\nROW-MAJOR CONTENTS:\n"
            + "\n".join(f"{s['cell']}. {s['key']}: {s['request']}" for s in frozen)
            + "\n6. EMPTY BLACK.\n7. EMPTY BLACK.\n8. EMPTY BLACK.\n9. EMPTY BLACK."
        )
        write(directory / "batch.json", dict(batch=number, date=DATE,
            purpose="Default artwork: three distinct concepts per subject", variant="ABC"[index],
            partialAtlas=True, emptyCells=[6, 7, 8, 9], subjects=frozen))
        write(directory / "prompts.json", dict(tool="OpenAI built-in image_gen", model=None, date=DATE,
            reference="raw/style-reference.png", referenceRoles=["Style only; three existing approved white glyphs"],
            atlas=prompt, targetedCorrections=[]))
        write(directory / "style-reference.json", dict(sources=[dict(source=r, sha256=sha(ROOT / r)) for r in refs]))
        jobs.append(dict(batch=number, variant="ABC"[index], count=5, prompt=prompt,
            reference=directory.relative_to(ROOT).as_posix() + "/raw/style-reference.png"))
    write(HERE / "jobs.json", jobs)
    write(HERE / "subjects.json", SUBJECTS)
    print(json.dumps(dict(batches=BATCHES, subjects=5, candidates=15)))


def register():
    before = read(REVIEW / "manifest.json")
    feedback = (REVIEW / "feedback.json").read_bytes()
    old_ids = {item["id"] for item in before["items"]}
    incoming = {}
    for number in BATCHES:
        directory = REVIEW / f"candidates/batch-{number}"
        batch, checked = read(directory / "batch.json"), read(directory / "validated.json")
        assert checked["batch"] == number and checked["validatedMasks"] == 5
        atlas = directory / f"raw/batch-{number}-atlas-a.png"
        write(directory / "generation-status.json", dict(tool="OpenAI built-in image_gen", result="success",
            raw=atlas.relative_to(directory).as_posix(), rawSha256=sha(atlas),
            variant=batch["variant"], validatedMasks=5, sourceAtlasPreserved=True))
        for subject in batch["subjects"]:
            key = subject["key"]
            assert sha(directory / f"{key}.png") == checked["candidateHashes"][key]
            assert all(not (ROOT / target).exists() for target in subject["prospectiveTargets"])
            if key not in incoming:
                source = ROOT.parent.parent / subject["currentSource"]
                snapshot = directory / f"raw/current-{key}.svg"
                shutil.copyfile(source, snapshot)
                incoming[key] = dict(id=subject["itemId"], name=subject["name"],
                    tier="Domyślne grafiki · trzy koncepcje A/B/C", batch=number, batches=BATCHES,
                    target=subject["target"], prospectiveTargets=subject["prospectiveTargets"],
                    deliveryTargets=[], context=f"{subject['context']}; domyślna grafika dokumentu; 16–64 px.",
                    request="Wybierz jedną z trzech koncepcji lub zapisz uwagi do poprawy. Integracja po zatwierdzeniu.",
                    current=dict(src=f"candidates/batch-{number}/raw/{snapshot.name}", note="Obecna domyślna grafika dnd5e, skopiowana bez zmian."),
                    currentSource=dict(source=subject["currentSource"], sha256=sha(source)), candidates=[])
            incoming[key]["candidates"].append(dict(id=f"batch{number}-{key}",
                label=f"{batch['variant']} · {subject['concept']}",
                src=f"candidates/batch-{number}/{key}.png", note=subject["request"],
                prompt=f"candidates/batch-{number}/prompts.json", sha256=checked["candidateHashes"][key]))
    assert len(incoming) == 5 and all(len(card["candidates"]) == 3 for card in incoming.values())
    assert not old_ids.intersection(card["id"] for card in incoming.values()), "Already registered"
    write(HERE / "manifest-items.json", dict(title="5 domyślnych grafik · po trzy koncepcje A/B/C", updated=DATE, items=list(incoming.values())))
    shutil.copyfile(REVIEW / "manifest.json", HERE / "manifest-before-registration.json.bak")
    subprocess.run(["node", "dev/icons/review/merge_batch_manifest.mjs", "dev/icons/default-pass/manifest-items.json"], cwd=ROOT, check=True)
    after = read(REVIEW / "manifest.json")
    for card in before["items"]:
        assert next(c for c in after["items"] if c["id"] == card["id"]) == card
    assert (REVIEW / "feedback.json").read_bytes() == feedback, "Feedback changed during registration"
    report = dict(date=DATE, batches=BATCHES, subjects=5, candidates=15, generator="OpenAI built-in image_gen",
        generationCalls=3, olderCardsPreserved=len(before["items"]), olderCardsUnchanged=True,
        feedbackUnchanged=True, feedbackSha256=hashlib.sha256(feedback).hexdigest(),
        inspectionSizes=[64, 32, 24, 16], installed=0)
    write(HERE / "registered.json", report)
    print(json.dumps(report))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--register", action="store_true")
    args = parser.parse_args()
    register() if args.register else prepare()
