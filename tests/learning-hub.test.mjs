import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');
const ko = createRequire(import.meta.url)('../js/korean.js');

test('every local HTML link, script and image resolves in a project subdirectory', () => {
  for (const page of readdirSync(root).filter(p=>p.endsWith('.html'))) {
    for (const [,value] of read(page).matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
      if (/^(?:[a-z]+:|\/\/|#)/i.test(value)) continue;
      const url = new URL(value,root);
      assert.ok(existsSync(url),page + ' → ' + value);
    }
  }
});

test('offline shell is unique, complete and includes both landscapes and every menu destination', () => {
  const core = [...read('sw.js').match(/CORE=\[([\s\S]+?)\]/)[1].matchAll(/'\.\/([^']*)'/g)].map(m=>m[1]);
  assert.equal(new Set(core).size,core.length);
  for (const file of core) assert.ok(existsSync(new URL(file,root)),file);
  for(const page of readdirSync(root).filter(p=>p.endsWith('.html'))){
    assert.ok(core.includes(page),page);
    for(const [,file] of read(page).matchAll(/\b(?:src|href)=["']([^"']+\.(?:js|css))(?:\?[^"']*)?["']/gi)){
      if(!/^(?:[a-z]+:|\/\/)/i.test(file))assert.ok(core.includes(file.replace(/^\.\//,'')),page+' → '+file);
    }
  }
  const window = {};
  vm.runInNewContext(read('js/pages.js'),{window});
  const links = window.PAGES.flatMap(g=>g[1].map(p=>p[0]));
  assert.equal(new Set(links).size, links.length);
  for (const path of ['css/start.css','css/river.svg','css/seoul.svg',...links]) {
    const [file,hash] = path.split('#');
    assert.ok(core.includes(file),file);
    if (file==='korean.html' && hash) assert.ok(read('js/korean.js').split('var VIEWS={')[1].split('};')[0].includes(hash+':'),path);
  }
});

test('TOPIK routes keep distinct view, level, or query and reject a broken level', () => {
  for (const view of ['topik','words','play','cards','exam','match']) {
    for (let level=1;level<=6;level++) {
      assert.deepEqual(ko.levelRoute(view+'-'+level),{view:view==='topik'?'path':view,level});
    }
    for (const suffix of ['0','7','2x','31']) assert.equal(ko.levelRoute(view+'-'+suffix),null);
  }
  assert.equal(ko.levelRoute('topik').level,1);
  assert.equal(ko.levelRoute('lookup/'+encodeURIComponent('학교')).query,'학교');
  assert.equal(ko.levelRoute('lookup/%ED').query,'');
});

test('a matching round has six different Korean faces and six different meanings at every level', () => {
  const counts = JSON.parse(read('data/kobank/index.json')).counts;
  for (let lv=1;lv<=6;lv++) {
    const rows = JSON.parse(read('data/kobank/'+lv+'.json'));
    assert.equal(rows.length,counts[lv-1]);
    const data = rows.map(r=>[r[0],r[4],r[6]]);
    assert.ok(data.every(r=>r[0] && r[1]));
    const pool = ko.distinct(data,[0,1]);
    assert.ok(pool.length>=6);
    for (const col of [0,1]) assert.equal(new Set(pool.map(w=>w[col])).size,pool.length);
    for (const word of [data[0],data.at(-1),data.find(w=>!w[2])].filter(Boolean)) {
      const answers = ko.practiceOptions(data, word);
      assert.equal(answers.length,4);
      assert.ok(answers.includes(word));
      for (const col of [0,1]) assert.equal(new Set(answers.map(w=>w[col])).size,4);
    }
  }
  const words = [['눈','нүд'],['눈','цас'],['시선','нүд'],['말','үг']];
  assert.deepEqual(ko.distinct(words,[0,1]),[words[0],words[3]]);
  assert.equal(words.length,4,'preserve dictionary rows');
});

test('the fastest match time and highest quiz score survive merging in either order', () => {
  const a={best:{match6:18,mean6:80}}, b={best:{match6:22,mean6:100}};
  for (const result of [ko.merge(a,b),ko.merge(b,a)]) assert.deepEqual(result.best,{match6:18,mean6:100});
});

test('game filters cover every playable card with a unique local destination', () => {
  const html=read('games.html');
  const filters = [...html.matchAll(/data-filter="([^"]+)"/g)].map(m=>m[1]);
  const cards = [...html.matchAll(/data-game-card data-category="([^"]+)" href="([^"]+)"/g)];
  assert.equal(new Set(cards.map(m=>m[2])).size,cards.length);
  assert.equal(cards.filter(m=>m[2].startsWith('korean.html#')).length,2);
  assert.equal(cards.length,12);
  for (const [,category,href] of cards) {
    assert.ok(filters.includes(category),category);
    assert.ok(existsSync(new URL(href,root)),href);
  }
});

test('adding a word from two open views queues one review and storage failures never show success', () => {
  const map=new Map(), window={};
  const localStorage={getItem:key=>map.get(key),setItem:(key,v)=>map.set(key,v)};
  const document={createElement:()=>({addEventListener(name,cb){this[name]=cb;}})};
  vm.runInNewContext(read('js/words.js'),{window,document,localStorage});
  const a=window.HSK.addCard('好'),b=window.HSK.addCard('好');
  a.click(); b.click();
  assert.equal(JSON.parse(map.get('hsk5ji_widget_q')).length,1);
  assert.ok(a.disabled && b.disabled);
  localStorage.setItem=()=>{throw Error('full')};
  const c=window.HSK.addCard('再见');
  c.click();
  assert.equal(c.disabled,false);
  assert.match(c.textContent,/Дахин/);
});

test('Mandarin rounds separate duplicate meanings and pinyin at every HSK level',async()=>{
  const window={};
  let level=1;
  const fetch=async path=>({ok:true,json:async()=>JSON.parse(read(path))});
  vm.runInNewContext(read('js/games/words.js'),{window,fetch,localStorage:{getItem:()=>level}});
  const api=window.HSKWords, words=await api.load();
  const same=[{m:' Хүн '},{m:'хүн'},{m:'үг'},{m:''}];
  assert.equal(api.sampleDistinct(same,4,'m').length,2);
  assert.equal(same.length,4);
  for(;level<=6;level++){
    const pool=words.filter(w=>w.lv===level);
    for(const [field,size] of [['m',6],['p',4]]){
      const group=api.sampleDistinct(pool,size,field);
      assert.equal(new Set(group.map(w=>w[field])).size,size);
    }
    const {word,choices}=api.question();
    assert.equal(choices.filter(w=>w===word).length,1);
    assert.equal(new Set(choices.map(w=>w.m)).size,4);
    assert.ok(choices.every(w=>w.lv===level));
  }
});

// Drive the arcade through the same delegated clicks as the page. A controlled
// clock lets tests leave a round between flipping cards and seeing the result.
async function arcade(){
  const map=new Map(), timers=[], window={};
  const localStorage={getItem:key=>map.get(key),setItem:(key,v)=>map.set(key,v)};
  const root={
    addEventListener(event,handler){this[event]=handler},
    querySelector(){return this},
    querySelectorAll(){return []},
    appendChild(node){this.next=node.onclick}
  };
  const document={getElementById:()=>root,addEventListener(){},createElement:()=>({})};
  const context=vm.createContext({window,document,localStorage,setTimeout:fn=>timers.push(fn)});
  vm.runInContext(read('js/games/words.js'),context);
  const words=Array.from({length:8},(_,i)=>({h:'字'+i,p:'zì '+i,m:'үсэг '+i,lv:1}));
  window.HSKWords.load=async()=>words;
  window.HSKWords.shuffle=items=>items.slice();
  vm.runInContext(read('js/games/mini-games.js'),context);
  await Promise.resolve();
  function click(dataset){
    const button={dataset,hasAttribute:key=>key in dataset};
    root.click({target:{closest:()=>button}});
  }
  const stats=()=>JSON.parse(map.get('hsk-mini-arcade-stats'));
  return {root,click,stats,tick:()=>timers.shift()()};
}

test('mini arcade unlocks each listening round and awards a solved puzzle just once',async()=>{
  const {root,click,stats}=await arcade();
  click({start:'listen'});
  click({listen:0});
  root.next();
  click({listen:0});
  click({'data-home':true});
  assert.ok(stats().xp>24);
  const before=stats().xp;
  click({start:'puzzle'});
  click({piece:0});click({piece:1});
  click({'data-check-puzzle':true});
  click({'data-check-puzzle':true});
  click({'data-home':true});
  assert.equal(stats().xp-before,15);
  assert.deepEqual(stats().games,{listen:1,puzzle:1});
});

test('a mismatch does not advance pair count and a pending turn cannot reopen the board',async()=>{
  const {root,click,tick}=await arcade();
  click({start:'match'});
  click({pair:0});click({pair:1});
  tick();
  assert.match(root.innerHTML,/0 \/ 6/);
  click({pair:0});click({pair:6});
  tick();
  assert.match(root.innerHTML,/1 \/ 6/);
  click({pair:1});click({pair:2});
  click({'data-home':true});
  const home=root.innerHTML;
  tick();
  assert.equal(root.innerHTML,home);
  assert.match(home,/miniLevel/);
});
