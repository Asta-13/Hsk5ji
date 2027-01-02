/* Нэг хайлт: хуудас, хичээл (алхам), үг */
window.HSKSearch = (function () {
  var el = HSK.el, btn = HSK.btn;
  var plain = HSK.plain;
  /* idle=true бол юу ч бичээгүй үед бүх хуудсыг жагсаана */
  function mount(input, box, idle) {
  var db;
  function row(href, title, sub) { var a = el('a', 'card'); a.href = href; a.append(el('b', '', title), el('div', 'muted', sub)); return a; }
  function run() {
    var q = input.value.trim(), k = plain(q), pages = [];
    if (!q && !idle) { box.replaceChildren(); return; }
    PAGES.forEach(function (g) { g[1].forEach(function (p) { if (!q || plain(p[2] + ' ' + p[3] + ' ' + g[0]).indexOf(k) >= 0) pages.push(row(p[0], p[1] + ' ' + p[2], g[0])); }); });
    box.replaceChildren();
    if (q) {
      const level = /^(hsk|topik)([1-6])$/.exec(k);
      if (level) {
        const n = level[2];
        if (level[1] === 'hsk') {
          box.append(row('dict.html#hsk-' + n, 'HSK ' + n + ' · Үгийн сан', 'Хятад хэл'),
            row('path.html#hsk-' + n, 'HSK ' + n + ' · Хичээл', 'Алхамчилсан зам'));
        } else {
          box.append(row('korean.html#words-' + n, 'TOPIK ' + n + ' · Үгийн сан', 'Солонгос хэл'),
            row('korean.html#topik-' + n, 'TOPIK ' + n + ' · Хичээл', 'Алхамчилсан зам'));
        }
      } else {
        box.append(row('korean.html#lookup/' + encodeURIComponent(q), '한국어 · Солонгос толиос хайх', q));
      }
    }
    if (q && db) {
      var exact = [], some = [];
      db.all.forEach(function (w) {
        var py = plain(w[1]);
        if (w[0] === q || py === k) exact.push(w);
        else if (some.length < 40 && (w[0].indexOf(q) >= 0 || (k.length > 1 && /^[a-z]+$/.test(k) && py.indexOf(k) === 0) || (/[а-яөү]/i.test(q) && q.length > 1 && w[2].toLowerCase().indexOf(q.toLowerCase()) >= 0))) some.push(w);
      });
      var words = exact.concat(some).slice(0, 30);
      if (words.length) box.append(el('h2', '', 'Үг'));
      words.forEach(function (w) {
        var c = el('div', 'card'), t = el('div'), e = db.ex[w[0]], a = el('a', 'link', 'HSK' + w[3] + ' · ' + (w[4] + 1) + '-р алхам →');
        a.href = 'path.html#u' + w[3] + '-' + (w[4] + 1);
        t.append(el('span', 'zh', w[0]), el('div', 'muted', w[1]), el('div', '', w[2])); if (e) t.append(el('div', 'muted', e[0] + ' — ' + e[1]));
        var acts = el('div', 'row'), add = btn(HSK.cards()[w[0]] ? '✓ Картанд бий' : '＋ Карт', function () { if (!HSK.cards()[w[0]]) HSK.grade(w[0], false); add.textContent = '✓ Картанд бий'; });
        acts.append(btn('🔊', function () { HSK.say(w[0]); }), add, btn('✍️', function () { HSKDetail.open([w[0], w[1], w[2], 'HSK' + w[3]], { ex: e, card: true }); }));
        c.append(t, acts, a); box.append(c);
      });
    }
    if (q) {
      var tail = '#' + encodeURIComponent(q);
      box.append(row('grammar.html' + tail, '📐 Дүрмээс хайх', q), row('dict.html' + tail, '📖 Толиос хайх', q));
    }
    if (pages.length) { box.append(el('h2', '', 'Хуудас, хичээл')); box.append.apply(box, pages); }
    if (!box.children.length) box.append(el('p', 'muted', 'Олдсонгүй. Ханз, пиньинь эсвэл монгол утгаар хайгаарай.'));
  }
  if (!input.parentElement.classList.contains('searchbar')) HSKDraw.attach(input);
  input.addEventListener('input', run);
  run();
  let loading;
  function loadWords() {
    if (db || loading || !input.value.trim() || /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(input.value)) return;
    loading = HSK.load().then(function (d) { db = d; run(); }).catch(function () {
      loading = null;
      if (input.value.trim()) box.prepend(el('p', 'muted', 'Үгийн сан ачаалж чадсангүй.'));
    });
  }
  input.addEventListener('input', loadWords);
  loadWords();
  }
  var own = document.getElementById('sq');
  if (own) mount(own, document.getElementById('sr'), true);
  return { mount: mount };
})();
