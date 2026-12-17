import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Chinese TTS selects a Mandarin voice and varies prosody by punctuation and speaker', () => {
  for (const path of ['js/hsk4.js','js/hsk5.js','js/hsk4-exam.js','js/hsk5-exam.js']) {
    const js = read(path);
    assert.match(js, /function speakChinese\(/, path + ' missing shared-style TTS helper');
    assert.match(js, /zh-CN/, path + ' missing Mandarin locale');
    assert.match(js, /getVoices/, path + ' missing available Chinese voice selection');
    assert.match(js, /!window\.speechSynthesis/, path + ' must safely handle browsers without speech synthesis');
    assert.match(js, /question=.*excited=/, path + ' missing expressive punctuation handling');
    assert.match(js, /u\.pitch=/, path + ' missing speaker prosody');
    assert.match(js, /split\(\/\\r\?\\n\/\)/, path + ' must preserve dialogue line boundaries');
  }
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
