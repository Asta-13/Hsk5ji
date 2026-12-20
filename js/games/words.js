/* HSK үгийн жижиг асуулт: тоглоом бүрт дахин ашиглана. */
(function(){
'use strict';
var words=[],loading=null;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function json(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json()})}
function parse(raw,mn){var dict={},seen={},out=[];String(mn||'').split('|').forEach(function(p){var i=p.indexOf('=');if(i>0)dict[p.slice(0,i)]=p.slice(i+1)});
  Object.keys(raw||{}).forEach(function(l){String(raw[l]).split(',').forEach(function(p){var x=p.split('|'),h=(x[0]||'').trim(),py=(x[1]||'').trim();
    if(h&&py&&dict[h]&&!seen[h]){seen[h]=1;out.push({h:h,p:py,m:dict[h],lv:+l})}})});return out}
function load(){if(!loading)loading=Promise.all([json('data/hsk-words.json'),json('data/hsk-mongolian.json')]).then(function(r){words=parse(r[0],r[1]);return words}).catch(function(e){loading=null;throw e});return loading}
function level(){try{return +localStorage.getItem('hsk-play-level')||0}catch(e){return 0}}
function question(){var lv=level(),pool=words.filter(function(w){return !lv||w.lv===lv});if(pool.length<4)pool=words;
  var w=shuffle(pool)[0],others=shuffle(pool.filter(function(x){return x.m!==w.m})).slice(0,3);
  return {word:w,choices:shuffle([w].concat(others))}}
/* el дотор асуулт гаргана. onAnswer(зөв эсэх, үг). Дараагийн асуулт өөрөө гарна. */
function quiz(el,onAnswer,title){
  var q=null,locked=false,done=0;
  function draw(){q=question();locked=false;
    el.innerHTML='<div class="wq"><div class="wq-top"><span>'+esc(title||'Үг давтах')+' · '+done+' зөв</span></div><div class="review-lv wq-lv" role="group" aria-label="HSK түвшин">'+[0,1,2,3,4,5,6].map(function(n){return '<button type="button" data-lv="'+n+'" class="'+(n===level()?'active':'')+'" aria-pressed="'+(n===level())+'">'+(n?'HSK '+n:'Бүгд')+'</button>'}).join('')+'</div>'+
      '<div class="wq-h" lang="zh">'+esc(q.word.h)+'</div><div class="wq-p">'+esc(q.word.p)+'</div><div class="wq-o">'+q.choices.map(function(c,i){return '<button type="button" data-i="'+i+'">'+esc(c.m)+'</button>'}).join('')+'</div></div>'}
  el.onclick=function(e){var lv=e.target.closest('button[data-lv]');if(lv){try{localStorage.setItem('hsk-play-level',lv.dataset.lv)}catch(x){}draw();return}
    var b=e.target.closest('button[data-i]');if(!b||locked)return;locked=true;
    var ok=q.choices[+b.dataset.i]===q.word;if(ok)done++;
    el.querySelectorAll('button[data-i]').forEach(function(x){if(q.choices[+x.dataset.i]===q.word)x.className='ok'});if(!ok)b.className='no';
    if(onAnswer)onAnswer(ok,q.word);setTimeout(draw,ok?700:1800)};
  return load().then(draw).catch(function(){el.textContent='Үгийн сан ачаалагдсангүй.'});
}
window.HSKWords={load:load,parse:parse,question:question,quiz:quiz,shuffle:shuffle,esc:esc};
})();
