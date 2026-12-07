#!/usr/bin/env python3
"""Номын хуудас бүрийг OCR хийж, сайт дээр иероглиф дарахад пиньинь гаргах текст давхарга (ocr.json) үүсгэнэ.

Хэрэглээ:
  # 1) Зурган хуудсууд (p001.webp ...) байгаа хавтас:
  python3 tools/ocr_book.py data/books/zhongji-zonghe-2/pages data/books/zhongji-zonghe-2/ocr.json
  # 2) PDF (1 буюу хэд хэдэн хэсэг) -> хуудас болгож хөрвүүлээд OCR (pdftoppm хэрэгтэй):
  python3 tools/ocr_book.py "ном.pdf" out/ocr.json --pages-out out/pages --first-page 21

Шаардлага: Tesseract + chi_sim (Linux: sudo apt install tesseract-ocr tesseract-ocr-chi-sim;
Windows: UB-Mannheim суулгагч дээр Chinese Simplified сонгоно), Pillow.
Гаралт: {"v":1,"n":227,"pages":{"1":[[x,y,w,h,"мөрийн текст"],...]}}; x,y,w,h нь хуудасны өргөн/өндрийн ‰ (0-1000).
Дараа нь data/books/library.json дахь номын "pages" хажууд  "ocr": "<ocr.json-ийн зам эсвэл URL>"  гэж нэмнэ.
Тасарвал дахин ажиллуулахад дууссан хуудсыг алгасна (<out>.part кэш).
"""
import argparse, csv, io, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

CJK = re.compile(r'[㐀-鿿]')

def ocr_page(path, tess, lang, psm):
    im = Image.open(path).convert('L')
    W, H = im.size
    with tempfile.TemporaryDirectory() as td:
        png = os.path.join(td, 'p.png'); im.save(png)
        out = subprocess.run([tess, png, 'stdout', '-l', lang, '--psm', str(psm), 'tsv'],
                             capture_output=True, text=True, encoding='utf8')
    rows = csv.DictReader(io.StringIO(out.stdout), delimiter='\t', quoting=csv.QUOTE_NONE)
    lines = {}
    for r in rows:
        if r.get('level') != '5' or not (r.get('text') or '').strip():
            continue
        try:
            conf = float(r['conf'])
        except Exception:
            conf = 0
        if conf < 0 or (conf < 30 and not CJK.search(r['text'])):
            continue                     # иероглиф бол итгэл багатай ч үлдээнэ (байрлал нь алдагдахгүй)
        key = (r['block_num'], r['par_num'], r['line_num'])
        x, y, w, h = (int(r[k]) for k in ('left', 'top', 'width', 'height'))
        L = lines.setdefault(key, {'t': [], 'x0': x, 'y0': y, 'x1': x + w, 'y1': y + h})
        L['t'].append(r['text'].strip())
        L['x0'] = min(L['x0'], x); L['y0'] = min(L['y0'], y)
        L['x1'] = max(L['x1'], x + w); L['y1'] = max(L['y1'], y + h)
    res = []
    for L in lines.values():
        txt = ''.join(L['t'])
        if not CJK.search(txt):
            continue                     # латин/тоон мөр (хуудасны дугаар, водяной тэмдэг) хэрэггүй
        res.append([round(L['x0'] * 1000 / W), round(L['y0'] * 1000 / H),
                    round((L['x1'] - L['x0']) * 1000 / W), round((L['y1'] - L['y0']) * 1000 / H), txt])
    res.sort(key=lambda a: (a[1] // 12, a[0]))
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--pages-out', help='PDF-ээс хуудас гаргах хавтас (webp)')
    ap.add_argument('--first-page', type=int, default=1, help='PDF-ийн эхний хуудас номын хэддүгээр хуудас болох')
    ap.add_argument('--tesseract', default=shutil.which('tesseract') or 'tesseract')
    ap.add_argument('--lang', default='chi_sim'); ap.add_argument('--psm', type=int, default=3)
    ap.add_argument('--jobs', type=int, default=os.cpu_count() or 2)
    a = ap.parse_args()
    if os.path.isdir(a.src):
        files = sorted(f for f in os.listdir(a.src) if re.search(r'\.(webp|png|jpe?g)$', f, re.I))
        paths = {int(re.search(r'(\d+)', f).group(1)): os.path.join(a.src, f) for f in files}
    else:
        if not a.pages_out: sys.exit('PDF өгсөн бол --pages-out хэрэгтэй')
        os.makedirs(a.pages_out, exist_ok=True)
        tmp = os.path.join(a.pages_out, '_ppm'); os.makedirs(tmp, exist_ok=True)
        subprocess.run(['pdftoppm', '-r', '110', '-png', a.src, os.path.join(tmp, 'x')], check=True)
        paths = {}
        for i, f in enumerate(sorted(os.listdir(tmp))):
            n = a.first_page + i; dst = os.path.join(a.pages_out, 'p%03d.webp' % n)
            Image.open(os.path.join(tmp, f)).convert('RGB').save(dst, 'WEBP', quality=72); paths[n] = dst
        shutil.rmtree(tmp)
    part = a.out + '.part'
    done = json.load(open(part, encoding='utf8')) if os.path.exists(part) else {}
    todo = [n for n in sorted(paths) if str(n) not in done]
    print(len(paths), 'хуудас,', len(todo), 'үлдсэн', file=sys.stderr)
    def work(n):
        return n, ocr_page(paths[n], a.tesseract, a.lang, a.psm)
    with ThreadPoolExecutor(a.jobs) as ex:
        for k, (n, r) in enumerate(ex.map(work, todo), 1):
            done[str(n)] = r
            if k % 20 == 0:
                json.dump(done, open(part, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
                print(k, '/', len(todo), file=sys.stderr)
    out = {'v': 1, 'n': len(done), 'pages': {k: done[k] for k in sorted(done, key=int)}}
    json.dump(out, open(a.out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    if os.path.exists(part): os.remove(part)
    print('OK', a.out, os.path.getsize(a.out) // 1024, 'KB', file=sys.stderr)

if __name__ == '__main__':
    main()
