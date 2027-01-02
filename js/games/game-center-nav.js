(function () {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-game-card]')];
  const count = document.getElementById('gamesCount');
  const query = document.getElementById('gameQuery');
  const empty = document.getElementById('gamesEmpty');
  const recent = document.getElementById('lastGame');
  const key = 'hsk-games-filter';
  const last = 'hsk-games-recent';
  function get(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function put(k,v) { try { localStorage.setItem(k,v); } catch {} }
  const valid = id => filters.some(button => button.dataset.filter === id);
  const matches = (card,id) => id === 'all' || card.dataset.category === id;
  function category() {
    const hash = location.hash.slice(1), saved = get(key);
    return valid(hash) ? hash : valid(saved) ? saved : 'all';
  }
  function filter() {
    const current = category(), text = query.value.trim().toLowerCase();
    let n = 0;
    for (const card of cards) {
      const words = card.textContent + ' ' + card.getAttribute('href').split('.')[0];
      card.hidden = !(matches(card,current) && words.toLowerCase().includes(text));
      if (!card.hidden) n++;
    }
    for (const button of filters) {
      const active = button.dataset.filter === current;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    }
    count.textContent = n + ' / ' + cards.length;
    empty.hidden = n !== 0;
  }
  function select(id) {
    put(key,id);
    history.replaceState(null,'','#' + id);
    filter();
  }
  function refresh() {
    const card = cards.find(c => c.getAttribute('href') === get(last));
    if (card) {
      recent.textContent = 'Сүүлд нээсэн · ' + card.querySelector('b').textContent + ' →';
      recent.href = card.href;
      recent.hidden = false;
    }
    const stats = window.HSKArcadeProgress?.snapshot();
    if (stats) document.getElementById('playerLevel').textContent = 'Lv ' + stats.level + '　' + stats.xp + ' XP';
    filter();
  }
  for (const card of cards) card.addEventListener('click',() => put(last,card.getAttribute('href')));
  for (const button of filters) {
    const badge = document.createElement('span');
    badge.textContent = cards.filter(c => matches(c,button.dataset.filter)).length;
    button.append(badge);
    button.addEventListener('click',() => select(button.dataset.filter));
  }
  empty.querySelector('button').addEventListener('click',() => { query.value = ''; select('all'); query.focus(); });
  query.addEventListener('input',filter);
  window.addEventListener('hashchange',filter);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
