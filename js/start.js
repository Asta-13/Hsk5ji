/* Нүүр: замын дараагийн алхмыг харуулна */
(function show() {
  if (!show.on) { show.on = true; window.addEventListener('hsk-synced', show); }
  var s = {};
  try { s = JSON.parse(localStorage.getItem('hsk5ji_path') || '{}'); } catch (e) {}
  var done = Object.keys(s.done || {}).length;
  if (!s.next) return;
  document.getElementById('st-title').textContent = s.next.title;
  document.getElementById('st-go').textContent = '▶ Үргэлжлүүлэх';
  document.getElementById('st-go').href = 'path.html#' + s.next.id;
  document.getElementById('st-count').textContent = done + ' алхам дууссан';
  document.getElementById('st-bar').max = s.total || 100;
  document.getElementById('st-bar').value = done;
})();
