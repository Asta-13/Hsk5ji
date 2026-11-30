// library.json-д бичигдсэн PDF нэрс таны хавтас дахь файлуудтай таарч байгаа эсэхийг шалгана.
// Хэрэглээ: node tools/check_library_files.mjs "C:\\зам\\pdfs"
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
if (!dir) { console.log('Хэрэглээ: node tools/check_library_files.mjs <PDF хавтас>'); process.exit(1); }
const lib = JSON.parse(fs.readFileSync(new URL('../data/books/library.json', import.meta.url), 'utf8'));
const need = new Set();
for (const b of lib.books || []) for (const p of b.parts || []) need.add(p.f);
const have = new Set(fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)));
const missing = [...need].filter(f => !have.has(f));
const extra = [...have].filter(f => !need.has(f));
console.log(`library.json: ${need.size} файл | хавтас: ${have.size} PDF`);
console.log(missing.length ? '\n❌ Хавтаст БАЙХГҮЙ (нэр таарахгүй):\n  ' + missing.join('\n  ') : '\n✅ Бүх файл байна.');
if (extra.length) console.log('\nℹ️ library.json-д байхгүй (оруулахгүй):\n  ' + extra.join('\n  '));
