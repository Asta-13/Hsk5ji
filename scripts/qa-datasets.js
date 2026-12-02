#!/usr/bin/env node
// Lightweight structural checks for the HSK learning datasets (no dependencies).
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
function read(p){return fs.readFileSync(path.join(root,p),'utf8')}
const grammarText = JSON.parse(read('data/grammar.json'));
const grammar = grammarText.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);
let grammarCount=0, grammarDuplicates=0; const grammarKeys=new Set();
for (const [i,line] of grammar.entries()){
  const fields=line.split('|');
  if(fields.length!==5 || !/^\d+$/.test(fields[0]) || +fields[0]<1 || +fields[0]>6 || fields.slice(1).some(x=>!x.trim())){
    throw new Error('grammar.json line '+(i+1)+' malformed: expected level|title|explanation|example|translation');
  }
  const key=fields[0]+'|'+fields[1].trim();
  if(grammarKeys.has(key))grammarDuplicates++;
  grammarKeys.add(key);grammarCount++;
}
const words=JSON.parse(read('data/hsk-words.json'));
for(let level=1;level<=6;level++){
  if(typeof words[level]!=='string'||!words[level].trim())throw new Error('hsk-words.json missing level '+level);
  const entries=words[level].split(',').filter(Boolean);
  if(entries.length<50)throw new Error('Unexpectedly small vocabulary set for HSK '+level);
  const seenWords=new Set();
  for(const entry of entries){
    const parts=entry.split('|');
    if(parts.length!==2 || parts.some(x=>!x.trim()))throw new Error('Malformed vocabulary entry in HSK '+level+': '+entry);
    const word=parts[0].trim();
    if(seenWords.has(word))throw new Error('Duplicate vocabulary word in HSK '+level+': '+word);
    seenWords.add(word);
  }
}
const translations=JSON.parse(read('data/grammar-translations.json'));
if(!translations||typeof translations!=='object'||Array.isArray(translations))throw new Error('grammar translations must be an object');
for(const [key,value] of Object.entries(translations)){
  if(!value||typeof value!=='object'||!Array.isArray(value.m)||!Array.isArray(value.t)||value.m.length!==3||value.t.length!==3){
    throw new Error('Malformed grammar translation record: '+key+' (expected m/t arrays of 3)');
  }
}
const mongolianText=JSON.parse(read('data/hsk-mongolian.json'));
const mongolian=mongolianText.split('|').map(x=>x.trim()).filter(Boolean);
const dictionaryKeys=new Set();
for(const [i,entry] of mongolian.entries()){
  const parts=entry.split('=');
  if(parts.length!==2||!parts[0].trim()||!parts[1].trim())throw new Error('Malformed hsk-mongolian entry '+(i+1)+': '+entry);
  if(dictionaryKeys.has(parts[0].trim()))throw new Error('Duplicate Mongolian dictionary key at entry '+(i+1)+': '+parts[0].trim());
  dictionaryKeys.add(parts[0].trim());
}
const examples=JSON.parse(read('data/examples.json'));
if(!examples||typeof examples!=='object'||Array.isArray(examples))throw new Error('examples.json must be an object');
for(const [word,pair] of Object.entries(examples)){
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||!x.trim()))throw new Error('Malformed example for '+word);
}
console.log('Dataset structural QA passed: '+grammarCount+' grammar rows, '+grammarDuplicates+' duplicate grammar keys, '+Object.keys(words).length+' HSK levels, '+Object.keys(translations).length+' grammar translations, '+mongolian.length+' Mongolian dictionary rows, '+Object.keys(examples).length+' examples.');
