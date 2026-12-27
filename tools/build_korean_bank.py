#!/usr/bin/env python3
"""한국어기초사전 (CC BY-SA 2.0 KR) XML-ээс солонгос үгийн сан үүсгэнэ.
  git clone --depth 1 https://github.com/spellcheck-ko/korean-dict-nikl
  pip install pypinyin
  python tools/build_korean_bank.py korean-dict-nikl/krdict
Гаралт: data/kobank/1.json … 6.json, мөр бүр:
  [үг, дуудлага, ханз, үгсийн аймаг, монгол, монгол тайлбар, 中文, pinyin, жишээ]
Зөвхөн дан үгийг авна (хэлц, дагаварыг хасна). Эх толь 초급/중급/고급 гэсэн 3 түвшинтэй. Түвшин бүрийг жишээний тоогоор (түгээмэл байдлын
ойролцоо хэмжүүр) хоёр хувааж TOPIK 1–6 болгоно. Албан ёсны TOPIK жагсаалт биш."""
import glob, html, io, json, re, sys, os
import xml.etree.ElementTree as ET
from pypinyin import lazy_pinyin, Style

LV = {'초급': 0, '중급': 1, '고급': 2}
# түвшин тус бүрээс авах дээд тоо (고급 нь толийн ихэнхийг эзэлдэг тул хязгаарлана)
CAP = [None, 4000, 5000]

def feats(el):
    out = {}
    for f in el.findall('feat'):
        out.setdefault(f.get('att'), f.get('val') or '')
    return out

def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(s or '')).strip()

def parse(path):
    # эх файлд XML-д зөвшөөрөгдөхгүй удирдах тэмдэгт тохиолддог тул цэвэрлэнэ
    with open(path, encoding='utf-8') as f:
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', f.read())
    for _, el in ET.iterparse(io.BytesIO(text.encode('utf-8'))):
        if el.tag != 'LexicalEntry':
            continue
        e = feats(el)
        level = e.get('vocabularyLevel')
        lemma = el.find('Lemma')
        if level not in LV or lemma is None or e.get('lexicalUnit') != '단어' or e.get('partOfSpeech') == '접사':
            el.clear(); continue
        word = clean(feats(lemma).get('writtenForm'))
        pron = ''
        for wf in el.findall('WordForm'):
            x = feats(wf)
            if x.get('pronunciation'):
                pron = x['pronunciation'].replace('ː', ''); break
        mn = mndef = zh = example = ''
        count = 0
        for sense in el.findall('Sense'):
            examples = sense.findall('SenseExample')
            count += len(examples)
            if mn:
                continue
            for q in sense.findall('Equivalent'):
                x = feats(q)
                if x.get('language') == '몽골어':
                    mn, mndef = clean(x.get('lemma')), clean(x.get('definition'))
                elif x.get('language') == '중국어':
                    zh = clean(x.get('lemma'))
            if not mn:
                zh = ''; continue
            sent = [feats(s).get('example', '') for s in examples if feats(s).get('type') == '문장']
            sent = sorted((clean(s) for s in sent), key=len)
            example = sent[0] if sent else ''
        el.clear()
        if not word or not mn or mn.startswith(('(no equivalent', '(Тохирох')) or word.startswith('-') or word.endswith('-'):
            continue
        origin = e.get('origin', '')
        hanja = origin if re.search(r'[㐀-鿿]', origin) else ''
        zh = '，'.join([p.strip() for p in re.split(r'[，,;；]', zh) if p.strip() and '无对应' not in p][:2])
        py = ''
        if zh:
            py = ', '.join(' '.join(lazy_pinyin(part, style=Style.TONE)) for part in zh.split('，'))
        yield LV[level], count, [word, pron, hanja, e.get('partOfSpeech', ''), mn, mndef, zh, py, example]

def main(src):
    groups = [[], [], []]
    for path in sorted(glob.glob(os.path.join(src, '*.xml'))):
        for level, count, row in parse(path):
            groups[level].append((count, row))
        print(os.path.basename(path), [len(g) for g in groups])
    os.makedirs('data/kobank', exist_ok=True)
    counts = []
    for level, group in enumerate(groups):
        group.sort(key=lambda x: (-x[0], x[1][0]))
        group = group[:CAP[level]]
        half = (len(group) + 1) // 2
        for i, part in enumerate((group[:half], group[half:])):
            rows = sorted((r for _, r in part), key=lambda r: r[0])
            n = level * 2 + i + 1
            with open(f'data/kobank/{n}.json', 'w', encoding='utf-8') as f:
                json.dump(rows, f, ensure_ascii=False, separators=(',', ':'))
            counts.append(len(rows))
    with open('data/kobank/index.json', 'w', encoding='utf-8') as f:
        json.dump({'counts': counts}, f)
    print(counts, sum(counts))

main(sys.argv[1])
