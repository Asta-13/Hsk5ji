import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('new standalone menu destinations are grouped, searchable and keyboard reachable', () => {
  const shell = read('js/shell-enhancements.js');
  const html = read('index.html');
  assert.match(shell, /extras:'НЭМЭЛТ ХИЧЭЭЛ · ХЭРЭГСЭЛ'/);
  assert.match(shell, /\$\$\('\.tab\.mi\[href\]',menuGrid\)\.forEach/);
  assert.match(shell, /\$\$\('\.tab\[data-t\],\.tab\.mi\[href\]',menuGrid\)\.forEach/);
  assert.match(shell, /\$\$\('\.tab\[data-t\],\.tab\.mi\[href\]',menuGrid\)\.filter/);
  assert.match(shell, /var focusable=\$\$\('button:not\(\[disabled\]\),input:not\(\[disabled\]\),select:not\(\[disabled\]\),a\[href\]/);
  assert.match(shell, /a\[href\]/);
  for (const href of ['hsk4.html', 'hsk5.html', 'sentences.html', 'kanji.html', 'miku-laoshi.html']) {
    assert.match(html, new RegExp('href="' + href.replace('.', '\\.') + '"[^>]*data-menu-link="1"'));
  }
  assert.doesNotMatch(html, /class="tab mi" href="[^"]+" style="text-decoration:none"/);
});

test('HSK4 tabs explain the task and provide a dedicated full mock area', () => {
  const html = read('hsk4.html');
  const tabs = [...html.matchAll(/data-tab="(word|gram|listen|read|write|official)"/g)].map((x) => x[1]);
  assert.deepEqual(tabs, ['word', 'gram', 'listen', 'read', 'write', 'official']);
  assert.match(html, /Энэ хуудсыг хэрхэн ашиглах вэ\?/);
  assert.match(html, /h4-mock-panel/);
  assert.match(html, /Mock 1 · Эхний хувилбар/);
  assert.match(html, /Mock 2 · Хоёр дахь хувилбар/);
});

test('HSK4 practice bank is clearly distinguished from the official grammar syllabus', () => {
  const js = read('js/hsk4.js');
  assert.match(js, /17 бүтэцтэй богино давтлагын сан/);
  assert.match(js, /95 мөртэй албан ёсны жагсаалт/);
  assert.match(js, /95 албан ёсны syllabus мөрийг харуулна/);
  assert.match(js, /examples\.forEach/);
  assert.match(js, /Хятад жишээ өгүүлбэрүүд/);
});

test('HSK4 responsive tab navigation has mobile overflow, active and focus states', () => {
  const css = read('css/hsk4.css');
  assert.match(css, /\.h4-tabs\{[^}]*overflow-x:auto/);
  assert.match(css, /\.h4-tabs button\[aria-pressed=true\]/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\(max-width:480px\)/);
});
