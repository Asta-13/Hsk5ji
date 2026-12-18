const STORAGE_KEY = 'hsk5ji-airwrite-notes';
const indexes = new WeakMap();

export function buildVocabulary({legacy={},translations='',hsk4=[],hsk5={}}={}) {
 const map=new Map(), mn={};
 if(typeof translations==='string') translations.split('|').forEach(e=>{const i=e.indexOf('=');if(i>0)mn[e.slice(0,i)]=e.slice(i+1);});
 const add=(word,pinyin='',level='',translation='')=>{if(!word)return;const k=word.trim();if(!k)return;const old=map.get(k);map.set(k,{word:k,pinyin:pinyin||old?.pinyin||'',level:level||old?.level||'?',translation:translation||old?.translation||mn[k]||''});};
 Object.entries(legacy).forEach(([level,value])=>String(value||'').split(',').forEach(row=>{const [word,pinyin='']=row.split('|');add(word,pinyin,level);}));
 (Array.isArray(hsk4)?hsk4:[]).forEach(x=>add(x.word,x.pinyin,4,x.translation));
 (Array.isArray(hsk5)?hsk5:Array.isArray(hsk5.entries)?hsk5.entries:[]).forEach(x=>add(x.word,x.pinyin,x.level||5,x.mn||x.translation));
 return [...map.values()].sort((a,b)=>b.word.length-a.word.length||a.word.localeCompare(b.word));
}

function getIndex(vocabulary) {
 if(indexes.has(vocabulary)) return indexes.get(vocabulary);
 const root={next:new Map(),value:null}, byCharacter=new Map(), byBigram=new Map(), exact=new Map();
 for(const item of vocabulary) {
  exact.set(item.word,item);
  const seen=new Set(item.word);
  for(const character of seen) {
   if(!byCharacter.has(character)) byCharacter.set(character,[]);
   byCharacter.get(character).push(item);
  }
  const seenPairs=new Set();
  for(let i=0;i<item.word.length-1;i++) seenPairs.add(item.word.slice(i,i+2));
  for(const pair of seenPairs) {
   if(!byBigram.has(pair)) byBigram.set(pair,[]);
   byBigram.get(pair).push(item);
  }
  let node=root;
  for(const character of item.word) {
   if(!node.next.has(character)) node.next.set(character,{next:new Map(),value:null});
   node=node.next.get(character);
  }
  node.value=item;
 }
 const index={root,byCharacter,byBigram,exact};
 indexes.set(vocabulary,index);
 return index;
}

export function searchVocabulary(vocabulary=[],query='',limit=80) {
 const q=String(query||'').normalize('NFC').trim();
 if(!q||!Array.isArray(vocabulary)||!vocabulary.length) return [];
 const {byCharacter,byBigram,exact}=getIndex(vocabulary);
 const exactItem=exact.get(q);
 let candidates;
 if(Array.from(q).length===1) candidates=byCharacter.get(q)||[];
 else if(q.length>=2) candidates=(byBigram.get(q.slice(0,2))||[]).filter(item=>item.word.includes(q));
 else candidates=vocabulary.filter(item=>item.word.includes(q));
 const ranked=candidates.slice().sort((a,b)=>{
  const aExact=a.word===q?0:a.word.startsWith(q)?1:2;
  const bExact=b.word===q?0:b.word.startsWith(q)?1:2;
  return aExact-bExact||b.word.length-a.word.length||a.word.localeCompare(b.word);
 });
 if(exactItem&&!ranked.includes(exactItem)) ranked.unshift(exactItem);
 return ranked.slice(0,Math.max(0,limit));
}


function normalizePhraseQuery(value) {
 return String(value||'').normalize('NFC').replace(/[\s，。！？、；：,.!?;:'"“”‘’（）()\[\]【】《》]/gu,'');
}
export function searchPhraseMatches(vocabulary=[],phrase='',limit=32) {
 const query=normalizePhraseQuery(phrase);
 if(Array.from(query).length<2||!Array.isArray(vocabulary)||!vocabulary.length)return [];
 const found=[];
 for(const item of vocabulary) {
  const word=String(item?.word||'').normalize('NFC');
  if(Array.from(word).length<2)continue;
  // Keep the best occurrence for each dictionary entry, but count repeats.
  // This prevents repeated words from crowding the result list while still
  // surfacing every distinct long phrase contained in the user's query.
  let start=query.indexOf(word), first=start, occurrences=0;
  while(start>=0) { occurrences++; start=query.indexOf(word,start+1); }
  if(first>=0)found.push({...item,start:first,end:first+word.length,occurrences});
 }
 // Prefer useful longer expressions, then earlier occurrences. Stable lexical
 // ordering makes the same query produce the same results on every device.
 found.sort((a,b)=>a.start-b.start||(b.end-b.start)-(a.end-a.start)||a.word.localeCompare(b.word));
 return found.slice(0,Math.max(0,limit));
}

export function matchSentence(sentence,vocabulary=[]) {
 const text=String(sentence||'').normalize('NFC'),matches=[],unmatched=[],{root}=getIndex(vocabulary);let i=0;
 while(i<text.length) {
  const c=text[i];
  if(/\s|[，。！？、；：,.!?;:'"“”‘’（）()\[\]【】《》]/u.test(c)){i++;continue;}
  let node=root,j=i,best=null,bestEnd=i;
  while(j<text.length&&(node=node.next.get(text[j]))) {j++;if(node.value){best=node.value;bestEnd=j;}}
  if(best){matches.push({...best,start:i,end:bestEnd});i=bestEnd;}
  else{unmatched.push(c);i++;}
 }
 return {matches,unmatched};
}

export function loadNotes(){try{const value=JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[];}catch{return [];}}
export function storeNote(notes,{target,text}){const t=String(target||'').trim(),v=String(text||'').trim();if(!t||!v)throw new Error('Target and note required');const old=notes.find(n=>n.target===t),updatedAt=new Date().toISOString();if(old)return notes.map(n=>n.id===old.id?{...n,text:v,updatedAt}:n);return [...notes,{id:'note-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),target:t,text:v,updatedAt}];}
export function removeNote(notes,id){return notes.filter(n=>n.id!==id);}
