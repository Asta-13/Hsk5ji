(function () {
  const byId = id => document.getElementById(id);
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  }
  for (const nav of document.querySelectorAll('[data-exam]')) {
    const exam = nav.dataset.exam;
    for (let lv = 1; lv <= 6; lv++) {
      const link = document.createElement('a');
      link.href = (exam === 'HSK' ? 'dict.html#hsk-' : 'korean.html#words-') + lv;
      link.textContent = exam + ' ' + lv;
      nav.append(link);
    }
  }

  function show() {
    const date = new Date();
    const days = ['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'];
    byId('date').textContent = (date.getMonth() + 1) + '-р сарын ' + date.getDate() + '  ·  ' + days[date.getDay()] + ' гараг';
    const path = read('hsk5ji_path'), ko = read('hsk-ko-v1');
    const hsk = /^u[1-6]-[1-9]\d*$/.test(path.next?.id) ? path.next : null;
    const completed = Object.keys(path.done || {}).length;
    const stage = /^[1-6]$/.test(ko.stage) ? Number(ko.stage) : 0;
    const due = Object.values(read('hsk5ji_cards')).filter(c => c?.due <= date.getTime()).length;
    byId('cards-due').textContent = due ? 'Давтах ' + due + ' үг' : 'Шинэ үг, давталт';
    byId('st-hsk').href = 'path.html#hsk-' + (hsk?.id[1] || 1);
    byId('ko-path').href = 'korean.html#topik-' + (stage || 1);

    for (const [lang, prefix, state] of [['zh', 'st-', path], ['ko', 'ko-', ko]]) {
      const s = Course.summary(lang, state);
      const bar = byId(prefix + 'bar'), go = byId(prefix + 'go'), title = byId(prefix + 'title');
      const advanced = lang === 'zh' ? hsk || completed : stage;
      let unit = 'суурь хичээл';
      bar.max = s.count;
      bar.value = s.done;
      if (s.resume || s.due.length || (!advanced && s.next)) {
        title.textContent = state.course?.[s.target]?.title || Course.title(lang, s.target);
        go.href = Course.url(lang, s.target);
        go.textContent = s.resume ? 'Үргэлжлүүлэх' : s.due.length ? 'Давтах' : s.done ? 'Үргэлжлүүлэх' : 'Эхлэх';
      } else if (lang === 'ko') {
        title.textContent = 'TOPIK ' + (stage || 1) + ' · Хичээл';
        go.href = byId('ko-path').href;
        go.textContent = stage ? 'Үргэлжлүүлэх' : 'Эхлэх';
      } else {
        title.textContent = hsk ? hsk.title : completed && completed >= path.total ? 'HSK · Бүх алхам дууслаа' : 'HSK 1';
        go.href = hsk ? 'path.html#' + hsk.id : 'path.html#hsk-1';
        go.textContent = hsk ? 'Үргэлжлүүлэх' : completed ? 'Давтах' : 'Эхлэх';
        if (path.total) {
          bar.max = path.total;
          bar.value = completed;
          unit = 'алхам';
        }
      }
      byId(prefix + 'count').textContent = bar.value + ' / ' + bar.max + ' ' + unit + (s.due.length ? ' · Давтах ' + s.due.length : '');
      go.setAttribute('aria-label', (lang === 'ko' ? 'Солонгос' : 'Хятад') + ' · ' + title.textContent + ' · ' + go.textContent);
    }
  }
  ['pageshow', 'storage', 'hsk-synced'].forEach(event => window.addEventListener(event, show));
  show();
})();
