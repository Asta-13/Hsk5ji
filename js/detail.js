/* Үгийн дэлгэрэнгүй: зураасны дараалал (давтан тоглоно), өөрөө бичиж шалгах, жишээ, холбоотой үг */
window.HSKDetail = (function () {
  var el = HSK.el, btn = HSK.btn, box, lib, writers = [], gen = 0;
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function load() {
    return lib || (lib = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'js/vendor/hanzi-writer.min.js'; s.onload = ok; s.onerror = function () { lib = null; no(); }; document.head.append(s);
    }));
  }
  function stop() { gen++; writers.forEach(function (w) { try { w.cancelQuiz(); w.pauseAnimation(); } catch (e) {} }); writers = []; }
  function close() { stop(); if (box) box.hidden = true; }
  function make(node, ch, size) {
    return window.HanziWriter.create(node, ch, { width: size, height: size, padding: 6, strokeColor: css('--text'), outlineColor: css('--line'), radicalColor: css('--accent'), drawingColor: css('--accent'), drawingWidth: 24, strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180 });
  }
  function animate(w, mine) { if (mine !== gen) return; w.animateCharacter({ onComplete: function () { setTimeout(function () { animate(w, mine); }, 1200); } }); }
  /* w = [ханз, пиньинь, утга, шошго]; o = { ex: [өгүүлбэр, орчуулга], related: [w…], card: true } */
  function open(w, o) {
    o = o || {}; close();
    if (!box) { box = el('div', 'sheet'); box.setAttribute('role', 'dialog'); box.addEventListener('click', function (e) { if (e.target === box) close(); }); document.body.append(box); }
    var mine = gen, panel = el('div', 'panel'), head = el('div', 'word'), strokes = el('div', 'strokes'), hint = el('p', 'muted'), acts = el('div', 'row');
    var chars = Array.from(w[0]).filter(function (c) { return /[\u4e00-\u9fff]/.test(c); }).slice(0, 4), size = chars.length > 2 ? 90 : 140;
    head.append(el('span', 'zh', w[0]), btn('✕', close));
    acts.append(btn('🔊 Сонсох', function () { HSK.say(w[0]); }));
    if (o.card) {
      var add = btn(HSK.cards()[w[0]] ? '✓ Картанд бий' : '＋ Карт', function () { if (!HSK.cards()[w[0]]) HSK.grade(w[0], false); add.textContent = '✓ Картанд бий'; });
      acts.append(add);
    }
    var nodes = chars.map(function () { var n = el('div', 'stroke'); strokes.append(n); return n; });
    var write = btn('✍️ Өөрөө бичиж шалгах', function () {
      stop(); var turn = gen, i = 0;
      load().then(function () {
        (function next() {
          if (turn !== gen) return;
          if (i >= chars.length) { hint.textContent = '🎉 Бүгдийг зөв бичлээ!'; return; }
          nodes.forEach(function (n) { n.replaceChildren(); n.hidden = true; });
          nodes[i].hidden = false;
          var wr = make(nodes[i], chars[i], 260); writers.push(wr);
          hint.textContent = '«' + chars[i] + '» ханзыг зураасны дарааллаар бич (' + (i + 1) + '/' + chars.length + ')';
          wr.hideCharacter();
          wr.quiz({ showHintAfterMisses: 2, onComplete: function () { i++; setTimeout(next, 700); } });
        })();
      });
    }, 'primary');
    panel.append(head, el('div', 'muted', (w[1] || '') + (w[3] ? ' · ' + w[3] : '')), el('p', '', w[2] || ''), strokes, hint);
    if (chars.length) panel.append(write);
    panel.append(acts);
    if (o.ex) { var ex = el('div', 'card'); ex.append(el('div', 'pattern', o.ex[0]), el('div', 'muted', o.ex[1]), btn('🔊', function () { HSK.say(o.ex[0]); })); panel.append(el('h2', '', 'Жишээ'), ex); }
    if (o.related && o.related.length) {
      var rel = el('div', 'cands');
      o.related.forEach(function (r) { rel.append(btn(r[0], function () { open(r, o.pick ? o.pick(r) : {}); })); });
      panel.append(el('h2', '', 'Холбоотой үг'), rel);
    }
    box.replaceChildren(panel); box.hidden = false; panel.scrollTop = 0;
    if (chars.length) load().then(function () {
      if (mine !== gen) return;
      nodes.forEach(function (n, i) { var wr = make(n, chars[i], size); writers.push(wr); animate(wr, mine); });
    }).catch(function () { hint.textContent = 'Зураасны дараалал ачаалагдсангүй.'; });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  return { open: open, close: close };
})();
