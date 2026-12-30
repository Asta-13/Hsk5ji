/* Хятад хэлний алхамчилсан зам: үзэх → утга → сонсох → өгүүлбэр */
(function () {
  var SIZE = 15, box = document.getElementById('pt'), units = {}, mnMap = {}, ex = {}, level = 1, openGuide = -1;
  /* HSK жагсаалт пиньинь цагаан толгойгоор эрэмбэтэй тул HSK1-ийг хамгийн хэрэгтэй үгээс эхлүүлнэ */
  var FIRST = '我 你 他 她 我们 好 是 不 吗 的 叫 什么 名字 人 很 谢谢 不客气 再见 请 对不起 没关系 这 那 哪 谁 几 一 二 三 四 五 六 七 八 九 十 个 有 没有 爸爸 妈妈 家 老师 学生 朋友 吃 喝 水 茶 饭 去 来 看 听 说 学习 喜欢 今天 明天 现在'.split(' ');
  var GUIDE = [
    ['🔤 Пиньинь гэж юу вэ', ['Пиньинь бол хятад ханзны дуудлагыг латин үсгээр тэмдэглэсэн бичиг. Үе бүр эхлэл (b, p, m, f…) ба төгсгөл (a, o, e, ai, ang…) хоёроос бүтнэ.', 'Анхаарах авиа: q = «ч» (зөөлөн), x = «ш» (зөөлөн), zh = «ж» (хэл эргүүлж), c = «ц», z = «з/дз».']],
    ['🎵 4 өргөлт', ['mā 妈 (ээж) — өндөр тэгш. má 麻 — доороос дээш. mǎ 马 (морь) — доошлоод өгсөнө. mà 骂 (загнах) — огцом доошилно. ma 吗 — өргөлтгүй, асуулт.', 'Өргөлт өөр бол үгийн утга өөр. Шинэ үгээ үргэлж өргөлттэй нь цээжил.']],
    ['🏗️ Өгүүлбэрийн бүтэц', ['Хятад: хэн → хийх → юуг. 我喝茶。(Би уух цай = Би цай ууна.) Үйл үг монголоос өөрөөр тусагдахууны өмнө орно.', 'Цаг, газар үйл үгийн өмнө: 我明天在家学习。(Би маргааш гэртээ хичээллэнэ.)', 'Асуулт: төгсгөлд 吗 нэмнэ. 你好吗？ Үгүйсгэл: 不 эсвэл 没.']],
    ['✍️ Ханз бичих дараалал', ['Дээрээс доош, зүүнээс баруун, хэвтээг босооноос түрүүлж, гадна талыг дотор талаас түрүүлж бичнэ.']]
  ];
  var state = { done: {} };
  try { state = JSON.parse(localStorage.getItem('hsk5ji_path')) || state; } catch (e) {}
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function btn(text, fn, cls) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function say(t) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = 0.85; speechSynthesis.speak(u); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uid(l, i) { return 'u' + l + '-' + (i + 1); }
  function title(l, i) { return 'HSK' + l + ' · ' + (i + 1) + '-р алхам'; }
  function nextAfter() {
    for (var l = 1; l <= 6; l++) for (var i = 0; i < units[l].length; i++) if (!state.done[uid(l, i)]) return { id: uid(l, i), title: title(l, i), l: l };
    return null;
  }
  function save() {
    state.next = nextAfter(); state.total = Object.keys(units).reduce(function (n, l) { return n + units[l].length; }, 0);
    try { localStorage.setItem('hsk5ji_path', JSON.stringify(state)); } catch (e) {}
  }
  /* Алдсан/мэдсэн үгийг үндсэн апп-ын давталт (SRS) руу дараалалд хийнэ */
  function toReview(word, grade) {
    try { var q = JSON.parse(localStorage.getItem('hsk5ji_widget_q') || '[]'); q.push([word, grade]); localStorage.setItem('hsk5ji_widget_q', JSON.stringify(q.slice(-200))); } catch (e) {}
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
  }

  function unit(l, i) {
    var words = units[l][i], right = 0, asked = 0;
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
            var ok = o === q.answer; b.classList.add(ok ? 'ok' : 'no'); if (ok) right++; else toReview(q.word[0], 0);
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
  function get(f) { return fetch('data/' + f).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }
  Promise.all([get('hsk-words.json'), get('hsk-mongolian.json'), get('examples.json')]).then(function (d) {
    d[1].split('|').forEach(function (p) { var i = p.indexOf('='); if (i > 0) mnMap[p.slice(0, i)] = p.slice(i + 1); });
    ex = d[2];
    for (var l = 1; l <= 6; l++) {
      var all = d[0][l].split(',').map(function (r) { var a = r.split('|'); return [a[0], a[1] || '', mnMap[a[0]]]; }).filter(function (w) { return w[2]; });
      if (l === 1) {
        var rank = function (w) { var i = FIRST.indexOf(w[0]); return i < 0 ? FIRST.length : i; };
        all.sort(function (a, b) { return rank(a) - rank(b); });
      }
      units[l] = []; for (var i = 0; i < all.length; i += SIZE) units[l].push(all.slice(i, i + SIZE));
    }
    var n = nextAfter(); if (n) level = Object.keys(state.done).length ? n.l : 0;
    window.addEventListener('hashchange', route); route();
  }).catch(function () { box.textContent = 'Өгөгдөл ачаалж чадсангүй. Интернетээ шалгаад дахин нээнэ үү.'; });
})();
