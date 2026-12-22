// sw.js дахь VER-ийг сайтын кодын (index.html, css/, js/, manifest) хэшээс автоматаар тооцно.
//   node scripts/sw-version.mjs          → sw.js-ийн VER-ийг шинэчилнэ
//   node scripts/sw-version.mjs --check  → VER хуучирсан бол exit 1 (CI-д ашиглана)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
function walk(rel) {
  for (const n of readdirSync(join(root, rel)).sort()) {
    const r = join(rel, n);
    if (statSync(join(root, r)).isDirectory()) walk(r);
    else files.push(r);
  }
}
['css', 'js'].forEach(walk);
// Root-level JSON datasets and every root HTML entry page are hashed as well, so direct-entry tools (including Air Write) refresh their offline shell when markup changes.
for (const n of readdirSync(join(root, 'data')).sort()) {
  if (n.endsWith('.json') && statSync(join(root, 'data', n)).isFile()) files.push(join('data', n));
}
// Hash every root HTML page as well as CSS/JS so direct-entry pages invalidate
// their offline shell when their markup changes.
for (const n of readdirSync(root).sort()) {
  if (n.endsWith('.html') && statSync(join(root, n)).isFile()) files.push(n);
}
files.push('manifest.json');

const TEXT_EXT = /\.(js|mjs|cjs|css|html|json|txt|md|svg|xml|yml|yaml|toml|csv|sql)$/i;
const h = createHash('sha256');
for (const f of files.sort((a, b) => a.replace(/\\/g, '/').localeCompare(b.replace(/\\/g, '/')))) {
  const rel = f.replace(/\\/g, '/');
  const raw = readFileSync(join(root, f));
  // Normalize CRLF/CR only on text files so binary assets (e.g. .wasm) hash identically without UTF-8 corruption.
  const bytes = TEXT_EXT.test(rel) ? Buffer.from(raw.toString('utf8').replace(/\r\n?/g, '\n'), 'utf8') : raw;
  const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  h.update(rel + '\0').update(blob).update('\0');
}
const ver = 'hsk-' + h.digest('hex').slice(0, 8);

const swPath = join(root, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const m = sw.match(/var VER='([^']*)'/);
if (!m) { console.error("sw.js: var VER='...' олдсонгүй"); process.exit(2); }

if (m[1] === ver) { console.log('VER хэвийн: ' + ver); process.exit(0); }
if (process.argv.includes('--check')) {
  console.error(`sw.js VER хуучирсан (${m[1]}). Ажиллуул: node scripts/sw-version.mjs  → ${ver}`);
  process.exit(1);
}
writeFileSync(swPath, sw.replace(m[0], `var VER='${ver}'`));
console.log(`VER: ${m[1]} → ${ver}`);
