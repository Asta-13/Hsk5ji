/* Өнөөдөр: энэ төхөөрөмжийн алхмууд + (байвал) апп-ын төлөвлөгөө, явц */
(function () {
  var box = document.getElementById('box'), el = HSK.el, KEY = 'hsk5ji_today';
  var DEFMIN = { 1: 60, 2: 60, 3: 120, 4: 120, 5: 180, 6: 180 };
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function day(offset) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return iso(d); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function checked() { var s = read(KEY); return s.date === day(0) ? s.done || {} : {}; }
  function save(done) { try { localStorage.setItem(KEY, JSON.stringify({ date: day(0), done: done })); } catch (e) {}
    if (window.HSKSync) window.HSKSync.queue();
  }
  function streak(act) {
    var on = function (i) { var a = act[day(-i)]; return !!a && (a.w > 0 || a.m > 0); };
    var i = on(0) ? 0 : 1, n = 0;
    while (on(i)) { n++; i++; }
    return n;
  }
  function steps() {
    var path = read('hsk5ji_path'), cards = HSK.cards(), now = Date.now();
    var due = Object.keys(cards).filter(function (k) { return cards[k].due <= now; }).length;
    var s = Course.summary('zh', path), ko = read('hsk-ko-v1'), k = Course.summary('ko', ko);
    var zhLesson = s.resume || s.due[0] || (!path.next && !Object.keys(path.done || {}).length && s.next);
    var koLesson = k.resume || k.due[0] || (!ko.stage && k.next);
    return [
      ['path', 'Хятад хэл', zhLesson ? Course.title('zh', zhLesson) : path.next ? path.next.title : 'HSK 1–6', zhLesson ? Course.url('zh', zhLesson) : path.next ? 'path.html#' + path.next.id : 'path.html#hsk-1'],
      ['ko', 'Солонгос хэл', koLesson ? Course.title('ko', koLesson) : 'TOPIK дасгал', koLesson ? Course.url('ko', koLesson) : 'korean.html'],
      ['cards', '🔁 Карт давтах', due ? due + ' карт хүлээж байна' : 'Хүлээж буй карт алга', 'review.html'],
      ['new', '✨ Шинэ үг', 'HSK картаас шинэ үг цуглуулах', 'review.html#new'],
      ['gram', '📐 Нэг дүрэм', 'Жишээг нь чангаар унш', 'grammar.html']
    ];
  }
  function draw() {
    var done = checked(), list = steps(), count = list.filter(function (s) { return done[s[0]]; }).length;
    var head = el('div', 'card'), bar = el('progress');
    bar.max = list.length; bar.value = count;
    head.append(el('b', '', count === list.length ? '🎉 Өнөөдрийнхөө ажлыг дуусгалаа' : count + ' / ' + list.length + ' дууссан'), bar);
    var nodes = [head];
    list.forEach(function (s) {
      var c = el('div', 'card task'), check = el('input'), text = el('a');
      check.type = 'checkbox'; check.checked = !!done[s[0]]; check.id = 't-' + s[0];
      check.setAttribute('aria-label', s[1] + ' дууссан');
      check.addEventListener('change', function () { var d = checked(); d[s[0]] = check.checked; save(d); draw(); });
      text.href = s[3];
      text.append(el('b', '', s[1]), el('div', 'muted', s[2]));
      c.append(check, text);
      nodes.push(c);
    });
    box.replaceChildren.apply(box, nodes.concat(account()));
  }
  function stat(value, label) { var d = el('div', 'card'); d.append(el('b', 'pattern', String(value)), el('span', 'muted', label)); return d; }
  function link(text, href) { var a = el('a', 'link', text); a.href = href; return a; }
  /* Апп-ын профайл: шалгалт, цуврал, үг, өдрийн 5 даалгавар */
  function account() {
    var acc = HSK.account(), S = acc.data, p = S && S.profile;
    if (!p || !p.nick) return [link(acc.signedIn ? 'Апп-ын явцаа татах →' : 'Нэвтэрч шалгалтын төлөвлөгөө гаргах →', 'index.html#me')];
    var lv = p.level || 5, act = S.act || {}, words = HSK.myWords(), today = day(0);
    var stats = el('div', 'tiles');
    stats.append(stat(streak(act), 'өдөр дараалсан'), stat(words.filter(function (w) { return w.d === today; }).length, 'өнөөдөр нэмсэн үг'), stat(words.length, 'нийт үг'));
    if (p.exam) {
      var left = Math.round((new Date(p.exam + 'T12:00:00') - new Date(today + 'T12:00:00')) / 864e5);
      if (left >= 0) stats.append(stat(left, 'өдөр HSK' + lv + ' хүртэл'));
    }
    var total = p.dailyMin || DEFMIN[lv] || 60;
    var parts = [['vocab', 'Шинэ үг', 60], ['listen', 'Сонсгол', 40], ['read', 'Унших', 40], ['write', 'Бичих', lv >= 3 ? 30 : 0], ['review', 'Давтах', 10]];
    var sum = parts.reduce(function (a, x) { return a + x[2]; }, 0);
    var mins = parts.map(function (x) { return Math.round(total * x[2] / sum / 5) * 5; });
    mins[0] += total - mins.reduce(function (a, b) { return a + b; }, 0);
    var checks = (S.chk || {})[today] || {}, plan = el('div', 'card');
    parts.forEach(function (x, i) {
      if (mins[i] <= 0) return;
      var row = el('div', 'ex');
      row.append(el('div', '', (checks[x[0]] ? '✅ ' : '⬜ ') + x[1]), el('span', 'muted', mins[i] + ' мин'));
      plan.append(row);
    });
    plan.append(link('Апп дотор тэмдэглэх →', 'index.html#me'));
    return [el('h2', '', 'HSK' + lv + ' төлөвлөгөө'), stats, plan];
  }
  document.getElementById('date').textContent = day(0);
  draw();
  window.addEventListener('pageshow', draw);
  window.addEventListener('hsk-synced', draw);
  if (HSK.account().signedIn) HSKAccount.refresh().then(function (changed) { if (changed) draw(); }).catch(function () {});
})();
