#!/usr/bin/env python3
"""Сүүлийн Instagram бичлэгүүдийн дууг шалгана (зөвхөн уншина). Token болон media URL-ийг хэвлэхгүй."""
import json, os, subprocess, sys, tempfile, urllib.parse, urllib.request

sys.path.insert(0, 'Reel')
import post_instagram as ig


def main():
    base = f'https://{ig.HOST}/{ig.VER}'
    q = urllib.parse.urlencode({'fields': 'id,timestamp,media_type,media_url,caption', 'limit': 12, 'access_token': ig.TOKEN})
    items = ig.req('GET', f'{base}/{ig.USER}/media?{q}').get('data', [])
    for name, rec in json.load(open('data/mogu-posted.json', encoding='utf8')).items():
        try:
            m = ig.req('GET', f"{base}/{rec['id']}?" + urllib.parse.urlencode({'fields': 'id,timestamp,media_type,media_url,caption', 'access_token': ig.TOKEN}), tries=1)
            items.insert(0, m)
        except Exception as e:
            print('MOGU', name, '| уншигдсангүй (устгасан байж болно)')
    for m in items:
        if m.get('media_type') != 'VIDEO':
            continue
        title = (m.get('caption') or '').split('\n')[0][:50]
        url = m.get('media_url')
        if not url:
            print(m['timestamp'], m['id'], title, '| media_url алга'); continue
        with tempfile.NamedTemporaryFile(suffix='.mp4') as f:
            with urllib.request.urlopen(url, timeout=120) as r:
                f.write(r.read())
            f.flush()
            streams = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,sample_rate,channels', '-of', 'csv=p=0', f.name], capture_output=True, text=True).stdout.split()
            vol = subprocess.run(['ffmpeg', '-hide_banner', '-i', f.name, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
            mean = next((l.split('mean_volume:')[1].strip() for l in vol.splitlines() if 'mean_volume:' in l), 'дуу алга')
        print(m['timestamp'], m['id'], title, '|', streams, '|', mean)


if __name__ == '__main__':
    main()
