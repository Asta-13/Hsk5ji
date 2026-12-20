/* Мерж амьтад: ижил хоёр амьтныг нийлүүлэхийн тулд HSK асуултад хариулна. */
(function(){
'use strict';
var root=document.getElementById('merge'),W=window.HSKWords;if(!root)return;
var CHAIN=[['蛋','dàn','Өндөг','🥚'],['鸡','jī','Тахиа','🐔'],['狗','gǒu','Нохой','🐶'],['羊','yáng','Хонь','🐑'],['牛','niú','Үхэр','🐮'],['马','mǎ','Морь','🐴'],['虎','hǔ','Бар','🐯'],['龙','lóng','Луу','🐲']];
var SIZE=16,KEY='hsk-word-merge-v1',esc=W.esc,s,selected=-1,pair=null,q=null,msg='';
function fresh(best){return {board:Array(SIZE).fill(0),score:0,energy:10,best:best||0}}
try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!s||!Array.isArray(s.board)||s.board.length!==SIZE)s=fresh();
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function empty(){return s.board.map(function(v,i){return v?-1:i}).filter(function(i){return i>=0})}
function canMerge(){var c={};return s.board.some(function(v){if(!v||v>=CHAIN.length)return false;c[v]=(c[v]||0)+1;return c[v]>1})}
function spawn(){var free=empty();if(!free.length||s.energy<1)return false;s.board[free[Math.floor(Math.random()*free.length)]]=1;s.energy--;return true}
function render(){
  var over=!canMerge()&&(!empty().length||s.energy<1);
  root.innerHTML='<div class="g-row"><b>Оноо '+s.score+'</b><span>⚡ '+s.energy+'</span><span>🏆 '+s.best+'</span></div><div class="mg">'+s.board.map(function(v,i){var c=CHAIN[v-1];return '<button type="button" data-c="'+i+'" class="'+(i===selected?'sel':'')+'" aria-pressed="'+(i===selected)+'" aria-label="'+(c?c[0]+' '+c[1]+' · түвшин '+v:'Хоосон нүд '+(i+1))+'">'+(c?'<i>'+c[3]+'</i><b lang="zh">'+c[0]+'</b><small>'+c[1]+'</small>':'')+'</button>'}).join('')+'</div>'+
    '<p class="g-status" aria-live="polite">'+esc(msg||(over?'Тоглоом дууслаа.':'Ижил хоёр амьтныг дараад нийлүүл.'))+'</p>'+
    (q?'<div class="wq"><div class="wq-h" lang="zh">'+esc(q.word.h)+'</div><div class="wq-p">'+esc(q.word.p)+'</div><div class="wq-o">'+q.choices.map(function(c,i){return '<button type="button" data-a="'+i+'">'+esc(c.m)+'</button>'}).join('')+'</div></div>':'')+
    '<div class="g-row"><button data-add '+(!empty().length||s.energy<1?'disabled':'')+'>＋ Өндөг нэмэх (⚡1)</button><button data-new>Шинээр</button></div>'+
    '<p class="g-msg">'+CHAIN.map(function(c){return c[3]+' '+c[0]+' '+c[2]}).join(' → ')+'</p>'}
root.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;msg='';
  if(b.hasAttribute('data-add'))spawn();
  else if(b.hasAttribute('data-new')){s=fresh(s.best);selected=-1;q=null;for(var k=0;k<4;k++)spawn();s.energy=10}
  else if(b.dataset.a!==undefined&&q){
    var ok=q.choices[+b.dataset.a]===q.word,word=q.word;q=null;
    if(ok){var lv=s.board[pair[1]]+1;s.board[pair[1]]=lv;s.board[pair[0]]=0;s.score+=lv*10;s.best=Math.max(s.best,s.score);s.energy+=2;var c=CHAIN[lv-1];msg='Зөв! '+c[3]+' '+c[0]+' '+c[1]+' — '+c[2]+(lv===CHAIN.length?' · Луу боллоо!':'')}
    else{s.energy=Math.max(0,s.energy-1);msg='Буруу. '+word.h+' = '+word.m+' (⚡−1)'}}
  else if(b.dataset.c!==undefined&&!q){
    var i=+b.dataset.c,v=s.board[i];
    if(selected>=0&&selected!==i&&v&&v===s.board[selected]&&v<CHAIN.length){pair=[selected,i];selected=-1;q=W.question()}
    else selected=v?i:-1}
  save();render()});
W.load().then(function(){if(!s.board.some(Boolean)){for(var k=0;k<4;k++)spawn();s.energy=10}render()}).catch(function(){root.textContent='Үгийн сан ачаалагдсангүй.'});
})();
