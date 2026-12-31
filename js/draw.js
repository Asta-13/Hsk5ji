/* Зурж хайх: canvas дээр бичсэн зурлагыг Google-ийн гараар бичилт танигчаар таниулна (зөвхөн зурлагын цэг илгээнэ) */
window.HSKDraw = (function () {
  var el = HSK.el, btn = HSK.btn, box, cv, cx, ink = [], down = false, t0 = 0, timer, seq = 0, text = '', done, out, cand;
  function color() { return getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#888'; }
  function paint() {
    cx.clearRect(0, 0, 280, 280);
    cx.strokeStyle = color(); cx.lineWidth = 7; cx.lineCap = 'round'; cx.lineJoin = 'round';
    ink.forEach(function (s) { cx.beginPath(); s[0].forEach(function (x, i) { if (i) cx.lineTo(x, s[1][i]); else cx.moveTo(x, s[1][i]); }); cx.lineTo(s[0][s[0].length - 1] + .1, s[1][s[1].length - 1]); cx.stroke(); });
  }
  function clear() { ink = []; seq++; clearTimeout(timer); paint(); cand.replaceChildren(el('span', 'muted', 'Ханзыг хуруугаараа зураад, зөвийг нь сонго.')); }
  function point(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 280 / r.width), Math.round((e.clientY - r.top) * 280 / r.height), Math.round(performance.now() - t0)]; }
  function recognise() {
    var mine = ++seq;
    if (!ink.length) return clear();
    fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: 280, writing_area_height: 280 }, ink: ink, language: 'zh_CN' }] })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (mine !== seq) return;
      var list = (j && j[0] === 'SUCCESS' && j[1] && j[1][0] && j[1][0][1]) || [];
      cand.replaceChildren.apply(cand, list.slice(0, 12).map(function (c) { return btn(c, function () { text += c; out.textContent = text; clear(); }, 'zh'); }));
      if (!list.length) cand.append(el('span', 'muted', 'Танигдсангүй, дахин зураарай.'));
    }).catch(function () { if (mine === seq) cand.replaceChildren(el('span', 'muted', 'Таних үйлчилгээнд холбогдсонгүй. Интернетээ шалгаарай.')); });
  }
  function build() {
    box = el('div', 'sheet'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Зурж хайх');
    var panel = el('div', 'panel'), head = el('div', 'word'), acts = el('div', 'row');
    out = el('div', 'zh'); cand = el('div', 'cands'); cv = el('canvas', 'pad'); cv.width = cv.height = 280; cx = cv.getContext('2d');
    head.append(el('b', '', '✍️ Зурж хайх'), btn('✕', function () { box.hidden = true; }));
    acts.append(btn('↶ Буцаах', function () { ink.pop(); paint(); recognise(); }), btn('Арилгах', clear), btn('⌫', function () { text = Array.from(text).slice(0, -1).join(''); out.textContent = text; }));
    panel.append(head, out, cand, cv, acts, btn('🔍 Хайх', function () { box.hidden = true; if (text) done(text); }, 'primary'));
    box.append(panel); document.body.append(box);
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); down = true; clearTimeout(timer); if (!ink.length) t0 = performance.now(); var p = point(e); ink.push([[p[0]], [p[1]], [p[2]]]); paint(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = point(e), s = ink[ink.length - 1]; s[0].push(p[0]); s[1].push(p[1]); s[2].push(p[2]); paint(); });
    function up() { if (!down) return; down = false; timer = setTimeout(recognise, 200); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  function open(fn) { if (!box) build(); done = fn; text = ''; out.textContent = ''; box.hidden = false; clear(); }
  /* Хайлтын талбарын хажууд ✍ товч нэмнэ */
  function attach(input) {
    var row = el('div', 'searchbar'), b = btn('✍️', function () { open(function (t) { input.value = t; input.dispatchEvent(new Event('input', { bubbles: true })); }); });
    b.setAttribute('aria-label', 'Зурж хайх');
    input.before(row); row.append(input, b);
  }
  return { open: open, attach: attach };
})();
