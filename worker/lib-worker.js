/* Premium PDF номын сан: Cloudflare Worker + R2.
   - FREE_KEYS жагсаалтад байгаа файл нэвтрэлтгүй нээгдэнэ (үнэгүй хэсэг).
   - Бусад файл: Authorization: Bearer <Supabase access token> шаардана; Premium/админ/хаалт унтраалттай үед л өгнө.
   - Range (206) дэмжинэ → PDF.js хуудас хуудсаар татна, бүтэн файл хүлээхгүй.
   Тохиргоо: wrangler.toml (BUCKET, SUPABASE_URL, SUPABASE_KEY, ALLOWED_ORIGIN, FREE_KEYS). */

const OK_TTL = 300; // секунд: эрхийн шалгалтыг Worker-ийн кэшд хадгална (Supabase руу олон дуудахгүй)

function cors(env, req) {
  const o = req.headers.get('Origin') || '';
  const allow = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  const h = {
    'Access-Control-Allow-Headers': 'Authorization, Range',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
  if (allow.includes(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}

async function sbGet(env, path, token) {
  const r = await fetch(env.SUPABASE_URL + path, { headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + (token || env.SUPABASE_KEY) } });
  if (!r.ok) return null;
  return r.json();
}

async function hasAccess(env, token) {
  // 1) Хаалт унтраалттай (site.prem.on=false) бол бүгдэд нээлттэй
  const site = await sbGet(env, '/rest/v1/site?id=eq.prem&select=notice');
  let on = false;
  try { on = !!JSON.parse((site && site[0] && site[0].notice) || '{}').on; } catch (e) {}
  if (!on) return true;
  if (!token) return false;
  // 2) Токен хүчинтэй эсэх
  const u = await fetch(env.SUPABASE_URL + '/auth/v1/user', { headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + token } });
  if (!u.ok) return false;
  const user = await u.json();
  if (!user || !user.id) return false;
  // 3) Premium хугацаа (RLS: хэрэглэгч зөвхөн өөрийнхөө мөрийг харна)
  const today = new Date().toISOString().slice(0, 10);
  const p = await sbGet(env, '/rest/v1/premium?uid=eq.' + user.id + '&select=until', token);
  if (p && p[0] && p[0].until >= today) return true;
  // 4) Админ
  const a = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/is_admin', { method: 'POST', headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: '{}' });
  if (a.ok && (await a.json()) === true) return true;
  return false;
}

export default {
  async fetch(req, env, ctx) {
    const c = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: c });

    const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/+/, ''));
    if (!key || key.includes('..')) return new Response('Not found', { status: 404, headers: c });

    const free = (env.FREE_KEYS || '').split('|').map(s => s.trim()).filter(Boolean);
    if (!free.includes(key)) {
      const auth = req.headers.get('Authorization') || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      const ck = new Request('https://auth.cache/' + (token ? await sha(token) : 'anon'));
      const cache = caches.default;
      let ok = await cache.match(ck);
      if (!ok) {
        const yes = await hasAccess(env, token);
        ok = new Response(yes ? '1' : '0', { headers: { 'Cache-Control': 'max-age=' + OK_TTL } });
        ctx.waitUntil(cache.put(ck, ok.clone()));
      }
      if ((await ok.text()) !== '1') return new Response('Premium required', { status: 403, headers: c });
    }

    const obj = await env.BUCKET.get(key, { range: req.headers, onlyIf: req.headers });
    if (!obj) return new Response('Not found', { status: 404, headers: c });
    const h = new Headers(c);
    obj.writeHttpMetadata(h);
    h.set('Content-Type', 'application/pdf');
    h.set('Accept-Ranges', 'bytes');
    h.set('ETag', obj.httpEtag);
    h.set('Cache-Control', free.includes(key) ? 'public, max-age=86400' : 'private, max-age=3600');
    if (!obj.body) return new Response(null, { status: 304, headers: h });
    let status = 200;
    if (obj.range) {
      status = 206;
      const r = obj.range, off = r.offset || 0, len = r.length != null ? r.length : obj.size - off;
      h.set('Content-Range', 'bytes ' + off + '-' + (off + len - 1) + '/' + obj.size);
      h.set('Content-Length', String(len));
    } else h.set('Content-Length', String(obj.size));
    return new Response(req.method === 'HEAD' ? null : obj.body, { status, headers: h });
  }
};

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
