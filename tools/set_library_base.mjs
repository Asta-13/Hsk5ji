// data/books/library.json-д Worker хаяг (base) болон "auth": true-г зөв тохируулна (гараар засах шаардлагагүй).
// Хэрэглээ: node tools/set_library_base.mjs https://hsk-library.<subdomain>.workers.dev
import fs from 'node:fs';
let url = process.argv[2] || '';
if (!/^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/i.test(url)) { console.log('Хаяг буруу. Жишээ: node tools/set_library_base.mjs https://hsk-library.hsk5ji-mn.workers.dev'); process.exit(1); }
if (!url.endsWith('/')) url += '/';
const f = new URL('../data/books/library.json', import.meta.url);
const lib = JSON.parse(fs.readFileSync(f, 'utf8'));
const { base, auth, ...rest } = lib;
fs.writeFileSync(f, JSON.stringify({ base: url, auth: true, ...rest }, null, 1) + '\n');
console.log('✅ base =', url, '| auth = true | номууд:', (rest.books || []).length);
