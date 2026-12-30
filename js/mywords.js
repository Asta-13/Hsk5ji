/* Миний үг: үндсэн апп-д нэмсэн үгсийг харуулна (нэмэх, засах нь апп дотроо) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el;
  var all = HSK.myWords(), acc = HSK.account();
  function make(w) { return UI.wordCard([w.h, w.p, w.m, w.d], w.e ? [w.e, ''] : null, true); }
  function run() {
    var q = $('q').value.trim(), k = UI.plain(q), low = q.toLowerCase();
    var list = all.filter(function (w) {
      return !q || w.h.indexOf(q) >= 0 || UI.plain(w.p || '').indexOf(k) === 0 || String(w.m || '').toLowerCase().indexOf(low) >= 0;
    });
    $('count').textContent = list.length + ' үг';
    if (!all.length) {
      var hint = acc.signedIn ? 'Үгээ татахын тулд апп-аа нэг удаа нээнэ үү.' : 'Одоогоор нэмсэн үг алга. Нэвтэрсэн бол апп-аа нэг удаа нээнэ үү.';
      var a = el('a', 'link', 'Апп нээх →'); a.href = 'index.html#words';
      $('list').replaceChildren(el('p', 'muted', hint), a);
      return;
    }
    UI.paged($('list'), list, make, 30);
  }
  $('q').addEventListener('input', run);
  run();
})();
