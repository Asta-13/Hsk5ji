/* Хятад хэлний алхамчилсан зам: үзэх → утга → сонсох → өгүүлбэр */
(function () {
  var box = document.getElementById('pt'), units = {}, ex = {}, level = 1, openGuide = -1;
  var GUIDE = [
    ['🔤 Пиньинь гэж юу вэ', ['Пиньинь бол хятад ханзны дуудлагыг латин үсгээр тэмдэглэсэн бичиг. Үе бүр эхлэл (b, p, m, f…) ба төгсгөл (a, o, e, ai, ang…) хоёроос бүтнэ.', 'Анхаарах авиа: q = «ч» (зөөлөн), x = «ш» (зөөлөн), zh = «ж» (хэл эргүүлж), c = «ц», z = «з/дз».']],
    ['🎵 4 өргөлт', ['mā 妈 (ээж) — өндөр тэгш. má 麻 — доороос дээш. mǎ 马 (морь) — доошлоод өгсөнө. mà 骂 (загнах) — огцом доошилно. ma 吗 — өргөлтгүй, асуулт.', 'Өргөлт өөр бол үгийн утга өөр. Шинэ үгээ үргэлж өргөлттэй нь цээжил.']],
    ['🏗️ Өгүүлбэрийн бүтэц', ['Хятад: хэн → хийх → юуг. 我喝茶。(Би уух цай = Би цай ууна.) Үйл үг монголоос өөрөөр тусагдахууны өмнө орно.', 'Цаг, газар үйл үгийн өмнө: 我明天在家学习。(Би маргааш гэртээ хичээллэнэ.)', 'Асуулт: төгсгөлд 吗 нэмнэ. 你好吗？ Үгүйсгэл: 不 эсвэл 没.']],
    ['✍️ Ханз бичих дараалал', ['Дээрээс доош, зүүнээс баруун, хэвтээг босооноос түрүүлж, гадна талыг дотор талаас түрүүлж бичнэ.']]
  ];
  var state = { done: {} };
  try { state = JSON.parse(localStorage.getItem('hsk5ji_path')) || state; } catch (e) {}
  state.done = state.done || {};
  var say = HSK.say, el = HSK.el, btn = HSK.btn;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uid(l, i) { return 'u' + l + '-' + (i + 1); }
  function title(l, i) { return 'HSK' + l + ' · ' + (i + 1) + '-р алхам'; }
  /* Үргэлжлүүлэх алхам: хамгийн сүүлд хийж байсан (эсвэл хамгийн хол дуусгасан) алхмаас цааш */
  function nextAfter() {
    var list = [];
    for (var l = 1; l <= 6; l++) for (var i = 0; i < units[l].length; i++) list.push({ id: uid(l, i), title: title(l, i), l: l });
    var from = 0;
    if (state.cur) from = Math.max(0, list.map(function (x) { return x.id; }).indexOf(state.cur.id));
    else list.forEach(function (x, i) { if (state.done[x.id]) from = i; });
    for (var k = 0; k < list.length; k++) { var x = list[(from + k) % list.length]; if (!state.done[x.id]) return x; }
    return null;
  }
  function save() {
    state.legacy = HSK.legacy(); state.v = 2;
    state.next = nextAfter(); state.total = Object.keys(units).reduce(function (n, l) { return n + units[l].length; }, 0);
    try { localStorage.setItem('hsk5ji_path', JSON.stringify(state)); } catch (e) {}
    if (window.HSKSync) window.HSKSync.queue();
  }
  function reload() {
    try { state = JSON.parse(localStorage.getItem('hsk5ji_path')) || state; } catch (e) {}
    state.done = state.done || {};
  }
  function map() {
    var chips = el('div', 'chips');
    [0, 1, 2, 3, 4, 5, 6].forEach(function (l) { var b = btn(l ? 'HSK' + l : 'Эхлэл', function () { level = l; map(); }); b.setAttribute('aria-pressed', l === level); chips.append(b); });
    box.replaceChildren(el('h1', '', '🛤️ Хятад хэлний зам'), el('p', 'muted', 'Алхам бүр: үзэх → утга → сонсох → өгүүлбэр.'), chips);
    if (!level) {
      GUIDE.forEach(function (g, i) {
        var card = el('div', 'card'), head = btn(g[0], function () { openGuide = openGuide === i ? -1 : i; map(); });
        card.append(head); if (openGuide === i) g[1].forEach(function (p) { card.append(el('p', '', p)); });
        box.append(card);
      });
      box.append(btn('HSK1 эхлэх →', function () { level = 1; map(); }, 'primary'));
      return;
    }
    var next = nextAfter(), done = units[level].filter(function (u, i) { return state.done[uid(level, i)]; }).length;
    var bar = el('progress'); bar.max = units[level].length; bar.value = done;
    box.append(el('p', 'muted', done + ' / ' + units[level].length + ' алхам'), bar);
    units[level].forEach(function (words, i) {
      var id = uid(level, i), score = state.done[id];
      var b = btn('', function () { location.hash = id; }, 'card node' + (score ? ' done' : next && next.id === id ? ' next' : ''));
      var info = el('div'); info.append(el('b', '', (i + 1) + '-р алхам'), el('div', 'muted', words.slice(0, 4).map(function (w) { return w[0]; }).join(' · ') + ' …' + (score ? ' · ' + score + '%' : '')));
      b.append(el('span', 'dot', score ? '✓' : String(i + 1)), info); box.append(b);
    });
    if (!HSK.account().signedIn) { var a = el('a', 'link', 'Нэвтэрвэл явц тань бүртгэлд хадгалагдана →'); a.href = 'index.html#me'; box.insertBefore(a, chips); }
    var here = box.querySelector('.node.next');
    if (here && next && next.l === level && !/-1$/.test(next.id)) here.scrollIntoView({ block: 'center' });
  }

  function unit(l, i) {
    var words = units[l][i], right = 0, asked = 0;
    state.cur = { id: uid(l, i), at: Date.now() }; save();
    function head(step, name) { var p = el('progress'); p.max = 4; p.value = step; box.replaceChildren(btn('← Зам', function () { location.hash = ''; }), el('h2', '', title(l, i) + ' · ' + name), p); window.scrollTo(0, 0); }
    function look() {
      head(1, 'Шинэ үг');
      words.forEach(function (w) {
        var c = el('div', 'card word'), t = el('div');
        t.append(el('span', 'zh', w[0]), el('div', 'muted', w[1]), el('div', '', w[2]));
        if (ex[w[0]]) t.append(el('div', 'muted', ex[w[0]][0] + ' — ' + ex[w[0]][1]));
        c.append(t, btn('🔊', function () { say(w[0]); })); box.append(c);
      });
      box.append(btn('Дасгал эхлэх →', function () { quiz(0); }, 'primary'));
    }
    var rounds = [
      { name: 'Утгыг сонго', make: function (w) { return { show: w[0], sub: w[1], answer: w[2], pool: 2 }; } },
      { name: 'Сонсоод ханзыг сонго', make: function (w) { return { show: '🔊', listen: w[0], answer: w[0], pool: 0 }; } },
      { name: 'Өгүүлбэр гүйцээ', make: function (w) { var e = ex[w[0]]; return e && e[0].indexOf(w[0]) >= 0 ? { show: e[0].split(w[0]).join(' ___ '), sub: e[1], answer: w[0], pool: 0 } : null; } }
    ];
    function quiz(r) {
      if (r >= rounds.length) return finish();
      var list = shuffle(words).map(function (w) { var q = rounds[r].make(w); if (q) q.word = w; return q; }).filter(Boolean).slice(0, 8), k = 0;
      (function ask() {
        if (k >= list.length) return quiz(r + 1);
        var q = list[k], answered = false;
        head(2 + r, rounds[r].name);
        var big = el('div', r === 2 ? 'zh' : 'big', q.show); box.append(big);
        if (q.listen) { big.addEventListener('click', function () { say(q.listen); }); say(q.listen); box.append(el('p', 'muted', '🔊 дээр дарж дахин сонс')); }
        if (q.sub) box.append(el('p', 'muted', q.sub));
        var others = shuffle(words.filter(function (w) { return w[q.pool] !== q.answer; })).slice(0, 3).map(function (w) { return w[q.pool]; });
        shuffle(others.concat(q.answer)).forEach(function (o) {
          var b = btn(o, function () {
            if (answered) return; answered = true; asked++;
            var ok = o === q.answer; b.classList.add(ok ? 'ok' : 'no'); if (ok) right++; else HSK.grade(q.word[0], false);
            box.querySelectorAll('.opt').forEach(function (x) { if (x.textContent === q.answer) x.classList.add('ok'); });
            box.append(btn('Дараах →', function () { k++; ask(); }, 'primary'));
          }, 'opt');
          box.append(b);
        });
      })();
    }
    function finish() {
      var pct = asked ? Math.round(right * 100 / asked) : 0, pass = pct >= 70;
      if (pass) { state.done[uid(l, i)] = Math.max(pct, state.done[uid(l, i)] || 0); save(); }
      head(4, 'Дүн');
      box.append(el('div', 'big', pct + '%'), el('p', '', pass ? '🎉 Алхам дууслаа.' : '70%-д хүрвэл алхам дуусна. Дахиад нэг оролдоорой.'), el('p', 'muted', 'Алдсан үг апп-ын давталтад нэмэгдэнэ.'));
      if (pass && state.next) box.append(btn('Дараагийн алхам →', function () { location.hash = state.next.id; }, 'primary'));
      else box.append(btn('↻ Дахин', look, 'primary'));
    }
    look();
  }

  function route() {
    var m = /^#u([1-6])-(\d+)$/.exec(location.hash);
    if (m && units[m[1]][m[2] - 1]) { level = +m[1]; unit(level, m[2] - 1); } else map();
  }
  HSK.load().then(function (d) {
    units = d.units; ex = d.ex;
    var order = String(HSK.legacy());
    function pickLevel() { var n = nextAfter(); if (n) level = state.cur || Object.keys(state.done).length ? n.l : 0; }
    pickLevel();
    window.addEventListener('hashchange', route);
    window.addEventListener('hsk-synced', function () { if (String(HSK.legacy()) !== order) return location.reload(); reload(); if (!/^#u/.test(location.hash)) { pickLevel(); map(); } });
    route();
  }).catch(function () { box.textContent = 'Өгөгдөл ачаалж чадсангүй. Интернетээ шалгаад дахин нээнэ үү.'; });
})();
