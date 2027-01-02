/* Толь: HSK1–6 ба номын үг (монголоор), олдохгүй бол CC-CEDICT бүрэн толь (англиар) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el, btn = HSK.btn;
  var words = [], known = {}, mnMap = {}, ex = {}, shards = {}, level = '1', token = 0;
  var LEVELS = [['1', 'HSK1'], ['2', 'HSK2'], ['3', 'HSK3'], ['4', 'HSK4'], ['5', 'HSK5'], ['6', 'HSK6'], ['初', '📖 初级'], ['中', '📖 中级'], ['高', '📖 高级']];
  function shard(n) {
    var k = (n < 10 ? '0' : '') + n;
    return shards[k] || (shards[k] = UI.get('cd/' + k + '.json').catch(function (e) { delete shards[k]; throw e; }));
  }
  function related(w) {
    var chars = Array.from(w[0]);
    return words.filter(function (x) { return x[0] !== w[0] && chars.some(function (c) { return x[0].indexOf(c) >= 0; }); }).slice(0, 12);
  }
  function options(w) { return { ex: ex[w[0]], related: related(w), pick: options, card: String(w[3]).indexOf('HSK') === 0 }; }
  function make(w) {
    var c = UI.wordCard(w, ex[w[0]], true);
    c.classList.add('tap');
    c.querySelector('.row').append(btn('✍️ Зураас', function () { HSKDetail.open(w, options(w)); }));
    c.addEventListener('click', function (e) { if (!e.target.closest('button')) HSKDetail.open(w, options(w)); });
    return c;
  }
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
    if (watcher) watcher.disconnect();
    token++;
    $('more').replaceChildren();
    $('chips').hidden = !!q;
    var list = q ? matches(q) : words.filter(function (w) { return /\d/.test(level) ? w[6] === level : w[7] === level; });
    $('count').textContent = list.length + ' үг';
    if (!q && /^[1-6]$/.test(level)) {
      const study = el('a', 'link', 'Хичээл'), cards = el('a', 'link', 'Карт');
      study.href = 'path.html#hsk-' + level;
      cards.href = 'review.html#new-' + level;
      $('count').append('　', study, '　', cards);
    }
    UI.paged($('list'), list, make, 30);
    auto();
    if (q) $('more').append(btn('📚 Бүрэн толиос хайх (CC-CEDICT)', function () { cedict(q); }, 'primary ghost'));
  }
  /* Доош гүйлгэхэд дараагийн хэсэг өөрөө гарна */
  var watcher = window.IntersectionObserver && new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { watcher.unobserve(e.target); e.target.click(); auto(); } });
  }, { rootMargin: '300px' });
  function auto() { var m = $('list').lastElementChild; if (watcher && m && m.tagName === 'BUTTON') watcher.observe(m); }
  function pick(l) {
    if (/^[1-6]$/.test(l)) location.hash = 'hsk-' + l;
    else location.hash = 'book-' + encodeURIComponent(l);
  }
  function route() {
    const hash = location.hash.slice(1);
    const book = LEVELS.find(([id]) => hash === 'book-' + encodeURIComponent(id));
    const hsk = /^hsk-([1-6])$/.exec(hash);
    let query = '';
    if (hsk || book) level = hsk ? hsk[1] : book[0];
    else { try { query = decodeURIComponent(hash); } catch { query = hash; } }
    $('q').value = query;
    UI.chips($('chips'), LEVELS, level, pick);
    run();
    const current = $('chips').querySelector('[aria-pressed=true]');
    if (current) current.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  function add(h, py, mn, tag, lv, grade) {
    if (known[h]) { if (grade) known[h][7] = grade; return; }
    words.push(known[h] = [h, py, mn, tag, !!grade, UI.plain(py), lv, grade]);
  }
  Promise.all([HSK.load(), UI.get('book-words.json'), UI.get('cedict-mn.json')]).then(function (d) {
    ex = d[0].ex;
    mnMap = d[2];
    d[0].all.forEach(function (w) { add(w[0], w[1], w[2], 'HSK' + w[3], String(w[3])); });
    d[1].w.forEach(function (w) { add(w[0], w[1], w[3], w[6], 'b', w[7]); });
    HSKDraw.attach($('q'));
    $('q').addEventListener('input', run);
    window.addEventListener('hashchange', route);
    route();
  }).catch(function () { UI.fail($('list')); });
})();
