/* Хятад хэлний алхамчилсан зам: үзэх → утга → сонсох → өгүүлбэр */
(function () {
  var box = document.getElementById('pt'), units = {}, ex = {}, level = 0, lessons, routeId = 0;
  var state = { done: {} };
  reload();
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
    try { localStorage.setItem('hsk5ji_path', JSON.stringify(state)); } catch (e) { warning(); }
    if (window.HSKSync) window.HSKSync.queue();
  }
  function reload() {
    try { state = JSON.parse(localStorage.getItem('hsk5ji_path')) || { done: {} }; } catch (e) {}
    state.done = state.done || {};
  }
  function study(id) {
    if (!lessons[id - 1]) { level = 0; return map(); }
    box.replaceChildren();
    Course.lesson(box, {
      lang: 'zh', id: id, list: lessons, state: state,
      write: function (ch) { HSKDetail.open([ch]); },
      save: function (number, result) {
        var latest = state;
        try { latest = JSON.parse(localStorage.getItem('hsk5ji_path')) || state; } catch (e) {}
        result.title = lessons[number - 1].t;
        latest.course = Object.assign({}, latest.course, { [number]: result });
        state.course = latest.course;
        try { localStorage.setItem('hsk5ji_path', JSON.stringify(latest)); }
        catch (e) { warning(); }
        if (window.HSKSync) window.HSKSync.queue();
      },
      graduate: function () {
        return btn('HSK 1 эхлэх →', function () { location.hash = 'hsk-1'; }, 'cr-primary');
      }
    });
  }
  function warning() {
    if (!document.getElementById('path-warning')) {
      var n = el('p', 'card', 'Энэ төхөөрөмж дээр ахиц хадгалагдсангүй. Хөтчийн хадгалах зайг шалгаарай.');
      n.id = 'path-warning'; box.before(n);
    }
  }
  function map() {
    var chips = el('div', 'chips');
    [0, 1, 2, 3, 4, 5, 6].forEach(function (l) { var b = btn(l ? 'HSK' + l : 'Эхлэл', function () { location.hash = l ? 'hsk-' + l : 'course'; }); b.setAttribute('aria-pressed', l === level); chips.append(b); });
    box.replaceChildren(el('h1', '', 'Хятад хэлний зам'), el('p', 'muted', 'Алхам бүр: үзэх → утга → сонсох → өгүүлбэр.'), chips);
    if (!level) {
      Course.catalog(box, 'zh', lessons, state);
      box.append(btn('HSK 1 рүү орох →', function () { location.hash = 'hsk-1'; }, 'primary'));
      return;
    }
    var next = nextAfter(), done = units[level].filter(function (u, i) { return state.done[uid(level, i)]; }).length;
    var bar = el('progress'); bar.max = units[level].length; bar.value = done;
    bar.setAttribute('aria-label', 'HSK ' + level + ' ахиц');
    const tools = el('div', 'level-tools');
    const vocab = el('a', 'link', 'Үгийн сан · ' + units[level].flat().length);
    vocab.href = 'dict.html#hsk-' + level;
    const cards = el('a', 'link', 'Шинэ үгийн карт');
    cards.href = 'review.html#new-' + level;
    tools.append(vocab, cards);
    box.append(tools);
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
    function head(step, name) { var p = el('progress'); p.max = 4; p.value = step; box.replaceChildren(btn('← Зам', function () { location.hash = 'hsk-' + level; }), el('h2', '', title(l, i) + ' · ' + name), p); window.scrollTo(0, 0); }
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
        if (q.listen) {
          big.replaceWith(btn('▶ Дахин сонсох', function () { say(q.listen); }));
          say(q.listen);
          var hint = btn('Дуу гарахгүй бол бичгээр харах', function () {
            hint.replaceWith(el('p', 'muted', q.word[1] + ' · ' + q.word[2]));
          });
          box.append(hint);
        }
        if (q.sub) box.append(el('p', 'muted', q.sub));
        var others = [];
        function addOptions(pool) {
          shuffle(pool).some(function (w) {
            var value = w[q.pool];
            if (value && value !== q.answer && others.indexOf(value) < 0 &&
              (!q.listen || w[1] !== q.word[1])) others.push(value);
            return others.length === 3;
          });
        }
        addOptions(words);
        if (others.length < 3) addOptions(units[l].flat());
        shuffle(others.concat(q.answer)).forEach(function (o) {
          var b = btn(o, function () {
            if (answered) return; answered = true; asked++;
            var ok = o === q.answer; b.classList.add(ok ? 'ok' : 'no'); if (ok) right++; else HSK.grade(q.word[0], false);
            box.querySelectorAll('.opt').forEach(function (x) { if (x.textContent === q.answer) x.classList.add('ok'); });
            box.append(el('p', '', q.word[0] + ' · ' + q.word[1] + ' · ' + q.word[2]));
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

  // The introductory course works independently of the much larger HSK datasets.
  var order = String(HSK.legacy());
  async function route() {
    HSKDetail.close();
    var token = ++routeId, h = location.hash;
    var m = /^#u([1-6])-(\d+)$/.exec(h), step = /^#hsk-([1-6])$/.exec(h), lesson = /^#lesson-(\d+)$/.exec(h);
    if (!h) level = Number((state.next || state.cur || {}).id?.charAt(1)) || 0;
    else level = m ? +m[1] : step ? +step[1] : 0;
    box.textContent = 'Ачаалж байна…';
    window.scrollTo(0, 0);
    try {
      if (!level) {
        if (!lessons) {
          var d = await Promise.all([Course.data('course-lessons'), Course.data('course-practice')]);
          lessons = Course.lessons('zh', d[0], d[1]);
        }
        if (token !== routeId) return;
        return lesson ? study(+lesson[1]) : map();
      }
      var hsk = await HSK.load();
      if (token !== routeId) return;
      units = hsk.units; ex = hsk.ex;
      if (m && units[level][m[2] - 1]) unit(level, m[2] - 1);
      else map();
    } catch (e) {
      if (token !== routeId) return;
      box.replaceChildren(el('p', '', 'Хичээл ачаалагдсангүй. Холболтоо шалгаарай.'), btn('Дахин оролдох', route));
    }
  }
  window.addEventListener('hashchange', function () { window.speechSynthesis?.cancel(); route(); });
  window.addEventListener('hsk-synced', function () {
    if (String(HSK.legacy()) !== order) return location.reload();
    var active = state;
    reload();
    if (/^#lesson-/.test(location.hash)) { Object.assign(active, state); state = active; }
    if (!/^#(u\d|lesson-)/.test(location.hash)) route();
  });
  route();
})();
