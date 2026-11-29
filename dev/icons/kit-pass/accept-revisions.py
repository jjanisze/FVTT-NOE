"""Install the nine approved second-round selections without rewriting the first receipt."""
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
RECEIPT = HERE / "reviewed-installed-r2.json"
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
    manifest = {c["id"]:c for c in read(REVIEW / "manifest.json")["items"]}
    feedback = read(REVIEW / "feedback.json")["items"]
    for receipt in [read(HERE / "reviewed-installed.json"), read(RECEIPT)]:
        for record in receipt["installed"]:
            assert manifest[record["itemId"]]["status"] == "resolved"
            assert feedback[record["itemId"]] == record["feedback"]
            for file in record["files"]:
                assert sha(ROOT / file["path"]) == file["sha256"]
    print("Verified all 33 approved deliveries and unchanged saved decisions")


def main(apply):
    if RECEIPT.exists():
        verify()
        return
    manifest_file, feedback_file = REVIEW / "manifest.json", REVIEW / "feedback.json"
    manifest_bytes, feedback_bytes = manifest_file.read_bytes(), feedback_file.read_bytes()
    manifest, feedback = json.loads(manifest_bytes), json.loads(feedback_bytes)["items"]
    pending = [c for c in manifest["items"] if c["id"].startswith("kit-20261127-") and c.get("status") != "resolved"]
    plan = []
    for card in pending:
        saved = feedback[card["id"]]
        if saved["decision"] != "approve":
            continue
        candidate = next(c for c in card["candidates"] if c["id"] == saved["candidateId"])
        source = (REVIEW / candidate["src"]).resolve()
        assert source.is_relative_to((REVIEW / "candidates").resolve())
        assert sha(source) == candidate["sha256"] == read(source.parent / "validated.json")["candidateHashes"][source.stem]
        validate_mask(source.parent, source.stem)
        target = (ROOT / card["target"]).resolve()
        assert target.is_relative_to((ROOT / "icons").resolve())
        assert not any(target.with_suffix(e).exists() for e in [".svg", ".webp", ".png"])
        plan.append((card, saved, candidate, source, target))
    assert len(pending) == 14 and len(plan) == 9
    assert manifest_file.read_bytes() == manifest_bytes and feedback_file.read_bytes() == feedback_bytes
    print("Preflight: nine approved selections, exact masks validated, targets unused")
    if not apply:
        return
    (HERE / "delivery-r2-manifest-before.json.bak").write_bytes(manifest_bytes)
    installed=[]
    for card, saved, candidate, source, target in plan:
        target.parent.mkdir(parents=True, exist_ok=True)
        files=[]
        for ext in [".svg", ".webp"]:
            destination=target.with_suffix(ext)
            shutil.copyfile(source.with_suffix(ext), destination)
            assert sha(destination) == sha(source.with_suffix(ext))
            files.append(dict(path=destination.relative_to(ROOT).as_posix(), sha256=sha(destination)))
        card["status"]="resolved"
        installed.append(dict(itemId=card["id"], candidateId=candidate["id"], source=candidate["src"], feedback=saved, files=files))
    assert feedback_file.read_bytes() == feedback_bytes
    manifest.update(title="5 Cech do poprawy · 33 zatwierdzone grafiki dostarczone", updated="2026-11-28")
    write(manifest_file, manifest)
    write(RECEIPT, dict(date="2026-11-28", round=2, installed=installed, feedbackPreserved=True,
        feedbackSha256=hashlib.sha256(feedback_bytes).hexdigest(), remainingRevisions=5))
    verify()


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    verify() if args.check else main(args.apply)
