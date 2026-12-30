/* Толь: HSK1–6 ба номын үг (монголоор), олдохгүй бол CC-CEDICT бүрэн толь (англиар) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el, btn = HSK.btn;
  var words = [], known = {}, mnMap = {}, ex = {}, shards = {}, level = '1', token = 0;
  var LEVELS = [['1', 'HSK1'], ['2', 'HSK2'], ['3', 'HSK3'], ['4', 'HSK4'], ['5', 'HSK5'], ['6', 'HSK6'], ['b', 'Номын үг']];
  function shard(n) {
    var k = (n < 10 ? '0' : '') + n;
    return shards[k] || (shards[k] = UI.get('cd/' + k + '.json').catch(function (e) { delete shards[k]; throw e; }));
  }
  function make(w) { return UI.wordCard(w, ex[w[0]], true); }
  function matches(q) {
    var k = UI.plain(q), latin = /^[a-z0-9]+$/.test(k), low = q.toLowerCase();
    var found = words.filter(function (w) {
      return w[0].indexOf(q) >= 0 || (latin && w[5].indexOf(k) === 0) || (/[а-яөү]/i.test(q) && q.length > 1 && w[2].toLowerCase().indexOf(low) >= 0);
    });
    function score(w) { return w[0] === q || w[5] === k ? 0 : 1; }
    return found.sort(function (a, b) { return score(a) - score(b) || a[0].length - b[0].length; });
  }
  /* CC-CEDICT: ханзаар бол нэг хэсэг, бусад тохиолдолд 64 хэсгийг бүгдийг татна */
  function cedict(q) {
    var mine = ++token, box = $('more'), cjk = /[\u4e00-\u9fff]/.test(q), k = UI.plain(q), low = q.toLowerCase();
    box.replaceChildren(el('p', 'muted', 'Бүрэн толиос хайж байна…'));
    var ids = cjk ? [q.codePointAt(0) % 64] : Array.from({ length: 64 }, function (_, i) { return i; });
    Promise.all(ids.map(shard)).then(function (parts) {
      if (mine !== token) return;
      var out = [];
      parts.forEach(function (part) {
        Object.keys(part).forEach(function (h) {
          if (known[h]) return;
          var e = part[h], py = UI.plain(e[0]).replace(/ü/g, 'u');
          var hit = cjk ? h.indexOf(q) === 0 : py === k || (q.length >= 3 && e[1].toLowerCase().indexOf(low) >= 0);
          if (hit) out.push([h, e[0], mnMap[h] || e[1], 'CC-CEDICT']);
        });
      });
      out.sort(function (a, b) { return a[0].length - b[0].length; });
      var list = el('div');
      box.replaceChildren(el('h2', '', 'Бүрэн толь'), list);
      UI.paged(list, out.slice(0, 100), make, 20);
    }).catch(function () { if (mine === token) UI.fail(box); });
  }
  function run() {
    var q = $('q').value.trim();
    token++;
    $('more').replaceChildren();
    $('chips').hidden = !!q;
    var list = q ? matches(q) : words.filter(function (w) { return level === 'b' ? w[4] : w[6] === level; });
    $('count').textContent = list.length + ' үг';
    UI.paged($('list'), list, make, 30);
    if (q) $('more').append(btn('📚 Бүрэн толиос хайх (CC-CEDICT)', function () { cedict(q); }, 'primary ghost'));
  }
  function pick(l) { level = l; UI.chips($('chips'), LEVELS, level, pick); run(); }
  function add(h, py, mn, tag, lv, book) {
    if (known[h]) return;
    known[h] = 1;
    words.push([h, py, mn, tag, book, UI.plain(py), lv]);
  }
  Promise.all([HSK.load(), UI.get('book-words.json'), UI.get('cedict-mn.json')]).then(function (d) {
    ex = d[0].ex;
    mnMap = d[2];
    d[0].all.forEach(function (w) { add(w[0], w[1], w[2], 'HSK' + w[3], String(w[3]), false); });
    d[1].w.forEach(function (w) { add(w[0], w[1], w[3], w[6], 'b', true); });
    $('q').value = decodeURIComponent(location.hash.slice(1));
    $('q').addEventListener('input', run);
    pick(level);
  }).catch(function () { UI.fail($('list')); });
})();
