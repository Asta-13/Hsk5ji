#!/usr/bin/env node
// Full editorial audit for HSK1–6 example pairs.
// Heuristic findings are REVIEW CANDIDATES, not automatic proof of linguistic errors.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const wordsByLevel = readJson('data/hsk-words.json');
const examples = readJson('data/examples.json');
const levels = new Map();
for (let level = 1; level <= 6; level++) {
  const raw = wordsByLevel[String(level)];
  if (typeof raw !== 'string') throw new Error('Missing HSK level ' + level);
  for (const item of raw.split(',')) {
    const word = item.split('|')[0].trim();
    if (!word) continue;
    if (!levels.has(word)) levels.set(word, level);
  }
}

const patterns = [
  ['interest-template', /我对.+(?:很)?感兴趣[。！？!?]?/],
  ['place-template', /这个地方很[\u3400-\u9fff]{1,10}[。！？!?]?/],
  ['thing-template', /这个东西很[\u3400-\u9fff]{1,10}[。！？!?]?/],
  ['generic-place-template', /这个地方(?:很)?[\u3400-\u9fff]{1,10}[。！？!?]?/],
];
const findings = {
  missingExamples: [],
  malformedExamples: [],
  missingHeadword: [],
  missingChinesePunctuation: [],
  chineseCharactersInMongolian: [],
  genericSentenceCandidates: [],
  genericTranslationCandidates: [],
  formulaicTranslationCandidates: [],
  shortSentenceCandidates: [],
  shortTranslationCandidates: [],
  missingMongolianPunctuation: [],
  ChinesePunctuationInMongolian: [],
  duplicateSentenceGroups: [],
  duplicateTranslationGroups: []
};
const sentenceGroups = new Map();
const translationGroups = new Map();
const perLevel = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [String(i + 1), {
  words: 0, examples: 0, missing: 0, malformed: 0, missingHeadword: 0,
  generic: 0, shortCandidates: 0, duplicateMemberships: 0
}]));

for (const [word, level] of levels) {
  const stat = perLevel[String(level)];
  stat.words++;
  const pair = examples[word];
  if (!pair) {
    findings.missingExamples.push({ word, level });
    stat.missing++;
    continue;
  }
  if (!Array.isArray(pair) || pair.length !== 2 ||
      pair.some((value) => typeof value !== 'string' || !value.trim())) {
    findings.malformedExamples.push({ word, level, value: pair });
    stat.malformed++;
    continue;
  }
  stat.examples++;
  const [sentence, translation] = pair.map((value) => value.trim());
  if (!sentence.includes(word)) {
    findings.missingHeadword.push({ word, level, sentence });
    stat.missingHeadword++;
  }
  if (!/[。！？!?]$/.test(sentence)) {
    findings.missingChinesePunctuation.push({ word, level, sentence });
  }
  if (/[\u3400-\u9fff]/.test(translation)) {
    findings.chineseCharactersInMongolian.push({ word, level, translation });
  }
  const matched = patterns.filter(([, regex]) => regex.test(sentence)).map(([name]) => name);
  const barePrefixes = ['我们应该', '我们要', '我们需要', '我们必须', '我们可以', '我们应当', '大家应该'];
  const sentenceWithoutPunctuation = sentence.replace(/[。！？!?]$/, '');
  if (barePrefixes.some((prefix) => sentenceWithoutPunctuation === prefix + word)) matched.push('bare-prefix-template');
  if (matched.length) {
    findings.genericSentenceCandidates.push({ word, level, sentence, patterns: matched });
    stat.generic++;
  }
  if (sentence.length < 9) {
    findings.shortSentenceCandidates.push({ word, level, sentence, characters: sentence.length });
    stat.shortCandidates++;
  }
  if (/^Би .+ талаар их сонирхдог[.!?。]?$|^Энэ газар .+ байна[.!?。]?$/.test(translation)) {
    findings.genericTranslationCandidates.push({ word, level, translation });
  }
  if (/^Бид .{1,32} (?:хэрэгтэй|ёстой)[.!?]?$/.test(translation)) {
    findings.formulaicTranslationCandidates.push({ word, level, translation });
  }
  if (translation.length < 8) findings.shortTranslationCandidates.push({ word, level, translation, characters: translation.length });
  if (!/[.!?]$/.test(translation)) findings.missingMongolianPunctuation.push({ word, level, translation });
  if (/[，。！？；：]/.test(translation)) findings.ChinesePunctuationInMongolian.push({ word, level, translation });
  const normalizedTranslation = translation.replace(/[\s，,。！？!?；;：:、“”"'‘’（）()]/g, '');
  if (!translationGroups.has(normalizedTranslation)) translationGroups.set(normalizedTranslation, []);
  translationGroups.get(normalizedTranslation).push({ word, level, translation });
  const normalized = sentence.replace(/[\s，,。！？!?；;：:、“”"'‘’（）()]/g, '');
  if (!sentenceGroups.has(normalized)) sentenceGroups.set(normalized, []);
  sentenceGroups.get(normalized).push({ word, level, sentence });
}
for (const group of sentenceGroups.values()) {
  if (group.length > 1) {
    findings.duplicateSentenceGroups.push(group);
    for (const item of group) perLevel[String(item.level)].duplicateMemberships++;
  }
}
findings.duplicateSentenceGroups.sort((a, b) => b.length - a.length);
for (const group of translationGroups.values()) if (group.length > 1) findings.duplicateTranslationGroups.push(group);
findings.duplicateTranslationGroups.sort((a, b) => b.length - a.length);

const summary = {
  vocabularyWords: levels.size,
  exampleRecords: Object.keys(examples).length,
  levelSummary: perLevel,
  counts: Object.fromEntries(Object.entries(findings).map(([key, value]) => [key, value.length])),
  duplicateEntriesBeyondFirst: findings.duplicateSentenceGroups.reduce((sum, group) => sum + group.length - 1, 0),
  findings
};
const out = process.argv.indexOf('--write');
if (out >= 0) {
  const target = process.argv[out + 1];
  if (!target) throw new Error('--write requires an output path');
  fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(summary, null, 2) + '\n', 'utf8');
}
console.log(JSON.stringify({
  vocabularyWords: summary.vocabularyWords,
  exampleRecords: summary.exampleRecords,
  levelSummary: summary.levelSummary,
  counts: summary.counts,
  duplicateEntriesBeyondFirst: summary.duplicateEntriesBeyondFirst
}, null, 2));
if (findings.missingExamples.length || findings.malformedExamples.length ||
    findings.missingHeadword.length || findings.missingChinesePunctuation.length ||
    findings.chineseCharactersInMongolian.length) {
  process.exitCode = 1;
}
