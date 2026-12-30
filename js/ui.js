/* Дүрэм, толь, ном хуудсуудын нийтлэг хэсэг: чип, хуудаслалт, үгийн карт */
window.UI = (function () {
  var el = HSK.el, btn = HSK.btn;
  function get(f) { return fetch('data/' + f).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }
  function plain(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s']/g, '').toLowerCase(); }
  function chips(box, items, current, pick) {
    box.replaceChildren.apply(box, items.map(function (it) {
      var b = btn(it[1], function () { pick(it[0]); });
      b.setAttribute('aria-pressed', String(it[0] === current));
      return b;
    }));
  }
  /* Урт жагсаалтыг хэсэг хэсгээр нь харуулна */
  function paged(box, items, make, size) {
    var shown = 0, more = btn('', next, 'primary ghost');
    function next() {
      more.remove();
      items.slice(shown, shown + size).forEach(function (x) { box.append(make(x)); });
      shown += size;
      if (shown < items.length) { more.textContent = 'Цааш үзэх (' + (items.length - shown) + ')'; box.append(more); }
    }
    box.replaceChildren();
    if (!items.length) box.append(el('p', 'muted', 'Олдсонгүй.')); else next();
  }
  function speaker(text) { var b = btn('🔊', function () { HSK.say(text); }); b.setAttribute('aria-label', text + ' сонсох'); return b; }
  function addCard(word) {
    var b = btn(HSK.cards()[word] ? '✓ Картанд бий' : '＋ Карт', function () {
      if (!HSK.cards()[word]) HSK.grade(word, false);
      b.textContent = '✓ Картанд бий';
    });
    return b;
  }
  /* [ханз, пиньинь, утга, шошго, жишээ?]; withCard=false бол карт нэмэхгүй */
  function wordCard(w, ex, withCard) {
    var c = el('div', 'card'), head = el('div', 'word'), acts = el('div', 'row');
    head.append(el('span', 'zh', w[0]), el('span', 'muted', w[3] || ''));
    c.append(head, el('div', 'muted', w[1] || ''), el('div', '', w[2] || ''));
    if (ex) c.append(el('div', 'muted', ex[0] + ' — ' + ex[1]));
    acts.append(speaker(w[0]));
    if (withCard) acts.append(addCard(w[0]));
    c.append(acts);
    return c;
  }
  function fail(box) { box.replaceChildren(el('p', 'muted', 'Өгөгдөл ачаалж чадсангүй. Интернэтээ шалгаад дахин нээнэ үү.')); }
  return { get: get, plain: plain, chips: chips, paged: paged, speaker: speaker, wordCard: wordCard, fail: fail };
})();
