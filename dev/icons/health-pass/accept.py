"""Deliver exact GM-selected health masks without altering saved feedback."""
import argparse
import hashlib
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
sys.path.insert(0, str(ROOT / "dev/icons/placeholder-pass"))
from class_options_92 import validate_mask


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def write(file, data):
    temporary = file.with_suffix(file.suffix + ".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(file)


def verify():
    receipts = [HERE / "reviewed-installed.json", *sorted(HERE.glob("reviewed-installed-r*.json"))]
    cards = {c["id"]: c for c in read(REVIEW / "manifest.json")["items"]}
    feedback = read(REVIEW / "feedback.json")["items"]
    total = 0
    for file in receipts:
        receipt = read(file)
        for row in receipt["installed"]:
            assert cards[row["itemId"]]["status"] == "resolved"
            assert feedback[row["itemId"]] == row["feedback"]
            for installed in row["files"]:
                assert sha(ROOT / installed["path"]) == installed["sha256"]
            total += 1
    print(f"Verified {total} exact approved health SVG/WEBP deliveries and saved decisions")
    return total


def deliver(apply, round_number=1, expected=13):
    receipt = HERE / ("reviewed-installed.json" if round_number == 1 else f"reviewed-installed-r{round_number}.json")
    if receipt.exists():
        verify()
        return
    manifest_file, feedback_file = REVIEW / "manifest.json", REVIEW / "feedback.json"
    manifest_bytes, feedback_bytes = manifest_file.read_bytes(), feedback_file.read_bytes()
    manifest, feedback = json.loads(manifest_bytes), json.loads(feedback_bytes)["items"]
    plan = []
    for card in manifest["items"]:
        if not card["id"].startswith("health-20261129-"):
            continue
        if card.get("status") == "resolved":
            continue
        saved = feedback[card["id"]]
        if saved["decision"] != "approve":
            continue
        selected = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
        source = (REVIEW / selected["src"]).resolve()
        assert source.is_relative_to((REVIEW / "candidates").resolve())
        assert sha(source) == selected["sha256"] == read(source.parent / "validated.json")["candidateHashes"][source.stem]
        validate_mask(source.parent, source.stem)
        target = (ROOT / card["target"]).resolve()
        assert target.is_relative_to((ROOT / "icons").resolve()) and target.parent.name in {"choroby", "fobie"}
        assert all(not target.with_suffix(ext).exists() for ext in [".svg", ".webp", ".png"])
        plan.append((card, saved, selected, source, target))
    assert len(plan) == expected, f"Expected {expected} approvals, found {len(plan)}"
    print(f"Preflight: {expected} approved health glyphs, no existing production files overwritten")
    if not apply:
        return
    assert manifest_file.read_bytes() == manifest_bytes and feedback_file.read_bytes() == feedback_bytes
    (HERE / f"delivery-manifest-before-r{round_number}.json.bak").write_bytes(manifest_bytes)
    installed = []
    for card, saved, selected, source, target in plan:
        target.parent.mkdir(parents=True, exist_ok=True)
        files = []
        for ext in [".svg", ".webp"]:
            destination = target.with_suffix(ext)
            shutil.copyfile(source.with_suffix(ext), destination)
            assert sha(destination) == sha(source.with_suffix(ext))
            files.append(dict(path=destination.relative_to(ROOT).as_posix(), sha256=sha(destination)))
        card["status"] = "resolved"
        installed.append(dict(itemId=card["id"], candidateId=selected["id"], feedback=saved, files=files))
    write(manifest_file, manifest)
    assert feedback_file.read_bytes() == feedback_bytes
    write(receipt, dict(date=datetime.now(ZoneInfo("Europe/Warsaw")).date().isoformat(),
        installed=installed, exactApprovedPixels=True, feedbackUnchanged=True))
    verify()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--round", type=int, default=1)
    parser.add_argument("--expected", type=int, default=13)
    args = parser.parse_args()
    verify() if args.check else deliver(args.apply, args.round, args.expected)
