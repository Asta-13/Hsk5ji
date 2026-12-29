/* HSK5 (3.0) бичгийн бие даасан дасгал: 看图 4 зураг (100+ ханз), 命题作文 (200+ ханз) */
(function () {
  var box = document.getElementById('wr'), data, kind = 'essay', timer = 0;
  var TYPES = { essay: { min: 200, max: 300, mins: 25, links: 4, words: 5, name: '命题作文 · Сэдэвт эсээ' }, story: { min: 100, max: 160, mins: 15, links: 1, words: 3, name: '看图写话 · 4 зурагт өгүүллэг' } };
  var COLORS = [['#2b5876', '#4e4376'], ['#134e5e', '#3f8f67'], ['#614385', '#516395'], ['#8a3b52', '#c06c4e'], ['#1f4068', '#2a7f9e']];
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function btn(text, fn, cls) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function svg(tag, attrs) { var n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
  /* Зураг: өнгөт дэвсгэр, газар, нар ба дүрүүд */
  var sceneNo = 0;
  function scene(icons, seed, number) {
    var id = 'g' + (++sceneNo), c = COLORS[seed % COLORS.length];
    var s = svg('svg', { viewBox: '0 0 200 130', role: 'img', 'aria-label': icons.join(' ') });
    var g = svg('linearGradient', { id: id, x1: 0, y1: 0, x2: 1, y2: 1 });
    g.append(svg('stop', { offset: 0, 'stop-color': c[0] }), svg('stop', { offset: 1, 'stop-color': c[1] }));
    s.append(g, svg('rect', { width: 200, height: 130, fill: 'url(#' + id + ')' }), svg('circle', { cx: 168, cy: 28, r: 17, fill: '#ffffff', opacity: .16 }),
      svg('ellipse', { cx: 100, cy: 140, rx: 150, ry: 42, fill: '#000000', opacity: .22 }));
    [[100, 88, 54], [45, 70, 36], [155, 76, 36]].slice(0, icons.length).forEach(function (pos, i) {
      var t = svg('text', { x: pos[0], y: pos[1], 'font-size': pos[2], 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
      t.textContent = icons[i]; s.append(t);
    });
    if (number) { s.append(svg('circle', { cx: 16, cy: 16, r: 11, fill: '#ffffff' })); var n = svg('text', { x: 16, y: 20.5, 'font-size': 13, 'text-anchor': 'middle', fill: '#111111' }); n.textContent = number; s.append(n); }
    return s;
  }
  function hanzi(text) { return (text.match(/[\u3400-\u9fff]/g) || []).length; }
  function hasLink(text, parts) { var at = 0; return parts.every(function (p) { var i = text.indexOf(p, at); if (i < 0) return false; at = i + p.length; return true; }); }

  function list() {
    clearInterval(timer); location.hash = '';
    var tabs = el('div', 'tabs');
    ['essay', 'story'].forEach(function (k) { var b = btn(TYPES[k].name, function () { kind = k; list(); }); b.setAttribute('aria-pressed', k === kind); tabs.append(b); });
    var grid = el('div', 'grid');
    data.topics.forEach(function (t, i) {
      if (t.kind !== kind) return;
      var card = btn('', function () { open(t, i); }, 'card');
      var len = hanzi(store('hsk5wr:' + t.id));
      card.append(scene(t.scenes[t.scenes.length > 1 ? 2 : 0], i), el('b', '', t.title), el('small', '', t.mn + (len ? ' · ✏️ ' + len + ' ханз' : '')));
      grid.append(card);
    });
    box.replaceChildren(tabs, grid);
    window.scrollTo(0, 0);
  }

  function open(t, index) {
    var type = TYPES[t.kind], area = el('textarea'), count = el('b'), clock = el('span'), bar = el('progress'), result = el('div'), chips = [];
    location.hash = t.id;
    area.lang = 'zh-CN'; area.placeholder = '在这里写……'; area.value = store('hsk5wr:' + t.id); bar.max = type.min;
    function update() {
      var n = hanzi(area.value);
      count.textContent = n + ' / ' + type.min + '–' + type.max + ' ханз'; count.className = n >= type.min ? 'ok' : '';
      bar.value = Math.min(n, type.min);
      chips.forEach(function (c) { c.node.classList.toggle('used', hasLink(area.value, c.parts)); });
    }
    area.addEventListener('input', function () { store('hsk5wr:' + t.id, area.value); update(); });
    function chip(label, mn, parts, insert) {
      var b = btn(label, function () {
        var a = area.selectionStart, z = area.selectionEnd; area.setRangeText(insert, a, z, 'end'); area.focus(); store('hsk5wr:' + t.id, area.value); update();
      }, 'chip');
      b.append(el('small', '', mn)); chips.push({ node: b, parts: parts }); return b;
    }
    var panels = el('div', 'panels' + (t.scenes.length > 1 ? '' : ' one'));
    t.scenes.forEach(function (s, i) { panels.append(scene(s, index + i, t.scenes.length > 1 ? i + 1 : 0)); });

    var guide = el('details', 'box'), ul = el('ul'); guide.open = true;
    guide.append(el('summary', '', '🧭 Бүтэц')); t.guide.forEach(function (g) { ul.append(el('li', '', g)); }); guide.append(ul);

    var words = el('div', 'chips'); t.words.forEach(function (w) { words.append(chip(w[0], w[1], [w[0]], w[0])); });
    var links = el('details', 'box'); links.append(el('summary', '', '🔗 HSK5 холбоос үг (дарж оруулна)'));
    data.connectors.forEach(function (g) {
      var row = el('div', 'chips'); g.items.forEach(function (c) { row.append(chip(c.label, c.mn, c.parts, c.parts.join('，') + (c.parts.length > 1 ? '' : '，'))); });
      links.append(el('p', 'muted', g.group), row);
    });

    var left = type.mins * 60;
    function tick() { clock.textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); }
    var start = btn('▶ Хугацаа', function () {
      clearInterval(timer); left = type.mins * 60; tick();
      timer = setInterval(function () { left--; tick(); if (left <= 0) { clearInterval(timer); clock.textContent = '⏰ Дууслаа'; } }, 1000);
    });
    tick();
    var head = el('div', 'bar'); head.append(count, clock, start);

    function check() {
      var text = area.value.trim(), n = hanzi(text);
      var used = 0; data.connectors.forEach(function (g) { g.items.forEach(function (c) { if (hasLink(text, c.parts)) used++; }); });
      var usedWords = t.words.filter(function (w) { return text.indexOf(w[0]) >= 0; }).length;
      var rows = [
        [n >= type.min, 'Урт: ' + n + ' ханз (доод тал ' + type.min + ')'],
        [used >= type.links, 'Холбоос үг: ' + used + ' (дор хаяж ' + type.links + ')'],
        [usedWords >= type.words, 'Сэдвийн үг: ' + usedWords + '/' + t.words.length + ' (дор хаяж ' + type.words + ')'],
        [/[。！？”]$/.test(text), 'Төгсгөлийн цэг таслалтай'],
        [n > 0 && !/[a-zA-Zа-яөүА-ЯӨҮ]/.test(text), 'Зөвхөн хятадаар бичсэн']
      ];
      if (t.kind === 'essay') rows.push([text.split(/\n+/).filter(Boolean).length >= 3, '3 догол мөртэй']);
      var card = el('div', 'box'), ul2 = el('ul');
      card.append(el('b', '', 'Шалгуур: ' + rows.filter(function (r) { return r[0]; }).length + '/' + rows.length));
      rows.forEach(function (r) { ul2.append(el('li', r[0] ? 'ok' : '', (r[0] ? '✓ ' : '✗ ') + r[1])); });
      card.append(ul2, el('small', 'muted', 'Энэ нь дүрэм, ханзны алдааг шалгадаггүй. Алдаагаа засуулах бол доорх «Багшид өгөх»-ийг дарж, AI эсвэл багшид илгээ.'));
      result.replaceChildren(card);
    }
    function copy(e) {
      var b = e.currentTarget, text = '请按HSK5写作标准批改我的作文，题目《' + t.title + '》。请指出错误、给出修改后的版本和分数，用蒙古语解释。\n\n' + area.value;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = '✓ Хууллаа'; }, function () { b.textContent = 'Хуулж чадсангүй'; });
    }
    var model = el('details', 'box');
    model.append(el('summary', '', '📄 Жишээ бичвэр (эхлээд өөрөө бичээрэй)'), el('p', 'zh', t.model), el('p', 'muted', t.modelMn));
    var actions = el('div', 'row');
    actions.append(btn('✓ Шалгах', check), btn('📋 Багшид өгөх', copy), btn('🗑 Арилгах', function () { if (window.confirm('Бичсэнээ арилгах уу?')) { area.value = ''; store('hsk5wr:' + t.id, ''); update(); result.replaceChildren(); } }));
    box.replaceChildren(btn('← Сэдвүүд', list), el('h2', '', t.title), el('p', 'muted', t.mn), panels, guide, el('b', '', 'Сэдвийн үг'), words, links, head, bar, area, actions, result, model);
    update(); window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', function () { if (!location.hash && data && box.querySelector('textarea')) list(); });
  fetch('data/hsk5-writing.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { data = d; list(); })
    .catch(function () { box.textContent = 'Өгөгдөл ачаалж чадсангүй. Интернетээ шалгаад дахин нээнэ үү.'; });
})();
