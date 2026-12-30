(function () {
  var box = document.getElementById('mn'), el = HSK.el;
  PAGES.forEach(function (g) {
    var tiles = el('div', 'tiles');
    g[1].forEach(function (p) { var a = el('a', 'card'); a.href = p[0]; a.append(el('i', '', p[1]), el('b', '', p[2])); tiles.append(a); });
    box.append(el('h2', '', g[0]), tiles);
  });
})();
