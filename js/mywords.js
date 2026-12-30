/* Миний үг: харах, нэмэх, засах, устгах */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = HSK.el, btn = HSK.btn;
  var all = HSK.myWords(), dict = {}, editing = null;
  var signed = HSK.account().signedIn;
  function input(id, label, max) { var i = el('input', 'field'); i.id = id; i.placeholder = label; i.setAttribute('aria-label', label); i.maxLength = max; i.autocomplete = 'off'; return i; }
  function say(text) { $('msg').textContent = text; }
  function reload() { all = HSK.myWords(); run(); }
  function form() {
    var box = $('form');
    if (!signed) {
      var a = el('a', 'link', 'Үг нэмэхийн тулд нэвтэрнэ үү →'); a.href = 'index.html#me';
      box.replaceChildren(a);
      return;
    }
    var h = input('fh', 'Ханз', 40), p = input('fp', 'Пиньинь', 80), m = input('fm', 'Утга', 200), e = input('fe', 'Жишээ өгүүлбэр (заавал биш)', 300);
    var save = btn('➕ Үг нэмэх', submit, 'primary'), cancel = btn('Болих', function () { edit(null); }, 'primary ghost');
    cancel.id = 'fc'; save.id = 'fs'; cancel.hidden = true;
    h.addEventListener('input', function () {
      var w = dict[h.value.trim()];
      if (w && !editing) { p.value = w[1]; m.value = w[2]; }
    });
    var card = el('div', 'card'), msg = el('p', 'muted'); msg.id = 'msg'; msg.setAttribute('role', 'status');
    card.append(h, p, m, e, save, cancel, msg);
    box.replaceChildren(card);
  }
  function edit(w) {
    editing = w;
    ['h', 'p', 'm', 'e'].forEach(function (k) { $('f' + k).value = w ? w[k] || '' : ''; });
    $('fs').textContent = w ? '💾 Хадгалах' : '➕ Үг нэмэх';
    $('fc').hidden = !w;
    say('');
    if (w) $('form').scrollIntoView();
  }
  function submit() {
    var h = $('fh').value.trim(), m = $('fm').value.trim();
    if (!h || !m) return say('Ханз, утга хоёрыг бөглөнө үү.');
    if (all.some(function (w) { return w.h === h && (!editing || w.id !== editing.id); })) return say('Энэ үг аль хэдийн нэмэгдсэн байна.');
    var profile = (HSK.account().data || {}).profile || {}, hit = dict[h];
    var word = Object.assign({ l: hit ? hit[3] : profile.level || 5 }, editing, { h: h, p: $('fp').value.trim(), m: m, e: $('fe').value.trim() });
    $('fs').disabled = true;
    say('Хадгалж байна…');
    HSKAccount.saveWord(word).then(function () { edit(null); say('✓ Хадгаллаа'); reload(); })
      .catch(function () { say('Хадгалж чадсангүй. Интернетээ шалгаад дахин оролдоно уу.'); })
      .then(function () { $('fs').disabled = false; });
  }
  function remove(w) {
    if (!window.confirm('«' + w.h + '» үгийг устгах уу?')) return;
    HSKAccount.deleteWord(w).then(reload).catch(function () { say('Устгаж чадсангүй.'); });
  }
  function make(w) {
    var c = UI.wordCard([w.h, w.p, w.m, w.d], w.e ? [w.e, ''] : null, true);
    if (signed && w.id) c.lastChild.append(btn('✏️', function () { edit(w); }), btn('🗑', function () { remove(w); }));
    return c;
  }
  function run() {
    var q = $('q').value.trim(), k = UI.plain(q), low = q.toLowerCase();
    var list = all.filter(function (w) {
      return !q || w.h.indexOf(q) >= 0 || UI.plain(w.p || '').indexOf(k) === 0 || String(w.m || '').toLowerCase().indexOf(low) >= 0;
    });
    $('count').textContent = list.length + ' үг';
    if (!all.length) { $('list').replaceChildren(el('p', 'muted', 'Одоогоор нэмсэн үг алга.')); return; }
    UI.paged($('list'), list, make, 30);
  }
  $('q').addEventListener('input', run);
  form();
  run();
  HSK.load().then(function (d) { dict = d.map; }).catch(function () {});
  if (signed) HSKAccount.refresh().then(function (changed) { if (changed) reload(); }).catch(function () {});
})();
