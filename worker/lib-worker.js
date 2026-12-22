/* Premium PDF номын сан: Cloudflare Worker + R2.
   - FREE_KEYS жагсаалтад байгаа файл нэвтрэлтгүй нээгдэнэ (үнэгүй хэсэг).
   - Бусад файл: Authorization: Bearer <Supabase access token> шаардана; Premium/админ/хаалт унтраалттай үед л өгнө.
   - Range (206) дэмжинэ → PDF.js хуудас хуудсаар татна, бүтэн файл хүлээхгүй.
   - Fail-closed: Supabase эсвэл тохиргооны төлөв тодорхой бус үед 503 буцааж кэшлэхгүй (төлбөртэй файл хэзээ ч санамсаргүй нээгдэхгүй).
   Тохиргоо: wrangler.toml (BUCKET, SUPABASE_URL, SUPABASE_KEY, ALLOWED_ORIGIN, FREE_KEYS, сонголтоор PREMIUM_REQUIRED). */

const OK_TTL = 300; // секунд: эрхийн шалгалтыг Worker-ийн кэшд хадгална (Supabase руу олон дуудахгүй)
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cors(env, req) {
  const o = req.headers.get('Origin') || '';
  const allow = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  const h = {
    'Access-Control-Allow-Headers': 'Authorization, Range',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff'
  };
  if (allow.includes(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}

async function sbGet(env, path, token) {
  const r = await fetch(env.SUPABASE_URL + path, {
    headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + (token || env.SUPABASE_KEY) }
  });
  if (!r.ok) return { ok: false, status: r.status, data: null };
  try {
    return { ok: true, status: r.status, data: await r.json() };
  } catch (e) {
    return { ok: false, status: r.status, data: null };
  }
}

async function isPremiumEnabled(env) {
  // Explicit Worker env override when configured.
  const flag = String(env.PREMIUM_REQUIRED || '').trim().toLowerCase();
  if (flag === 'true' || flag === '1') return { known: true, on: true };
  if (flag === 'false' || flag === '0') return { known: true, on: false };

  // Prefer boolean-only RPC (avoids exposing payment info in site.notice to anon).
  try {
    const rpc = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/is_premium_enabled', {
      method: 'POST',
      headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + env.SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: '{}'
    });
    if (rpc.ok) {
      const val = await rpc.json();
      if (typeof val === 'boolean') return { known: true, on: val };
    }
  } catch (e) {}

  // Fallback for setups where anon is allowed to read site.id=prem directly.
  try {
    const site = await sbGet(env, '/rest/v1/site?id=eq.prem&select=notice');
    if (site.ok && Array.isArray(site.data) && site.data.length > 0) {
      const cfg = JSON.parse(site.data[0].notice || '{}');
      if (typeof cfg === 'object' && cfg !== null) return { known: true, on: !!cfg.on };
    }
  } catch (e) {}

  // Fail closed when premium state cannot be determined.
  return { known: false, on: true };
}

async function checkAccess(env, token) {
  // 1) Premium хаалтын төлөв (тодорхой бус бол fail-closed: status 503, кэшлэхгүй)
  const gate = await isPremiumEnabled(env);
  if (!gate.known) return 'error';
  if (!gate.on) return 'allow';
  if (!token) return 'deny';

  // 2) Токен хүчинтэй эсэх
  let u;
  try {
    u = await fetch(env.SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + token }
    });
  } catch (e) {
    return 'error';
  }
  if (u.status === 401 || u.status === 403) return 'deny';
  if (!u.ok) return 'error';
  const user = await u.json().catch(() => null);
  if (!user || !user.id || !UUID_RE.test(String(user.id))) return 'deny';

  // 3) Premium хугацаа (RLS: хэрэглэгч зөвхөн өөрийнхөө мөрийг харна)
  const today = new Date().toISOString().slice(0, 10);
  const p = await sbGet(env, '/rest/v1/premium?uid=eq.' + encodeURIComponent(user.id) + '&select=until', token);
  if (!p.ok) return p.status === 401 || p.status === 403 ? 'deny' : 'error';
  if (Array.isArray(p.data) && p.data[0] && typeof p.data[0].until === 'string' && p.data[0].until >= today) return 'allow';

  // 4) Админ
  let a;
  try {
    a = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/is_admin', {
      method: 'POST',
      headers: { apikey: env.SUPABASE_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: '{}'
    });
  } catch (e) {
    return 'error';
  }
  if (!a.ok) return a.status === 401 || a.status === 403 ? 'deny' : 'error';
  if ((await a.json().catch(() => false)) === true) return 'allow';
  return 'deny';
}

export default {
  async fetch(req, env, ctx) {
    const c = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: c });

    let key;
    try {
      key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/+/, ''));
    } catch (e) {
      return new Response('Bad request', { status: 400, headers: c });
    }
    if (!key || key.includes('..') || key.includes('\\') || key.includes('\0')) {
      return new Response('Not found', { status: 404, headers: c });
    }

    const free = (env.FREE_KEYS || '').split('|').map(s => s.trim()).filter(Boolean);
    if (!free.includes(key)) {
      const auth = req.headers.get('Authorization') || '';
      const m = /^Bearer\s+(.+)$/i.exec(auth);
      const token = m ? m[1].trim() : '';
      const ck = new Request('https://auth.cache/' + (token ? await sha(token) : 'anon'));
      const cache = caches.default;
      let ok = await cache.match(ck);
      let decision;
      if (ok) {
        decision = (await ok.text()) === '1' ? 'allow' : 'deny';
      } else {
        decision = await checkAccess(env, token);
        // Only cache definitive allow/deny outcomes; never cache transient errors.
        if (decision === 'allow' || decision === 'deny') {
          ok = new Response(decision === 'allow' ? '1' : '0', { headers: { 'Cache-Control': 'max-age=' + OK_TTL } });
          ctx.waitUntil(cache.put(ck, ok.clone()));
        }
      }
      if (decision === 'error') {
        return new Response('Authorization service unavailable', { status: 503, headers: { ...c, 'Cache-Control': 'no-store' } });
      }
      if (decision !== 'allow') {
        return new Response('Premium required', { status: 403, headers: { ...c, 'Cache-Control': 'no-store' } });
      }
    }

    const obj = await env.BUCKET.get(key, { range: req.headers, onlyIf: req.headers });
    if (!obj) return new Response('Not found', { status: 404, headers: c });
    const h = new Headers(c);
    obj.writeHttpMetadata(h);
    h.set('Content-Type', 'application/pdf');
    h.set('X-Content-Type-Options', 'nosniff');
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
