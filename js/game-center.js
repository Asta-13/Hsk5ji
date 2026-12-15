(function(){
'use strict';
var el=document.getElementById('gameCenter');if(!el)return;
var W=[],G=[],S={mode:'',deck:[],i:0,score:0,streak:0,found:0,selected:[],timer:null,sec:0,correctWords:[],sessionId:'',rewarded:false};
var KEY='hsk-game-center-v1';
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function stats(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}}
function save(){var x=stats();x.games=(x.games||0)+1;x.best=Math.max(x.best||0,S.score);var bridge=window.HSK5jiGameBridge,result=null;if(!S.rewarded&&bridge&&bridge.finish){result=bridge.finish(S.sessionId,S.score,S.correctWords);S.rewarded=!!(result&&result.ok)}if(!S.rewarded){x.xp=(x.xp||0)+S.score}try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}return result}
function init(){
 var raw=window.DATA&&DATA.HSKRAW||{},dict={};
 String(DATA.HSKMN_RAW||'').split('|').forEach(function(p){var i=p.indexOf('=');if(i>0)dict[p.slice(0,i)]=p.slice(i+1)});
 Object.keys(raw).forEach(function(l){String(raw[l]).split(',').forEach(function(p){var x=p.split('|'),h=(x[0]||'').trim(),py=(x[1]||'').trim();if(h&&py&&dict[h]&&!py.includes('/')&&Array.from(h).length<=5)W.push({h:h,p:py,m:dict[h],lv:+l})})});
 W=W.filter(function(w,i,a){return a.findIndex(function(x){return x.h===w.h})===i});
 G=String(DATA.GRAM_RAW||'').split('\n').map(function(p){var x=p.split('|');return x.length>=5?{lv:+x[0],pattern:x[1],meaning:x[2],sentence:x[3],mn:x[4]}:null}).filter(function(x){return x&&x.sentence&&x.mn});
 home();
}
function home(){
 var x=stats(),bridge=window.HSK5jiGameBridge,progress=bridge&&bridge.progress?bridge.progress():null;
 var xp=progress&&progress.ready?progress.xp:(x.xp||0),level=progress&&progress.ready?progress.level:Math.floor(Math.sqrt(xp/20))+1;
 el.innerHTML='<div class="gc-head"><div><small>HSK5ji · GAME CENTER</small><h2>Тоглоомын төв</h2><p>Тоглож сурах, оноо цуглуулах, ахицаа харах</p></div><b class="gc-xp">Lv '+level+' · '+xp+' XP</b></div><div class="gc-stats">🎮 '+(x.games||0)+' тоглолт　🏆 Дээд оноо '+(x.best||0)+'　📚 '+W.length+' үг'+(progress&&progress.ready?'　🔥 '+progress.streak+' өдөр':'')+'</div><label class="gc-level">Түвшин <select id="gcLevel"><option value="0">Авто · HSK 1–6</option>'+[1,2,3,4,5,6].map(function(n){return '<option value="'+n+'">HSK '+n+'</option>'}).join('')+'</select></label><div class="gc-grid">'+card('quiz','⚡','Kahoot Sprint','12 секундтэй хурдны quiz')+card('puzzle','🧩','Hanzi Puzzle','Ханзны хэсгүүдийг угсар')+card('sentence','🧠','Sentence Builder','Үг, дүрэм, өгүүлбэрийн бүтцийг угсар')+card('knight','♞','Chess Tactics','Морины нүүдлээр зорилтот үгсийг ол')+'</div><p class="gc-foot">Оноо нэвтэрсэн профайлын XP / Level-тэй нэгтгэгдэнэ. Зөв үгс SRS-д нэг удаа бүртгэгдэнэ.</p>';
}
function card(id,ico,title,desc){return '<button class="gc-card" data-start="'+id+'"><i>'+ico+'</i><b>'+title+'</b><small>'+desc+'</small></button>'}
function pool(){var l=+(document.getElementById('gcLevel')||{}).value||0,p=W.filter(function(w){return !l||w.lv===l});return p.length>=8?p:W}
function frame(title,desc){el.innerHTML='<div class="gc-top"><button data-home>← Буцах</button><b>● ROUND</b></div><h2>'+title+'</h2><p>'+desc+'</p><div class="gc-stats"><span id="gc-step"></span><b id="gc-score">0 XP</b><span id="gc-clock"></span></div><div class="gc-bar"><i id="gc-fill"></i></div><div id="gc-stage"></div><div id="gc-msg" aria-live="polite"></div><div id="gc-actions"></div>'}
function update(){document.getElementById('gc-step').textContent=(S.i+1)+' / '+S.deck.length;document.getElementById('gc-score').textContent=S.score+' XP';document.getElementById('gc-fill').style.width=(S.i/S.deck.length*100)+'%'}
function msg(t,good){var e=document.getElementById('gc-msg');e.textContent=t;e.className=good?'good':'bad'}
function end(){if(S.finished)return;S.finished=true;clearInterval(S.timer);var reward=save(),progress=reward&&reward.progress;el.innerHTML='<div class="gc-result"><div>🏆</div><h2>Тоглолт дууслаа</h2><strong>'+S.score+' XP</strong><p>Зөв: '+S.found+' · Алхам: '+S.moves+'</p>'+(progress?'<p class="gc-profile-progress">Профайлын ахиц: Lv '+progress.level+' · Нийт '+progress.xp+' XP</p>':'<p class="gc-profile-progress">Локал ахиц хадгалагдлаа. Профайлаа нэвтэрч синк хийгээрэй.</p>')+'<button class="gc-primary" data-home>Тоглоомын төв</button></div>'}
function start(m){
 clearInterval(S.timer);S={mode:m,deck:[],i:0,score:0,streak:0,found:0,selected:[],moves:0,timer:null,sec:0,correctWords:[],sessionId:'gc-'+Date.now()+'-'+Math.random().toString(36).slice(2),rewarded:false};
 var p=mix(pool());
 if(m==='quiz'){S.deck=p.slice(0,10);frame('Kahoot Sprint','12 секундэд зөв утгыг сонго. Combo оноо нэмнэ.');quiz()}
 if(m==='puzzle'){S.deck=p.filter(function(w){return Array.from(w.h).length>=2}).slice(0,8);frame('Hanzi Puzzle','Ханзны хэсгүүдийг зөв дарааллаар сонго.');puzzle()}

 if(m==='sentence'){S.deck=mix(G.filter(function(g){return g.lv>=3})).slice(0,8);if(!S.deck.length){home();return}frame('Sentence Builder','Өгүүлбэрийн хэсгүүдийг зөв дарааллаар угсар.');sentence()}
 if(m==='knight'){S.deck=p.slice(0,25);frame('Chess Tactics','♞ Морины зөв нүүдлээр гурван зорилтот үгийг ол.');knight()}
}
function quiz(){
 if(S.i>=S.deck.length){end();return}update();var w=S.deck[S.i],opts=mix([w].concat(mix(W.filter(function(x){return x.h!==w.h})).slice(0,3)));
 document.getElementById('gc-clock').textContent='⏱ 12s';
 document.getElementById('gc-stage').innerHTML='<div class="gc-hanzi">'+esc(w.h)+'</div><div class="gc-pinyin">'+esc(w.p)+'</div><h3>Зөв Монгол утгыг сонго</h3><div class="gc-options">'+opts.map(function(x){return '<button data-answer="'+esc(x.h)+'">'+esc(x.m)+'</button>'}).join('')+'</div>';
 S.sec=12;S.timer=setInterval(function(){S.sec--;document.getElementById('gc-clock').textContent='⏱ '+S.sec+'s';if(S.sec<=0){clearInterval(S.timer);S.streak=0;msg('Хугацаа дууслаа · '+w.h+' — '+w.m,false);setTimeout(function(){S.i++;quiz()},800)}},1000);
}
function puzzle(){
 if(S.i>=S.deck.length){end();return}update();var w=S.deck[S.i];S.word=w;S.tiles=mix(Array.from(w.h).map(function(c,i){return {c:c,id:i}}));S.selected=[];
 document.getElementById('gc-clock').textContent='🧩 Puzzle';
 document.getElementById('gc-stage').innerHTML='<h3>'+esc(w.m)+'</h3><div class="gc-pinyin">'+esc(w.p)+'</div><div id="gc-built">Энд угсарна</div><div class="gc-tiles">'+S.tiles.map(function(t){return '<button data-tile="'+t.id+'">'+esc(t.c)+'</button>'}).join('')+'</div>';
 document.getElementById('gc-actions').innerHTML='<button data-undo>Буцаах</button><button class="gc-primary" data-check>Шалгах</button>';
}
function sentenceTokens(sentence){
 var chars=Array.from(String(sentence||'')),out=[],i=0,dict=W.map(function(w){return w.h}).filter(Boolean).sort(function(a,b){return b.length-a.length});
 while(i<chars.length){
  if(/[，。！？；、,.!?;：:]/.test(chars[i])){out.push(chars[i++]);continue}
  var hit='';
  for(var n=0;n<dict.length;n++){var candidate=dict[n];if(candidate.length>1&&chars.slice(i,i+candidate.length).join('')===candidate){hit=candidate;break}}
  if(!hit)hit=chars[i];
  out.push(hit);i+=Array.from(hit).length;
 }
 return out;
}
function sentence(){
 if(S.i>=S.deck.length){end();return}
 update();var q=S.deck[S.i],parts=sentenceTokens(q.sentence);
 if(parts.length>12){parts=parts.reduce(function(a,v){if(a.length<11)a.push(v);else a[a.length-1]+=v;return a},[])}
 S.q=q;S.parts=mix(parts);S.selected=[];S.hintUsed=false;
 document.getElementById('gc-clock').textContent='HSK '+q.lv;
 document.getElementById('gc-stage').innerHTML='<div class="gc-pattern"><b>'+esc(q.pattern)+'</b><p>'+esc(q.meaning)+'</p><small>Жишээний утга: '+esc(q.mn)+'</small></div><div id="gc-built">Өгүүлбэрээ үг, цэг тэмдгээр нь зөв угсар</div><div class="gc-tiles">'+S.parts.map(function(v,i){return '<button data-part="'+i+'">'+esc(v)+'</button>'}).join('')+'</div>';
 document.getElementById('gc-actions').innerHTML='<button data-undo>Буцаах</button><button data-sentence-hint>Санамж · −5 XP</button><button class="gc-primary" data-check-sentence>Шалгах</button>';
}
function knight(){
 S.board=mix(S.deck).slice(0,25);S.knight=0;S.targets=mix([5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]).slice(0,3);S.found=0;S.moves=0;drawBoard();
}
function drawBoard(){
 document.getElementById('gc-step').textContent=S.found+' / 3 зорилт';document.getElementById('gc-clock').textContent='♞ Нүүдэл '+S.moves;
 document.getElementById('gc-stage').innerHTML='<div class="gc-board">'+S.board.map(function(w,i){var k=i===S.knight,done=S.targets.indexOf(i)<0;return '<button class="'+(k?'knight ':'')+(done?'done':'')+'" data-square="'+i+'" '+'><b>'+(k?'♞':esc(w.h))+'</b><small>'+(!done?esc(w.m):'')+'</small></button>'}).join('')+'</div><p class="gc-targets">Зорилтууд: '+S.targets.map(function(i){return esc(S.board[i].m)}).join(' · ')+'</p>';
}
function legal(a,b){var x=Math.abs(a%5-b%5),y=Math.abs(Math.floor(a/5)-Math.floor(b/5));return (x===1&&y===2)||(x===2&&y===1)}
function next(){S.i++;if(S.mode==='quiz')quiz();else if(S.mode==='puzzle')puzzle();else sentence()}
el.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-home')){clearInterval(S.timer);home();return}
 if(b.dataset.start){start(b.dataset.start);return}
 if(b.dataset.answer&&S.mode==='quiz'){clearInterval(S.timer);var w=S.deck[S.i],ok=b.dataset.answer===w.h;if(ok){S.found++;S.streak++;S.correctWords.push(w);S.score+=Math.max(5,S.sec)+Math.min(10,S.streak*2);msg('Зөв! '+w.h+' · '+w.p+' · '+w.m,true)}else{S.streak=0;msg('Зөв хариулт: '+w.h+' — '+w.m,false)}setTimeout(function(){S.i++;quiz()},850);return}
 if(b.dataset.tile!=null||b.dataset.part!=null){var id=+(b.dataset.tile!=null?b.dataset.tile:b.dataset.part);if(S.selected.includes(id))return;S.selected.push(id);b.disabled=true;document.getElementById('gc-built').textContent=S.selected.map(function(n){return S.mode==='puzzle'?S.tiles.find(function(t){return t.id===n}).c:S.parts[n]}).join('');return}
 if(b.hasAttribute('data-sentence-hint')&&S.mode==='sentence'){if(!S.hintUsed){S.hintUsed=true;S.score=Math.max(0,S.score-5)}var target=sentenceTokens(S.q.sentence);msg('Эхний хэсэг: '+target[0]+' · Санамж хэрэглэсэн тул 5 XP хасагдлаа.',false);document.getElementById('gc-score').textContent=S.score+' XP';return}
 if(b.hasAttribute('data-undo')){S.selected.pop();el.querySelectorAll('[data-tile],[data-part]').forEach(function(x){var id=+(x.dataset.tile!=null?x.dataset.tile:x.dataset.part);x.disabled=S.selected.includes(id)});document.getElementById('gc-built').textContent=S.selected.map(function(n){return S.mode==='puzzle'?S.tiles.find(function(t){return t.id===n}).c:S.parts[n]}).join('')||'Энд угсарна';return}
 if(b.hasAttribute('data-check')||b.hasAttribute('data-check-sentence')){var guess=S.selected.map(function(n){return S.mode==='puzzle'?S.tiles.find(function(t){return t.id===n}).c:S.parts[n]}).join(''),ok=guess===(S.mode==='puzzle'?S.word.h:S.q.sentence);if(ok){S.found++;if(S.mode==='puzzle')S.correctWords.push(S.word);S.score+=S.mode==='puzzle'?20:30;msg(S.mode==='puzzle'?'Зөв ханз угсарлаа!':'Зөв өгүүлбэр! '+S.q.sentence+' · '+S.q.mn,true);setTimeout(next,1200)}else msg('Дараалал буруу байна. Дахин оролдоорой.',false);return}
 if(b.dataset.square!=null){var n=+b.dataset.square;if(!legal(S.knight,n)){msg('Морины нүүдэл L хэлбэртэй: 2+1 нүд.',false);return}S.knight=n;S.moves++;var i=S.targets.indexOf(n);if(i>=0){S.targets.splice(i,1);S.found++;S.correctWords.push(S.board[n]);S.score+=30;msg('Зорилтот үг оллоо! +30 XP',true)}else msg('Нүүдэл зөв. Дараагийн зорилтоо хай.',true);if(!S.targets.length){setTimeout(end,700);return}drawBoard()}
});
if(window.DATA&&DATA.HSKRAW&&DATA.HSKMN_RAW)init();else window.addEventListener('hsk:data-ready',init,{once:true});
})();