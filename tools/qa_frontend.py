#!/usr/bin/env python3
"""Lightweight static checks for the HSK PWA shell (stdlib only)."""
from __future__ import annotations

import json
import re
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

    css_path = ROOT / "css/style.css"
    try:
        css = css_path.read_text(encoding="utf-8")
        # Strip comments and quoted strings before checking structural braces.
        structural = re.sub(r"/\\*.*?\\*/", "", css, flags=re.S)
        structural = re.sub(r"""'(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*" """.strip(), "", structural)
        depth = 0
        for char in structural:
            if char == "{":
                depth += 1
            elif char == "}":
                depth -= 1
                if depth < 0:
                    errors.append("css/style.css has an unexpected closing brace")
                    break
        if depth:
            errors.append(f"css/style.css has {depth} unclosed brace(s)")
        if "prefers-reduced-motion:reduce" not in css:
            errors.append("CSS should retain reduced-motion support")
        if "safe-area-inset-bottom" not in css:
            errors.append("CSS should retain bottom safe-area support")
    except OSError as exc:
        errors.append(f"cannot read css/style.css: {exc}")

    if errors:
        for error in errors:
            print("ERROR:", error)
        raise SystemExit(1)

    print(f"PASS: checked {len(parser.assets)} local shell assets, manifest, viewport, service worker hook, and CSS structure")


if __name__ == "__main__":
    main()
