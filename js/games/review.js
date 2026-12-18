/* HSK mini review for game downtime. Level-specific practice with a persistent missed-word queue. */
(function(){
'use strict';
var root=document.getElementById('gameReview'),W=window.HSKWords;
if(!root||!W)return;
var LEVEL_KEY='hsk-game-review-level',WRONG_KEY='hsk-game-review-wrong',STATS_KEY='hsk-game-review-stats';
var level=0,mode='all',words=[],q=null,locked=false,correct=0,answered=0,streak=0;
try{level=+(localStorage.getItem(LEVEL_KEY)||0)}catch(e){}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch(e){return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){}}
var wrong=read(WRONG_KEY,[]),stats=read(STATS_KEY,{correct:0,answered:0,best:0});
function lvChips(){return '<div class="review-lv" role="group" aria-label="HSK түвшин">'+[0,1,2,3,4,5,6].map(function(n){return '<button type="button" data-lv="'+n+'" class="'+(n===level?'active':'')+'" aria-pressed="'+(n===level)+'">'+(n?'HSK '+n:'Бүгд')+'</button>'}).join('')+'</div>'}
function esc(v){return W.esc(v)}
function pool(){var p=words.filter(function(w){return !level||w.lv===level});if(mode==='wrong'){var keys={};wrong.forEach(function(w){keys[w.h+'|'+w.lv]=1});p=p.filter(function(w){return keys[w.h+'|'+w.lv]})}return p}
function makeQuestion(){
 var p=pool(),base=p;
 if(mode==='wrong'&&!p.length)return null;
 if(base.length<4){base=words.filter(function(w){return !level||w.lv===level})}
 if(base.length<4)base=words;
 if(!base.length)return null;
 var w=W.shuffle(p.length?p:base)[0],others=W.shuffle(base.filter(function(x){return x.h!==w.h})).slice(0,3);
 return {word:w,choices:W.shuffle([w].concat(others))};
}
function draw(){
 q=makeQuestion();locked=false;
 if(!q){root.innerHTML='<section class="review-card"><div class="review-head"><div><span class="review-kicker">⏳ ХҮЛЭЭХ ЗУУРАА ДАВТ</span><h2>Үгийн богино сорил</h2></div></div><div class="review-controls">'+lvChips()+'<div class="review-modes"><button type="button" data-mode="all">Бүх үг</button><button type="button" data-mode="wrong" class="active">Алдсан ('+wrong.length+')</button></div></div><p class="review-empty">'+(mode==='wrong'?'Алдсан үг одоогоор алга. Сайн байна!':'Энэ түвшний үг олдсонгүй.')+'</p><button type="button" data-mode="all">Бүх үгээс давтах →</button></section>';return}
 root.innerHTML='<section class="review-card" aria-label="HSK үг давтах">'+
 '<div class="review-head"><div><span class="review-kicker">⏳ ХҮЛЭЭХ ЗУУРАА ДАВТ</span><h2>Үгийн богино сорил</h2></div><span class="review-stats">✓ '+stats.correct+' <small>· 🔥 '+streak+'</small></span></div>'+
 '<div class="review-controls">'+lvChips()+''+
 '<div class="review-modes"><button type="button" data-mode="all" class="'+(mode==='all'?'active':'')+'">Бүх үг</button><button type="button" data-mode="wrong" class="'+(mode==='wrong'?'active':'')+'">Алдсан ('+wrong.length+')</button></div></div>'+
 '<div class="review-question"><div class="review-hanzi" lang="zh">'+esc(q.word.h)+'</div><div class="review-pinyin">'+esc(q.word.p)+'</div><p>Монгол утгыг сонгоорой</p></div>'+
 '<div class="review-choices">'+q.choices.map(function(c,i){return '<button type="button" data-choice="'+i+'">'+esc(c.m)+'</button>'}).join('')+'</div>'+
 '<div class="review-feedback" aria-live="polite">Нэг үг = нэг алхам урагш ✨</div>'+
 '<div class="review-foot"><span>Нийт '+stats.answered+' хариулт</span><button type="button" class="review-next" data-next disabled>Дараагийн үг <span>→</span></button></div>'+
 '</section>';
}
function answer(i,button){
 if(locked||!q)return;locked=true;answered++;stats.answered++;
 var ok=q.choices[i]===q.word,correctButton=root.querySelector('[data-choice="'+q.choices.indexOf(q.word)+'"]');
 root.querySelectorAll('[data-choice]').forEach(function(b){b.disabled=true});
 if(correctButton)correctButton.classList.add('correct');
 if(ok){correct++;streak++;stats.correct++;stats.best=Math.max(stats.best,streak);var key=q.word.h+'|'+q.word.lv;wrong=wrong.filter(function(w){return w.h+'|'+w.lv!==key});write(WRONG_KEY,wrong)}
 else{streak=0;button.classList.add('incorrect');var key=q.word.h+'|'+q.word.lv;if(!wrong.some(function(w){return w.h+'|'+w.lv===key}))wrong.push({h:q.word.h,p:q.word.p,m:q.word.m,lv:q.word.lv});write(WRONG_KEY,wrong)}
 write(STATS_KEY,stats);
 var fb=root.querySelector('.review-feedback');
 if(fb)fb.innerHTML=ok?'🎉 Зөв! <b>'+esc(q.word.h)+' · '+esc(q.word.p)+'</b> — '+esc(q.word.m):'💡 Зөв хариулт: <b>'+esc(q.word.h)+' · '+esc(q.word.p)+'</b> — '+esc(q.word.m);
 var next=root.querySelector('[data-next]');if(next)next.disabled=false;
 var tally=root.querySelector('.review-stats');if(tally)tally.innerHTML='✓ '+stats.correct+' <small>· 🔥 '+streak+'</small>';
 var foot=root.querySelector('.review-foot span');if(foot)foot.textContent='Нийт '+stats.answered+' хариулт';
 var missed=root.querySelector('[data-mode="wrong"]');if(missed)missed.textContent='Алдсан ('+wrong.length+')';
}
root.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-next')){draw();return}
 if(b.dataset.lv!==undefined){level=+b.dataset.lv;try{localStorage.setItem(LEVEL_KEY,String(level))}catch(x){}draw();return}
 if(b.dataset.mode){mode=b.dataset.mode;draw();return}
 if(b.dataset.choice!==undefined)answer(+b.dataset.choice,b);
});
root.addEventListener('change',function(e){if(e.target.matches('[data-level]')){level=+e.target.value;try{localStorage.setItem(LEVEL_KEY,String(level))}catch(x){}draw()}});
W.load().then(function(list){words=list;draw()}).catch(function(){root.innerHTML='<section class="review-card"><p class="review-empty">Үгийн санг ачаалж чадсангүй. Сүлжээгээ шалгаад дахин оролдоорой.</p><button type="button" data-next>Дахин оролдох</button></section>'});
})();
