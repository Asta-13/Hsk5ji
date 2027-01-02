/* Профайл: бүртгэл, дууны хурд, энэ төхөөрөмжийн явцын нөөц */
(function () {
  var box = document.getElementById('box'), el = HSK.el, btn = HSK.btn;
  var LOCAL = ['hsk5ji_cards', 'hsk5ji_path', 'hsk5ji_today'];
  const read = HSK.read;
  function link(text, href) { var a = el('a', 'link', text); a.href = href; return a; }
  function card(title) { var c = el('div', 'card'); c.append(el('b', 'pattern', title)); return c; }
  function account() {
    var acc = HSK.account(), p = acc.data && acc.data.profile, c = card(p && p.nick ? p.nick : acc.signedIn ? 'Нэвтэрсэн' : 'Зочин');
    if (p && p.nick) c.append(el('div', 'muted', 'HSK ' + (p.level || '?') + (p.exam ? ' · шалгалт ' + p.exam : '')));
    else c.append(el('p', 'muted', acc.signedIn ? 'Мэдээллээ татахын тулд апп-аа нэг удаа нээнэ үү.' : 'Нэвтэрвэл үг, явц тань бүх төхөөрөмж дээр хадгалагдана.'));
    if (!acc.signedIn) c.append(link('Нэвтрэх, бүртгүүлэх →', 'index.html#me'));
    else if (!(p && p.nick)) c.append(link('Апп дотор профайл үүсгэх →', 'index.html#me'));
    return c;
  }
  function field(c, label, type, value) {
    var l = el('label', 'muted', label), i = el(type === 'select' ? 'select' : 'input', 'field');
    if (type !== 'select') i.type = type;
    if (value !== undefined) i.value = value;
    l.append(i); c.append(l);
    return i;
  }
  function action(c, text, run) {
    var msg = el('p', 'muted'); msg.setAttribute('role', 'status');
    var b = btn(text, function () {
      b.disabled = true; msg.textContent = 'Түр хүлээнэ үү…';
      run().then(function (done) { msg.textContent = done || '✓ Хадгаллаа'; })
        .catch(function (e) { msg.textContent = e && e.message === 'check' ? e.hint : 'Амжилтгүй боллоо. Интернетээ шалгаад дахин оролдоно уу.'; })
        .then(function () { b.disabled = false; });
    }, 'primary');
    c.append(b, msg);
  }
  function invalid(hint) { var e = new Error('check'); e.hint = hint; return Promise.reject(e); }
  function edit() {
    var acc = HSK.account(), p = acc.data && acc.data.profile;
    if (!p || !p.nick) return [];
    var c = card('✏️ Профайл засах'), nick = field(c, 'Нэр', 'text', p.nick);
    nick.maxLength = 24;
    var level = field(c, 'HSK түвшин', 'select'), minutes = field(c, 'Өдөрт хичээллэх минут', 'number', p.dailyMin || ''), exam = field(c, 'Шалгалтын өдөр', 'date', p.exam || '');
    [1, 2, 3, 4, 5, 6].forEach(function (n) { var o = el('option', '', 'HSK' + n); o.value = n; level.append(o); });
    level.value = p.level || 5; minutes.min = 10; minutes.max = 600;
    action(c, '💾 Хадгалах', function () {
      var m = Number(minutes.value) || (Number(level.value) >= 5 ? 180 : Number(level.value) >= 3 ? 120 : 60);
      if (!nick.value.trim()) return invalid('Нэрээ бичнэ үү.');
      if (m < 10 || m > 600) return invalid('Минут 10–600 хооронд байна.');
      return HSKAccount.saveProfile({ nick: nick.value.trim(), level: Number(level.value), dailyMin: m, exam: exam.value });
    });
    return [c];
  }
  function security() {
    if (!HSK.account().signedIn) return [];
    var c = card('🔒 Нууц үг'), pass = field(c, 'Шинэ нууц үг (8+ тэмдэгт)', 'password');
    pass.autocomplete = 'new-password';
    action(c, 'Нууц үг солих', function () {
      if (pass.value.length < 8) return invalid('Нууц үг 8-аас дээш тэмдэгт байна.');
      return HSKAccount.password(pass.value).then(function () { pass.value = ''; return '✓ Нууц үг солигдлоо'; });
    });
    var out = btn('Гарах', function () {
      if (!window.confirm('Бүртгэлээс гарах уу?')) return;
      out.disabled = true;
      window.HSKSync.sync().then(HSKAccount.signOut).then(function () { location.reload(); }).catch(function () { out.disabled = false; });
    }, 'primary ghost');
    c.append(out);
    return [c];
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
    var c = card('Хятад хэлний карт, хичээл, өдрийн явц'), msg = el('p', 'muted', HSK.account().signedIn ? 'Нэвтэрсэн тул бүртгэлд тань автоматаар хадгалагдана. Файлаар нөөцөлж бас болно.' : 'Нэвтрээгүй бол зөвхөн энэ төхөөрөмжид хадгалагдана. Нэвтрэх эсвэл нөөцөлж аваарай.');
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
        const {cards, path, today} = HSKSync.merge(
          {cards: HSK.cards(), path: read('hsk5ji_path'), today: read('hsk5ji_today')},
          {cards: data.hsk5ji_cards, path: data.hsk5ji_path, today: data.hsk5ji_today}
        );
        localStorage.setItem('hsk5ji_cards', JSON.stringify(cards));
        localStorage.setItem('hsk5ji_path', JSON.stringify(path));
        if (today.date) localStorage.setItem('hsk5ji_today', JSON.stringify(today));
        if (window.HSKSync) window.HSKSync.queue();
        msg.textContent = '✓ Сэргээлээ: ' + Object.keys(cards).length + ' карт, ' + Object.keys(path.done).length + ' алхам.';
      }).catch(function () { msg.textContent = 'Энэ файлыг уншиж чадсангүй.'; }).then(function () { file.value = ''; });
    });
    var row = el('div', 'row');
    row.append(btn('⬇ Нөөцлөх', save), btn('⬆ Сэргээх', function () { file.click(); }));
    c.append(msg, row, file);
    return c;
  }
  function draw() { box.replaceChildren.apply(box, [account()].concat(edit(), voice(), backup(), security())); }
  draw();
  if (HSK.account().signedIn) HSKAccount.refresh().then(function (changed) {
    if (changed && !box.contains(document.activeElement)) draw();
  }).catch(function () {});
})();
