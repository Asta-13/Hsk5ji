/* Профайл: бүртгэл, дууны хурд, энэ төхөөрөмжийн явцын нөөц */
(function () {
  var box = document.getElementById('box'), el = HSK.el, btn = HSK.btn;
  var LOCAL = ['hsk5ji_cards', 'hsk5ji_path'];
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function link(text, href) { var a = el('a', 'link', text); a.href = href; return a; }
  function card(title) { var c = el('div', 'card'); c.append(el('b', 'pattern', title)); return c; }
  function account() {
    var acc = HSK.account(), p = acc.data && acc.data.profile, c = card(p && p.nick ? p.nick : acc.signedIn ? 'Нэвтэрсэн' : 'Зочин');
    if (p && p.nick) c.append(el('div', 'muted', 'HSK ' + (p.level || '?') + (p.exam ? ' · шалгалт ' + p.exam : '')));
    else c.append(el('p', 'muted', acc.signedIn ? 'Мэдээллээ татахын тулд апп-аа нэг удаа нээнэ үү.' : 'Нэвтэрвэл үг, явц тань бүх төхөөрөмж дээр хадгалагдана.'));
    c.append(link(acc.signedIn ? 'Профайл засах, нууц үг, гарах →' : 'Нэвтрэх, бүртгүүлэх →', 'index.html#me'));
    return c;
  }
  function voice() {
    var c = card('🔊 Дуу'), row = el('div', 'row');
    var slow = function () { try { return localStorage.getItem('hsk-rate') === 'slow'; } catch (e) { return false; } };
    var toggle = btn('', function () { try { localStorage.setItem('hsk-rate', slow() ? 'normal' : 'slow'); } catch (e) {} label(); });
    function label() { toggle.textContent = slow() ? '🐢 Удаан' : '🐇 Хэвийн'; toggle.setAttribute('aria-pressed', String(slow())); }
    label();
    row.append(toggle, btn('▶ Туршиж сонсох', function () { HSK.say('学习'); }));
    c.append(row);
    return c;
  }
  function backup() {
    var c = card('💾 Карт, замын явц'), msg = el('p', 'muted', HSK.account().signedIn ? 'Нэвтэрсэн тул бүртгэлд тань автоматаар хадгалагдана. Файлаар нөөцөлж бас болно.' : 'Нэвтрээгүй бол зөвхөн энэ төхөөрөмжид хадгалагдана. Нэвтрэх эсвэл нөөцөлж аваарай.');
    var file = el('input');
    file.type = 'file'; file.accept = 'application/json,.json'; file.hidden = true;
    function save() {
      var data = { app: 'HSK5ji-local', date: new Date().toISOString() };
      LOCAL.forEach(function (k) { data[k] = read(k); });
      var a = el('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
      a.download = 'hsk5ji-yavts.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    }
    file.addEventListener('change', function () {
      var f = file.files[0];
      if (!f) return;
      f.text().then(function (text) {
        var data = JSON.parse(text);
        if (!data || data.app !== 'HSK5ji-local') throw new Error('format');
        /* Байгаа явцыг устгахгүй, нэгтгэнэ */
        var cards = Object.assign({}, data.hsk5ji_cards, HSK.cards());
        var mine = read('hsk5ji_path') || {}, theirs = data.hsk5ji_path || {};
        var path = Object.assign({}, theirs, mine, { done: Object.assign({}, theirs.done, mine.done) });
        localStorage.setItem('hsk5ji_cards', JSON.stringify(cards));
        localStorage.setItem('hsk5ji_path', JSON.stringify(path));
        if (window.HSKSync) window.HSKSync.queue();
        msg.textContent = '✓ Сэргээлээ: ' + Object.keys(cards).length + ' карт, ' + Object.keys(path.done).length + ' алхам.';
      }).catch(function () { msg.textContent = 'Энэ файлыг уншиж чадсангүй.'; }).then(function () { file.value = ''; });
    });
    var row = el('div', 'row');
    row.append(btn('⬇ Нөөцлөх', save), btn('⬆ Сэргээх', function () { file.click(); }));
    c.append(msg, row, file);
    return c;
  }
  box.replaceChildren(account(), voice(), backup());
})();
