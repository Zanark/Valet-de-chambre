import hashlib
import json
from pathlib import Path
import subprocess
import sys


SOURCE = "e125162114340fb4c96bd6301106f7a6c93307eb"
LF_STATIC_FILES = (
    "editorial/quality/v1/render.json",
    "fonts/Inter-LICENSE.txt",
    "fonts/OFL.txt",
)


def prepare(root, manifest):
    receipt = json.loads(manifest.read_text(encoding="utf-8"))
    if receipt["source"] != SOURCE:
        raise ValueError("Release source is not the qualified wallpaper revision")
    for name in LF_STATIC_FILES:
        data = subprocess.check_output(["git", "-C", str(root), "show", f"{SOURCE}:public/{name}"])
        if hashlib.sha256(data).hexdigest() != receipt["artifactFiles"][name]:
            raise ValueError(f"Canonical static input is not the qualified file: {name}")
        path = root / "public" / name
        if path.read_bytes().replace(b"\r\n", b"\n") != data:
            raise ValueError(f"Static input differs beyond checkout line endings: {name}")
        path.write_bytes(data)
    print("Restored canonical LF bytes for three qualified static inputs before building")


def verify(root, dist, manifest):
    receipt = json.loads(manifest.read_text(encoding="utf-8"))
    if receipt["source"] != SOURCE:
        raise ValueError("Release source is not the qualified wallpaper revision")
    qualification = receipt["localQualification"]
    cases = qualification["caseIds"]
    if len(cases) != 170 or len(set(cases)) != 170:
        raise ValueError("Expected 170 distinct locally qualified browser cases")
    if any(qualification[key] != 0 for key in ("failures", "skips", "flakes", "retries")):
        raise ValueError("Local qualification contains failures, skips, flakes or retries")
    captures = qualification["paintedCaptures"]
    if {capture["theme"] for capture in captures} != {"dark", "light"} or len(captures) != 2:
        raise ValueError("Both painted wallpaper themes must be qualified")
    for capture in captures:
        if capture["closePairs"] <= 80 or not 0 <= capture["peak"] < 12:
            raise ValueError("Painted wallpaper qualification exceeds the existing strict gate")
        if capture["pixelRatio"] != 1 or capture["raster"] != [1280, 627]:
            raise ValueError("Local qualification must use the default-density desktop capture")
    subprocess.run(
        ["git", "-C", str(root), "diff", "--exit-code", SOURCE, "--",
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
    if len(expected_files) != 666 or actual_files != set(expected_files):
        raise ValueError("Built artifact must contain exactly the 666 qualified files")
    for name, expected in expected_files.items():
        path = dist / name
        if path.is_symlink():
            raise ValueError(f"Artifact contains a symbolic link: {name}")
        data = path.read_bytes()
        if name == "index.html":
            data = data.replace(b"\r\n", b"\n")
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Built artifact differs from local qualification: {name}")
    print(f"Verified {SOURCE}: 170 locally qualified browser cases; 666 matching artifact files")
    print("Hosted screencast cadence remains unqualified; this is the explicit manual release path.")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit("Usage: verify-qualified-release.py ROOT DIST MANIFEST | prepare ROOT MANIFEST")
    if sys.argv[1] == "prepare":
        prepare(Path(sys.argv[2]), Path(sys.argv[3]))
    else:
        verify(*(Path(value) for value in sys.argv[1:]))
