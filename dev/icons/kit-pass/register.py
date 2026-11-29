"""Register validated A/B pairs through the existing review manifest merger."""
import argparse
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
DATE = "2026-11-27"
BATCHES = list(range(129, 139))
ABILITIES = dict(sila="strength", zrecznosc="dexterity", kondycja="constitution",
                 inteligencja="intelligence", madrosc="wisdom", charyzma="charisma")


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def write(file, data):
    file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def correction():
    directory = REVIEW / "candidates/batch-138"
    prompts = read(directory / "prompts.json")
    item = read(HERE / "strength-correction.json")
    assert (directory / item["output"]).is_file()
    prompts["targetedCorrections"] = [item]
    write(directory / "prompts.json", prompts)


def register(core_bag):
    before = read(REVIEW / "manifest.json")
    feedback = (REVIEW / "feedback.json").read_bytes()
    incoming = {}
    for number in BATCHES:
        directory = REVIEW / f"candidates/batch-{number}"
        batch = read(directory / "batch.json")
        checked = read(directory / "validated.json")
        assert checked["batch"] == number and checked["validatedMasks"] == len(batch["subjects"])
        write(directory / "generation-status.json", dict(tool="OpenAI built-in image_gen", model=None,
            result="success", raw=f"raw/batch-{number}-atlas-a.png",
            rawSha256=sha(directory / f"raw/batch-{number}-atlas-a.png"), variant=batch["variant"],
            validatedMasks=len(batch["subjects"]), sourceAtlasPreserved=True,
            targetedCorrections=[dict(output=c["output"], sha256=sha(directory / c["output"]))
                for c in read(directory / "prompts.json")["targetedCorrections"]]))
        for subject in batch["subjects"]:
            key = subject["key"]
            assert sha(directory / f"{key}.png") == checked["candidateHashes"][key]
            for target in subject["prospectiveTargets"]:
                assert not (ROOT / target).exists(), f"Delivery target already exists: {target}"
            if key not in incoming:
                if key in ABILITIES:
                    source = ROOT.parent.parent / f"systems/dnd5e/icons/svg/abilities/{ABILITIES[key]}.svg"
                    label = "Current dnd5e animal heraldry; copied unchanged for comparison."
                elif key == "pancerz-lekki":
                    source = ROOT / "icons/armor/pancerz-skorzany.svg"
                    label = "Current leather-armour item reused for light proficiency."
                else:
                    source = core_bag
                    label = "Current core item-bag fallback; copied unchanged for comparison."
                snapshot = directory / f"raw/current-{key}.svg"
                shutil.copyfile(source, snapshot)
                incoming[key] = dict(id=subject["itemId"], name=subject["name"],
                    tier="Nowe braki · plecaki / Cechy / pancerz lekki · A i B",
                    batch=number, batches=[number, number + 1], target=subject["target"],
                    prospectiveTargets=subject["prospectiveTargets"],
                    context=("Cechy · abilities icon; okno Tworzenie postaci." if key in ABILITIES else
                             "Biegłości · wiersz Pancerz lekki." if key == "pancerz-lekki" else
                             "Sprzęt · Zawartość plecaków / Różności; inventory row at 24 px."),
                    request="Wybierz A albo B; oba warianty przedstawiają ten sam brakujący element w stylu istniejących białych glifów.",
                    current=dict(src=f"candidates/batch-{number}/raw/{snapshot.name}", note=label),
                    currentSource=dict(source=(f"systems/dnd5e/icons/svg/abilities/{ABILITIES[key]}.svg" if key in ABILITIES else
                                       "icons/armor/pancerz-skorzany.svg" if key == "pancerz-lekki" else "icons/svg/item-bag.svg"), sha256=sha(source)),
                    candidates=[])
            request = subject["request"]
            if number == 138 and key == "sila":
                request = "Bent asymmetric rebar; targeted correction replaces the U-shaped magnet-like first result."
            incoming[key]["candidates"].append(dict(id=f"batch{number}-{key}", label=f"{batch['variant']} · Batch {number}",
                src=f"candidates/batch-{number}/{key}.png", note=request,
                prompt=f"candidates/batch-{number}/prompts.json", sha256=checked["candidateHashes"][key]))
    assert len(incoming) == 38 and all(len(card["candidates"]) == 2 for card in incoming.values())
    old_ids = {card["id"] for card in before["items"]}
    assert not old_ids.intersection(card["id"] for card in incoming.values()), "Review already registered"
    manifest = dict(title="38 nowych grafik · po 2 warianty A/B · Batches 129–138", updated=DATE, items=list(incoming.values()))
    write(HERE / "manifest-items.json", manifest)
    shutil.copyfile(REVIEW / "manifest.json", HERE / "manifest-registration-before.json.bak")
    assert (REVIEW / "feedback.json").read_bytes() == feedback
    subprocess.run(["node", "dev/icons/review/merge_batch_manifest.mjs", "dev/icons/kit-pass/manifest-items.json"], cwd=ROOT, check=True)
    after = read(REVIEW / "manifest.json")
    for card in before["items"]:
        assert next(c for c in after["items"] if c["id"] == card["id"]) == card
    assert (REVIEW / "feedback.json").read_bytes() == feedback
    report = dict(date=DATE, batches=BATCHES, subjects=38, candidates=76,
        preservedOlderCards=len(before["items"]), olderCardsUnchanged=True, feedbackUnchanged=True,
        feedbackSha256=hashlib.sha256(feedback).hexdigest(), generator="OpenAI built-in image_gen",
        generationCalls=11, format="256x256 pure-white RGBA PNG, lossless WEBP and theme-aware SVG",
        inventoryInspectionSizes=[64, 32, 24, 16], installed=0)
    write(HERE / "registered.json", report)
    missing = ROOT / "dev/icons/MISSING.md"
    text = missing.read_text(encoding="utf-8")
    text = text.replace("129–138 reserved for two variants of all 38 open subjects", "129–138 generated: 76 candidates / 38 A-B review cards")
    text = text.replace("## Open requests", "## Open requests\n\nAll 38 subjects below have two generated candidates in the existing icon reviewer\n(Batches 129–138). [Prompts, validation and review receipt](kit-pass/README.md).\nRequests remain open until selected artwork is approved and delivered.\n", 1)
    missing.write_text(text, encoding="utf-8")
    print(json.dumps(report))


def verify():
    original = read(HERE / "production-before.json.bak")
    changed = [name for name, digest in original.items() if not (ROOT / name).is_file() or sha(ROOT / name) != digest]
    new = [file.relative_to(ROOT).as_posix() for folder in ["icons", "scripts", "packs"] for file in (ROOT / folder).rglob("*")
           if file.is_file() and file.name != "LOCK" and file.relative_to(ROOT).as_posix() not in original]
    cards = [c for c in read(REVIEW / "manifest.json")["items"] if c["id"].startswith("kit-20261127-")]
    assert len(cards) == 38 and sum(len(c["candidates"]) for c in cards) == 76
    report = dict(productionFilesChecked=len(original), productionChanged=changed, productionAdded=new,
        cards=len(cards), candidates=76, feedbackUnchangedSincePreparation=sha(REVIEW / "feedback.json") == sha(HERE / "feedback-before.json.bak"))
    write(HERE / "verification.json", report)
    print(json.dumps(report))
    assert not changed and not new, "Production changed; inspect concurrent changes before attributing them to this graphics pass"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--correction", action="store_true")
    parser.add_argument("--verify", action="store_true")
    parser.add_argument("--core-bag", type=Path)
    args = parser.parse_args()
    if args.correction:
        correction()
    elif args.verify:
        verify()
    else:
        assert args.core_bag and args.core_bag.is_file(), "Supply the installed core item-bag SVG"
        register(args.core_bag)
