#!/usr/bin/env python3
"""Mongolian gloss quality audit for HSK1-6. Writes reports/mn-quality.csv (+ summary)."""
import json,re,csv,glob,collections,sys
mn_raw=json.loads(open('data/hsk-mongolian.json',encoding='utf8').read())
mn={}
for p in mn_raw.split('|'):
    if '=' in p:
        k,v=p.split('=',1); mn[k.strip()]=v.strip()
words=json.load(open('data/hsk-words.json',encoding='utf8'))
lvl={};py={}
for L,s in words.items():
    for it in s.split(','):
        w,_,p=it.partition('|'); lvl.setdefault(w,int(L)); py.setdefault(w,p)
cd={}
for f in glob.glob('data/cd/*.json'):
    cd.update(json.load(open(f,encoding='utf8')))
cyr=re.compile('[\u0400-\u04FF]')
lat=re.compile('[A-Za-z]')
stop=set('юмуу зүйл тэр энэ юм'.split())
by=collections.defaultdict(list)
for w,v in mn.items(): by[v].append(w)
rows=[]
for w,v in mn.items():
    flags=[];score=0
    body=re.sub(r'\([^)]*\)','',v).strip()
    if not cyr.search(v): flags.append('no-cyrillic');score+=5
    if lat.search(re.sub(r'\([^)]*\)','',v)): flags.append('latin-chars');score+=3
    if len(body)<=2: flags.append('too-short');score+=3
    if len(by[v])>1 and len(w)>1: flags.append('dup-gloss:'+'/'.join(x for x in by[v] if x!=w)[:30]);score+=1 if all(lvl.get(x,9)!=lvl.get(w,8) or True for x in by[v]) else 0
    if re.search(r'\s{2,}|[;,]\s*[;,]|^[;,]|[;,]$',v): flags.append('punct');score+=2
    if re.search(r'[.]{4,}|\?|!|\bTODO\b|\bxxx',v,re.I): flags.append('junk');score+=3
    if re.search(r'(.)\1\1',body.replace('.','')): flags.append('repeat-char');score+=2
    if v.split(';')[0].strip() in stop: flags.append('vague');score+=2
    if len(v)>120: flags.append('too-long');score+=1
    if v!=v.strip() or '  ' in v: flags.append('spaces');score+=1
    # CEDICT cross-check: multi-sense english but only 1 mn sense
    ce=cd.get(w)
    en=''
    if ce:
        en=' | '.join(ce[1::2])[:120] if len(ce)>1 else ''
        ns_en=len([x for x in ce[1::2] if x])
        ns_mn=len([x for x in re.split(r'[;,]',v) if x.strip()])
        if ns_en>=4 and ns_mn==1 and lvl.get(w,0)>=3: flags.append('few-senses');score+=1
    if flags: rows.append((score,lvl.get(w,0),w,py.get(w,''),v,en,';'.join(flags)))
rows.sort(key=lambda r:(-r[0],r[1],r[2]))
with open('reports/mn-quality.csv','w',newline='',encoding='utf-8-sig') as f:
    c=csv.writer(f);c.writerow(['risk','HSK','word','pinyin','current_mongolian','cedict_en','flags','proposed','ok(✓/✗)'])
    for r in rows:c.writerow(list(r)+['',''])
cnt=collections.Counter(fl.split(':')[0] for r in rows for fl in r[6].split(';'))
print('words',len(mn),'flagged',len(rows));print(cnt.most_common())
print('by level',collections.Counter(r[1] for r in rows if r[0]>=3))
for r in rows[:15]:print(r[:5],r[6])
missing=[w for w in lvl if w not in mn];print('missing',len(missing),missing[:10])
