/* Бүртгэлийн өгөгдөл: серверээс татах, үг нэмэх/засах/устгах, профайл засах.
   Апп-тай ижил хүснэгт, ижил талбар ашиглана; серверт амжилттай бичсэний дараа л хуулбарыг шинэчилнэ. */
window.HSKAccount = (function () {
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function day(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); }
  function session() { return window.HSKSync.session(); }
  function check(r) { if (r.error) throw r.error; return r.data; }
  function key(uid) { return 'hsk-snap-' + uid; }
  function snapshot(uid) {
    try { var s = JSON.parse(localStorage.getItem(key(uid)) || 'null'); if (s && s.v === 1 && s.S) return s; } catch (e) {}
    return { v: 1, S: { profile: {}, words: {}, chk: {}, act: {} } };
  }
  function keep(uid, s) { try { localStorage.setItem(key(uid), JSON.stringify(s)); } catch (e) {} }
  function all(make) {
    var rows = [];
    function page(from) {
      return make().range(from, from + 999).then(function (r) {
        var got = check(r) || [];
        rows = rows.concat(got);
        return got.length === 1000 ? page(from + 1000) : rows;
      });
    }
    return page(0);
  }
  function profileFrom(row) {
    var d = Object.assign({}, row.data || {}), chk = d.chk || {}, act = d.act || {};
    delete d.chk; delete d.act;
    d.nick = row.nick || d.nick;
    return { profile: d, chk: chk, act: act };
  }
  /* Үг, профайл, бүлгийн жагсаалтыг серверээс татаж төхөөрөмжид хадгална */
  function refresh() {
    return session().then(function (s) {
      var db = s.client, uid = s.user.id;
      /* Апп-д офлайн хийсэн, хараахан илгээгээгүй өөрчлөлт байвал дарж бичихгүй */
      if (localStorage.getItem('hsk-unsynced-' + uid) === '1') return false;
      return Promise.all([
        all(function () { return db.from('profiles').select('*').order('id'); }),
        all(function () { return db.from('words').select('*').eq('uid', uid).order('id'); })
      ]).then(function (res) {
        var snap = snapshot(uid), before = JSON.stringify(snap), P = {}, hidden = {};
        res[0].forEach(function (x) {
          P[x.id] = Object.assign({}, x.data || {}, { nick: x.nick });
          if (x.hidden) hidden[x.id] = 1;
          if (x.id === uid) Object.assign(snap.S, profileFrom(x));
        });
        snap.S.words = {};
        res[1].forEach(function (w) { snap.S.words[w.id] = { id: w.id, l: w.l, h: w.h, p: w.p || '', m: w.m, e: w.e || '', d: w.d, box: w.box || 0, due: w.due }; });
        snap.P = P;
        snap.CFG = Object.assign({ notice: '' }, snap.CFG, { hidden: hidden });
        keep(uid, snap);
        return JSON.stringify(snap) !== before;
      });
    });
  }
  function myProfile(s) { return s.client.from('profiles').select('*').eq('id', s.user.id).maybeSingle().then(check); }
  /* Профайлын мөрийг уншаад, зөвхөн өөрчлөх талбарыг нь солино */
  function writeProfile(s, change) {
    return myProfile(s).then(function (row) {
      if (!row) throw new Error('no-profile');
      var data = Object.assign({}, row.data || {}), nick = row.nick;
      nick = change(data) || nick;
      data.nick = nick;
      return s.client.from('profiles').upsert({ id: s.user.id, nick: nick, data: data, updated_at: new Date().toISOString() }).then(function (r) {
        check(r);
        var snap = snapshot(s.user.id);
        Object.assign(snap.S, profileFrom({ nick: nick, data: data }));
        keep(s.user.id, snap);
      });
    });
  }
  /* Үгийн тоо, өнөөдрийн идэвхийг профайлд тусгана (бүлгийн жагсаалт ашигладаг) */
  function summary(s, date) {
    var words = Object.keys(snapshot(s.user.id).S.words).map(function (k) { return snapshot(s.user.id).S.words[k]; });
    var lc = {}, count = 0;
    words.forEach(function (w) { lc[w.l] = (lc[w.l] || 0) + 1; if (w.d === date) count++; });
    return writeProfile(s, function (data) {
      data.wc = words.length; data.lc = lc; data.last = day(0);
      data.act = Object.assign({}, data.act);
      data.act[date] = { w: count, m: (data.act[date] || {}).m || 0 };
    }).catch(function () {});
  }
  function saveWord(word) {
    return session().then(function (s) {
      var row = Object.assign({}, word);
      if (!row.id) Object.assign(row, { id: 'w_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d: day(0), box: 0, due: day(1) });
      return s.client.from('words').upsert(Object.assign({ uid: s.user.id }, row)).then(function (r) {
        check(r);
        var snap = snapshot(s.user.id);
        snap.S.words[row.id] = row;
        keep(s.user.id, snap);
        return summary(s, row.d);
      });
    });
  }
  function deleteWord(word) {
    return session().then(function (s) {
      return s.client.from('words').delete().eq('id', word.id).eq('uid', s.user.id).then(function (r) {
        check(r);
        var snap = snapshot(s.user.id);
        delete snap.S.words[word.id];
        keep(s.user.id, snap);
        return summary(s, word.d);
      });
    });
  }
  function saveProfile(p) {
    return session().then(function (s) {
      return writeProfile(s, function (data) {
        data.level = p.level; data.dailyMin = p.dailyMin;
        if (p.exam) data.exam = p.exam; else delete data.exam;
        return p.nick;
      });
    });
  }
  function password(value) { return session().then(function (s) { return s.client.auth.updateUser({ password: value }).then(check); }); }
  function signOut() {
    return session().then(function (s) {
      try { localStorage.removeItem(key(s.user.id)); } catch (e) {}
      return s.client.auth.signOut();
    });
  }
  return { day, refresh: refresh, saveWord: saveWord, deleteWord: deleteWord, saveProfile: saveProfile, password: password, signOut: signOut };
})();
