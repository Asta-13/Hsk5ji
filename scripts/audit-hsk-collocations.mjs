#!/usr/bin/env node
// Collocation/context audit for HSK1–6 example pairs.
// This is a REVIEW QUEUE, not an automatic linguistic quality verdict.
// A one-character headword is not itself a defect: the audit looks for
// meaningful multi-character HSK vocabulary in the surrounding context.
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
    if (word && !levels.has(word)) levels.set(word, level);
  }
}
const compounds = [...levels.keys()]
  .filter((word) => Array.from(word).length >= 2)
  .sort((a, b) => Array.from(b).length - Array.from(a).length || a.localeCompare(b, 'zh-CN'));

function findContextWords(sentence, headword) {
  // Greedy longest-first, non-overlapping matching avoids counting nested
  // items such as 学校 and 学校里 as two separate context words.
  const found = [];
  const occupied = new Set();
  for (const word of compounds) {
    if (word === headword || !sentence.includes(word)) continue;
    let from = 0;
    while ((from = sentence.indexOf(word, from)) !== -1) {
      const positions = Array.from({ length: word.length }, (_, i) => from + i);
      if (positions.every((position) => !occupied.has(position))) {
        positions.forEach((position) => occupied.add(position));
        found.push(word);
        break;
      }
      from += 1;
    }
  }
  return found;
}

const byLevel = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [String(i + 1), {
  words: 0, examples: 0, noContextCompound: 0, oneContextCompound: 0,
  twoOrMoreContextCompounds: 0, shortSentenceCandidates: 0
}]));
const reviewCandidates = [];
const missing = [];
const malformed = [];
for (const [word, level] of levels) {
  const stat = byLevel[String(level)];
  stat.words++;
  const pair = examples[word];
  if (!pair) { missing.push({ word, level }); continue; }
  if (!Array.isArray(pair) || pair.length !== 2 || pair.some((x) => typeof x !== 'string' || !x.trim())) {
    malformed.push({ word, level });
    continue;
  }
  stat.examples++;
  const [sentence, translation] = pair.map((x) => x.trim());
  const contextWords = findContextWords(sentence, word);
  const count = contextWords.length;
  if (count === 0) stat.noContextCompound++;
  else if (count === 1) stat.oneContextCompound++;
  else stat.twoOrMoreContextCompounds++;
  const hanziLength = Array.from(sentence).filter((ch) => /[\u3400-\u9fff]/.test(ch)).length;
  if (hanziLength < 10) stat.shortSentenceCandidates++;
  if (count < 2) {
    reviewCandidates.push({
      word, level, sentence, translation, contextCompoundCount: count,
      matchedContextWords: contextWords, hanziLength,
      reviewReason: count === 0
        ? 'No other multi-character HSK vocabulary matched; manually check context and collocations.'
        : 'Only one other multi-character HSK vocabulary item matched; manually check lexical richness and naturalness.'
    });
  }
}
reviewCandidates.sort((a, b) => a.level - b.level || a.contextCompoundCount - b.contextCompoundCount || a.word.localeCompare(b.word, 'zh-CN'));
const summary = {
  vocabularyWords: levels.size,
  exampleRecords: Object.keys(examples).length,
  matchingMethod: 'Longest-first, non-overlapping matches against multi-character HSK1–6 vocabulary; target headword excluded.',
  interpretation: 'Heuristic review candidates only. Matching counts do not prove naturalness, semantic coherence, or translation quality. Human editorial review is required.',
  levelSummary: byLevel,
  counts: {
    missingExamples: missing.length,
    malformedExamples: malformed.length,
    reviewCandidates: reviewCandidates.length,
    noContextCompound: Object.values(byLevel).reduce((n, x) => n + x.noContextCompound, 0),
    oneContextCompound: Object.values(byLevel).reduce((n, x) => n + x.oneContextCompound, 0),
    twoOrMoreContextCompounds: Object.values(byLevel).reduce((n, x) => n + x.twoOrMoreContextCompounds, 0)
  },
  missing,
  malformed,
  reviewCandidates
};
const writeIndex = process.argv.indexOf('--write');
if (writeIndex >= 0) {
  const target = process.argv[writeIndex + 1];
  if (!target) throw new Error('--write requires an output path');
  fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(summary, null, 2) + '\\n', 'utf8');
}
console.log(JSON.stringify({
  vocabularyWords: summary.vocabularyWords,
  exampleRecords: summary.exampleRecords,
  levelSummary: summary.levelSummary,
  counts: summary.counts
}, null, 2));
if (missing.length || malformed.length) process.exitCode = 1;
