#!/usr/bin/env python3
"""Instagram-д орсон (data/mogu-posted.json-д бүртгэгдсэн) ангиудын видео, дуу, сайтын бичлэгийн мөрийг устгана.
Ажиллуулах: репогийн үндсэн хавтаснаас  python scripts/delete-posted.py  (дахин ажиллуулахад аюулгүй)."""
import json, re, shutil
from pathlib import Path

posted = json.loads(Path('data/mogu-posted.json').read_text(encoding='utf-8'))
done = set()
for key in posted:
    m = re.fullmatch(r'story-([a-z]+)-(\d+)\.mp4', key)
    if not m:
        continue
    series, ep = m.groups()
    video = f'video/{series}-{ep}.mp4'
    done.add(video)
    Path(video).unlink(missing_ok=True)
    voices = Path('Reel') / series / 'voices'
    shutil.rmtree(voices / f'ep{ep}', ignore_errors=True)
    if series == 'hero' and ep == '1':  # 1-р ангийн дуу шууд voices/ дотор байдаг
        for f in voices.glob('*.wav'):
            f.unlink()

feed = Path('data/media.json')
data = json.loads(feed.read_text(encoding='utf-8'))
keep = [i for i in data['items'] if i.get('src') not in done]
if len(keep) != len(data['items']):
    data['items'] = keep
    feed.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('Устгасан (эсвэл өмнө нь устсан):', ', '.join(sorted(done)) or 'алга')
