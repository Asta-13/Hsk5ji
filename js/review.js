/* Флаш карт: давтах, шинэ үг, миний үг */
(function () {
  var box = document.getElementById('rv'), db, mode = location.hash === '#new' ? 'new' : 'due', level = 1, el = HSK.el, btn = HSK.btn;
  try { level = Number(localStorage.getItem('hsk5ji_cards_lv')) || 1; } catch (e) {}
  /* Үндсэн апп-д өөрөө нэмсэн үгс (энэ төхөөрөмж дээр хадгалагдсан бол) */
  function mine() {
    try { var w = JSON.parse(localStorage.getItem('hsk-v3') || '{}').words || {}; return Object.keys(w).map(function (k) { return [w[k].h, w[k].p || '', w[k].m || '', 0]; }).filter(function (x) { return x[0]; }); } catch (e) { return []; }
  }
  function pool() {
    var c = HSK.cards(), now = Date.now();
    if (mode === 'mine') return mine();
    if (mode === 'new') return db.all.filter(function (w) { return w[3] === level && !c[w[0]]; });
    return Object.keys(c).filter(function (k) { return c[k].due <= now && db.map[k]; }).map(function (k) { return db.map[k]; });
  }
  function chips(list, cur, fn) { var d = el('div', 'chips'); list.forEach(function (x) { var b = btn(x[1], function () { fn(x[0]); }); b.setAttribute('aria-pressed', x[0] === cur); d.append(b); }); return d; }
  function home() {
    var all = pool(), deck = all.slice(0, 20), i = 0, ok = 0;
    var total = Object.keys(HSK.cards()).length;
    var modes = [['due', '🔁 Давтах'], ['new', '✨ Шинэ үг']]; if (mine().length) modes.push(['mine', '⭐ Миний үг']);
    var head = [el('h1', '', '🃏 Карт'), chips(modes, mode, function (m) { mode = m; home(); })];
    if (mode === 'new') head.push(chips([1, 2, 3, 4, 5, 6].map(function (l) { return [l, 'HSK' + l]; }), level, function (l) { level = l; try { localStorage.setItem('hsk5ji_cards_lv', l); } catch (e) {} home(); }));
    var stage = el('div');
    box.replaceChildren.apply(box, head.concat(el('p', 'muted', all.length + ' карт · нийт цуглуулсан ' + total), stage));
    function show() {
      if (i >= deck.length) {
        stage.replaceChildren(el('div', 'big', deck.length ? '🎉' : '👌'), el('p', '', deck.length ? deck.length + ' картаас ' + ok + '-ийг мэдлээ.' : mode === 'due' ? 'Одоо давтах карт алга. Шинэ үг нэмээрэй.' : 'Энэ хэсэгт карт алга.'),
          btn(deck.length ? 'Дараагийн багц →' : '✨ Шинэ үг үзэх', function () { if (!deck.length) mode = 'new'; home(); }, 'primary'));
        return;
      }
      var w = deck[i], card = el('div', 'card flip'), back = el('div'), e = db.ex[w[0]];
      card.tabIndex = 0; card.setAttribute('role', 'button');
      back.hidden = true; back.append(el('div', 'muted', w[1]), el('p', '', w[2]));
      if (e) back.append(el('p', 'muted', e[0] + ' — ' + e[1]));
      var hint = el('div', 'muted', 'Дарж утгыг харна');
      card.append(el('div', 'big', w[0]), hint, back);
      function flip() { back.hidden = !back.hidden; hint.hidden = !back.hidden; }
      card.addEventListener('click', flip);
      card.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flip(); } });
      function answer(known) { HSK.grade(w[0], known); if (known) ok++; else if (deck.length < 40) deck.push(w); i++; show(); }
      var row = el('div', 'row'); row.append(btn('✗ Мэдэхгүй', function () { answer(false); }, 'opt no'), btn('✓ Мэднэ', function () { answer(true); }, 'opt ok'));
      stage.replaceChildren(el('p', 'muted', (i + 1) + ' / ' + deck.length), card, btn('🔊 Сонсох', function () { HSK.say(w[0]); }, 'primary ghost'), row);
    }
    show();
  }
  HSK.load().then(function (d) { db = d; home(); }).catch(function () { box.textContent = 'Өгөгдөл ачаалж чадсангүй. Интернетээ шалгаад дахин нээнэ үү.'; });
})();
