// SHA-256 хурууны хээг (bubblewrap fingerprint list) assetlinks.json-д зөв бичнэ.
// Хэрэглээ: node android/make_assetlinks.mjs AA:BB:CC:...:ZZ <зорилтот assetlinks.json зам>
import fs from 'node:fs';
const sha = (process.argv[2] || '').toUpperCase();
const out = process.argv[3] || 'android/site-root/.well-known/assetlinks.json';
if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(sha)) { console.log('SHA-256 буруу. 32 хос hex, ":"-аар тусгаарласан байх ёстой (AA:BB:...)'); process.exit(1); }
const j = [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: 'mn.hsk5ji.app', sha256_cert_fingerprints: [sha] } }];
fs.writeFileSync(out, JSON.stringify(j, null, 2) + '\n');
console.log('✅ бичлээ:', out);
