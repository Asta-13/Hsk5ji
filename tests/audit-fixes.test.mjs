import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('carousel schedule maps the scheduled cron, not delayed runner wall-clock time', () => {
  const workflow = read('.github/workflows/daily-hanzi-carousel.yml');
  assert.match(workflow, /github\.event\.schedule/);
  for (const [cron, slot] of [['0 1 * * *', 1], ['0 5 * * *', 2], ['0 9 * * *', 3], ['0 13 * * *', 4]]) {
    assert.ok(workflow.includes(`'${cron}') SLOT=${slot}`), `missing cron-to-slot mapping for ${cron}`);
  }
  assert.doesNotMatch(workflow, /case "\$\(date \+%H\)"/);
});

test('carousel publication manifest is dry-run validated before R2 upload', () => {
  const workflow = read('.github/workflows/daily-hanzi-carousel.yml');
  const validate = workflow.indexOf('Validate publication manifest');
  const upload = workflow.indexOf('Upload carousel images to Cloudflare R2');
  assert.ok(validate > -1 && upload > validate, 'dry-run validation must precede media upload');
  assert.match(workflow.slice(validate, upload), /--dry-run/);
});

test('shell enhancements reuse the accessible menu search input', () => {
  const html = read('index.html');
  const shell = read('js/shell-enhancements.js');
  assert.equal((html.match(/id="menuSearch"/g) || []).length, 1);
  assert.match(shell, /menuInput=\$\('#menuSearch',menu\)/);
  assert.ok(shell.indexOf("menuInput=$('#menuSearch',menu)") < shell.indexOf("menuInput.id='menuSearch'"), 'existing input must be reused before fallback creation');
});
