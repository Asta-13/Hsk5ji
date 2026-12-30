/* Сурах бичиг: номын шинэ үг, анхан шатны 50 хичээл, PDF номын жагсаалт */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el, btn = HSK.btn;
  var words = [], lessons = [], library = [], tab = 'words', book = '';
  var TABS = [['words', 'Номын үг'], ['lessons', 'Хичээл'], ['library', 'PDF ном']];
  function makeWord(w) { return UI.wordCard([w[0], w[1], w[3], w[2]], null, true); }
  function table(c, title, rows) {
    if (!rows || !rows.length) return;
    c.append(el('h2', '', title));
    rows.forEach(function (r) {
      var row = el('div', 'ex'), text = el('div');
      text.append(el('div', '', r[0]), el('div', 'muted', r[1] || ''), el('div', 'muted', r[2] || ''));
      row.append(text, UI.speaker(r[0]));
      c.append(row);
    });
  }
  function lesson(i) {
    var l = lessons[i], c = el('div', 'card');
    c.append(el('b', 'pattern', (i + 1) + '. ' + l.t), el('p', '', l.n));
    table(c, 'Үг, хэллэг', l.i);
    table(c, 'Жишээ', l.e);
    var back = btn('← Хичээлийн жагсаалт', function () { history.pushState(null, '', 'book.html#lessons'); route(); }, 'primary ghost');
    var next = i + 1 < lessons.length ? btn('Дараагийн хичээл →', function () { history.pushState(null, '', 'book.html#l' + (i + 2)); route(); }, 'primary') : null;
    $('list').replaceChildren(c, back);
    if (next) $('list').append(next);
    window.scrollTo(0, 0);
  }
  function lessonRow(l) {
    var i = lessons.indexOf(l), b = btn((i + 1) + '. ' + l.t, function () { history.pushState(null, '', 'book.html#l' + (i + 1)); route(); }, 'card');
    return b;
  }
  function bookRow(b) {
    var c = el('div', 'card'), a = el('a', 'link', 'Номыг нээх (нэвтэрч уншина) →');
    a.href = 'index.html#book';
    c.append(el('b', 'pattern', b.title), el('div', 'muted', b.level + ' · ' + b.skill + ' · ' + b.parts.length + ' хэсэг'), a);
    return c;
  }
  function run() {
    var q = $('q').value.trim(), k = UI.plain(q), low = q.toLowerCase();
    $('chips').hidden = $('q').hidden = tab !== 'words';
    if (tab === 'words') {
      var list = words.filter(function (w) {
        if (book && w[6] !== book) return false;
        return !q || w[0].indexOf(q) >= 0 || UI.plain(w[1]).indexOf(k) === 0 || w[3].toLowerCase().indexOf(low) >= 0;
      });
      $('count').textContent = list.length + ' үг';
      UI.paged($('list'), list, makeWord, 30);
    } else if (tab === 'lessons') {
      $('count').textContent = lessons.length + ' хичээл';
      UI.paged($('list'), lessons, lessonRow, 50);
    } else {
      $('count').textContent = library.length + ' ном';
      UI.paged($('list'), library, bookRow, 40);
    }
  }
  function route() {
    var h = location.hash.slice(1), m = /^l(\d+)$/.exec(h);
    tab = m || h === 'lessons' ? 'lessons' : h === 'library' ? 'library' : 'words';
    UI.chips($('tabs'), TABS, tab, function (t) { history.pushState(null, '', 'book.html#' + t); route(); });
    run();
    if (m && lessons[+m[1] - 1]) { $('count').textContent = ''; lesson(+m[1] - 1); }
  }
  function pickBook(b) {
    book = b;
    var names = [['', 'Бүх ном']];
    words.forEach(function (w) { if (!names.some(function (n) { return n[0] === w[6]; })) names.push([w[6], w[6]]); });
    UI.chips($('chips'), names, book, pickBook);
    run();
  }
  Promise.all([UI.get('book-words.json'), UI.get('course-lessons.json'), UI.get('books/library.json')]).then(function (d) {
    words = d[0].w; lessons = d[1]; library = d[2].books;
    $('q').addEventListener('input', run);
    window.addEventListener('popstate', route);
    pickBook('');
    route();
  }).catch(function () { UI.fail($('list')); });
})();
