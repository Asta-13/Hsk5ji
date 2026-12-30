/* Нэгдсэн доод цэс: start.html, path.html дээрхтэй ижил жагсаалт */
(function () {
  var nav = document.createElement('nav');
  nav.className = 'sitenav'; nav.setAttribute('aria-label', 'Үндсэн цэс');
  var page = location.pathname.split('/').pop();
  [['start.html', '🏠', 'Нүүр'], ['path.html', '🛤️', 'Зам'], ['review.html', '🃏', 'Карт'], ['search.html', '🔍', 'Хайх'], ['menu.html', '☰', 'Цэс']].forEach(function (x) {
    var a = document.createElement('a'), i = document.createElement('i');
    a.href = x[0]; i.textContent = x[1]; a.append(i, x[2]);
    if (x[0] === page) a.setAttribute('aria-current', 'page');
    nav.append(a);
  });
  document.body.append(nav);

})();
