/* Бүлгийн жагсаалт: апп-ын хамгийн сүүлд татсан өгөгдлөөс (зөвхөн уншина) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el;
  var acc, snap, P, hidden, sort = 'week';
  function load() { acc = HSK.account(); snap = acc.snap || {}; P = snap.P || {}; hidden = (snap.CFG && snap.CFG.hidden) || {}; }
  load();
  var SORTS = [['week', 'Долоо хоногийн үг'], ['xp', 'XP'], ['words', 'Нийт үг'], ['streak', 'Дараалсан өдөр']];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function day(back) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - back); return iso(d); }
  function week(map, pick) { var n = 0; for (var i = 0; i < 7; i++) n += pick((map || {})[day(i)]) || 0; return n; }
  function streak(act) {
    var on = function (i) { var a = (act || {})[day(i)]; return !!a && (a.w > 0 || a.m > 0); };
    var i = on(0) ? 0 : 1, n = 0;
    while (on(i)) { n++; i++; }
    return n;
  }
  function members() {
    return Object.keys(P).filter(function (id) { return P[id].nick && (snap.owner || !hidden[id] || id === acc.id); }).map(function (id) {
      var p = P[id];
      return { id: id, p: p, week: week(p.act, function (a) { return a && a.w; }), xp: week(p.xpd, Number), words: p.wc || 0, streak: streak(p.act) };
    }).sort(function (a, b) { return b[sort] - a[sort] || b.words - a.words; });
  }
  function draw() {
    UI.chips($('chips'), SORTS, sort, function (s) { sort = s; draw(); });
    var list = members();
    $('chips').hidden = false;
    if (!list.length) {
      var a = el('a', 'link', acc.signedIn ? 'Апп нээж жагсаалт татах →' : 'Нэвтрэх →');
      a.href = 'index.html#group';
      $('chips').hidden = true;
      $('list').replaceChildren(el('p', 'muted', acc.signedIn ? 'Жагсаалт хараахан татагдаагүй байна.' : 'Бүлгийг харахын тулд нэвтэрнэ үү.'), a);
      return;
    }
    $('list').replaceChildren.apply($('list'), list.map(function (m, i) {
      var c = el('div', 'card word' + (m.id === acc.id ? ' next node' : '')), name = el('div');
      name.append(el('b', '', m.p.nick + (m.id === acc.id ? ' (би)' : '')), el('div', 'muted', 'HSK ' + (m.p.level || '?') + ' · ' + m.words + ' үг · ' + m.streak + ' өдөр'));
      c.append(el('span', 'dot rank', ['🥇', '🥈', '🥉'][i] || String(i + 1)), name, el('b', 'pattern', String(m[sort])));
      return c;
    }));
  }
  draw();
  if (acc.signedIn) HSKAccount.refresh().then(function (changed) { if (changed) { load(); draw(); } }).catch(function () {});
})();
