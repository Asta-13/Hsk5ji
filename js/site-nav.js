/* Нэгдсэн доод цэс: start.html, path.html дээрхтэй ижил жагсаалт */
(function () {
  var nav = document.createElement('nav');
  nav.className = 'sitenav'; nav.setAttribute('aria-label', 'Үндсэн цэс');
  var page = location.pathname.split('/').pop();
  [['start.html', '🏠', 'Нүүр'], ['path.html', '🛤️', 'Зам'], ['index.html#cards', '🃏', 'Давтах'], ['hsk5.html', '📝', 'Шалгалт'], ['games.html', '🎮', 'Тоглоом']].forEach(function (x) {
    var a = document.createElement('a'), i = document.createElement('i');
    a.href = x[0]; i.textContent = x[1]; a.append(i, x[2]);
    if (x[0] === page || (x[0] === 'hsk5.html' && /^hsk[45]/.test(page))) a.setAttribute('aria-current', 'page');
    nav.append(a);
  });
  document.body.append(nav);
  /* Үндсэн апп дотор идэвхтэй товчийг # хэсгээс нь тодруулна */
  if (page === '' || page === 'index.html') {
    var mark = function () {
      var cards = location.hash === '#cards';
      nav.querySelectorAll('a').forEach(function (a) { if (cards && a.getAttribute('href') === 'index.html#cards') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('hashchange', mark); mark();
  }
})();
