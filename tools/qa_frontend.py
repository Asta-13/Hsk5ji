#!/usr/bin/env python3
"""Lightweight static checks for the HSK PWA shell (stdlib only)."""
from __future__ import annotations

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]


class AssetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.assets: list[str] = []
        self.meta: dict[str, str] = {}
        self.service_worker_loader = False

    def handle_starttag(self, tag: str, attrs) -> None:
        values = dict(attrs)
        if tag == "link" and values.get("href"):
            rel = (values.get("rel") or "").lower()
            if any(x in rel.split() for x in ("stylesheet", "manifest", "icon")):
                self.assets.append(values["href"])
        if tag == "script" and values.get("src"):
            self.assets.append(values["src"])
            if values["src"].endswith("js/sw-register.js"):
                self.service_worker_loader = True
        if tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.meta[key.lower()] = values.get("content", "")


def fail(message: str) -> None:
    raise SystemExit("FAIL: " + message)


def css_brace_depth(css: str) -> tuple[int, bool]:
    depth = 0
    quote = ""
    comment = False
    i = 0
    while i < len(css):
        char = css[i]
        nxt = css[i + 1] if i + 1 < len(css) else ""
        if comment:
            if char == "*" and nxt == "/":
                comment = False
                i += 2
                continue
        elif quote:
            if char == "\\":
                i += 2
                continue
            if char == quote:
                quote = ""
        elif char == "/" and nxt == "*":
            comment = True
            i += 2
            continue
        elif char in ("'", '"'):
            quote = char
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
        i += 1
    return depth, not quote and not comment


def main() -> None:
    index = ROOT / "index.html"
    if not index.is_file():
        fail("index.html is missing")

    parser = AssetParser()
    parser.feed(index.read_text(encoding="utf-8"))

    errors: list[str] = []
    for raw in parser.assets:
        parts = urlsplit(raw)
        if parts.scheme or parts.netloc or raw.startswith(("data:", "#")):
            continue
        path = unquote(parts.path).lstrip("/")
        if not path:
            continue
        target = ROOT / path
        if not target.is_file():
            errors.append(f"missing local asset: {raw}")

    viewport = parser.meta.get("viewport", "")
    if "width=device-width" not in viewport or "viewport-fit=cover" not in viewport:
        errors.append("viewport must include width=device-width and viewport-fit=cover")
    if not parser.service_worker_loader:
        errors.append("js/sw-register.js is not included")

    manifest_path = ROOT / "manifest.json"
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        if manifest.get("display") != "standalone":
            errors.append("manifest display should remain standalone")
        if not manifest.get("start_url") or not manifest.get("scope"):
            errors.append("manifest start_url and scope are required")
        for icon in manifest.get("icons", []):
            icon_path = icon.get("src", "")
            if icon_path and not (ROOT / icon_path).is_file():
                errors.append(f"manifest icon is missing: {icon_path}")
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"manifest.json is invalid: {exc}")

    learning_script = ROOT / "js/learning-tools.js"
    if not learning_script.is_file():
        errors.append("js/learning-tools.js is missing")
    else:
        learning = learning_script.read_text(encoding="utf-8")
        for feature in ("dailyLearningTools", "speechSynthesis", "focus-clock", "hsk:data-ready", "sentence-practice", "EXD"):
            if feature not in learning:
                errors.append(f"learning tools are missing expected feature: {feature}")

    app_script = ROOT / "js/app.js"
    if not app_script.is_file():
        errors.append("js/app.js is missing")
    else:
        app = app_script.read_text(encoding="utf-8")
        for feature in ("renderAdaptiveFocus", "adaptiveCard", "data-adaptive-action", "adaptiveMissTitle", "srsDue()", "missDue()", "exReviewHtml", "exOptionLabel", "exReviewTitle"):
            if feature not in app:
                errors.append(f"adaptive learning focus is missing expected feature: {feature}")

    if 'id="adaptiveCard"' not in index.read_text(encoding="utf-8"):
        errors.append("Today view is missing the adaptive focus card mount")


    study_script = ROOT / "js/study-session.js"
    if not study_script.is_file():
        errors.append("js/study-session.js is missing")
    else:
        study = study_script.read_text(encoding="utf-8")
        for feature in ("guidedSessionCard", "hsk:data-ready", "speechSynthesis", "function recall", "function listening"):
            if feature not in study:
                errors.append(f"guided study session is missing expected feature: {feature}")
    if 'id="guidedSessionCard"' not in index.read_text(encoding="utf-8"):
        errors.append("Today view is missing the guided study session mount")

    lab_script = ROOT / "js/learning-lab.js"
    if not lab_script.is_file():
        errors.append("js/learning-lab.js is missing")
    else:
        lab = lab_script.read_text(encoding="utf-8")
        for feature in ("learningLab", "function analytics", "function timer", "GRAM_RAW", "hsk-lab-stats"):
            if feature not in lab:
                errors.append(f"learning lab is missing expected feature: {feature}")
    if 'js/learning-lab.js' not in index.read_text(encoding="utf-8"):
        errors.append("index.html does not load learning-lab.js")

    shell_script = ROOT / "js/shell-enhancements.js"
    if not shell_script.is_file():
        errors.append("js/shell-enhancements.js is missing")
    else:
        shell = shell_script.read_text(encoding="utf-8")
        for feature in ("menuSearch", "backToTop", "addEventListener('offline'", "addEventListener('online'", "prefers-reduced-motion"):
            if feature not in shell:
                errors.append(f"shell enhancement is missing expected feature: {feature}")

    css_path = ROOT / "css/style.css"
    try:
        css = css_path.read_text(encoding="utf-8")
        depth, closed = css_brace_depth(css)
        if not closed:
            errors.append("css/style.css has an unclosed comment or string")
        if depth < 0:
            errors.append("css/style.css has an unexpected closing brace")
        elif depth:
            errors.append(f"css/style.css has {depth} unclosed brace(s)")
        if "prefers-reduced-motion:reduce" not in css:
            errors.append("CSS should retain reduced-motion support")
        if "safe-area-inset-bottom" not in css:
            errors.append("CSS should retain bottom safe-area support")
        if ".menu-filter-hidden" not in css:
            errors.append("CSS should support searchable menu filtering without changing hidden attributes")
        if "@media(min-width:1100px)" not in css:
            errors.append("CSS should include wide-screen content layouts")
    except OSError as exc:
        errors.append(f"cannot read css/style.css: {exc}")

    if errors:
        for error in errors:
            print("ERROR:", error)
        raise SystemExit(1)

    print(f"PASS: checked {len(parser.assets)} local shell assets, manifest, viewport, service worker hook, shell enhancements, and CSS structure")


if __name__ == "__main__":
    main()
