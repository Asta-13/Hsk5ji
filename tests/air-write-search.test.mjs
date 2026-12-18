import test from 'node:test';
import assert from 'node:assert/strict';
import {buildVocabulary,matchSentence,storeNote,removeNote} from '../js/air-write-search.mjs';
test('merges legacy and official HSK vocabulary with Mongolian meanings',()=>{const v=buildVocabulary({legacy:{1:'我|wǒ,学习|xué xí'},translations:'我=би|学习=суралцах',hsk4:[{word:'安排',pinyin:'ānpái',translation:'төлөвлөх'}],hsk5:{entries:[{word:'熬夜',pinyin:'áo yè',mn:'шөнө орой унтахгүй байх'}]}});assert.equal(v.length,4);assert.equal(v.find(x=>x.word==='我').translation,'би');assert.equal(v.find(x=>x.word==='熬夜').level,5);});
test('segments a full Chinese sentence by longest vocabulary match',()=>{const v=buildVocabulary({legacy:{1:'我|wǒ,今天|jīn tiān,学习|xué xí,中文|zhōng wén'}});const r=matchSentence('我今天学习中文。新词',v);assert.deepEqual(r.matches.map(x=>x.word),['我','今天','学习','中文']);assert.deepEqual(r.unmatched,['新','词']);});
test('updates a saved note and deletes it',()=>{const a=storeNote([],{target:'你好',text:'Сайн уу'}),b=storeNote(a,{target:'你好',text:'Сайн байна уу'});assert.equal(b.length,1);assert.equal(b[0].text,'Сайн байна уу');assert.equal(removeNote(b,b[0].id).length,0);});
