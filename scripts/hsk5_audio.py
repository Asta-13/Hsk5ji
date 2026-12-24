"""HSK5 mock-ийн сонсголын MP3-г edge-tts-ээр үүсгэнэ (эр, эм, асуулт уншигч гурван хоолой)."""
import asyncio, json, subprocess, sys, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'audio' / 'hsk5'
VOICE = {'男': 'zh-CN-YunxiNeural', '女': 'zh-CN-XiaoxiaoNeural', '': 'zh-CN-YunyangNeural'}

def load(name):
    return json.loads((ROOT / 'data' / name).read_text(encoding='utf-8'))

def mocks():
    a, ax = load('hsk5-exam.json'), load('hsk5-3-mock.json')
    b, bx = load('hsk5-exam-2.json'), load('hsk5-3-mock-2.json')
    c = load('hsk5-mock3.json')
    yield '1', a['dialog'] + ax['dialog'], a['long'] + ax['long']
    yield '2', b['dialog'] + bx['dialog'], b['long'] + bx['long']
    yield '3', c['dialog'], c['long']
    d = load('hsk5-mock4.json')
    yield '4', d['dialog'], d['long']

def turns(text):
    text = text.replace('男：', '\n男：').replace('女：', '\n女：')
    for line in text.split('\n'):
        line = line.strip()
        if not line:
            continue
        who = line[0] if line[:2] in ('男：', '女：') else ''
        yield who, line[2:] if who else line

def run(*args):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *args], check=True)

async def say(who, text, path):
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, VOICE[who], rate='-8%').save(str(path))
            return
        except Exception:
            if attempt == 3:
                raise
            await asyncio.sleep(5 * (attempt + 1))

async def build(name, parts):
    """parts: [(дуу хоолой, текст, дараах чимээгүй секунд)]"""
    target = OUT / f'{name}.mp3'
    if target.exists():  # байгаа файлыг дахин үүсгэхгүй; текст өөрчилбөл хуучин mp3-ийг устга
        return
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        names = []
        for i, (who, text, gap) in enumerate(parts):
            raw, wav = tmp / f'{i}.mp3', tmp / f'{i}.wav'
            await say(who, text, raw)
            run('-i', str(raw), '-af', f'apad=pad_dur={gap}', '-ar', '24000', '-ac', '1', str(wav))
            names.append(f"file '{wav}'")
        (tmp / 'list.txt').write_text('\n'.join(names))
        run('-f', 'concat', '-safe', '0', '-i', str(tmp / 'list.txt'), '-b:a', '48k', str(target))
    if target.stat().st_size < 5000:
        sys.exit(f'{target} хэт жижиг')

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for no, dialog, long in mocks():
        for i, x in enumerate(dialog[:19]):
            parts = [(w, t, 0.5) for w, t in turns(x[0])]
            parts[-1] = (*parts[-1][:2], 1.2)
            await build(f'{no}-d{i}', parts + [('', '问：' + x[1], 0.3)])
        for i, x in enumerate(long):
            parts = [(w, t, 0.5) for w, t in turns(x[0])]
            parts[-1] = (*parts[-1][:2], 1.5)
            await build(f'{no}-p{i}', parts + [('', '问：' + q[0], 1.5) for q in x[1]])
        print('mock', no, 'бэлэн', flush=True)

asyncio.run(main())
