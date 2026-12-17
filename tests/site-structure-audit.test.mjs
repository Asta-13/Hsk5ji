import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const htmlFiles = readdirSync(new URL('../', import.meta.url))
  .filter((name) => name.endsWith('.html'))
  .sort();

function duplicates(values) {
  const seen = new Set();
  return values.filter((value) => seen.has(value) || !seen.add(value));
}

test('runtime HTML pages have unique IDs and do not load the same asset twice', () => {
  for (const file of htmlFiles) {
    const html = read(file);
    const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((m) => m[1]);
    const styles = [...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+\.css(?:\?[^"']*)?)["']/gi)].map((m) => m[1]);
    assert.deepEqual(duplicates(ids), [], file + ': duplicate HTML id');
    assert.deepEqual(duplicates(scripts), [], file + ': duplicate script include');
    assert.deepEqual(duplicates(styles), [], file + ': duplicate stylesheet include');
  }
});

test('generated app bundle is exactly the ordered source modules', () => {
  const files = readdirSync(new URL('../src/app/', import.meta.url))
    .filter((name) => /^\d+.*\.js$/.test(name))
    .sort();
  const expected = Buffer.concat(files.map((name) => Buffer.from(read('src/app/' + name))));
  const actual = Buffer.from(read('js/app.js'));
  assert.deepEqual(actual, expected, 'Run node scripts/build-app.mjs after editing src/app modules');
});

test('all first-party runtime JS and CSS assets are referenced by a page or loader', () => {
  const tree = [];
  function walk(dir, prefix = '') {
    for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
      const rel = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.isDirectory()) walk(dir, rel);
      else if (/^js\/.*\.js$/.test(rel) || /^css\/.*\.css$/.test(rel)) tree.push(rel);
    }
  }
  walk(root, 'js');
  walk(root, 'css');
  const corpus = [
    ...htmlFiles.map(read),
    read('sw.js'),
    read('js/loader.js'),
    read('js/hw-lite.js'),
    read('js/hsk4.js'),
    read('js/hsk5.js'),
    read('js/miku-laoshi.js')
  ].join('\n');
  const unreferenced = tree.filter((asset) => !asset.startsWith('js/vendor/') && !corpus.includes(asset));
  assert.deepEqual(unreferenced, [], 'Review unreferenced assets before deleting them');
});
