import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const h4 = JSON.parse(read('data/hsk4-speaking.json'));
const h5 = JSON.parse(read('data/hsk5-speaking.json'));
const engine = read('js/hsk-speaking.js');

for (const [level, data, duration] of [[4, h4, 20], [5, h5, 23]]) {
  test('HSK' + level + ' speaking practice follows the five-task official structure', () => {
    assert.equal(data.level, level);
    assert.equal(data.durationMinutes, duration);
    assert.equal(data.prepMinutes, 10);
    assert.equal(data.responseMinutes + data.prepMinutes, data.durationMinutes);
    assert.deepEqual(data.sections.map(x => x.type), ['retell', 'picture', 'qa']);
    assert.deepEqual(data.sections.map(x => x.tasks.length), [2, 1, 2]);
    for (const section of data.sections) {
      assert.ok(section.title && section.instruction);
      for (const task of section.tasks) {
        assert.ok(task.prompt || task.sceneTitle);
        assert.ok(Array.isArray(task.modelPoints) && task.modelPoints.length >= 3);
      }
    }
    for (const task of data.sections[0].tasks) assert.ok(task.audioText.length > 60);
    assert.ok(data.sections[1].tasks[0].sceneItems.length >= 4);
    for (const task of data.sections[2].tasks) assert.ok(task.mnPrompt);
  });
}

test('speaking practice records locally and does not upload voice recordings', () => {
  assert.match(engine, /navigator\.mediaDevices\.getUserMedia/);
  assert.match(engine, /new MediaRecorder/);
  assert.match(engine, /URL\.createObjectURL/);
  assert.match(engine, /URL\.revokeObjectURL/);
  assert.match(engine, /if\(next\)next\.disabled=true/);
  assert.match(engine, /chunks=\[\];recorder=null/);
  assert.doesNotMatch(engine, /fetch\([^)]*(?:audio|record|voice)|XMLHttpRequest|sendBeacon/);
  assert.match(engine, /браузерын TTS бөгөөд албан ёсны шалгалтын аудио биш/);
});

test('HSK4 and HSK5 pages load the shared speaking engine, styles and mounts', () => {
  for (const [page, level] of [['hsk4.html', 4], ['hsk5.html', 5]]) {
    const html = read(page);
    assert.match(html, /css\/hsk-speaking\.css/);
    assert.match(html, /media-src 'self' blob:/);
    assert.match(html, /js\/hsk-speaking\.js/);
    assert.match(html, new RegExp('id="h' + level + '-speaking-open"'));
    assert.match(html, new RegExp('id="h' + level + '-speaking-box"'));
  }
  const sw = read('sw.js');
  assert.match(sw, /js\/hsk-speaking\.js/);
  assert.match(sw, /css\/hsk-speaking\.css/);
  assert.match(sw, /data\/hsk4-speaking\.json/);
  assert.match(sw, /data\/hsk5-speaking\.json/);
});
