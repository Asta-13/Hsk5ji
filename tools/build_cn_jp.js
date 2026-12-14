// data/cn-jp.json үүсгэнэ (HSK үгсийн ханз: хятад ↔ япон).
//   npm i --no-save opencc-js@1.4.2 kanji-data@1.1.0 && node tools/build_cn_jp.js
const fs = require('fs'), path = require('path');
const OpenCC = require('opencc-js');
const root = path.join(__dirname, '..'), rd = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f)));
const kj = JSON.parse(fs.readFileSync(path.join(path.dirname(require.resolve('kanji-data')), '../data/kanji-meta.json')));
const toT = OpenCC.Converter({ from: 'cn', to: 't' }), toJ = OpenCC.Converter({ from: 't', to: 'jp' });
// нэг ханзаар хөрвүүлэхэд хоёрдмол утгатай тохиолдлууд: [уламжлалт, япон]
const FIX = { 干: ['幹', '幹'], 发: ['發', '発'], 后: ['後', '後'], 面: ['面', '面'], 里: ['裡', '裏'], 只: ['只', '只'], 台: ['臺', '台'], 系: ['系', '系'], 了: ['了', '了'], 着: ['著', '着'], 么: ['麼', '麼'], 叶: ['葉', '葉'], 几: ['幾', '幾'] };
const hsk = rd('hsk-words.json'), mn = rd('hanzi-mn.json'), hz = rd('hanzi.json');
const chars = new Map();
for (const lv of Object.keys(hsk)) for (const item of hsk[lv].split(',')) {
  const [w, py] = item.split('|');
  for (const c of w) {
    if (!/\p{Script=Han}/u.test(c)) continue;
    if (!chars.has(c)) chars.set(c, { l: +lv, w: [] });
    const e = chars.get(c); if (e.w.length < 3) e.w.push(w + '|' + (py || ''));
  }
}
const out = [];
for (const [c, e] of chars) {
  const [t, j] = FIX[c] || [toT(c), toJ(toT(c))];
  const k = kj[j];
  out.push({ c, t, j, l: e.l, p: hz[c] ? hz[c][0] : '', m: mn[c] || '', w: e.w,
    on: k ? k.on_readings.slice(0, 3) : [], kun: k ? k.kun_readings.slice(0, 3) : [], en: k ? k.meanings.slice(0, 3) : [] });
}
fs.writeFileSync(path.join(root, 'data/cn-jp.json'), JSON.stringify(out));
const g = x => x.c === x.j ? 'same' : 'diff';
console.log('chars', out.length, 'diff', out.filter(x => g(x) === 'diff').length, 'mn', out.filter(x => x.m).length, 'kanji', out.filter(x => x.on.length || x.kun.length).length);
for (const c of '学对发图气黑汤娘听机车东书实圆广国龙变边'.split('')) { const x = out.find(o => o.c === c); if (x) console.log(c, x.t, x.j, x.on.join(), x.kun.join()); }
