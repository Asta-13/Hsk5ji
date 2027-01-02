/* Нэвтэрсэн бол замын явц, карт, өдрийн тэмдэглэгээг бүртгэлд хадгална (zh_progress).
   Дүрэм: уншаад нэгтгэнэ, дараа нь бичнэ. Ахиц хэзээ ч устахгүй. */
(function () {
  if (window.HSKSync) return;
  var URL_ = 'https://nyrhcrsylkhdkzahtgnl.supabase.co', KEY = 'sb_publishable_nQd1gT78flu0FR9QmVLEAA_0Nb83DKP';
  var TOKEN = 'sb-nyrhcrsylkhdkzahtgnl-auth-token', PATH = 'hsk5ji_path', CARDS = 'hsk5ji_cards', TODAY = 'hsk5ji_today', OWNER = 'hsk5ji_owner';
  var client = null, timer = 0, busy = false, again = false;

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function at(x) { return (x && x.at) || 0; }

  /* Хуучин үгийн дарааллыг хадгалах түвшнүүд (words.js-ийн legacy()-тай ижил дүрэм) */
  function legacy(p) {
    if (p.v === 2) return p.legacy || [];
    return Object.keys(p.done || {}).map(function (k) { return Number(k.charAt(1)); }).filter(function (l) { return l > 1; });
  }
  function mergePath(a, b) {
    a = a || {}; b = b || {};
    var done = Object.assign({}, a.done);
    Object.keys(b.done || {}).forEach(function (k) { done[k] = Math.max(done[k] || 0, b.done[k]); });
    var newer = at(b.cur) > at(a.cur) ? b : a, older = newer === a ? b : a;
    var old = legacy(a).concat(legacy(b)).filter(function (l, i, x) { return x.indexOf(l) === i; }).sort();
    var course = Object.assign({}, a.course);
    Object.keys(b.course || {}).forEach(function (k) {
      var x = course[k], y = b.course[k];
      course[k] = x ? Object.assign({}, at(y) > at(x) ? y : x, {
        best: Math.max(x.best || 0, y.best || 0), done: !!(x.done || y.done)
      }) : y;
    });
    return Object.assign({}, older, newer, { done: done, course: course, v: 2, legacy: old });
  }
  function mergeCards(a, b) {
    var out = Object.assign({}, a);
    Object.keys(b || {}).forEach(function (w) {
      var x = out[w], y = b[w];
      if (!x || at(y) > at(x) || (at(y) === at(x) && y.box > x.box)) out[w] = y;
    });
    return out;
  }
  function mergeToday(a, b) {
    a = a || {}; b = b || {};
    if (a.date !== b.date) return String(a.date || '') > String(b.date || '') ? a : b;
    var done = Object.assign({}, a.done);
    Object.keys(b.done || {}).forEach(function (k) { done[k] = done[k] || b.done[k]; });
    return { date: a.date, done: done };
  }
  function merge(a, b) {
    return { path: mergePath(a.path, b.path), cards: mergeCards(a.cards, b.cards), today: mergeToday(a.today, b.today) };
  }
  function local() { return { path: read(PATH), cards: read(CARDS), today: read(TODAY) }; }
  function store(d) { write(PATH, d.path); write(CARDS, d.cards); write(TODAY, d.today); }

  /* Нэг төхөөрөмж дээр өөр бүртгэлээр орвол ахицыг холихгүй: өмнөх хүнийхийг тусад нь хадгална */
  function claim(uid) {
    var owner = get(OWNER);
    if (owner === uid) return;
    if (owner) {
      write('hsk5ji_saved_' + owner, local());
      store(read('hsk5ji_saved_' + uid).path ? read('hsk5ji_saved_' + uid) : { path: {}, cards: {}, today: {} });
    }
    try { localStorage.setItem(OWNER, uid); } catch (e) {}
  }
  function library() {
    if (window.supabase) return Promise.resolve();
    return new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = 'js/vendor/supabase.min.js'; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  function sync() {
    clearTimeout(timer);
    if (!get(TOKEN)) return Promise.resolve('guest');
    if (busy) { again = true; return Promise.resolve('busy'); }
    busy = true;
    return library().then(function () {
      client = client || window.supabase.createClient(URL_, KEY);
      return client.auth.getSession();
    }).then(function (r) {
      var user = r.data && r.data.session && r.data.session.user;
      if (!user) return 'guest';
      var table = client.from('zh_progress');
      return table.select('data').eq('uid', user.id).maybeSingle().then(function (row) {
        if (row.error) throw row.error;
        var before = JSON.stringify(local());
        claim(user.id);
        var merged = merge(local(), (row.data && row.data.data) || {});
        store(merged);
        if (JSON.stringify(local()) !== before) window.dispatchEvent(new Event('hsk-synced'));
        return client.from('zh_progress').upsert({ uid: user.id, data: merged, updated_at: new Date().toISOString() }).then(function (w) {
          if (w.error) throw w.error;
          return 'ok';
        });
      });
    }).catch(function () { return 'error'; }).then(function (state) {
      busy = false;
      window.HSKSync.state = state;
      if (again) { again = false; queue(); }
      return state;
    });
  }
  function queue() { clearTimeout(timer); timer = setTimeout(sync, 1200); }

  /* Бусад хуудсанд: нэвтэрсэн хэрэглэгч болон Supabase клиент */
  function session() {
    if (!get(TOKEN)) return Promise.reject(new Error('guest'));
    return library().then(function () {
      client = client || window.supabase.createClient(URL_, KEY);
      return client.auth.getSession();
    }).then(function (r) {
      var user = r.data && r.data.session && r.data.session.user;
      if (!user) throw new Error('guest');
      return { client: client, user: user };
    });
  }
  window.HSKSync = { sync: sync, queue: queue, merge: merge, session: session, state: '' };
  window.addEventListener('online', queue);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sync(); });
  sync();
})();
