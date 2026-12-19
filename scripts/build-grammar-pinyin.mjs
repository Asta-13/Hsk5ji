#!/usr/bin/env node
// Build pinyin for HSK4/5 practice grammar and official grammar examples.
// Uses longest-match HSK vocabulary entries, plus a reviewed fallback map for
// characters absent from the vocabulary files. Unknown Hanzi fail the build.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const vocabulary = readJson('data/hsk-words.json');
const map = new Map();
for (let level = 1; level <= 6; level++) {
  for (const item of String(vocabulary[String(level)] || '').split(',')) {
    const [word, pinyin] = item.split('|');
    if (word && pinyin) map.set(word, pinyin.trim());
  }
}
for (const item of readJson('data/hsk4-official-vocab.json')) {
  if (item.word && item.pinyin) map.set(item.word, item.pinyin.trim());
}
for (const item of String(readJson('data/hsk5-words30.json')).split(',')) {
  const [word, pinyin] = item.split('|');
  if (word && pinyin) map.set(word, pinyin.trim());
}
const hsk5Official = readJson('data/hsk5-official-vocab-batch1.json');
for (const item of hsk5Official.entries || []) {
  if (item.word && item.pinyin) map.set(item.word, item.pinyin.trim());
}

// Reviewed standard readings for characters missing from the supplied HSK
// vocabulary. 儿 is handled as an erhua suffix and attaches to the prior syllable.
const FALLBACK = {
  何:'hé', 伯:'bó', 父:'fù', 儿:'r', 意:'yì', 业:'yè', 音:'yīn',
  综:'zōng', 述:'shù', 谓:'wèi', 纵:'zòng', 然:'rán', 诸:'zhū',
  乃:'nǎi', 否:'fǒu', 言:'yán', 莫:'mò', 岂:'qǐ', 般:'bān',
  恼:'nǎo', 贫:'pín', 际:'jì', 探:'tàn', 故:'gù', 达:'dá',
  华:'huá', 裕:'yù', 需:'xū', 即:'jí', 容:'róng', 茫:'máng',
  访:'fǎng', 相:'xiāng', 澡:'zǎo', 巨:'jù', 额:'é', 李:'lǐ',
  洼:'wā', 凡:'fán', 司:'sī', 徒:'tú', 校:'xiào', 址:'zhǐ',
  持:'chí', 适:'shì', 独:'dú', 偶:'ǒu', 辅:'fǔ', 仁:'rén',
  橄:'gǎn', 榄:'lǎn', 核:'hé', 质:'zhì', 备:'bèi', 战:'zhàn',
  奥:'ào', 罢:'bà', 川:'chuān', 缩:'suō', 未:'wèi', 技:'jì',
  计:'jì', 简:'jiǎn', 恶:'è', 休:'xiū', 牡:'mǔ', 丹:'dān',
  橘:'jú', 韩:'hán', 泰:'tài', 京:'jīng', 庆:'qìng', 昨:'zuó',
  明:'míng', 卫:'wèi', 桌:'zhuō', 物:'wù', 食:'shí', 別:'bié',
  激:'jī', 凌:'líng', 馆:'guǎn', 今:'jīn', 房:'fáng', 玫:'méi',
  瑰:'guī', 销:'xiāo', 朋:'péng', 寒:'hán', 糕:'gāo', 婚:'hūn', 椅:'yǐ',
  思:'sī', 谢:'xiè', 诊:'zhěn', 果:'guǒ'
};
for (const [word, pinyin] of Object.entries(FALLBACK)) {
  if (!map.has(word)) map.set(word, pinyin);
}
// Correct known source-list omissions and keep erhua attached to the preceding syllable.
map.set('照顾', 'zhào gù');
map.set('聊天儿', 'liáo tiānr');

const keys = [...map.keys()].sort((a, b) =>
  Array.from(b).length - Array.from(a).length || a.localeCompare(b, 'zh-CN')
);
const PY_INIT = ['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'];
const PY_FIN = ['iang','iong','uang','ang','eng','ing','ong','ian','iao','uai','uan','üan','ia','ie','iu','ua','uo','ui','un','üe','ün','ai','ei','ao','ou','an','en','in','er','a','o','e','i','u','ü'];
const PY_TONE = {'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'ü','ǘ':'ü','ǚ':'ü','ǜ':'ü','v':'ü'};
function splitSyllables(token) {
  const plain = Array.from(token.toLowerCase()).map((char) => PY_TONE[char] || char).join('').replace(/([jqxy])u(?=e|an|n|$)/g, '$1ü');
  const memo = new Map();
  function solve(position, first) {
    const key = position + '|' + first;
    if (memo.has(key)) return memo.get(key);
    if (position === plain.length) return { cost: 0, parts: [] };
    let best = null;
    const rest = plain.slice(position);
    for (const initial of [...PY_INIT, '']) {
      if (initial && !rest.startsWith(initial)) continue;
      const afterInitial = rest.slice(initial.length);
      for (const final of PY_FIN) {
        if (!afterInitial.startsWith(final)) continue;
        const next = solve(position + initial.length + final.length, false);
        if (!next) continue;
        const cost = 1 + next.cost + ((!initial && !first) ? 10 : 0);
        if (!best || cost < best.cost) best = { cost, parts: [token.slice(position, position + initial.length + final.length), ...next.parts] };
      }
    }
    memo.set(key, best);
    return best;
  }
  const result = solve(0, true);
  return result ? result.parts : [token];
}
function normalizePinyin(value) {
  const result = [];
  for (const token of String(value || '').split(/\\s+/).filter(Boolean)) {
    if (token === 'r' && result.length) {
      result[result.length - 1] += 'r';
      continue;
    }
    const erhua = token.endsWith('r') && !['ér','ěr','èr'].includes(token);
    const base = erhua ? token.slice(0, -1) : token;
    const pieces = base.split(/['’-]/).flatMap(splitSyllables);
    if (erhua && pieces.length) pieces[pieces.length - 1] += 'r';
    result.push(...pieces);
  }
  return result;
}
const punctuation = /^[，。！？；：、,.!?;:）》】」』”’%％]+$/;
function sentencePinyin(sentence) {
  const tokens = [];
  const unknown = [];
  for (let i = 0; i < sentence.length;) {
    const char = sentence[i];
    if (!/[\u3400-\u9fff]/.test(char)) {
      if (/\s/.test(char)) { i++; continue; }
      if (punctuation.test(char)) {
        if (tokens.length) tokens[tokens.length - 1] += char;
        else tokens.push(char);
      } else if (/^[（(《「『“‘]$/.test(char)) {
        tokens.push(char);
      } else {
        tokens.push(char);
      }
      i++;
      continue;
    }
    const word = keys.find((candidate) => sentence.startsWith(candidate, i));
    if (word) {
      const syllables = map.get(word).split(/\s+/).filter(Boolean);
      if (word.endsWith('儿') && syllables[syllables.length - 1] === 'r' && tokens.length) {
        tokens.push(...syllables.slice(0, -1));
        tokens[tokens.length - 1] += 'r';
      } else if (word === '儿' && syllables[0] === 'r' && tokens.length) {
        tokens[tokens.length - 1] += 'r';
      } else {
        tokens.push(...syllables);
      }
      i += word.length;
      continue;
    }
    const fallback = FALLBACK[char];
    if (fallback) {
      if (char === '儿' && tokens.length) tokens[tokens.length - 1] += 'r';
      else tokens.push(fallback);
    } else {
      unknown.push(char);
      tokens.push('［拼音待补］');
    }
    i++;
  }
  return { pinyin: tokens.join(' '), unknown: [...new Set(unknown)] };
}

const practice = String(readJson('data/grammar.json')).trim().split(/\r?\n/).map((line, index) => {
  const fields = line.split('|');
  if (fields.length !== 5 || fields.some((field) => !field.trim())) {
    throw new Error('grammar.json line ' + (index + 1) + ' must have 5 non-empty fields');
  }
  return { level: Number(fields[0]), pattern: fields[1], example: fields[3], translation: fields[4] };
});
const official = readJson('data/hsk4-5-official-grammar.json');
const sentences = new Set(practice.map((item) => item.example));
for (const item of official.items || []) {
  if (![4, 5].includes(item.level)) continue;
  for (const example of item.examples || []) sentences.add(example);
}

const output = {};
const unresolved = [];
for (const sentence of sentences) {
  const result = sentencePinyin(sentence);
  output[sentence] = result.pinyin;
  if (result.unknown.length) unresolved.push({ sentence, unknown: result.unknown });
}
if (unresolved.length) {
  console.error(JSON.stringify({ unresolvedCount: unresolved.length, unresolved: unresolved.slice(0, 30) }, null, 2));
  process.exitCode = 1;
}
const report = {
  practiceExamples: practice.length,
  officialExamples: [...(official.items || [])].filter((x) => [4, 5].includes(x.level)).reduce((n, x) => n + (x.examples || []).length, 0),
  uniqueSentences: sentences.size,
  generated: Object.keys(output).length,
  unresolved: unresolved.length
};
const write = process.argv.indexOf('--write');
if (write >= 0) {
  const target = process.argv[write + 1];
  if (!target) throw new Error('--write requires an output path');
  fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(output, null, 2) + '\n', 'utf8');
}
const check = process.argv.indexOf('--check');
if (check >= 0) {
  const target = process.argv[check + 1];
  if (!target) throw new Error('--check requires an existing data path');
  const existing = readJson(target);
  if (JSON.stringify(existing) !== JSON.stringify(output)) {
    const differences = Object.keys(output).filter((sentence) => existing[sentence] !== output[sentence] || !Object.prototype.hasOwnProperty.call(existing, sentence));
    console.error(JSON.stringify(differences.slice(0, 20).map((sentence) => ({ sentence, expected: output[sentence], actual: existing[sentence] || null })), null, 2));
    console.error('Grammar pinyin data is stale. Run: node scripts/build-grammar-pinyin.mjs --write data/grammar-pinyin.json');
    process.exitCode = 1;
  } else {
    console.log('Grammar pinyin data matches all source examples.');
  }
}
console.log(JSON.stringify(report, null, 2));
