import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../data/graded-stories.json',import.meta.url),'utf8'));
const app=readFileSync(new URL('../src/app/09-practice-games.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('graded story lessons have valid levels, reading lines, vocabulary and quiz answers',()=>{
 assert.ok(data.stories.length>=3);
 for(const s of data.stories){
  assert.ok(s.level>=1&&s.level<=6);assert.ok(s.lines.length>=3);assert.ok(s.vocab.length>=3);assert.ok(s.quiz.length>=2);
  for(const line of s.lines)assert.ok(line.z&&line.p&&line.m);
  for(const q of s.quiz){assert.ok(q.o.length>=3);assert.ok(q.a>=0&&q.a<q.o.length);for(const item of [q.q,q.w,...q.o])assert.equal(item.length,4);}
 }
});
test('story reader is wired to audio, vocabulary SRS and comprehension quiz',()=>{
 assert.match(app,/function storyOpen\(/);assert.match(app,/function storyAnswer\(/);
 assert.match(app,/gCorrect\(\{h:v\.h,p:v\.p,m:v\.m\}\)/);assert.match(app,/srsGrade\(v\.h,0\)/);
 assert.match(html,/data-story-open="1"/);assert.match(html,/id="storyView"/);
});
