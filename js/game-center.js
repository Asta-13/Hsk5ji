(function () {
'use strict';
var root = document.getElementById('gameCenter');
if (!root) return;

var words = [];
var state = { score: 0, found: 0, moves: 0, board: [], knight: 0, targets: [], correctWords: [], sessionId: '', finished: false, rewarded: false, level: 0 };
var KEY = 'hsk-game-center-v1';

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
function localStats() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (error) { return {}; }
}
function home() {
  var stats = localStats();
  var bridge = window.HSK5jiGameBridge;
  var progress = bridge && bridge.progress ? bridge.progress() : null;
  var xp = progress && progress.ready ? progress.xp : (stats.xp || 0);
  var level = progress && progress.ready ? progress.level : Math.floor(Math.sqrt(xp / 20)) + 1;
  root.innerHTML =
    '<div class="gc-head"><div><small>HSK5ji · GAME CENTER</small><h2>Тоглоомын төв</h2><p>Стратеги, ханзны бүтцээр сурах тоглоомууд</p></div><b class="gc-xp">Lv ' + level + ' · ' + xp + ' XP</b></div>' +
    '<div class="gc-stats">🎮 ' + (stats.games || 0) + ' тоглолт　🏆 Дээд оноо ' + (stats.best || 0) + '　📚 ' + words.length + ' үг' + (progress && progress.ready ? '　🔥 ' + progress.streak + ' өдөр' : '') + '</div>' +
    '<label class="gc-level">Түвшин <select id="gcLevel"><option value="0">Авто · HSK 1–6</option>' +
    [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '">HSK ' + n + '</option>'; }).join('') +
    '</select></label><div class="gc-grid">' +
    '<button class="gc-card" data-chess-start><i>♞</i><b>Chess Tactics</b><small>Морины нүүдлээр зорилтот үгсийг ол. Логик ба үгийн сангаа хамт хөгжүүл.</small></button>' +
    '</div><p class="gc-foot">Hanzi Merge Tactics нь тусдаа ханзны puzzle тоглоом. Энд давхардсан quiz болон өгүүлбэр угсрах тоглоомуудыг үлдээгээгүй.</p>';
}
function knightMoves(square) {
  var x = square % 5, y = Math.floor(square / 5), out = [];
  [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) {
    var nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) out.push(ny * 5 + nx);
  });
  return out;
}
function makeReachableTargets(start, count) {
  var path = [], current = start, visited = { [start]: true };
  for (var i = 0; i < count; i++) {
    var choices = shuffle(knightMoves(current).filter(function (n) { return !visited[n]; }));
    if (!choices.length) break;
    current = choices[0]; visited[current] = true; path.push(current);
  }
  return path;
}
function startChess() {
  var select = document.getElementById('gcLevel');
  state.level = +(select || {}).value || 0;
  var pool = words.filter(function (w) { return !state.level || w.lv === state.level; });
  if (pool.length < 25) pool = words;
  if (pool.length < 25) {
    root.querySelector('.gc-foot').textContent = 'Энэ түвшинд тоглоом эхлүүлэх үг хүрэлцэхгүй байна.';
    return;
  }
  var picked = shuffle(pool).slice(0, 25);
  state = { score: 0, found: 0, moves: 0, board: picked, knight: 0, targets: makeReachableTargets(0, 3), correctWords: [], sessionId: 'chess-' + Date.now() + '-' + Math.random().toString(36).slice(2), finished: false, rewarded: false, level: state.level };
  if (state.targets.length < 3) { state.targets = makeReachableTargets(0, 2); }
  renderChess();
}
function renderChess() {
  if (state.finished) return;
  root.innerHTML =
    '<div class="gc-top"><button data-game-home>← Буцах</button><b>♞ CHESS TACTICS</b></div>' +
    '<h2>Зорилтот үгсийг ол</h2><p>Морины нүүдэл L хэлбэртэй: 2+1 нүд. Дараах Монгол утгуудтай үгийг ол.</p>' +
    '<div class="gc-stats"><span id="gc-step">' + state.found + ' / ' + state.targets.length + ' зорилт</span><b id="gc-score">' + state.score + ' XP</b><span>Нүүдэл ' + state.moves + '</span></div>' +
    '<div class="gc-bar"><i style="width:' + (state.found / state.targets.length * 100) + '%"></i></div>' +
    '<div class="gc-board">' + state.board.map(function (word, index) {
      var current = index === state.knight;
      var target = state.targets.indexOf(index) >= 0;
      return '<button class="' + (current ? 'knight ' : '') + (target ? 'target' : '') + '" data-square="' + index + '"' + (current ? 'aria-current="step"' : '') + '><b>' + (current ? '♞' : esc(word.h)) + '</b><small>' + (target ? esc(word.m) : '') + '</small></button>';
    }).join('') + '</div>' +
    '<p class="gc-targets">Зорилтууд: ' + state.targets.map(function (index) { return esc(state.board[index].m); }).join(' · ') + '</p>' +
    '<div id="gc-msg" aria-live="polite">Нэг нүүдлээр зөв байрлал руу оч.</div>';
}
function finish() {
  if (state.finished) return;
  state.finished = true;
  var bridge = window.HSK5jiGameBridge, result = null;
  if (bridge && typeof bridge.finish === 'function') {
    try { result = bridge.finish(state.sessionId, state.score, state.correctWords); } catch (error) {}
  }
  state.rewarded = !!(result && result.ok);
  var stats = localStats();
  stats.games = (stats.games || 0) + 1;
  stats.best = Math.max(stats.best || 0, state.score);
  if (!state.rewarded) stats.xp = (stats.xp || 0) + state.score;
  try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (error) {}
  root.innerHTML = '<div class="gc-result"><div>🏆</div><h2>Тоглолт дууслаа!</h2><strong>' + state.score + ' XP</strong><p>Олсон үг: ' + state.found + ' · Нүүдэл: ' + state.moves + '</p>' +
    (result && result.progress ? '<p class="gc-profile-progress">Профайл: Lv ' + result.progress.level + ' · ' + result.progress.xp + ' XP</p>' : '') +
    '<button data-chess-replay>Дахин тоглох</button><button data-game-home>Тоглоомын төв</button></div>';
}
root.addEventListener('click', function (event) {
  var button = event.target.closest('button');
  if (!button || !root.contains(button)) return;
  if (button.hasAttribute('data-chess-start')) { startChess(); return; }
  if (button.hasAttribute('data-chess-replay')) { startChess(); return; }
  if (button.hasAttribute('data-game-home')) { home(); return; }
  if (button.dataset.square != null && !state.finished) {
    var next = +button.dataset.square;
    if (knightMoves(state.knight).indexOf(next) < 0) {
      var msg = root.querySelector('#gc-msg');
      if (msg) msg.textContent = 'Боломжгүй нүүдэл. Морины нүүдэл L хэлбэртэй байна.';
      return;
    }
    state.knight = next;
    state.moves++;
    var targetIndex = state.targets.indexOf(next);
    if (targetIndex >= 0) {
      state.targets.splice(targetIndex, 1);
      state.found++;
      var word = state.board[next];
      state.correctWords.push(word);
      state.score += 30;
      if (!state.targets.length) { finish(); return; }
    }
    renderChess();
  }
});
function init() {
  var raw = window.DATA && window.DATA.HSKRAW || {}, dict = {};
  String(window.DATA.HSKMN_RAW || '').split('|').forEach(function (part) {
    var index = part.indexOf('=');
    if (index > 0) dict[part.slice(0, index)] = part.slice(index + 1);
  });
  Object.keys(raw).forEach(function (level) {
    String(raw[level]).split(',').forEach(function (part) {
      var row = part.split('|'), hanzi = (row[0] || '').trim(), pinyin = (row[1] || '').trim();
      if (hanzi && pinyin && dict[hanzi] && !pinyin.includes('/') && Array.from(hanzi).length <= 5) {
        words.push({ h: hanzi, p: pinyin, m: dict[hanzi], lv: +level });
      }
    });
  });
  words = words.filter(function (word, index, all) { return all.findIndex(function (item) { return item.h === word.h; }) === index; });
  home();
}
if (window.DATA && DATA.HSKRAW && DATA.HSKMN_RAW) init();
else window.addEventListener('hsk:data-ready', init, { once: true });
})();