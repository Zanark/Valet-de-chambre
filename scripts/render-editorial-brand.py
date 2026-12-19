"""Verify the historical photo rollback; rejected matte rendering is disabled."""

import argparse
import hashlib
import json
from pathlib import Path


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def verify(root):
    directory = root / "public" / "editorial" / "combinations"
    presentation = read(directory / "sources" / "editorial-presentations.json")
    legacy_path = directory / "sources" / "editorial-covers.json"
    legacy = read(legacy_path)
    historical = {row["path"]: row for group in legacy["batches"].values() for row in group["outputs"]}
    outputs = {row["path"]: row for row in presentation["outputs"]}
    if len(outputs) != 114 or set(outputs) != set(historical):
        raise ValueError("The complete57 historical clean/cover pairs must remain active.")
    if presentation["source"]["receiptSHA256"] != sha(legacy_path):
        raise ValueError("Historical source receipt changed.")
    if presentation["brandCorrection"]["status"] != "blocked":
        raise ValueError("Historical CHAMBERE must not be described as corrected CHAMBRE.")
    revisions = read(root / "src" / "editorial-image-revisions.json")
    for path, output in outputs.items():
        if output["sha256"] != historical[path]["sha256"] or sha(directory / path) != output["sha256"]:
            raise ValueError(f"Historical bytes changed: {path}")
        pair = output["pairedPhoto"]
        if outputs[pair["path"]]["sha256"] != pair["sha256"]:
            raise ValueError(f"Historical editions were mixed: {path}")
        if revisions[f"combinations/{path[:-5]}"] != output["sha256"][:12]:
            raise ValueError(f"Stale image revision: {path}")
    pose = read(directory / "sources" / "editorial-pose-review.json")
    if pose["reviewedReplacements"] or pose["catalogueWideRuleSatisfied"]:
        raise ValueError("Held newer editions must not be claimed active or globally unique.")
    if tuple(map(len, (pose["lockedAnchors"], pose["retainedOriginals"],
                      pose["heldQualifiedPhotos"], pose["unresolvedOriginals"]))) != (3, 54, 22, 32):
        raise ValueError("The rollback partition must remain3 anchors+54 originals,22 held+32 unresolved.")
    for item in pose["heldQualifiedPhotos"]:
        if item["active"] or sha(directory / item["intendedPath"]) == item["heldCleanSHA256"]:
            raise ValueError(f"A held newer photograph became active: {item['identity']}")
    print("Verified114 historical files, matching revisions and3+54 active/22 held/32 unresolved partition. CHAMBRE correction remains blocked.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    if not args.verify:
        parser.error("Matte re-export disabled. Only --verify is permitted; this command never writes artwork.")
    verify(args.root.resolve(strict=True))
