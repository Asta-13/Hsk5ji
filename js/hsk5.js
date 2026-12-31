(function(){'use strict';
var $=function(i){return document.getElementById(i)},EXAM=new Date(2027,0,9),KEY='hsk5-plan',D={},tab='read',timer;
var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),left=Math.max(0,Math.round((EXAM-today)/864e5));
var tk=today.getFullYear()+'-'+(today.getMonth()+1)+'-'+today.getDate(),wordQueue=[],wordCycle=0;
var S={known:{},weak:{},review:{},weakGram:{},read:{},gram:{},day:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function count(k){var d=S.day[tk]||(S.day[tk]={});d[k]=(d[k]||0)+1;save();head()}
// шалгалтын өмнөх сүүлийн 5 хоногийг давталтад үлдээнэ
function quota(total){return Math.ceil(total/Math.max(1,left-5))}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function zh(t,c,x){var e=el(t,c,x);e.lang='zh-CN';return e}
function grammarExample(parent,sentence){parent.append(zh('p','zh grammar-hanzi',sentence));var py=D.pinyin&&D.pinyin[sentence];if(py)parent.append(el('p','grammar-pinyin',py))}
function btn(x,f,c){var b=el('button',c,x);b.addEventListener('click',f);return b}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
// өгүүлбэрээр нь хувааж уншина (урт текст тасрахгүй); 男/女 мөрийг өнгөөр ялгана
function speakChinese(text,opts){opts=opts||{};if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;var synth=window.speechSynthesis;synth.cancel();var voices=synth.getVoices?synth.getVoices():[],voice=voices.filter(function(v){return /^zh(-|_)?(CN|Hans)?/i.test(v.lang||'')}).sort(function(a,b){return (/mandarin|chinese|普通话|中文/i.test(b.name)?1:0)-(/mandarin|chinese|普通话|中文/i.test(a.name)?1:0)})[0]||null;String(text||'').split(/\r?\n/).forEach(function(line){var speaker=line.indexOf('男：')===0?'male':line.indexOf('女：')===0?'female':null;line=line.replace(/^[男女]：/,'').trim();(line.match(/[^。！？!?；;，,]+[。！？!?；;，,]?/g)||[line]).forEach(function(part){part=part.trim();if(!part)return;var question=/[？?]$/.test(part),excited=/[！!]$/.test(part),soft=/吗|呢|吧[。！？!?]?$/.test(part),u=new SpeechSynthesisUtterance(part);u.lang='zh-CN';if(voice)u.voice=voice;u.rate=(opts.rate||0.91)*(excited?1.035:question?0.97:soft?0.94:1);u.pitch=speaker==='male'?0.91:speaker==='female'?1.12:question?1.08:excited?1.13:soft?0.96:1.02;u.volume=1;synth.speak(u)})});return true}
function say(t,rate){return speakChinese(t,{rate:rate||0.91})}
function options(card,opts,right,done){var bs=opts.map(function(o,i){return btn(o,function(){bs.forEach(function(b){b.disabled=true});bs[right].classList.add('ok');if(i!==right)bs[i].classList.add('no');done(i===right)},'opt')});bs.forEach(function(b){card.append(b)})}
function head(){var d=S.day[tk]||{};$('head').textContent='1/9 хүртэл '+left+' хоног. Өнөөдөр: үг '+(d.word||0)+(D.words?'/'+quota(D.words.length):'')+' · дүрэм '+(d.gram||0)+' · сонсгол '+(d.listen||0)+'/4 · уншлага '+(d.read||0)+'/4'}
function hdr(t){return el('small','',t)}
function mcq(a,q,done){var c=el('div');c.append(zh('p','',q[0]));var ord=shuf([0,1,2,3]);options(c,ord.map(function(i){return q[1][i]}),ord.indexOf(q[2]),done);a.append(c);return c}
function set(qs,a,done){var n=0,ok=0;qs.forEach(function(q){mcq(a,q,function(r){ok+=r?1:0;if(++n===qs.length)done(ok,n)})})}
function item(key,i,label,open){var sc=S.read[key+i];return btn((sc!=null?'✓ '+sc+' · ':'')+label,function(){open(i)},'opt')}
function back(f){return btn('← Жагсаалт',function(){clearInterval(timer);f()})}
function clock(goal){var c=el('small'),sec=0;clearInterval(timer);timer=setInterval(function(){sec++;c.textContent='⏱ '+Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)+' (зорилт '+goal+')'},1000);return c}
function finish(key,i,kind){return function(ok,n){clearInterval(timer);S.read[key+i]=(n?ok+'/'+n:'');count(kind)}}
function read(){var box=$('box');box.replaceChildren(hdr('1-р хэсэг · Үг нөхөх'));
D.x.cloze.forEach(function(c,i){box.append(item('c',i,c[0].slice(0,14)+'…',cloze))});
box.append(hdr('2-р хэсэг · Өгүүлбэр дараалуулах'));D.x.order.forEach(function(o,i){box.append(item('o',i,'Дараалал '+(i+1),order))});
box.append(hdr('3-р хэсэг · Эх уншиж ойлгох'));D.read.forEach(function(p,i){box.append(item('r',i,p.t,passage))})}
function passage(i){var p=D.read[i],a=el('article'),n=0,ok=0;a.append(clock('3:00'),zh('p','zh',p.z));
p.q.forEach(function(q){var why=el('small'),c=mcq(a,q,function(r){why.textContent=q[3];ok+=r?1:0;if(++n===p.q.length)finish('r',i,'read')(ok,n)});c.append(why)});$('box').replaceChildren(back(read),a)}
function cloze(i){var c=D.x.cloze[i],a=el('article');a.append(clock('1:30'),zh('p','zh',c[0]));
set(c[1].map(function(b,k){return['①②③'.charAt(k),b[0],b[1]]}),a,finish('c',i,'read'));$('box').replaceChildren(back(read),a)}
function order(i){var right=D.x.order[i],a=el('article'),picked=[],out=zh('p','zh'),res=el('p'),pool=el('div');
function draw(){pool.replaceChildren.apply(pool,mix.map(function(s){var b=zh('button','opt',s);b.disabled=picked.indexOf(s)>-1;b.addEventListener('click',function(){picked.push(s);out.textContent=picked.join(' → ');draw();if(picked.length===right.length){var good=picked.join()===right.join();res.className=good?'ok':'no';res.textContent=good?'✓ Зөв':'✗ Зөв дараалал: '+right.join('，')+'。';finish('o',i,'read')(good?1:0,1)}});return b}))}
var mix=shuf(right);draw();a.append(clock('1:30'),el('small','',' Өгүүлбэрүүдийг зөв дарааллаар нь дар.'),pool,out,res,btn('↺ Дахин',function(){order(i)}));$('box').replaceChildren(back(read),a)}
function listen(){var box=$('box');box.replaceChildren(hdr(window.speechSynthesis?'1-р хэсэг · Харилцан яриа':'Энэ хөтөч дуу гаргаж чадахгүй байна.'));
D.x.dialog.forEach(function(q,i){box.append(item('d',i,'Яриа '+(i+1),dialog))});box.append(hdr('2-р хэсэг · Урт сонсгол'));D.x.long.forEach(function(q,i){box.append(item('l',i,'Эх '+(i+1),long))})}
function player(a,text){a.append(btn('🔊 Сонсох',function(){say(text)}),btn('🐢 Удаан',function(){say(text,0.65)}))}
function reveal(a,text){var t=zh('p','zh',text);t.style.whiteSpace='pre-line';a.append(t)}
function dialog(i){var d=D.x.dialog[i],a=el('article');player(a,d[0]);mcq(a,[d[1],d[2],d[3]],function(r){finish('d',i,'listen')(r?1:0,1);reveal(a,d[0])});
$('box').replaceChildren(back(listen),a);if(i+1<D.x.dialog.length)$('box').append(btn('Дараагийнх →',function(){speechSynthesis.cancel();dialog(i+1)}))}
function long(i){var l=D.x.long[i],a=el('article');player(a,l[0]);set(l[1],a,function(ok,n){finish('l',i,'listen')(ok,n);reveal(a,l[0])});$('box').replaceChildren(back(listen),a)}
function write(){var box=$('box');box.replaceChildren(hdr('Хоёр даалгавар, нийт 40 минут. Жинхэнэ шалгалтад 1-рт нь 4 зураг өгнө.'));
D.x.write.forEach(function(w,i){box.append(item('w',i,(w[0]==='图'?'Зураг: ':'Сэдэв: ')+w[1],essay))})}
function essay(i){var w=D.x.write[i],a=el('article'),t=el('textarea'),n=el('small'),k='hsk5-essay'+i;t.rows=10;t.lang='zh-CN';try{t.value=localStorage.getItem(k)||''}catch(e){}
function upd(){var c=(t.value.match(/[㐀-鿿，。！？、；：“”]/g)||[]).length;n.textContent=c+' / '+w[2]+' тэмдэгт';try{localStorage.setItem(k,t.value)}catch(e){}}
t.addEventListener('input',upd);upd();a.append(clock(w[2]>100?'25:00':'15:00'),zh('p','zh',w[1]),t,n,el('p','','Шалгах: ① эхлэл–явдал–төгсгөл ② 因为…所以 / 虽然…但是 / 不但…而且 хэрэглэсэн үү ③ 了, 的, 得 зөв үү ④ мэдрэмжээ бичсэн үү'));
a.append(btn('✓ Дууслаа',function(){finish('w',i,'write')(0,0);write()}));$('box').replaceChildren(back(write),a)}
function word(){
S.review=S.review||{};
var nowMs=Date.now(),keyOf=function(x){return x.id||x.h},due=D.words.filter(function(x){var s=S.review[keyOf(x)]||S.review[x.h];return s&&s.due<=nowMs}),weak=D.words.filter(function(x){return S.weak[keyOf(x)]||S.weak[x.h]}),fresh=D.words.filter(function(x){return !S.review[keyOf(x)]&&!S.review[x.h]&&!S.known[keyOf(x)]&&!S.known[x.h]&&!S.weak[keyOf(x)]&&!S.weak[x.h]});
var box=$('box');
if(!D.words.length){box.replaceChildren(el('p','','HSK5 үгийн сан хоосон байна.'));return}
if(!wordQueue.length){wordQueue=shuf(D.words.slice());wordCycle++}
var w=wordQueue.shift(),a=el('article'),hint=el('p',''),result=el('p',''),opts=el('div'),answered=false;
var status=due.some(function(x){return x.h===w.h})?'Хугацаа болсон давталт':weak.some(function(x){return x.h===w.h})?'Сул үг':fresh.some(function(x){return x.h===w.h})?'Шинэ үг':'Өмнө үзсэн';
var choices=shuf([w].concat(shuf(D.words.filter(function(x){return x.h!==w.h&&x.m&&x.m!==w.m})).slice(0,3)));
function record(good){var wordKey=keyOf(w),prev=S.review[wordKey]||S.review[w.h]||{level:0},level=good?Math.min(5,(prev.level||0)+1):0,days=[1,1,2,4,7,15];
S.review[wordKey]={level:level,due:Date.now()+days[level]*864e5,last:Date.now()};
if(good){S.known[wordKey]=1;delete S.weak[wordKey]}else{S.weak[wordKey]=1;delete S.known[wordKey]}
save();count('word')}
if(window.HSKFlash.mode()==='card'){box.replaceChildren(window.HSKFlash.switcher(word),window.HSKFlash.card({level:5,h:w.h,p:w.p,m:w.m,ex:w.example&&w.exampleMn?[w.example,w.exampleMn]:D.ex[w.h],status:status+' · үлдсэн '+wordQueue.length,say:say,answer:record,next:word}));return}
a.append(el('small','',status+' · HSK5 үг '+D.words.length+' · энэ холилтын үлдсэн '+wordQueue.length+' · мөчлөг '+wordCycle));
a.append(zh('div','big',w.h),el('p','',w.p||''));
choices.forEach(function(x){var b=btn(x.m,function(){
if(answered)return;answered=true;
opts.querySelectorAll('button').forEach(function(z){z.disabled=true});
var good=x.h===w.h;b.classList.add(good?'ok':'no');
if(!good){opts.querySelectorAll('button').forEach(function(z){if(z.textContent===w.m)z.classList.add('ok')})}
result.textContent=good?'✓ Зөв. Утгыг өгүүлбэрт нь хэрэглэж чадвал баттай сурсан гэсэн үг.':'✗ Зөв хариулт: '+w.m;
var example=w.example&&w.exampleMn?[w.example,w.exampleMn]:D.ex[w.h];hint.textContent=(example&&example[0]?'Жишээ: '+example[0]+' — '+example[1]:'');
record(good);
var next=btn(wordQueue.length?'Дараагийн үг →':'Сүүлчийн үг. Шинэ холилт →',word);a.append(next);
},'opt');opts.append(b)});
a.append(el('small','','Монгол утгыг сонго:'),opts,result,hint);
box.replaceChildren(window.HSKFlash.switcher(word),a)
}
function syllabus(){var box=$('box');box.replaceChildren(el('h2','','HSK 3.0 · Албан ёсны HSK5 дүрэм ('+D.official.length+')'),el('p','exam-muted','2025 оны албан ёсны syllabus-ийн HSK5 түвшний бүтцийн жагсаалт. Эх жишээнүүдийг хадгалсан; Монгол тайлбаруудыг нягталж үе шаттай нэмнэ.'));D.official.forEach(function(g){var a=el('article','exam-card');a.append(el('small','exam-muted',(g.mnCategory||g.category)+' · '+(g.mnDetail||g.detail||'')),zh('p','zh',g.content),el('p','exam-muted',g.mnHint||''));(g.examples||[]).slice(0,2).forEach(function(x){grammarExample(a,x)});box.append(a)})}
function gram(){
var box=$('box'),todo=D.gram.filter(function(g){return !S.gram[g[1]]}),n=quota(D.gram.length);
box.replaceChildren(el('small','','Өдөрт '+n+' дүрэм · үлдсэн '+todo.length+'/'+D.gram.length+' · утгыг нь сонгож шалгана'));
todo.slice(0,n).forEach(function(g){
var a=el('article'),choices=shuf([g].concat(shuf(D.gram.filter(function(x){return x[1]!==g[1]})).slice(0,3)));
a.append(el('p','','Утга: '+g[2]),el('small','','Энэ утгад тохирох дүрмийн бүтцийг сонго.'));
options(a,choices.map(function(x){return x[1]}),choices.indexOf(g),function(ok){
var feedback=el('p','');
feedback.className=ok?'ok':'no';
feedback.textContent=(ok?'✓ Зөв. ':'✗ Зөв хариулт: '+g[1]+'. ')+g[2];
a.append(feedback);grammarExample(a,g[3]);a.append(el('p','',g[4]),btn('✓ Сурсан — дараагийн дүрэм',function(){S.gram[g[1]]=1;if(!ok){S.weakGram=S.weakGram||{};S.weakGram[g[1]]=1}else if(S.weakGram)delete S.weakGram[g[1]];count('gram');a.remove()}));
});
box.append(a)
})
}
function show(){clearInterval(timer);if(window.speechSynthesis)speechSynthesis.cancel();({read:read,listen:listen,write:write,word:word,gram:gram,syllabus:syllabus})[tab]()}
function setTab(id,push){var tabs=Array.prototype.slice.call(document.querySelectorAll('nav [data-tab]'));if(!tabs.some(function(b){return b.dataset.tab===id}))return;tab=id;tabs.forEach(function(b){var on=b.dataset.tab===id;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});if(push&&location.hash!=='#'+id){try{history.pushState({hsk5Tab:id},'','#'+id)}catch(e){}}if(D.x)show()}
var h5tabs=Array.prototype.slice.call(document.querySelectorAll('nav [data-tab]'));h5tabs.forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.tab,true)})});var initialTab=(location.hash||'').slice(1);if(h5tabs.some(function(b){return b.dataset.tab===initialTab}))setTab(initialTab,false);var h5nav=document.querySelector('body nav');if(h5nav)h5nav.addEventListener('keydown',function(e){var i=h5tabs.indexOf(document.activeElement),n=-1;if(i<0)return;if(e.key==='ArrowRight')n=(i+1)%h5tabs.length;else if(e.key==='ArrowLeft')n=(i-1+h5tabs.length)%h5tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=h5tabs.length-1;if(n<0)return;e.preventDefault();h5tabs[n].focus();setTab(h5tabs[n].dataset.tab,true)});window.addEventListener('popstate',function(){var id=(location.hash||'').slice(1);setTab(h5tabs.some(function(b){return b.dataset.tab===id})?id:'read',false)});
function get(f){return fetch('data/'+f).then(function(r){if(!r.ok)throw Error(f);return f.indexOf('.json')>0?r.json():r.text()})}
head();$('box').textContent='Ачаалж байна…';
Promise.all(['hsk5-reading.json','hsk-words.json','hsk-mongolian.json','examples.json','grammar.json','hsk5-exam.json','hsk4-5-official-grammar.json','hsk5-official-vocab-batch1.json','grammar-pinyin.json'].map(get)).then(function(d){
D.read=d[0];D.ex=d[3];var mn={};String(d[2]).split('|').forEach(function(l){var i=l.indexOf('=');if(i>0)mn[l.slice(0,i)]=l.slice(i+1)});
D.x=d[5];D.pinyin=d[8]||{};D.official=d[6].items.filter(function(x){return x.level===5});var officialWords=d[7]&&Array.isArray(d[7].entries)?d[7].entries:[],wordMap={};function addHsk5Word(h,p,m,extra){var py=String(p||'').replace(/\s+/g,'').toLowerCase(),id=h+'|'+py;if(!wordMap[id])wordMap[id]=Object.assign({h:h,p:p||'',m:m||mn[h]||'',id:id},extra||{})}officialWords.forEach(function(x){if(x&&x.word)addHsk5Word(x.word,x.pinyin,x.mn,{example:x.example||'',exampleMn:x.exampleMn||'',official:true})});String(d[1]&&d[1]['5']||'').split(',').forEach(function(x){var p=x.split('|');if(p[0])addHsk5Word(p[0],p[1],mn[p[0]]||'')});D.words=Object.keys(wordMap).map(function(id){return wordMap[id]}).filter(function(w){return w.h&&w.m});
D.gram=String(d[4]).split('\n').map(function(l){return l.split('|')}).filter(function(g){return g[0]==='5'&&g.length>4});
head();show()}).catch(function(){$('box').textContent='Өгөгдөл ачаалж чадсангүй. Дахин нээнэ үү.'});
})();
