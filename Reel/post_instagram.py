#!/usr/bin/env python3
"""Шинээр үүссэн видеог Instagram Reels руу автоматаар нийтэлнэ (Instagram Graph API, resumable upload).
  post_instagram.py <хавтас> [--dry-run]
Хавтас дахь words5-*.mp4 / grammar-*.mp4 / scene-*.mp4 / story-*.mp4 бүрийг, ижил нэртэй .txt-ийг тайлбар болгон нийтэлнэ.

GitHub Secrets (Settings → Secrets and variables → Actions):
  IG_ACCESS_TOKEN  — Instagram access token (instagram_business_content_publish эрхтэй)
  IG_USER_ID       — Instagram professional account-ийн ID
Аль нэг нь байхгүй бол юу ч хийлгүй амжилттай дуусна. Нийтэлсэн файлыг <хавтас>/ig-posted.json-д тэмдэглэж, дахин нийтлэхгүй.
Token нь `IG…`-ээр эхэлбэл graph.instagram.com, бусад (`EAA…`) бол graph.facebook.com ашиглана (IG_GRAPH_HOST-оор дарж болно)."""
import json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request

TOKEN = os.environ.get('IG_ACCESS_TOKEN', '').strip()
USER = os.environ.get('IG_USER_ID', '').strip()
VER = os.environ.get('IG_API_VERSION', 'v27.0')   # upload хаяг (rupload) хувилбартай тул хуучирсан хувилбар дээр унадаг
HOST = os.environ.get('IG_GRAPH_HOST') or ('graph.instagram.com' if TOKEN.startswith('IG') else 'graph.facebook.com')
PAT = re.compile(r'^(words5|grammar|scene|story)-.+\.mp4$')
MAX_CAPTION, MAX_TAGS = 2200, 30


def req(method, url, data=None, headers=None, tries=3, timeout=300):
    """JSON буцаана. 5xx/сүлжээний алдаанд дахин оролдоно; 4xx бол алдааны текстийг (token нууцлан) шууд шиднэ."""
    last = None
    for n in range(tries):
        r = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
        try:
            with urllib.request.urlopen(r, timeout=timeout) as resp: return json.load(resp)
        except urllib.error.HTTPError as e:
            body = e.read().decode('utf8', 'replace').replace(TOKEN, '***')[:600]
            last = f'HTTP {e.code}: {body}'
            if e.code < 500: raise RuntimeError(last)
        except Exception as e:
            last = f'{type(e).__name__}: {str(e).replace(TOKEN, "***")[:200]}'
        time.sleep(5 * (n + 1))
    raise RuntimeError(last)


def form(**kw): return urllib.parse.urlencode(kw).encode()


def upload(uri, path, size):
    """Meta-ийн баримт бичгийн адил curl-ээр upload хийнэ: header-ийн нэр (`offset`, `file_size`) өөрчлөгдөхгүй.
    (Python urllib нь `Offset`/`File_size` болгон өөрчилдөг.) Token-ыг argv-д биш, түр header файлд бичнэ."""
    hdr = tempfile.NamedTemporaryFile('w', suffix='.hdr', delete=False)
    out_hdr = hdr.name + '.out'
    try:
        hdr.write(f'Authorization: OAuth {TOKEN}\noffset: 0\nfile_size: {size}\n'); hdr.close()
        r = subprocess.run(['curl', '-sS', '-X', 'POST', '-H', f'@{hdr.name}', '--data-binary', f'@{path}', '-D', out_hdr,
                            '-w', '\n%{http_code}', '--max-time', '600', uri], capture_output=True, text=True)
        try: heads = open(out_hdr, encoding='utf8', errors='replace').read()
        except OSError: heads = ''
    finally:
        for f in (hdr.name, out_hdr):
            try: os.unlink(f)
            except OSError: pass
    body, _, code = r.stdout.rpartition('\n')
    body = body.replace(TOKEN, '***')[:600]
    trace = re.search(r'(?im)^x-fb-trace-id:\s*(\S+)', heads)
    if r.returncode != 0: raise RuntimeError(f'curl {r.returncode}: {r.stderr.replace(TOKEN, "***")[:200]}')
    if not code.startswith('2'): raise RuntimeError(f'HTTP {code}: {body}' + (f' (trace {trace.group(1)})' if trace else ''))
    try: return json.loads(body)
    except ValueError: return {'success': True}


# Instagram-ийн «Request processing failed» (ProcessingFailedError) гарвал дараагийн, илүү хөнгөн профайлаар дахин оролдоно.
PROFILES = [
    dict(name='1080p 4M', size='1080:1920', vb='4M', maxrate='5M', buf='8M', prof='high', level='4.0', fps=30),
    dict(name='1080p 2.5M main', size='1080:1920', vb='2500k', maxrate='3M', buf='5M', prof='main', level='4.0', fps=30),
    dict(name='720p 1.5M main', size='720:1280', vb='1500k', maxrate='2M', buf='3M', prof='main', level='3.1', fps=30),
]


def reencode(src, dst, p=PROFILES[0]):
    """Instagram Reels-ийн зөвлөсөн формат: H.264 yuv420p 9:16 30fps, AAC-LC stereo 48 kHz 128k, faststart, тогтмол GOP."""
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', f"scale={p['size']}:flags=lanczos,format=yuv420p,fps={p['fps']}",
                    '-c:v', 'libx264', '-profile:v', p['prof'], '-level', p['level'], '-preset', 'fast', '-b:v', p['vb'], '-maxrate', p['maxrate'], '-bufsize', p['buf'],
                    '-g', str(p['fps'] * 2), '-keyint_min', str(p['fps'] * 2), '-sc_threshold', '0', '-bf', '2', '-video_track_timescale', '15360',
                    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-af', 'aresample=async=1:first_pts=0', '-shortest',
                    '-movflags', '+faststart+negative_cts_offsets', '-use_editlist', '0', '-map_metadata', '-1', dst], check=True)
    return dst


def clean_caption(text):
    text = text.strip()
    tags = re.findall(r'#\w+', text)
    if len(tags) > MAX_TAGS:                       # Instagram 30-аас олон hashtag-д алдаа өгдөг
        keep = set(tags[:MAX_TAGS]); seen = 0
        def sub(m):
            nonlocal seen
            if m.group(0) in keep and seen < MAX_TAGS: seen += 1; return m.group(0)
            return ''
        text = re.sub(r'#\w+', sub, text)
    return text[:MAX_CAPTION]


def post(path, caption):
    base = f'https://{HOST}/{VER}'
    size = os.path.getsize(path)
    c = req('POST', f'{base}/{USER}/media', form(media_type='REELS', upload_type='resumable', caption=caption, share_to_feed='true', access_token=TOKEN))
    cid, uri = c['id'], c['uri']
    try:
        u = upload(uri, path, size)
        if not u.get('success', True): raise RuntimeError(f'upload амжилтгүй: {u}')
    except RuntimeError as e:                      # аль алхамд унасныг тодорхой харуулна (token агуулахгүй)
        try: info = req('GET', f'{base}/{cid}?' + urllib.parse.urlencode({'fields': 'status_code,status', 'access_token': TOKEN}), tries=1)
        except Exception as e2: info = str(e2)[:200]
        up = urllib.parse.urlparse(uri)
        raise RuntimeError(f'[upload {size // 1024} KB → {up.netloc}{up.path.rsplit("/", 1)[0]}] {e} | container: {info}')
    for _ in range(60):                            # ~10 минут хүртэл Instagram видеог боловсруулахыг хүлээнэ
        s = req('GET', f'{base}/{cid}?' + urllib.parse.urlencode({'fields': 'status_code,status', 'access_token': TOKEN}))
        code = s.get('status_code')
        if code == 'FINISHED': break
        if code in ('ERROR', 'EXPIRED'): raise RuntimeError(f'Instagram боловсруулалтын алдаа: {s}')
        time.sleep(10)
    else:
        raise RuntimeError('Instagram боловсруулалт хугацаандаа дууссангүй')
    try: m = req('POST', f'{base}/{USER}/media_publish', form(creation_id=cid, access_token=TOKEN))
    except RuntimeError as e: raise RuntimeError(f'[publish] {e}')
    return m['id']


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry-run' in sys.argv
    if not args: sys.exit(__doc__)
    out = args[0]
    if not dry and (not TOKEN or not USER):
        print('IG_ACCESS_TOKEN/IG_USER_ID тохируулаагүй → Instagram руу нийтлэхийг алгасав'); return
    logp = os.path.join(out, 'ig-posted.json')
    try: log = json.load(open(logp, encoding='utf8'))
    except Exception: log = {}
    bad = 0
    for f in sorted(x for x in os.listdir(out) if PAT.match(x)):
        if f in log: print(f, '— аль хэдийн нийтэлсэн, алгасав'); continue
        path = os.path.join(out, f); txt = path[:-4] + '.txt'
        cap = clean_caption(open(txt, encoding='utf8').read() if os.path.exists(txt) else f[:-4])
        if dry: print(f'[dry-run] {f} ({os.path.getsize(path) // 1024} KB), caption {len(cap)} тэмдэгт'); continue
        try:
            mid, errs = None, []
            for p in PROFILES + [None]:                       # None = эх файл
                with tempfile.TemporaryDirectory() as td:
                    try: src = reencode(path, os.path.join(td, f), p) if p else path
                    except Exception as e:
                        print(f'::warning::{f}: дахин кодлож чадсангүй ({type(e).__name__})'); continue
                    try:
                        mid = post(src, cap); break
                    except Exception as e:
                        nm = p['name'] if p else 'эх файл'; errs.append(f'[{nm}] {e}'); print(f'::warning::{f}: {nm} амжилтгүй → дараагийн профайл: {str(e)[:300]}')
                        if 'upload' not in str(e) and 'боловсруулалт' not in str(e): break   # token/эрхийн алдаанд дахин оролдох шаардлагагүй
            if not mid: raise RuntimeError(' || '.join(errs)[:1500])
            log[f] = {'id': mid, 't': int(time.time())}
            json.dump(log, open(logp, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
            print('Instagram руу нийтэллээ:', f, '→', mid)
        except Exception as e:
            bad += 1; print(f'::error::Instagram руу нийтэлж чадсангүй ({f}): {e}')
    if bad: sys.exit(1)


if __name__ == '__main__': main()
