import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Chinese TTS selects a Mandarin voice and varies prosody by punctuation and speaker', () => {
  for (const path of ['js/hsk4.js','js/hsk5.js','js/hsk4-exam.js','js/hsk5-exam.js']) {
    const js = read(path);
    assert.match(js, /window\.HSKVoice\.speakChinese/, path);
    assert.doesNotMatch(js, /function speakChinese\(/);
  }
  const window = {};
  vm.runInNewContext(read('js/voice.js'), {window, fetch: async () => ({ok:false})});
  const calls = [];
  let cancelled = 0;
  const voices = [{lang:'en-US'}, {lang:'zh-HK'}, {lang:'zh-CN'}];
  window.speechSynthesis = {cancel(){ cancelled++; }, getVoices:()=>voices, speak:u=>calls.push(u)};
  window.HSKVoice.speakChinese('男：你好！\r\n女：你好吗？\n明天，去吧。');
  assert.equal(cancelled, 1);
  assert.deepEqual(calls.map(u=>u.text), ['你好！','你好吗？','明天，','去吧。']);
  assert.ok(calls.every(u=>u.lang==='zh-CN' && u.voice===voices[2]));
  assert.ok(calls[0].pitch < calls[1].pitch && calls[0].rate > calls[1].rate);
  assert.ok(calls[3].rate < calls[2].rate);
  window.speechSynthesis = null;
  assert.equal(window.HSKVoice.speakChinese('你好'),false);
});

test('HSK4 and HSK5 mock exams expose visible section progress', () => {
  for (const path of ['js/hsk4-exam.js','js/hsk5-exam.js']) {
    const js = read(path);
    assert.match(js, /exam-stage-track/);
    assert.match(js, /aria-valuenow/);
    assert.match(js, /exam-stage-steps/);
  }
  const h4 = read('css/hsk4.css');
  const h5 = read('css/hsk5.css');
  assert.match(h4, /\.exam-stage-track/);
  assert.match(h5, /\.exam-stage-track/);
});

test('HSK5 entrance, tabs and return navigation are accessible and responsive', () => {
  const html = read('hsk5.html');
  const js = read('js/hsk5.js');
  const css = read('css/hsk5.css');
  for (const id of ['exam-open','h5-speaking-open','exam-box','box']) assert.ok(html.includes('id="' + id + '"'));
  for (const tab of ['read','listen','write','word','gram','syllabus']) assert.ok(html.includes('data-tab="' + tab + '"'));
  assert.match(html, /role="tablist"/);
  assert.match(js, /aria-selected/);
  assert.match(js, /ArrowRight/);
  assert.match(js, /history\.pushState/);
  assert.match(js, /popstate/);
  assert.match(css, /\.h5-mock-entry/);
  assert.match(css, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
});
