(function () {
  const byId = id => document.getElementById(id);
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  }
  function show() {
    const path = read('hsk5ji_path'), ko = read('hsk-ko-v1');
    const hsk = path.next && /^u[1-6]-[1-9]\d*$/.test(path.next.id) ? path.next : null;
    const hskCount = Object.keys(path.done || {}).length;
    const hskLink = byId('st-hsk');
    hskLink.href = hsk ? 'path.html#' + hsk.id : 'path.html#hsk-1';
    hskLink.textContent = hsk ? 'Үргэлжлүүлэх · ' + hsk.title + ' →' : 'HSK 1–6 · Үгийн сан руу орох →';
    for (const [lang, prefix, state] of [['zh', 'st-', path], ['ko', 'ko-', ko]]) {
      const s = Course.summary(lang, state), bar = byId(prefix + 'bar'), go = byId(prefix + 'go');
      const title = byId(prefix + 'title'), count = byId(prefix + 'count');
      bar.max = s.count;
      bar.value = s.done;
      count.textContent = s.done + ' / ' + s.count + ' суурь хичээл' + (s.due.length ? ' · Давтах ' + s.due.length : '');
      const advanced = lang === 'zh' ? hsk || hskCount : ko.stage;
      const useCourse = s.resume || s.due.length || (!advanced && s.next);
      if (useCourse) {
        title.textContent = state.course?.[s.target]?.title || Course.title(lang, s.target);
        go.href = Course.url(lang, s.target);
        go.textContent = s.resume ? 'Дасгалаа үргэлжлүүлэх' : s.due.length ? 'Давтах' : s.done ? 'Үргэлжлүүлэх' : 'Эхний хичээлээ үзэх';
      } else if (lang === 'ko') {
        title.textContent = 'TOPIK ' + (ko.stage || 1);
        go.href = ko.stage ? 'korean.html#path' : 'korean.html#topik';
        go.textContent = 'TOPIK зам руу орох';
      } else {
        title.textContent = hsk ? hsk.title : hskCount && hskCount >= path.total ? 'HSK · Бүх алхам дууслаа' : 'HSK 1';
        go.href = hsk ? 'path.html#' + hsk.id : 'path.html#hsk-1';
        go.textContent = hsk ? 'Үргэлжлүүлэх' : 'HSK зам руу орох';
        if (path.total) {
          bar.max = path.total;
          bar.value = hskCount;
          count.textContent = hskCount + ' / ' + path.total + ' алхам';
        }
        hskLink.href = 'path.html#course';
        hskLink.textContent = 'Суурь хичээлүүд · ' + s.done + ' / ' + s.count + ' →';
      }
      if (lang === 'zh') byId('st-sub').textContent = useCourse ?
        'Сонсож, дагаж хэлээд өгүүлбэр бүтээе.' : 'Үг, сонсгол, өгүүлбэрийн дасгал';
    }
  }
  ['pageshow', 'storage', 'hsk-synced'].forEach(event => window.addEventListener(event, show));
  show();
})();
