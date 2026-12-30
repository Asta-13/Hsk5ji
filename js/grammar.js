/* Дүрэм: HSK1–6 бүтцүүд ба HSK 3.0-ийн албан ёсны 4–5 түвшний жагсаалт */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el;
  var own = [], official = [], pinyin = {}, level = '1';
  var LEVELS = [['1', 'HSK1'], ['2', 'HSK2'], ['3', 'HSK3'], ['4', 'HSK4'], ['5', 'HSK5'], ['6', 'HSK6'], ['o', 'HSK 3.0 (4–5)']];
  function example(c, zh, mn) {
    var row = el('div', 'ex'), text = el('div');
    text.append(el('div', '', zh));
    if (pinyin[zh]) text.append(el('div', 'muted', pinyin[zh]));
    if (mn) text.append(el('div', 'muted', mn));
    row.append(text, UI.speaker(zh));
    c.append(row);
  }
  function make(g) {
    var c = el('div', 'card'), head = el('div', 'word');
    head.append(el('b', 'pattern', g.k), el('span', 'muted', 'HSK' + g.l));
    c.append(head, el('div', '', g.m));
    g.ex.forEach(function (e) { example(c, e[0], e[1]); });
    return c;
  }
  function run() {
    var q = UI.plain($('q').value);
    var pool = level === 'o' ? official : own.filter(function (g) { return q || g.l === level; });
    if (q) pool = (level === 'o' ? official : own).filter(function (g) { return g.s.indexOf(q) >= 0; });
    $('count').textContent = pool.length + ' дүрэм' + (q && level !== 'o' ? ' (бүх түвшнээс)' : '');
    UI.paged($('list'), pool, make, 20);
  }
  function pick(l) { level = l; UI.chips($('chips'), LEVELS, level, pick); run(); }
  function item(k, l, m, ex) {
    return { k: k, l: l, m: m, ex: ex, s: UI.plain([k, m].concat(ex.map(function (e) { return e[0] + e[1] + (pinyin[e[0]] || ''); })).join(' ')) };
  }
  Promise.all([UI.get('grammar.json'), UI.get('grammar-pinyin.json'), UI.get('hsk4-5-official-grammar.json')]).then(function (d) {
    pinyin = d[1];
    own = d[0].split('\n').map(function (r) { return r.split('|'); }).filter(function (a) { return a.length >= 3; })
      .map(function (a) { return item(a[1], a[0], a[2], a[3] ? [[a[3], a[4] || '']] : []); });
    official = d[2].items.map(function (o) {
      return item(o.content, String(o.level), [o.mnCategory, o.mnDetail].filter(Boolean).join(' · '), (o.examples || []).map(function (z) { return [z, '']; }));
    });
    var want = decodeURIComponent(location.hash.slice(1));
    if (want) $('q').value = want;
    $('q').addEventListener('input', run);
    pick(level);
  }).catch(function () { UI.fail($('list')); });
})();
