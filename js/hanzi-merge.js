(function () {
'use strict';
var root = document.getElementById('gameCenter');
if (!root) return;

var KEY = 'hsk-hanzi-merge-v2';
var state = {
  active: false, loading: false, loadToken: 0, dataPromise: null, recipes: [], pairMap: {},
  components: [], deck: [], roundIndex: 0, round: 0, board: [], selected: [],
  phase: 'home', score: 0, combo: 0, tower: 100, currentRecipe: null,
  mergedWord: null, options: [], correctWords: [], sessionId: '', homeHTML: '',
  message: '', progress: null, finished: false
};
var $ = function (selector) { return root.querySelector(selector); };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function shuffle(items) {
  var out = items.slice();
  for (var i = out.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = out[i]; out[i] = out[j]; out[j] = temp;
  }
  return out;
}
function mergeKey(parts) { return parts.length + '|' + parts.slice().sort().join('|'); }
function createsMergeWithCandidate(board, candidate, size) {
  var chosen = [];
  function find(start) {
    if (chosen.length === size - 1) return !!state.pairMap[mergeKey(chosen.concat([candidate]))];
    for (var i = start; i <= board.length - (size - 1 - chosen.length); i++) {
      chosen.push(board[i]);
      if (find(i + 1)) return true;
      chosen.pop();
    }
    return false;
  }
  return find(0);
}

function loadData() {
  if (state.recipes.length) return Promise.resolve(state.recipes);
  if (state.dataPromise) return state.dataPromise;
  state.dataPromise = fetch('./data/hanzi-merge-meanings.json', { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (rows) {
      if (!Array.isArray(rows)) throw new Error('Өгөгдлийн формат буруу байна');
      var seenHanzi = {}, seenPairs = {}, recipes = [], components = {};
      rows.forEach(function (row) {
        if (!row || typeof row.h !== 'string' || !row.h || typeof row.p !== 'string' ||
            typeof row.m !== 'string' || !row.m || !Array.isArray(row.parts) || row.parts.length < 2 || row.parts.length > 3 ||
            row.parts.some(function (part) { return typeof part !== 'string' || !part; }) || seenHanzi[row.h]) return;
        var key = mergeKey(row.parts);
        if (seenPairs[key]) return;
        seenHanzi[row.h] = true;
        seenPairs[key] = true;
        var clean = { h: row.h, p: row.p, m: row.m, parts: row.parts.slice() };
        recipes.push(clean);
        components[clean.parts[0]] = true;
        components[clean.parts[1]] = true;
      });
      if (recipes.length < 8) throw new Error('Зөв ханзны өгөгдөл хүрэлцэхгүй байна');
      var meanings = recipes.map(function (row) { return row.m; });
      if (new Set(meanings).size !== meanings.length) throw new Error('Утгын давхардал илэрлээ');
      state.recipes = recipes;
      state.components = Object.keys(components);
      state.pairMap = {};
      recipes.forEach(function (row) { state.pairMap[mergeKey(row.parts)] = row; });
      return recipes;
    })
    .catch(function (error) {
      state.dataPromise = null;
      throw error;
    });
  return state.dataPromise;
}

function addCard() {
  var grid = $('.gc-grid');
  if (!grid || $('#gc-merge-card')) return;
  var button = document.createElement('button');
  button.id = 'gc-merge-card';
  button.className = 'gc-card';
  button.setAttribute('data-hm-start', '');
  button.innerHTML = '<i>⚔️</i><b>Hanzi Merge Tactics</b><small>64 ханз · 2–3 бүтцийн хэсгийг нийлүүлж Монгол утгыг нь сур.</small>';
  grid.appendChild(button);
}

function start() {
  if (state.loading) return;
  state.homeHTML = root.innerHTML;
  if (state.recipes.length) { begin(); return; }
  state.loading = true;
  var token = ++state.loadToken;
  root.innerHTML = '<div class="hm-loading"><div class="hm-spinner"></div><h3>Hanzi Merge Arena бэлдэж байна…</h3><p>Ханз, утга, merge-ийн дүрмийг шалгаж байна.</p><button data-hm-exit>Буцах</button></div>';
  loadData().then(function () {
    if (token !== state.loadToken) return;
    state.loading = false;
    begin();
  }).catch(function (error) {
    if (token !== state.loadToken) return;
    state.loading = false;
    root.innerHTML = '<div class="hm-error"><h3>Тоглоомын өрөө үүсгэж чадсангүй</h3><p>Өгөгдөл ачаалахад алдаа гарлаа: ' +
      esc(error.message || 'unknown') + '</p><button data-hm-retry>Дахин оролдох</button><button data-hm-exit>Буцах</button></div>';
  });
}

function makeBoard(recipe) {
  var board = recipe.parts.slice();
  var candidates = shuffle(state.components);
  for (var i = 0; i < candidates.length && board.length < 12; i++) {
    var candidate = candidates[i];
    if (recipe.parts.indexOf(candidate) !== -1) continue;
    var createsAnotherMerge = createsMergeWithCandidate(board, candidate, recipe.parts.length);
    if (!createsAnotherMerge) board.push(candidate);
  }
  if (board.length !== 12) return null;
  return shuffle(board).map(function (part, index) { return { id: index, c: part }; });
}

function begin() {
  state.active = true;
  state.loading = false;
  state.deck = shuffle(state.recipes);
  state.roundIndex = 0;
  state.round = 0;
  state.score = 0;
  state.combo = 0;
  state.tower = 100;
  state.correctWords = [];
  state.sessionId = 'hanzi-merge-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  state.finished = false;
  state.progress = null;
  nextRound();
}

function nextRound() {
  if (!state.active) return;
  if (state.tower <= 0 || state.roundIndex >= state.deck.length) { finish(); return; }
  state.currentRecipe = state.deck[state.roundIndex++];
  state.round = state.roundIndex;
  state.board = makeBoard(state.currentRecipe);
  state.selected = [];
  state.mergedWord = null;
  state.options = [];
  state.phase = 'merge';
  state.message = '12 нүднээс зорилтот ханзыг бүтээх ' + state.currentRecipe.parts.length + ' хэсгийг олж MERGE дар.';
  if (!state.board) {
    state.message = 'Энэ үеийн самбар үүссэнгүй. Дараагийн үеийг бэлдэж байна.';
    render();
    state.tower = Math.max(0, state.tower - 1);
    nextRound();
    return;
  }
  render();
}

function renderBoard() {
  return '<div class="hm-board">' + state.board.map(function (tile, index) {
    return '<button class="hm-tile ' + (state.selected.indexOf(index) !== -1 ? 'picked' : '') +
      '" data-hm-tile="' + index + '" aria-pressed="' + (state.selected.indexOf(index) !== -1) + '">' +
      esc(tile.c) + '</button>';
  }).join('') + '</div>';
}

function render() {
  if (!state.active) return;
  var html = '<div class="hm-wrap">' +
    '<header class="hm-head"><button data-hm-exit>← Тоглоомын төв</button><span>HANZI MERGE · ҮЕ ' +
    state.round + '/' + state.deck.length + '</span></header>' +
    '<div class="hm-arena"><div><small>ЦАМХГИЙН ЭНЕРГИ</small><b>' + state.tower + '%</b></div>' +
    '<div class="hm-tower"><i style="width:' + state.tower + '%"></i></div>' +
    '<div class="hm-score"><span>⚡ ' + state.score + ' XP</span><span>🔥 Combo ×' + state.combo + '</span></div></div>' +
    '<div class="hm-target"><small>ЭНЭ ҮЕИЙН ЗОРИЛТОТ ХАНЗ</small><strong>' + esc(state.currentRecipe.h) + '</strong><span>' + esc(state.currentRecipe.p) + '</span></div>' +
    '<div class="hm-instruction">Зорилтот ханзны бүтцийн ' + state.currentRecipe.parts.length + ' хэсгийг олж сонгоод MERGE дар.</div>' +
    renderBoard() +
    '<div class="hm-controls"><button data-hm-clear>Сонголт цэвэрлэх</button>' +
    '<button class="hm-merge" data-hm-merge ' + (state.phase !== 'merge' || state.selected.length !== state.currentRecipe.parts.length ? 'disabled' : '') + '>⚡ MERGE ×' + state.currentRecipe.parts.length + '</button></div>' +
    '<div class="hm-message" aria-live="polite">' + esc(state.message) + '</div>';

  if (state.phase === 'guess' || state.phase === 'feedback') {
    html += '<section class="hm-guess"><div class="hm-character">' + esc(state.mergedWord.h) +
      '</div><div class="hm-pinyin">' + esc(state.mergedWord.p) + '</div>';
    if (state.phase === 'guess') {
      html += '<h3>Энэ ханзны зөв Монгол утгыг сонго</h3><div class="hm-options">' +
        state.options.map(function (option, index) {
          return '<button data-hm-answer="' + index + '">' + esc(option.m) + '</button>';
        }).join('') + '</div>';
    } else {
      html += '<div class="hm-answer-result">' + (state.message.indexOf('Зөв!') === 0 ? '✅' : '📖') +
        '<b>' + esc(state.mergedWord.m) + '</b><small>' + esc(state.message) + '</small></div>' +
        '<button class="hm-next" data-hm-next>' + (state.round >= state.deck.length || state.tower <= 0 ? 'Үр дүн харах' : 'Дараагийн үе →') + '</button>';
    }
    html += '</section>';
  }
  html += '</div>';
  root.innerHTML = html;
}

function setMessage(message) { state.message = message; render(); }

function merge() {
  if (state.phase !== 'merge') return;
  var requiredParts = state.currentRecipe.parts.length;
  if (state.selected.length !== requiredParts) {
    setMessage('Эхлээд яг ' + requiredParts + ' хэсэг сонгоорой.');
    return;
  }
  var selectedParts = state.selected.map(function (index) { return state.board[index].c; });
  var recipe = state.pairMap[mergeKey(selectedParts)] || null;
  if (!recipe || recipe.h !== state.currentRecipe.h) {
    state.combo = 0;
    state.tower = Math.max(0, state.tower - 10);
    state.selected = [];
    state.message = 'Эдгээр ' + requiredParts + ' хэсэг зорилтот ханзыг үүсгэхгүй. −10% энерги.';
    if (state.tower <= 0) { finish(); return; }
    render();
    return;
  }
  var remove = state.selected.slice().sort(function (a, b) { return b - a; });
  remove.forEach(function (index) { state.board.splice(index, 1); });
  state.selected = [];
  state.mergedWord = recipe;
  state.options = shuffle([recipe].concat(shuffle(state.recipes.filter(function (row) {
    return row.h !== recipe.h && row.m !== recipe.m;
  })).slice(0, 3)));
  if (state.options.length !== 4) {
    state.message = 'Хариултын сонголт бэлдэж чадсангүй. Дараагийн үе рүү шилжинэ.';
    state.phase = 'feedback';
    render();
    return;
  }
  state.phase = 'guess';
  state.message = 'Зөв ханз бүтлээ! Одоо Монгол утгыг нь сонго.';
  render();
}

function answer(index) {
  if (state.phase !== 'guess') return;
  var choice = state.options[index], word = state.mergedWord;
  if (!choice) return;
  if (choice.h === word.h) {
    state.combo++;
    var points = 20 + Math.min(20, state.combo * 3);
    state.score += points;
    state.tower = Math.min(100, state.tower + 5);
    if (!state.correctWords.some(function (item) { return item.h === word.h; })) {
      state.correctWords.push({ h: word.h, p: word.p, m: word.m });
    }
    state.message = 'Зөв! ' + word.h + ' · ' + word.p + ' · ' + word.m + ' · +' + points + ' XP';
  } else {
    state.combo = 0;
    state.tower = Math.max(0, state.tower - 15);
    state.message = 'Буруу сонголт. Зөв утга: ' + word.m + ' · ' + word.h;
  }
  state.phase = 'feedback';
  render();
}

function finish() {
  if (state.finished) return;
  state.finished = true;
  state.active = false;
  var bridge = window.HSK5jiGameBridge, result = null;
  if (bridge && typeof bridge.finish === 'function') {
    try { result = bridge.finish(state.sessionId, state.score, state.correctWords); } catch (error) {}
  }
  var local = {};
  try { local = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (error) {}
  local.games = (local.games || 0) + 1;
  local.best = Math.max(local.best || 0, state.score);
  if (!result || !result.ok) local.xp = (local.xp || 0) + state.score;
  try { localStorage.setItem(KEY, JSON.stringify(local)); } catch (error) {}
  state.progress = result && result.progress ? result.progress : null;
  root.innerHTML = '<div class="hm-result"><div>🏯</div><h2>' +
    (state.tower > 0 ? 'Тулаан дууслаа!' : 'Цамхгийн энерги дууслаа') + '</h2>' +
    '<strong>' + state.score + ' XP</strong><p>Давсан үе: ' + Math.min(state.round, state.deck.length) +
    ' / ' + state.deck.length + ' · Энерги: ' + state.tower + '%</p>' +
    '<p>Зөв сурсан ханз: ' + state.correctWords.length + '</p>' +
    (state.progress ? '<p>Профайл: Lv ' + state.progress.level + ' · ' + state.progress.xp + ' XP</p>' : '') +
    '<button data-hm-replay>Дахин тоглох</button><button data-hm-exit>Тоглоомын төв рүү</button></div>';
}

root.addEventListener('click', function (event) {
  var button = event.target.closest('button');
  if (!button || !root.contains(button)) return;
  if (button.hasAttribute('data-hm-start')) { start(); return; }
  if (button.hasAttribute('data-hm-retry')) { state.loading = false; state.dataPromise = null; root.innerHTML = state.homeHTML; start(); return; }
  if (button.hasAttribute('data-hm-exit')) {
    state.active = false; state.loading = false; state.loadToken++; state.phase = 'home';
    root.innerHTML = state.homeHTML;
    addCard();
    return;
  }
  if (button.hasAttribute('data-hm-replay')) { begin(); return; }
  if (button.hasAttribute('data-hm-next')) { nextRound(); return; }
  if (button.hasAttribute('data-hm-tile')) {
    if (state.phase !== 'merge') return;
    var tileIndex = Number(button.getAttribute('data-hm-tile'));
    var selectedAt = state.selected.indexOf(tileIndex);
    if (selectedAt !== -1) state.selected.splice(selectedAt, 1);
    else if (state.selected.length < state.currentRecipe.parts.length) state.selected.push(tileIndex);
    render();
    return;
  }
  if (button.hasAttribute('data-hm-clear')) {
    if (state.phase === 'merge') { state.selected = []; render(); }
    return;
  }
  if (button.hasAttribute('data-hm-merge')) { merge(); return; }
  if (button.hasAttribute('data-hm-answer')) { answer(Number(button.getAttribute('data-hm-answer'))); }
});

var observer = new MutationObserver(function () {
  if (!state.active && !state.loading) addCard();
});
observer.observe(root, { childList: true, subtree: true });
addCard();
})();