const STORAGE_KEY = 'hsk5ji-airwrite-notes';
export function buildVocabulary({legacy={},translations='',hsk4=[],hsk5={}}={}) {
 const map=new Map(), mn={};
 if(typeof translations==='string') translations.split('|').forEach(e=>{const i=e.indexOf('=');if(i>0)mn[e.slice(0,i)]=e.slice(i+1);});
 const add=(word,pinyin='',level='',translation='')=>{if(!word)return;const k=word.trim();if(!k)return;const old=map.get(k);map.set(k,{word:k,pinyin:pinyin||old?.pinyin||'',level:level||old?.level||'?',translation:translation||old?.translation||mn[k]||''});};
 Object.entries(legacy).forEach(([level,value])=>String(value||'').split(',').forEach(row=>{const [word,pinyin='']=row.split('|');add(word,pinyin,level);}));
 (Array.isArray(hsk4)?hsk4:[]).forEach(x=>add(x.word,x.pinyin,4,x.translation));
 (Array.isArray(hsk5)?hsk5:Array.isArray(hsk5.entries)?hsk5.entries:[]).forEach(x=>add(x.word,x.pinyin,x.level||5,x.mn||x.translation));
 return [...map.values()].sort((a,b)=>b.word.length-a.word.length||a.word.localeCompare(b.word));
}
export function matchSentence(sentence,vocabulary=[]) {
 const text=String(sentence||'').normalize('NFC'),matches=[],unmatched=[],words=vocabulary.slice().sort((a,b)=>b.word.length-a.word.length);let i=0;
 while(i<text.length){const c=text[i];if(/\s|[，。！？、；：,.!?;:'"“”‘’（）()\[\]【】《》]/u.test(c)){i++;continue;}
 const found=words.find(x=>text.startsWith(x.word,i));if(found){matches.push({...found,start:i,end:i+found.word.length});i+=found.word.length;}else{unmatched.push(c);i++;}}
 return {matches,unmatched};
}
export function loadNotes(){try{const value=JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[];}catch{return [];}}
export function storeNote(notes,{target,text}){const t=String(target||'').trim(),v=String(text||'').trim();if(!t||!v)throw new Error('Target and note required');const old=notes.find(n=>n.target===t),updatedAt=new Date().toISOString();if(old)return notes.map(n=>n.id===old.id?{...n,text:v,updatedAt}:n);return [...notes,{id:'note-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),target:t,text:v,updatedAt}];}
export function removeNote(notes,id){return notes.filter(n=>n.id!==id);}
