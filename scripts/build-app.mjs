// js/app.js = src/app/*.js (нэрээрээ эрэмбэлж) байтаар нь залгасан үр дүн.
// app.js нь нэг хаалттай (function(){...})() тул салгасан хэсгүүдийг ЗААВАЛ энэ script-ээр угсарна.
//   node scripts/build-app.mjs          → js/app.js-ийг шинэчилнэ
//   node scripts/build-app.mjs --check  → src/app-тай таарахгүй бол exit 1
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'app');
const parts = readdirSync(dir).filter((f) => /^\d+.*\.js$/.test(f)).sort();
const out = Buffer.concat(parts.map((f) => readFileSync(join(dir, f))));
const target = join(root, 'js', 'app.js');
let cur = Buffer.alloc(0);
try { cur = readFileSync(target); } catch {}
if (cur.equals(out)) { console.log(`app.js хэвийн (${parts.length} хэсэг, ${out.length} байт)`); process.exit(0); }
if (process.argv.includes('--check')) {
  console.error('js/app.js нь src/app/*.js-тэй таарахгүй байна. Ажиллуул: node scripts/build-app.mjs');
  process.exit(1);
}
writeFileSync(target, out);
console.log(`js/app.js шинэчлэгдлээ (${parts.length} хэсэг, ${out.length} байт)`);
