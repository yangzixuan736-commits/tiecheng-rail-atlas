"""Check the actual debug APK using the Android SDK and the Python standard library."""
import hashlib
import os
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile

APP = Path(__file__).resolve().parents[1] / "app"
ASSETS = APP / "src/main/assets"
DEFAULT_APK = APP / "build/outputs/apk/debug/app-debug.apk"
ENTRY = "file:///android_asset/index.html"


def check(condition, message):
    if not condition:
        raise SystemExit("FAIL: " + message)


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.styles = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "script" and "src" in values:
            self.scripts.append(values["src"])
        if tag == "link" and values.get("rel") == "stylesheet":
            self.styles.append(values.get("href"))


def check_manifest(apk):
    home = os.getenv("ANDROID_HOME") or os.getenv("ANDROID_SDK_ROOT")
    check(home, "Set ANDROID_HOME to the Android SDK directory")
    aapt = Path(home) / "build-tools/34.0.0" / ("aapt.exe" if os.name == "nt" else "aapt")
    check(aapt.is_file(), f"Missing Android Build Tools 34.0.0 at {aapt}")
    info = subprocess.check_output([aapt, "dump", "badging", apk]).decode("utf-8", "replace")
    config = (APP / "build.gradle").read_text(encoding="utf-8")

    def setting(key):
        match = re.search(r"(?m)^\s*" + key + r"""\s+['"]?([\w.]+)""", config)
        check(match, f"Missing {key} in app/build.gradle")
        return match[1]

    pkg = setting("applicationId")
    version, code = setting("versionName"), setting("versionCode")
    check(pkg == "cn.tiecheng.atlas", "Unexpected applicationId")
    identity = f"package: name='{pkg}' versionCode='{code}' versionName='{version}'"
    check(info.startswith(identity), f"Expected {identity}")
    check("application-debuggable" in info.splitlines(), "Not a debug APK")
    check(f"launchable-activity: name='{pkg}.Main'" in info, "Missing Main launcher")
    for label, key in [("sdkVersion", "minSdk"), ("targetSdkVersion", "targetSdk")]:
        check(f"{label}:'{setting(key)}'" in info.splitlines(), f"Unexpected {label}")
    print(f"Manifest OK: {pkg} {version} ({code}), debuggable, launcher .Main")


def check_assets(apk):
    with ZipFile(apk) as z:
        names = z.namelist()
        check(len(names) == len(set(names)), "Duplicate ZIP entries")
        dex = (z.read(n) for n in names if re.fullmatch(r"classes\d*\.dex", n))
        check(any(ENTRY.encode() in data for data in dex), "Missing WebView URL in DEX")
        files = {p.relative_to(ASSETS).as_posix(): p for p in ASSETS.rglob("*") if p.is_file()}
        check("index.html" in files, "Missing source index.html")
        for name, src in files.items():
            path = "assets/" + name
            check(path in names, f"Missing {path} in APK")
            check(src.stat().st_size and z.read(path) == src.read_bytes(), f"Empty or stale {path}")

        page = Resources()
        page.feed(z.read("assets/index.html").decode("utf-8"))
        page.close()
        refs = page.scripts + page.styles
        for ref in refs:
            check(ref in files, f"Unresolved local resource: {ref}")
        essential = {"gtfs10.js", "national10.js", "catalog.js", "fleet15.js", "network.js",
                     "map.js", "travel18.js", "planner18.js", "explore18.js", "backup18.js", "app.js"}
        missing = essential.difference(page.scripts)
        check(not missing, f"Missing scripts in index.html: {sorted(missing)}")
        check(page.styles and page.scripts[-1] == "app.js", "Check CSS and app.js load order")
        print(f"WebView OK: {ENTRY}, {len(files)} source assets matched, "
              f"{len(page.scripts)} scripts, {len(page.styles)} stylesheets")


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: check-debug-apk.py [APK]")
    target = Path(sys.argv[1]) if len(sys.argv) == 2 else DEFAULT_APK
    check(target.is_file(), f"Not found: {target}")
    check_manifest(target)
    check_assets(target)
    print(f"{target} ({target.stat().st_size} bytes)")
    print("SHA-256", hashlib.sha256(target.read_bytes()).hexdigest())
