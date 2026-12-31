/* HSK4/5 эргүүлдэг карт: дарж эргүүлнэ, баруун тийш шударвал «мэднэ», зүүн тийш «мэдэхгүй» */
window.HSKFlash = (function () {
  var context = {};
  fetch('data/hsk45-flashcards.json').then(function (r) { return r.json(); }).then(function (d) { d.cards.forEach(function (c) { context[c.level + c.word] = [c.sentence, c.translation]; }); }).catch(function () {});
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; }
  function btn(x, f, c) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', f); return b; }
  function mode() { try { return localStorage.getItem('hsk45-mode') === 'quiz' ? 'quiz' : 'card'; } catch (e) { return 'card'; } }
  /* Карт / Тест сэлгэгч */
  function switcher(redraw) {
    var d = el('div', 'fc-modes');
    [['card', '🃏 Карт'], ['quiz', '✅ Тест']].forEach(function (m) {
      var b = btn(m[1], function () { try { localStorage.setItem('hsk45-mode', m[0]); } catch (e) {} redraw(); });
      b.setAttribute('aria-pressed', String(mode() === m[0])); d.append(b);
    });
    return d;
  }
  /* o = { level, h, p, m, ex, status, say(text), answer(known), next() } */
  function card(o) {
    var wrap = el('div', 'fc'), face = el('div', 'fc-card'), back = el('div', 'fc-back'), hint = el('small', 'fc-dim', 'Дарж утгыг харна'), x = null, moved = false, done = false;
    var ex = context[o.level + o.h] || o.ex, word = el('div', 'fc-word', o.h);
    word.lang = 'zh-CN';
    back.hidden = true;
    back.append(el('div', 'fc-pinyin', o.p || ''), el('div', 'fc-meaning', o.m));
    if (ex && ex[0]) { var s = el('p', '', ex[0]); s.lang = 'zh-CN'; back.append(s, el('p', 'fc-dim', ex[1] || '')); }
    face.tabIndex = 0; face.setAttribute('role', 'button');
    face.append(el('small', 'fc-dim', o.status), word, hint, back);
    function flip() { back.hidden = !back.hidden; hint.hidden = !back.hidden; face.classList.toggle('open', !back.hidden); }
    function answer(known) { if (done) return; done = true; o.answer(known); o.next(); }
    face.addEventListener('click', function () { if (!moved) flip(); });
    face.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    face.addEventListener('pointerdown', function (e) { x = e.clientX; moved = false; });
    face.addEventListener('pointerup', function (e) { if (x === null) return; var dx = e.clientX - x; x = null; if (Math.abs(dx) > 70) { moved = true; answer(dx > 0); } });
    var acts = el('div', 'fc-row'), links = el('div', 'fc-row'), a = el('a', 'fc-link', '✍️ Зураас');
    a.href = 'dict.html#' + encodeURIComponent(o.h);
    acts.append(btn('✗ Мэдэхгүй', function () { answer(false); }, 'fc-no'), btn('✓ Мэднэ', function () { answer(true); }, 'fc-ok'));
    links.append(btn('🔊 Сонсох', function () { o.say(o.h); }), a);
    wrap.append(face, acts, links);
    return wrap;
  }
  return { card: card, mode: mode, switcher: switcher };
})();
