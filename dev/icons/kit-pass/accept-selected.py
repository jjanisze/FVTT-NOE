"""Incremental exact-mask delivery with separate receipts for each review round."""
import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode=True
ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
REVIEW=ROOT/"dev/icons/review"
sys.path.insert(0,str(ROOT/"dev/icons/placeholder-pass"))
from class_options_92 import validate_mask


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def write(file,data):
    temporary=file.with_suffix(file.suffix+".tmp")
    temporary.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    temporary.replace(file)


def verify():
    cards={c["id"]:c for c in read(REVIEW/"manifest.json")["items"]}
    feedback=read(REVIEW/"feedback.json")["items"]
    receipts=[HERE/"reviewed-installed.json",*sorted(HERE.glob("reviewed-installed-r*.json"))]
    count=0
    for receipt in receipts:
        for row in read(receipt)["installed"]:
            assert cards[row["itemId"]]["status"]=="resolved"
            assert feedback[row["itemId"]]==row["feedback"]
            for file in row["files"]:
                assert sha(ROOT/file["path"])==file["sha256"]
            count+=1
    print(f"Verified {count} approved deliveries, exact pixels and saved decisions")
    return count


def deliver(round_number,expected,apply):
    receipt=HERE/f"reviewed-installed-r{round_number}.json"
    if receipt.exists():
        verify()
        return
    manifest_file,feedback_file=REVIEW/"manifest.json",REVIEW/"feedback.json"
    manifest_bytes,feedback_bytes=manifest_file.read_bytes(),feedback_file.read_bytes()
    manifest,feedback=json.loads(manifest_bytes),json.loads(feedback_bytes)["items"]
    before=verify()
    plan=[]
    for card in manifest["items"]:
        if not card["id"].startswith("kit-20261127-") or card.get("status")=="resolved":
            continue
        saved=feedback[card["id"]]
        if saved["decision"]!="approve":
            continue
        selected=next(c for c in card["candidates"] if c["id"]==saved["candidateId"])
        source=(REVIEW/selected["src"]).resolve()
        assert source.is_relative_to((REVIEW/"candidates").resolve())
        assert sha(source)==selected["sha256"]==read(source.parent/"validated.json")["candidateHashes"][source.stem]
        validate_mask(source.parent,source.stem)
        target=(ROOT/card["target"]).resolve()
        assert target.is_relative_to((ROOT/"icons").resolve())
        assert not any(target.with_suffix(ext).exists() for ext in [".svg",".webp",".png"])
        plan.append((card,saved,selected,source,target))
    assert len(plan)==expected, f"Expected {expected} newly approved subjects, found {len(plan)}"
    assert manifest_file.read_bytes()==manifest_bytes and feedback_file.read_bytes()==feedback_bytes
    print(f"Preflight: {expected} exact approved masks; no production files will be overwritten")
    if not apply:
        return
    (HERE/f"delivery-r{round_number}-manifest-before.json.bak").write_bytes(manifest_bytes)
    installed=[]
    for card,saved,selected,source,target in plan:
        target.parent.mkdir(parents=True,exist_ok=True)
        files=[]
        for ext in [".svg",".webp"]:
            destination=target.with_suffix(ext)
            shutil.copyfile(source.with_suffix(ext),destination)
            assert sha(destination)==sha(source.with_suffix(ext))
            files.append(dict(path=destination.relative_to(ROOT).as_posix(),sha256=sha(destination)))
        card["status"]="resolved"
        installed.append(dict(itemId=card["id"],candidateId=selected["id"],source=selected["src"],feedback=saved,files=files))
    assert feedback_file.read_bytes()==feedback_bytes
    total=before+expected
    manifest.update(title=f"{38-total} poprawki · {total} zatwierdzonych grafik dostarczonych",updated="2026-11-28")
    write(manifest_file,manifest)
    write(receipt,dict(date="2026-11-28",round=round_number,installed=installed,feedbackPreserved=True,
        feedbackSha256=hashlib.sha256(feedback_bytes).hexdigest(),installedTotal=total,remainingSubjects=38-total))
    verify()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--round",type=int)
    parser.add_argument("--expected",type=int)
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    if args.check:
        verify()
    else:
        assert args.round and args.round>=3 and args.expected and 1<=args.expected<=38
        deliver(args.round,args.expected,args.apply)
