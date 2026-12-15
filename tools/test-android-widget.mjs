import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const feed = JSON.parse(fs.readFileSync(path.join(root, 'data/widget/daily.json'), 'utf8'));
assert.equal(feed.schema, 1);
assert.ok(Array.isArray(feed.words) && feed.words.length >= 5, 'widget feed needs at least five words');
for (const [i, word] of feed.words.entries()) {
  for (const key of ['word', 'pinyin', 'mn']) assert.ok(typeof word[key] === 'string' && word[key].trim(), `word[${i}].${key} is required`);
}
const provider = fs.readFileSync(path.join(root, 'android/widget/src/mn/hsk5ji/app/widget/HskWidgetProvider.java'), 'utf8');
for (const token of ['AppWidgetProvider', 'ACTION_KNOWN', 'ACTION_REVIEW', 'ACTION_REFRESH', 'HttpURLConnection', 'onAppWidgetOptionsChanged', 'hsk_widget_horizontal', 'feed_index', 'words_json', 'broadcastPending(context, ACTION_KNOWN', 'broadcastPending(context, ACTION_REVIEW']) {
  assert.ok(provider.includes(token), `native provider missing ${token}`);
}
const info = fs.readFileSync(path.join(root, 'android/widget/res/xml/hsk_widget_info.xml'), 'utf8');
assert.match(info, /android:resizeMode="horizontal\|vertical"/);
assert.match(info, /android:minResizeHeight="100dp"/);
assert.match(info, /android:targetCellWidth="4"/);
assert.match(info, /android:minWidth="250dp"/);
for (const file of [
  'android/widget/res/layout/hsk_widget_small.xml',
  'android/widget/res/layout/hsk_widget_wide.xml',
  'android/widget/res/layout/hsk_widget_horizontal.xml',
  'android/widget/res/xml/hsk_widget_info.xml',
  'android/integrate-widget.mjs'
]) assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`);

const gameCenter = fs.readFileSync(path.join(root, 'js/game-center.js'), 'utf8');
for (const mode of ['quiz', 'puzzle', 'sentence', 'knight']) assert.ok(gameCenter.includes("'" + mode + "'"), 'missing Game Center mode: ' + mode);
assert.ok(fs.existsSync(path.join(root, 'css/game-center.css')), 'missing Game Center stylesheet');
assert.ok(!gameCenter.includes("'memory'"), 'redundant Memory Match mode should stay removed');
assert.ok(gameCenter.includes('sentenceTokens'), 'Sentence Builder must tokenize meaningful Chinese words');
assert.ok(gameCenter.includes('HSK5jiGameBridge'), 'Game Center must use the canonical profile XP bridge');
assert.ok(gameCenter.includes('S.finished=true') && gameCenter.includes('progress.level'), 'game result must award once and show the profile level');
assert.ok(gameCenter.includes('data-sentence-hint') && gameCenter.includes('S.score-5'), 'Sentence Builder hint must have a visible XP cost');
const xpBridge = fs.readFileSync(path.join(root, 'src/app/04-words-srs-community-admin.js'), 'utf8');
for (const token of ['window.HSK5jiGameBridge', 'function (sessionId, points, words)', 'addXp(reward)', 'gCorrect({ h: w.h']) assert.ok(xpBridge.includes(token), 'canonical game XP bridge missing ' + token);
assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /id="gameCenter"/);
const integration = fs.readFileSync(path.join(root, 'android/integrate-widget.mjs'), 'utf8');
for (const token of ['HskSearchWidgetProvider', 'HskDrawWidgetProvider', 'hsk_widget_search_info', 'hsk_widget_draw_info']) assert.ok(integration.includes(token), 'widget integration missing ' + token);
for (const file of ['android/widget/src/mn/hsk5ji/app/widget/HskSearchWidgetProvider.java', 'android/widget/src/mn/hsk5ji/app/widget/HskDrawWidgetProvider.java', 'android/widget/res/layout/hsk_widget_search.xml', 'android/widget/res/layout/hsk_widget_draw.xml', 'android/widget/res/xml/hsk_widget_search_info.xml', 'android/widget/res/xml/hsk_widget_draw_info.xml']) assert.ok(fs.existsSync(path.join(root, file)), 'missing ' + file);
assert.ok(fs.readFileSync(path.join(root, 'js/app.js'), 'utf8').includes("new URLSearchParams(location.search).get('widget')"), 'widget deep links missing');
assert.ok(fs.readFileSync(path.join(root, 'js/app.js'), 'utf8').endsWith(fs.readFileSync(path.join(root, 'src/app/999-widget-entry.js'), 'utf8')), 'generated app bundle is not synced with widget entry source');

const learningSource = fs.readFileSync(path.join(root, 'src/app/04-words-srs-community-admin.js'), 'utf8');
for (const token of ['HSK 5 · Утга сонгох', 'function h5qStart()', 'function h5qAnswer(index)', 'srsGrade(q.word.h,2)', 'missAdd({h:q.word.h', "params.get('widget')!=='grade'", 'history.replaceState']) {
  assert.ok(learningSource.includes(token), 'HSK5 quiz / widget SRS bridge missing ' + token);
}
assert.ok(provider.includes('widget=grade&h='), 'native widget actions must send a one-shot SRS grade to the PWA');

console.log(`Android widget checks passed: ${feed.words.length} vocabulary entries, 3 responsive layouts, resize support, and actions.`);
