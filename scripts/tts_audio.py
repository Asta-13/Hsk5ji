"""Үг, өгүүлбэрийн MP3-ийг edge-tts-ээр үүсгэж data/audio/tts/ дотор хадгална.

Файлын нэр нь текстийн хэш (js/voice.js-тэй ижил). Байгаа файлыг дахин үүсгэхгүй.
`--list` өгвөл юу ч үүсгэхгүй, зөвхөн тоог хэвлэнэ.
"""
import asyncio, json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'audio' / 'tts'
VOICE = {'zh': 'zh-CN-XiaoxiaoNeural', 'ko': 'ko-KR-SunHiNeural'}


def load(name):
    return json.loads((ROOT / 'data' / name).read_text(encoding='utf-8'))


def key(text):
    """js/voice.js-ийн hash()-тай ижил (UTF-16 кодын нэгжээр)."""
    a, b = 0x811C9DC5, 0x01000193
    raw = text.encode('utf-16-le')
    for i in range(0, len(raw), 2):
        c = raw[i] | raw[i + 1] << 8
        a = ((a ^ c) * 0x01000193) & 0xFFFFFFFF
        b = ((b ^ c) * 0x85EBCA6B) & 0xFFFFFFFF
    return f'{a:08x}{b:08x}'


def chinese():
    words = load('hsk-words.json')
    examples = load('examples.json')
    out = []
    for level in map(str, range(1, 7)):
        heads = [r.split('|')[0] for r in words[level].split(',')]
        out += heads
        if level <= '3':
            out += [examples[h][0] for h in heads if h in examples]
    out += [w[0] for w in load('book-words.json')['w']]
    extra = [w[0] for w in load('book-words.json')['w']]
    extra += [x['word'] for x in load('hsk4-official-vocab.json')]
    extra += [x['word'] for x in load('hsk5-official-vocab-batch1.json')['entries']]
    graded = {r.split('|')[0] for r in words['6'].split(',')}
    out += [examples[h][0] for h in extra if h in examples and h not in graded]
    out += [r.split('|')[3] for r in load('grammar.json').split('\n') if r.count('|') >= 3]
    out += [z for o in load('hsk4-5-official-grammar.json')['items'] for z in o.get('examples', [])]
    for lesson in load('course-lessons.json'):
        for part in (lesson['i'], lesson['e']):
            part = json.loads(part) if isinstance(part, str) else part
            out += [r[0] for r in part]
    return [t for t in out if re.search(r'[\u4e00-\u9fff]', t)]


def korean():
    out = []

    def walk(node):
        if isinstance(node, str):
            if re.search(r'[가-힣ㄱ-ㅣ]', node) and not re.search(r'[а-яөүА-ЯӨҮ]', node) and len(node) <= 80:
                out.append(node)
        elif isinstance(node, dict):
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(load('korean.json'))
    walk(load('korean-topik.json'))
    return out


def wanted():
    return {lang: {key(t.strip()): t.strip() for t in texts if t.strip()}
            for lang, texts in (('zh', chinese()), ('ko', korean()))}


async def build(lang, ident, text, gate):
    import edge_tts
    target = OUT / lang / ident[:2] / f'{ident}.mp3'
    if target.exists():
        return
    async with gate:
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / 'raw.mp3'
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, VOICE[lang], rate='-10%').save(str(raw))
                    break
                except Exception as error:
                    if attempt == 3:
                        print('алгассан:', lang, text, error, flush=True)
                        return
                    await asyncio.sleep(3 * (attempt + 1))
            target.parent.mkdir(parents=True, exist_ok=True)
            await asyncio.to_thread(subprocess.run, ['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw),
                                                     '-ac', '1', '-ar', '24000', '-b:a', '24k', str(target)], check=True)


async def main():
    todo = wanted()
    print({lang: len(items) for lang, items in todo.items()}, flush=True)
    if '--list' in sys.argv:
        return
    gate = asyncio.Semaphore(8)
    await asyncio.gather(*(build(lang, i, t, gate) for lang, items in todo.items() for i, t in items.items()))
    index = {lang: ''.join(sorted(i for i in items if (OUT / lang / i[:2] / f'{i}.mp3').exists()))
             for lang, items in todo.items()}
    total = sum(len(v) for v in index.values()) // 16
    expected = sum(len(v) for v in todo.values())
    (OUT / 'index.json').write_text(json.dumps(index), encoding='utf-8')
    print(f'бэлэн: {total}/{expected}')
    if total < expected * 0.95:
        sys.exit('хэт олон файл дутуу')


asyncio.run(main())
