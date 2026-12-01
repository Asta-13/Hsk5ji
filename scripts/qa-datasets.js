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
  for(const entry of entries){if(!entry.includes('|'))throw new Error('Malformed vocabulary entry in HSK '+level+': '+entry)}
}
const translations=JSON.parse(read('data/grammar-translations.json'));
if(!translations||typeof translations!=='object'||Array.isArray(translations))throw new Error('grammar translations must be an object');
const mongolianText=JSON.parse(read('data/hsk-mongolian.json'));
const mongolian=mongolianText.split(/\r?\n/).filter(Boolean);
for(const [i,line] of mongolian.entries())if(!line.includes('='))throw new Error('hsk-mongolian line '+(i+1)+' lacks = delimiter');
console.log('Dataset structural QA passed: '+grammarCount+' grammar rows, '+grammarDuplicates+' duplicate grammar keys, '+Object.keys(words).length+' HSK levels, '+Object.keys(translations).length+' grammar translations, '+mongolian.length+' Mongolian dictionary rows.');
