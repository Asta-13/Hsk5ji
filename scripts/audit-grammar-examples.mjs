#!/usr/bin/env node
// Editorial QA report for HSK grammar examples. Short examples are review
// candidates, never automatic failures: some patterns naturally use phrases.
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const grammarText = String(readJson('data/grammar.json')).trim();
const grammarLines = grammarText ? grammarText.split(/\r?\n/) : [];
const pinyin = readJson('data/grammar-pinyin.json');
const official = readJson('data/hsk4-5-official-grammar.json');
const records = [];
const errors = [];
grammarLines.forEach((line, index) => {
  const fields = line.split('|');
  if (fields.length !== 5 || fields.some((field) => !field.trim())) {
    errors.push({ source: 'practice', line: index + 1, reason: 'Expected five non-empty fields.' });
    return;
  }
  const [level, pattern, meaning, sentence, translation] = fields;
  if (!pinyin[sentence]) errors.push({ source: 'practice', line: index + 1, pattern, reason: 'Missing pinyin.' });
  if (/[\u3400-\u9fff]/.test(translation)) errors.push({ source: 'practice', line: index + 1, pattern, reason: 'Mongolian translation contains Hanzi.' });
  const hanziCount = Array.from(sentence).filter((char) => /[\u3400-\u9fff]/.test(char)).length;
  const reasons = [];
  if (hanziCount < 10) reasons.push('Short example: manually confirm it is sufficiently contextual for this grammar point.');
  if (!/[。！？!?]$/.test(sentence.trim())) reasons.push('No sentence-final punctuation: check whether this is an intentional phrase or an incomplete example.');
  records.push({ source: 'practice', level: Number(level), pattern, sentence, translation, hanziCount, reasons });
});
const officialRecords = [];
for (const item of official.items || []) {
  if (![4, 5].includes(item.level)) continue;
  for (const sentence of item.examples || []) {
    const reasons = [];
    const hanziCount = Array.from(sentence).filter((char) => /[\u3400-\u9fff]/.test(char)).length;
    if (!pinyin[sentence]) errors.push({ source: 'official', level: item.level, pattern: item.content, reason: 'Missing pinyin.' });
    if (hanziCount < 10) reasons.push('Short official example: manually confirm the context is enough to illustrate the target.');
    if (!/[。！？!?]$/.test(sentence.trim())) reasons.push('No sentence-final punctuation: check whether this is an intentional dialogue line or incomplete example.');
    officialRecords.push({ source: 'official', level: item.level, pattern: item.content, sentence, hanziCount, reasons });
  }
}
const duplicates = new Map();
for (const record of records) {
  const list = duplicates.get(record.sentence) || [];
  list.push({ level: record.level, pattern: record.pattern });
  duplicates.set(record.sentence, list);
}
const duplicateGroups = [...duplicates].filter(([, refs]) => refs.length > 1).map(([sentence, refs]) => ({ sentence, refs }));
const candidates = records.concat(officialRecords).filter((record) => record.reasons.length);
const report = {
  practiceExamples: records.length,
  officialExamples: officialRecords.length,
  pinyinCoverage: Object.keys(pinyin).length,
  structuralErrors: errors.length,
  duplicatePracticeExamples: duplicateGroups.length,
  reviewCandidateCount: candidates.length,
  practiceByLevel: Object.fromEntries([1,2,3,4,5,6].map((level) => [level, {
    count: records.filter((record) => record.level === level).length,
    shortCandidates: records.filter((record) => record.level === level && record.hanziCount < 10).length
  }])),
  duplicateGroups,
  errors,
  reviewCandidates: candidates
};
const write = process.argv.indexOf('--write');
if (write >= 0) {
  const target = process.argv[write + 1];
  if (!target) throw new Error('--write requires an output path');
  fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(report, null, 2) + '\n', 'utf8');
}
console.log(JSON.stringify({
  practiceExamples: report.practiceExamples,
  officialExamples: report.officialExamples,
  pinyinCoverage: report.pinyinCoverage,
  structuralErrors: report.structuralErrors,
  duplicatePracticeExamples: report.duplicatePracticeExamples,
  reviewCandidates: report.reviewCandidateCount
}, null, 2));
if (errors.length) process.exitCode = 1;
