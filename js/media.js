/* Видео (мөр бүрийн орчуулгатай) ба хятад мэдээний гарчгууд */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el, btn = HSK.btn;
  var videos = [], news = [], tab = 'video';
  var TABS = [['video', '🎬 Видео'], ['news', '📰 Мэдээ']];
  function lines(c, list) {
    (list || []).forEach(function (l) {
      var row = el('div', 'ex'), text = el('div');
      text.append(el('div', '', l.zh), el('div', 'muted', l.pinyin || ''), el('div', 'muted', l.mn || ''));
      row.append(text, UI.speaker(l.zh));
      c.append(row);
    });
  }
  function open(v) {
    var c = el('div', 'card'), back = btn('← Жагсаалт', function () { history.pushState(null, '', 'media.html'); route(); }, 'primary ghost');
    c.append(el('b', 'pattern', v.title));
    if (v.src) {
      var player = el('video', 'player');
      player.controls = true; player.playsInline = true; player.preload = 'metadata'; player.src = v.src;
      player.addEventListener('error', function () { player.replaceWith(el('p', 'muted', 'Видео ачаалж чадсангүй.')); });
      c.append(player);
    }
    lines(c, v.lines);
    $('list').replaceChildren(back, c);
    window.scrollTo(0, 0);
  }
  function videoRow(v) {
    var b = btn('', function () { history.pushState(null, '', 'media.html#' + encodeURIComponent(v.id)); route(); }, 'card');
    b.append(el('b', '', v.title), el('div', 'muted', (v.level ? 'HSK' + v.level + ' · ' : '') + (v.titleZh || '')));
    return b;
  }
  function newsRow(n) {
    var c = el('div', 'card'), a = el('a', 'link', 'Бүтнээр унших →');
    c.append(el('b', '', n.t), el('div', 'muted', n.nd || ''));
    if (n.zh && n.zh !== n.t) c.append(el('div', '', n.zh));
    if (n.mn) c.append(el('div', 'muted', n.mn));
    if (/^https?:\/\//.test(n.u || '')) { a.href = n.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; c.append(a); }
    return c;
  }
  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id === 'news') tab = 'news'; else if (id) tab = 'video';
    UI.chips($('tabs'), TABS, tab, function (t) { tab = t; history.pushState(null, '', t === 'news' ? 'media.html#news' : 'media.html'); route(); });
    var v = videos.filter(function (x) { return x.id === id; })[0];
    if (v) return open(v);
    UI.paged($('list'), tab === 'news' ? news : videos, tab === 'news' ? newsRow : videoRow, 20);
  }
  function soft(f) { return UI.get(f).catch(function () { return { items: [] }; }); }
  Promise.all([soft('media-auto.json'), soft('media.json'), soft('news.json')]).then(function (d) {
    var auto = d[0].items.slice().sort(function (a, b) { return String(b.id).localeCompare(String(a.id)); });
    videos = auto.concat(d[1].items.filter(function (x) { return x.srcType !== 'none'; }));
    news = d[2].items;
    if (!videos.length && !news.length) return UI.fail($('list'));
    window.addEventListener('popstate', route);
    route();
  });
})();
