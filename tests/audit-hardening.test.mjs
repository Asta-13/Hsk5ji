import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Cloudflare Worker fails closed and hardens request parsing and headers', () => {
  const src = read('worker/lib-worker.js');
  assert.match(src, /rpc\/is_premium_enabled/);
  assert.match(src, /return \{ known: false, on: true \}/);
  assert.match(src, /status: 503/);
  assert.match(src, /X-Content-Type-Options['"]?\s*[:,\s]+['"]?nosniff/);
  assert.match(src, /catch\s*\(e\)\s*\{\s*return new Response\('Bad request', \{ status: 400/);
  assert.match(src, /\/\^Bearer\\s\+\(\.\+\)\$\/i/);
  assert.doesNotMatch(src, /if \(!on\) return true;\s*if \(!token\)/);
});

test('Supabase audit migration removes game-room RLS recursion and adds boolean premium RPC', () => {
  const sql = read('supabase/migrations/20261222180000_audit_security_fixes.sql');
  assert.match(sql, /create or replace function public\.is_game_room_member\(p_room_code text\)/i);
  assert.match(sql, /set search_path = ''/i);
  assert.match(sql, /public\.is_game_room_member\(hsk_game_room_players\.room_code\)/i);
  assert.match(sql, /hidden = false or user_id = \(select auth\.uid\(\)\)/i);
  assert.match(sql, /create or replace function public\.is_premium_enabled\(\)/i);
  assert.match(sql, /grant execute on function public\.is_premium_enabled\(\) to anon, authenticated/i);
  assert.match(sql, /push_subs_endpoint_https_chk/i);
});

test('pdfOpen accepts auth parameter and admin csv neutralizes formula injection', () => {
  const books = read('src/app/05-hsk-dict-books.js');
  assert.match(books, /function pdfOpen\(url,title,auth\)/);
  assert.match(books, /pdfOpen\(url,title,false\)/);

  const admin = read('src/app/04-words-srs-community-admin.js');
  const m = admin.match(/function csv\(rows\)\{[^\n]*\}/);
  assert.ok(m, 'csv() helper missing');
  const csv = new vm.Script('(' + m[0].replace('function csv', 'function') + ')').runInNewContext();
  const out = csv([['=SUM(A1)', '+1', '-2', '@cmd', 'ok']]);
  assert.ok(out.includes("'=SUM(A1)"), out);
  assert.ok(out.includes("'+1"), out);
  assert.ok(out.includes("'-2"), out);
  assert.ok(out.includes("'@cmd"), out);
  assert.ok(out.includes(',ok'), out);
  assert.doesNotMatch(admin, /querySelector\('\[data-nick="'\+id\+'"\]'\)/);
});

test('Service Worker skips workers.dev, Authorization requests, and private/no-store responses', () => {
  const sw = read('sw.js');
  assert.match(sw, /endsWith\('\.workers\.dev'\)/);
  assert.match(sw, /r\.headers\.has\('Authorization'\)/);
  assert.match(sw, /private\|no-store/);
  assert.equal((sw.match(/\.\/data\/hsk-mongolian\.json/g) || []).length, 1);
  assert.match(sw, /target\.origin===base\.origin/);
});

test('Online Arena clears round timers and awaits data readiness', () => {
  const online = read('js/game-center-online.js');
  assert.match(online, /function clearTimers\(\)/);
  assert.match(online, /clearTimeout\(roundTimer\)/);
  assert.match(online, /await \(window\.DATA&&DATA\.HSKRAW\?/);
});

test('Daily Hanzi carousel uses four explicit cron entries and env-backed inputs', () => {
  const yml = read('.github/workflows/daily-hanzi-carousel.yml');
  for (const cron of ['0 1 * * *', '0 5 * * *', '0 9 * * *', '0 13 * * *']) {
    assert.ok(yml.includes(`- cron: '${cron}'`), `missing schedule entry ${cron}`);
  }
  assert.doesNotMatch(yml, /0 1,5,9,13 \* \* \*/);
  assert.match(yml, /CRON_SCHEDULE: \$\{\{ github\.event\.schedule \}\}/);
  assert.doesNotMatch(yml, /case "\$\{\{ github\.event\.schedule \}\}"/);
});

test('Android widget uses collision-free PendingIntent codes and bounds feed size', () => {
  const java = read('android/widget/src/mn/hsk5ji/app/widget/HskWidgetProvider.java');
  assert.match(java, /id \* 10 \+ request/);
  assert.match(java, /Feed too large/);
  assert.match(java, /public void onDisabled\(Context context\)/);
  assert.doesNotMatch(java, /encodedWord/);
});
