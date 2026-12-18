import test from 'node:test';
import assert from 'node:assert/strict';
import {buildVocabulary,matchSentence,searchVocabulary,searchPhraseMatches,storeNote,removeNote} from '../js/air-write-search.mjs';
test('merges legacy and official HSK vocabulary with Mongolian meanings',()=>{const v=buildVocabulary({legacy:{1:'我|wǒ,学习|xué xí'},translations:'我=би|学习=суралцах',hsk4:[{word:'安排',pinyin:'ānpái',translation:'төлөвлөх'}],hsk5:{entries:[{word:'熬夜',pinyin:'áo yè',mn:'шөнө орой унтахгүй байх'}]}});assert.equal(v.length,4);assert.equal(v.find(x=>x.word==='我').translation,'би');assert.equal(v.find(x=>x.word==='熬夜').level,5);});
test('segments a full Chinese sentence by longest vocabulary match',()=>{const v=buildVocabulary({legacy:{1:'我|wǒ,今天|jīn tiān,学习|xué xí,中文|zhōng wén'}});const r=matchSentence('我今天学习中文。新词',v);assert.deepEqual(r.matches.map(x=>x.word),['我','今天','学习','中文']);assert.deepEqual(r.unmatched,['新','词']);});
test('updates a saved note and deletes it',()=>{const a=storeNote([],{target:'你好',text:'Сайн уу'}),b=storeNote(a,{target:'你好',text:'Сайн байна уу'});assert.equal(b.length,1);assert.equal(b[0].text,'Сайн байна уу');assert.equal(removeNote(b,b[0].id).length,0);});

test('indexes single Hanzi and multi-character dictionary searches without duplicate results',()=>{
 const v=buildVocabulary({legacy:{1:'我|wǒ,我们|wǒ men,今天|jīn tiān,明天|míng tiān,学习|xué xí,学会|xué huì,人人|rén rén'}});
 assert.deepEqual(searchVocabulary(v,'我').map(x=>x.word),['我','我们']);
 assert.deepEqual(searchVocabulary(v,'学习').map(x=>x.word),['学习']);
 assert.deepEqual(searchVocabulary(v,'人').map(x=>x.word),['人人']);
});
test('sentence matcher uses longest dictionary match and keeps unmatched Hanzi',()=>{
 const v=buildVocabulary({legacy:{1:'我|wǒ,今天|jīn tiān,今|jīn,学习|xué xí,中文|zhōng wén'}});
 const r=matchSentence('我今天学习中文。新词',v);
 assert.deepEqual(r.matches.map(x=>x.word),['我','今天','学习','中文']);
 assert.deepEqual(r.unmatched,['新','词']);
});

test('search index supports exact, prefix and internal multi-Hanzi matches',()=>{
 const v=buildVocabulary({legacy:{1:'学习|xué xí,学会|xué huì,中文|zhōng wén,中文课|zhōng wén kè,汉字|hàn zì'}});
 assert.equal(searchVocabulary(v,'中文')[0].word,'中文');
 assert.equal(searchVocabulary(v,'中文课')[0].word,'中文课');
 assert.ok(searchVocabulary(v,'文字').length===0);
});

test('finds multi-character words inside a longer Chinese sentence and ranks longer phrases first',()=>{
 const v=buildVocabulary({legacy:{1:'我|wǒ,今天|jīn tiān,今天早上|jīn tiān zǎo shang,想|xiǎng,学习|xué xí,中文|zhōng wén,中文课|zhōng wén kè'}});
 const r=searchPhraseMatches(v,'我今天早上想学习中文课。');
 assert.deepEqual(r.map(x=>x.word),['今天早上','今天','学习','中文课','中文']);
});
test('phrase search ignores Chinese punctuation and whitespace',()=>{
 const v=buildVocabulary({legacy:{1:'今天|jīn tiān,学习|xué xí'}});
 assert.deepEqual(searchPhraseMatches(v,'我 今天，学习！').map(x=>x.word),['今天','学习']);
});

test('phrase search reports distinct long phrases and counts repeated occurrences',()=>{
 const v=buildVocabulary({legacy:{1:'今天|jīn tiān,今天早上|jīn tiān zǎo shang,学习|xué xí,中文课|zhōng wén kè'}});
 const r=searchPhraseMatches(v,'今天早上学习中文课，今天早上');
 assert.deepEqual(r.map(x=>x.word),['今天早上','今天','学习','中文课']);
 assert.equal(r.find(x=>x.word==='今天早上').occurrences,2);
});
