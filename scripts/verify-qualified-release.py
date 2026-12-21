import hashlib
import json
from pathlib import Path
import subprocess
import sys


SOURCE = "e125162114340fb4c96bd6301106f7a6c93307eb"
QUALIFIED_SOURCES = {
    SOURCE: (170, 666),
    "3de92232fc77d0b3d8e4c6d7e5bfa75722595a9a": (173, 685),
    "7660dd1acc5290b98ea1933498ece52e888f5b4c": (173, 685),
    "d0a44ff18827bbb36a587943d962c8cb9ea9b16d": (175, 690),
}
GARMENT_RELEASES = {
    "816331db064e3f7f473907931a98eebddfe6ee16": {
        "cases": 18, "artifacts": 713,
        "garments": ("black-henley", "maroon-henley", "green-henley", "white-henley"),
    },
}


def release_identity(receipt):
    source = receipt["source"]
    if source in GARMENT_RELEASES:
        contract = GARMENT_RELEASES[source]
        return source, contract["cases"], contract["artifacts"]
    if source not in QUALIFIED_SOURCES:
        raise ValueError("Release source has no reviewed qualification contract")
    return source, *QUALIFIED_SOURCES[source]


def verify_local_qualification(receipt):
    source, expected_cases, _ = release_identity(receipt)
    qualification = receipt["localQualification"]
    cases = qualification["caseIds"]
    if len(cases) != expected_cases or len(set(cases)) != expected_cases:
        raise ValueError(f"Expected {expected_cases} distinct locally qualified browser cases")
    if any(qualification[key] != 0 for key in ("failures", "skips", "flakes", "retries")):
        raise ValueError("Local qualification contains failures, skips, flakes or retries")
    if source in GARMENT_RELEASES:
        if qualification.get("scope") != "garment-integration":
            raise ValueError("Garment release must explicitly declare its narrower qualification scope")
        titles = qualification["caseTitles"]
        if set(titles) != set(cases):
            raise ValueError("Every scoped case must retain its qualified title")
        for garment in GARMENT_RELEASES[source]["garments"]:
            matching = [title for title in titles.values() if title.startswith(f"{garment} onboarding ")]
            if len(matching) != 2 or not all(any(title.endswith(f"{width}px") for title in matching)
                                            for width in (1440, 390)):
                raise ValueError(f"Missing responsive exact-ID qualification: {garment}")
        inventory = qualification["inventoryCaseIds"]
        if len(inventory) != 9 or len(set(inventory)) != 9 or not set(inventory) <= set(cases):
            raise ValueError("Expected nine distinct inventory-sensitive scoped cases")
        if "missing raster assets and blocked legacy storage remain explicit and usable" not in titles.values():
            raise ValueError("Missing raster/storage failure qualification")
        if qualification.get("paintedCaptures") != []:
            raise ValueError("Scoped garment receipt must not imply wallpaper optical qualification")
        return
    if qualification.get("scope", "complete") != "complete":
        raise ValueError("Historical full release cannot use a scoped garment qualification")
    captures = qualification["paintedCaptures"]
    if {capture["theme"] for capture in captures} != {"dark", "light"} or len(captures) != 2:
        raise ValueError("Both painted wallpaper themes must be qualified")
    for capture in captures:
        if capture["closePairs"] <= 80 or not 0 <= capture["peak"] < 12:
            raise ValueError("Painted wallpaper qualification exceeds the existing strict gate")
        if capture["pixelRatio"] != 1 or capture["raster"] != [1280, 627]:
            raise ValueError("Local qualification must use the default-density desktop capture")


def prepare(root, manifest):
    receipt = json.loads(manifest.read_text(encoding="utf-8"))
    source, _, _ = release_identity(receipt)
    restored = 0
    for name, expected in receipt["artifactFiles"].items():
        path = root / "public" / name
        if path.suffix not in {".json", ".txt", ".svg", ".html", ".css", ".js"} or not path.is_file():
            continue
        data = subprocess.check_output(["git", "-C", str(root), "show", f"{source}:public/{name}"])
        canonical = data.replace(b"\r\n", b"\n")
        candidates = (data, canonical, canonical.replace(b"\n", b"\r\n"))
        qualified = next((candidate for candidate in candidates
                          if hashlib.sha256(candidate).hexdigest() == expected), None)
        if qualified is None:
            raise ValueError(f"Qualified static input differs from canonical source: {name}")
        if path.read_bytes().replace(b"\r\n", b"\n") != canonical:
            raise ValueError(f"Static input differs beyond checkout line endings: {name}")
        path.write_bytes(qualified)
        restored += 1
    print(f"Restored exact qualified line endings for {restored} static inputs before building")


def verify(root, dist, manifest):
    receipt = json.loads(manifest.read_text(encoding="utf-8"))
    source, expected_cases, expected_count = release_identity(receipt)
    verify_local_qualification(receipt)
    subprocess.run(
        ["git", "-C", str(root), "diff", "--exit-code", source, "--",
         "src", "public", "tests", "package.json", "package-lock.json",
         "index.html", "vite.config.ts", "tsconfig.json", "playwright.config.ts"],
        check=True,
    )
    for name, expected in receipt["sourceFiles"].items():
        data = (root / name).read_bytes().replace(b"\r\n", b"\n")
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Qualified source differs: {name}")
    expected_files = receipt["artifactFiles"]
    actual_files = {path.relative_to(dist).as_posix() for path in dist.rglob("*") if path.is_file()}
    if len(expected_files) != expected_count or actual_files != set(expected_files):
        raise ValueError(f"Built artifact must contain exactly the {expected_count} qualified files")
    for name, expected in expected_files.items():
        path = dist / name
        if path.is_symlink():
            raise ValueError(f"Artifact contains a symbolic link: {name}")
        data = path.read_bytes()
        if name == "index.html":
            data = data.replace(b"\r\n", b"\n")
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Built artifact differs from local qualification: {name}")
    print(f"Verified {source}: {expected_cases} locally qualified browser cases; {expected_count} matching artifact files")
    if source in GARMENT_RELEASES:
        print("Scope: garment integration. Wallpaper optical and actual-public verification are separate follow-ups.")
    else:
        print("Hosted screencast cadence remains unqualified; this is the explicit manual release path.")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit("Usage: verify-qualified-release.py ROOT DIST MANIFEST | prepare ROOT MANIFEST")
    if sys.argv[1] == "prepare":
        prepare(Path(sys.argv[2]), Path(sys.argv[3]))
    else:
        verify(*(Path(value) for value in sys.argv[1:]))
