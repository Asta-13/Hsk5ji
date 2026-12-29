// Android widget-ийн өдрийн үгийн санг HSK 4–5-ын өгөгдлөөс угсарна: node scripts/build-widget-feed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const words = read('hsk-words.json'), examples = read('examples.json'), mn = {};
for (const p of read('hsk-mongolian.json').split('|')) { const i = p.indexOf('='); if (i > 0) mn[p.slice(0, i)] = p.slice(i + 1); }
const out = [];
for (const level of [4, 5]) {
  const rows = words[level].split(',').map((r) => r.split('|'))
    .filter(([w, py]) => py && mn[w] && mn[w].length <= 60 && examples[w] && examples[w][0].length <= 24);
  const step = Math.max(1, rows.length / 200);
  for (let i = 0; i < rows.length && out.length < level * 200 - 600; i += step) {
    const [word, pinyin] = rows[Math.floor(i)];
    out.push({ word, pinyin, mn: mn[word], level, example: examples[word][0], exampleMn: examples[word][1] });
  }
}
writeFileSync(new URL('../data/widget/daily.json', import.meta.url), JSON.stringify({ schema: 1, updatedAt: new Date().toISOString().slice(0, 10), words: out }) + '\n');
console.log(out.length, 'үг');
