"""Deliver only exact approved kit glyphs; preserve every review decision."""
import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
REVIEW = ROOT / "dev/icons/review"
RECEIPT = HERE / "reviewed-installed.json"
sys.path.insert(0, str(ROOT / "dev/icons/placeholder-pass"))
from class_options_92 import validate_mask


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def write(file, data):
    temp = file.with_suffix(file.suffix + ".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(file)


def verify():
    receipt = read(RECEIPT)
    cards = {c["id"]: c for c in read(REVIEW / "manifest.json")["items"]}
    feedback = read(REVIEW / "feedback.json")["items"]
    for record in receipt["installed"]:
        assert cards[record["itemId"]]["status"] == "resolved"
        assert feedback[record["itemId"]] == record["feedback"]
        for target in record["files"]:
            assert sha(ROOT / target["path"]) == target["sha256"]
    print(f"Verified {len(receipt['installed'])} exact approved SVG/WEBP pairs; saved decisions preserved")


def main(apply):
    if RECEIPT.exists():
        verify()
        return
    manifest_path, feedback_path = REVIEW / "manifest.json", REVIEW / "feedback.json"
    before_manifest, before_feedback = manifest_path.read_bytes(), feedback_path.read_bytes()
    manifest, feedback = json.loads(before_manifest), json.loads(before_feedback)["items"]
    cards = [c for c in manifest["items"] if c["id"].startswith("kit-20261127-")]
    plan = []
    for card in cards:
        saved = feedback[card["id"]]
        if saved["decision"] != "approve":
            continue
        candidate = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
        source = (REVIEW / candidate["src"]).resolve()
        assert source.is_relative_to((REVIEW / "candidates").resolve())
        validation = read(source.parent / "validated.json")
        assert sha(source) == candidate["sha256"] == validation["candidateHashes"][source.stem]
        validate_mask(source.parent, source.stem)
        target = (ROOT / card["target"]).resolve()
        assert target.is_relative_to((ROOT / "icons/items/loot").resolve())
        assert not any(target.with_suffix(ext).exists() for ext in (".svg", ".webp", ".png"))
        plan.append((card, saved, candidate, source, target))
    assert len(cards) == 38 and len(plan) == 24
    assert manifest_path.read_bytes() == before_manifest and feedback_path.read_bytes() == before_feedback
    print("Preflight: 24 saved approvals, exact selected masks validated, delivery paths unused")
    if not apply:
        return
    (HERE / "delivery-manifest-before.json.bak").write_bytes(before_manifest)
    installed = []
    for card, saved, candidate, source, target in plan:
        files = []
        for ext in (".svg", ".webp"):
            destination = target.with_suffix(ext)
            shutil.copyfile(source.with_suffix(ext), destination)
            assert sha(destination) == sha(source.with_suffix(ext))
            files.append(dict(path=destination.relative_to(ROOT).as_posix(), sha256=sha(destination)))
        card["status"] = "resolved"
        installed.append(dict(itemId=card["id"], candidateId=candidate["id"], source=candidate["src"], feedback=saved, files=files))
    assert feedback_path.read_bytes() == before_feedback
    manifest.update(title="14 grafik do poprawy · 24 zatwierdzone dostarczone", updated="2026-11-28")
    write(manifest_path, manifest)
    write(RECEIPT, dict(date="2026-11-28", installed=installed, feedbackPreserved=True,
        feedbackSha256=hashlib.sha256(before_feedback).hexdigest(), revisions=14, generatedWith="OpenAI built-in image_gen"))
    verify()


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--apply", action="store_true")
    p.add_argument("--check", action="store_true")
    a = p.parse_args()
    verify() if a.check else main(a.apply)
