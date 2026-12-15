import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const online = fs.readFileSync(path.join(root, 'js/game-center-online.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/game-center-online.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'supabase/migrations/20261215120000_hsk_game_center_online.sql'), 'utf8');

for (const token of ['createClient', 'getSession', 'hsk_game_stats', 'hsk_game_rooms', 'hsk_game_room_players', "event:'question'", "event:'score'", "event:'finished'", 'presence', 'roomLevel']) {
  assert.ok(online.includes(token), 'online arena missing ' + token);
}
assert.ok(!/service_role|secret[_-]?key/i.test(online), 'service-role credentials must never be shipped to the browser');
assert.ok(html.includes('id="gameCenterOnline"'));
assert.ok(html.includes('js/game-center-online.js'));
assert.ok(html.includes('css/game-center-online.css'));
assert.ok(sw.includes('./js/game-center-online.js') && sw.includes('./css/game-center-online.css'));
assert.ok(css.includes('#gameCenterOnline'));
for (const token of ['enable row level security', 'hsk_game_stats_insert_own', 'hsk_game_stats_update_own', 'hsk_game_room_players_insert_self', 'hsk_game_room_realtime_read', 'hsk_game_room_realtime_write']) {
  assert.ok(migration.toLowerCase().includes(token.toLowerCase()), 'migration missing ' + token);
}
console.log('Online Arena checks passed: auth gate, live rooms, leaderboard, RLS migration, and offline asset cache.');
