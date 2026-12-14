#!/usr/bin/env python3
"""Publish four public R2 images as one Instagram feed carousel."""
import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()
USER = os.environ.get("IG_USER_ID", "").strip()
HOST = os.environ.get("IG_GRAPH_HOST") or ("graph.instagram.com" if TOKEN.startswith("IG") else "graph.facebook.com")
VER = os.environ.get("IG_API_VERSION", "v27.0")
PUBLIC = os.environ.get("R2_PUBLIC_URL", "").rstrip("/")

def request(method, url, data=None):
    req = urllib.request.Request(url, data=data, method=method)
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace").replace(TOKEN, "***")[:800]
        raise RuntimeError(f"Instagram API HTTP {e.code}: {body}")

def form(**kwargs):
    return urllib.parse.urlencode(kwargs).encode()

def wait_ready(container_id):
    base = f"https://{HOST}/{VER}/{container_id}"
    for _ in range(36):
        state = request("GET", base + "?" + urllib.parse.urlencode({
            "fields": "status_code,status", "access_token": TOKEN
        }))
        code = state.get("status_code")
        if code == "FINISHED":
            return
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram media processing failed: {state}")
        time.sleep(5)
    raise RuntimeError("Instagram media processing timed out")

def publish(image_urls, caption):
    base = f"https://{HOST}/{VER}"
    children = []
    for url in image_urls:
        result = request("POST", f"{base}/{USER}/media", form(
            image_url=url, is_carousel_item="true", access_token=TOKEN
        ))
        cid = result["id"]
        wait_ready(cid)
        children.append(cid)
    parent = request("POST", f"{base}/{USER}/media", form(
        media_type="CAROUSEL", children=",".join(children),
        caption=caption, access_token=TOKEN
    ))
    wait_ready(parent["id"])
    result = request("POST", f"{base}/{USER}/media_publish", form(
        creation_id=parent["id"], access_token=TOKEN
    ))
    return result["id"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("--date", required=True)
    ap.add_argument("--slot", type=int, choices=range(1, 5), required=True)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    if not args.dry_run and (not TOKEN or not USER or not PUBLIC):
        raise SystemExit("IG_ACCESS_TOKEN, IG_USER_ID, R2_PUBLIC_URL гурвыг тохируулна уу.")
    manifest = json.load(open(os.path.join(args.folder, "manifest.json"), encoding="utf-8"))
    if manifest["date"] != args.date or manifest.get("slot") != args.slot:
        raise SystemExit("Manifest date/slot does not match requested publication.")
    caption = open(os.path.join(args.folder, "caption.txt"), encoding="utf-8").read().strip()
    urls = [f"{PUBLIC}/instagram/carousel/{args.date}/slot-{args.slot}/{name}" for name in manifest["slides"]]
    if args.dry_run:
        print("DRY RUN", manifest["content_id"], len(urls), "slides")
        for url in urls: print(url)
        print("Caption:", caption)
        return
    marker = os.path.join(args.folder, "published.json")
    if os.path.exists(marker):
        print("Already published:", json.load(open(marker, encoding="utf-8")))
        return
    media_id = publish(urls, caption)
    json.dump({"date": args.date, "slot": args.slot, "content_id": manifest["content_id"], "instagram_media_id": media_id},
              open(marker, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("Instagram carousel published:", media_id)

if __name__ == "__main__":
    main()
