import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const read = (p) => readFileSync(p, 'utf8');

test('the page and the generator name an audio file the same way', (t) => {
  const window = {}, context = { window, fetch: () => Promise.resolve({ ok: false }), Audio: class {} };
  vm.runInNewContext(read('js/voice.js'), context);
  const words = ['学习', '我是学生。', '안녕하세요', '𠀀'];
  let py;
  try {
    py = execFileSync('python3', ['-c', "import sys,re\nsrc=open('scripts/tts_audio.py',encoding='utf-8').read()\nexec(re.search(r'def key\\(.*?\\n\\n\\n', src, re.S).group(0))\nprint(' '.join(key(w) for w in sys.argv[1:]))", ...words], { encoding: 'utf8' });
  } catch (e) {
    if (e.code === 'ENOENT') return t.skip('python3 алга');
    throw e;
  }
  assert.deepEqual(words.map((w) => window.HSKVoice.hash(w)), py.trim().split(' '));
});

test('pages with a speaker button load the shared voice first', () => {
  for (const n of ['index', 'korean', 'hsk4', 'hsk5', 'path', 'review', 'search', 'dict', 'grammar', 'book', 'mywords', 'today', 'media', 'group', 'profile']) {
    const html = read(n + '.html');
    assert.equal(html.indexOf('<script'), html.indexOf('<script src="js/voice.js"'), n);
  }
  assert.match(read('sw.js'), /'\.\/js\/voice\.js'/);
});
