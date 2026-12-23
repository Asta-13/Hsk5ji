// HSK5: 1/9-ний шалгалтын 17 хоногийн төлөвлөгөө, сорилын оноо, алдааны дэвтэр.
(function(){'use strict';
var KEY='hsk5-sprint',EXAM=new Date(2027,0,9),GOAL={l:85,r:90,w:75},NAMES={l:'Сонсгол',r:'Уншлага',w:'Бичих'};
var box=document.getElementById('plan');
function load(){var s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}s.done=s.done||{};s.mocks=s.mocks||[];s.err=s.err||{};return s}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return ymd(d)}
// Mock-ийн дүнг хадгалж, алдсан асуултуудыг давталтад оруулна.
window.hsk5Record=function(res){var s=load();s.mocks.push({date:ymd(new Date()),mock:res.mock,l:res.l,r:res.r,w:null});res.wrong.forEach(function(q){q.level=0;q.due=addDays(1);s.err[q.key]=q});save(s);render()};
if(!box)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(x,f,c){var b=el('button',c||'opt',x);b.type='button';b.addEventListener('click',f);return b}
function go(tab){var b=document.querySelector('nav [data-tab="'+tab+'"]');if(b){b.click();b.scrollIntoView({behavior:'smooth'})}}
function mock(){var b=document.getElementById('exam-open');if(b&&!b.hidden){b.click();document.getElementById('exam-box').scrollIntoView({behavior:'smooth'})}}
var WORD=['word','Үг: дээд мөрөнд заасан өнөөдрийн тоог гүйцээ'],L=['listen','Сонсгол: 4 яриа + 2 урт эх, дуу нь дуусахаас өмнө сонголтоо уншина'],R=['read','Уншлага: 2 эх + 2 үг нөхөх, цагтай'],G=['gram','Дүрэм: өнөөдрийн хэсэг'],W=['write','Бичих: 1 даалгавар, цагтай'],S=['speak','Ярианы дадлага: 1 удаа бичиж сонсох'],ERR=['err','Алдааны дэвтэр: дор хаяж 20 асуулт давт'];
var M1=['mock','Mock 3: оношлох бүтэн сорил (цагтай, завсарлагагүй)'],M2=['mock','Mock 2: бүтэн сорил'],M3=['mock','Mock 3 дахин: бүтэн сорил'],OFF=['off','chinesetest.cn-ийн албан ёсны HSK5 (3.0) жишиг материалыг жинхэнэ аудиотой нь хийх'];
var PLAN={'2026-12-23':[M1,ERR,WORD],'2026-12-24':[ERR,WORD,L,G],'2026-12-25':[ERR,WORD,R,W],'2026-12-26':[ERR,WORD,L,G,S],'2026-12-27':[ERR,WORD,R,W],'2026-12-28':[ERR,WORD,L,R,G],'2026-12-29':[ERR,WORD,L,W,S],'2026-12-30':[M2,ERR,WORD],'2026-12-31':[ERR,WORD,R,G],'2027-01-01':[ERR,WORD,L,W,S],'2027-01-02':[ERR,WORD,R,L],'2027-01-03':[OFF,ERR,WORD],'2027-01-04':[ERR,WORD,L,W,S],'2027-01-05':[M3,ERR],'2027-01-06':[ERR,WORD,L,R],'2027-01-07':[ERR,WORD,W,S],'2027-01-08':[ERR,['listen','Зөвхөн 2 хөнгөн сонсгол'],['rest','Бичиг баримтаа бэлдээд эрт унт']]};
function weakest(s){var m=s.mocks[s.mocks.length-1];if(!m)return null;var k=['l','r','w'].filter(function(k){return m[k]!=null}).sort(function(a,b){return (m[a]-GOAL[a])-(m[b]-GOAL[b])})[0];return k&&m[k]<GOAL[k]?k:null}
function due(s){var t=ymd(new Date());return Object.keys(s.err).map(function(k){return s.err[k]}).filter(function(q){return q.due<=t})}
function review(){var s=load(),list=due(s),a=el('div');
if(!list.length){a.append(el('p','',Object.keys(s.err).length?'Өнөөдөр давтах алдаа алга.':'Дэвтэр хоосон. Mock өгөхөд алдсан асуултууд энд орно.'));return a}
var q=list[0],c=el('article','exam-card');c.append(el('small','exam-muted','Үлдсэн '+list.length+' · '+(q.audio?'Сонсгол':'Уншлага')));
if(q.audio)c.append(btn('🔊 Сонсох',function(){function tts(){var u=new SpeechSynthesisUtterance(q.audio.replace(/[男女]：/g,''));u.lang='zh-CN';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}if(!q.file)return tts();var used=false,m=new Audio(q.file);function back(){if(!used){used=true;tts()}}m.onerror=back;var pr=m.play();if(pr&&pr.catch)pr.catch(back)}));
if(q.text){var t=el('p','exam-chinese',q.text);t.lang='zh-CN';c.append(t)}
c.append(el('p','exam-q',q.q));var done=false,bs=q.opts.map(function(o,i){return btn(o,function(){if(done)return;done=true;var cur=load(),it=cur.err[q.key],ok=i===q.right;bs[q.right].classList.add('ok');if(!ok)bs[i].classList.add('no');
if(it){if(ok){it.level++;if(it.level>=3)delete cur.err[q.key];else it.due=addDays([1,3,7][it.level])}else{it.level=0;it.due=addDays(1)}save(cur)}
if(q.audio){var z=el('p','exam-chinese',q.audio);z.style.whiteSpace='pre-line';c.append(z)}c.append(btn('Дараагийнх →',function(){a.replaceWith(review())},'exam-next'))})});
bs.slice().sort(function(){return Math.random()-.5}).forEach(function(b){c.append(b)});a.append(c);return a}
function scores(s){var a=el('div');if(!s.mocks.length){a.append(el('p','exam-muted','Mock өгөөгүй байна.'));return a}
var i=s.mocks.length-1,m=s.mocks[i];
['l','r','w'].forEach(function(k){a.append(el('p','',NAMES[k]+': '+(m[k]==null?'—':m[k])+' / зорилт '+GOAL[k]+(m[k]!=null&&m[k]<GOAL[k]?' · дутуу '+(GOAL[k]-m[k]):'')))});
var inp=el('input');inp.type='number';inp.min=0;inp.max=100;inp.value=m.w==null?'':m.w;inp.setAttribute('aria-label','Бичих хэсгийн өөрийн оноо');inp.placeholder='Бичихийн оноо 0–100';
a.append(inp,btn('Бичихийн оноо хадгалах',function(){var v=Number(inp.value);if(inp.value===''||!(v>=0&&v<=100))return;var cur=load();cur.mocks[i].w=Math.round(v);save(cur);render()}));
a.append(el('small','exam-muted','Энэ нь зөв хариултын хувь. Жинхэнэ шалгалтын оноо тооцох аргатай яг таарахгүй.'));return a}
function render(){var s=load(),now=new Date(),t=ymd(now),left=Math.max(0,Math.round((EXAM-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5)),open=box.querySelector('details[open]');
var h=el('h2','','🎯 1/9 · зорилт 250+/300 · '+left+' хоног');box.replaceChildren(h);
var tasks=(PLAN[t]||[ERR,WORD,L,R]).slice(),wk=weakest(s);if(wk&&t<'2027-01-08')tasks.push([{l:'listen',r:'read',w:'write'}[wk],'Нэмэлт (сул хэсэг): '+NAMES[wk]+' 15 минут']);
var done=s.done[t]||{};
tasks.forEach(function(k,i){var row=el('div','plan-row'),cb=el('input');cb.type='checkbox';cb.checked=!!done[i];cb.setAttribute('aria-label',k[1]);cb.addEventListener('change',function(){var cur=load();(cur.done[t]=cur.done[t]||{})[i]=cb.checked;save(cur)});
var label=k[1]+(k[0]==='err'?' ('+due(s).length+')':'');row.append(cb);
if(k[0]==='off'){var a=el('a','opt',label);a.href='https://hsk3demo-intl.chinesetest.cn/?p=9999903';a.target='_blank';a.rel='noopener';row.append(a)}
else row.append(btn(label,function(){if(k[0]==='mock')mock();else if(k[0]==='err'){var d=box.querySelector('[data-err]');d.open=true;d.scrollIntoView({behavior:'smooth'})}else if(k[0]==='speak'){var b=document.getElementById('h5-speaking-open');if(b){b.click();b.scrollIntoView({behavior:'smooth'})}}else if(k[0]!=='rest')go(k[0])}));
box.append(row)});
var e=el('details','more-box');e.setAttribute('data-err','');e.append(el('summary','','📕 Алдааны дэвтэр ('+Object.keys(s.err).length+')'),review());
var sc=el('details','more-box');sc.append(el('summary','','📊 Mock-ийн дүн'),scores(s));
var tip=el('details','more-box');tip.append(el('summary','','🧭 250+ авах тактик'));
['Зорилт: сонсгол 85, уншлага 90, бичих 75.','Сонсгол: дуу эхлэхээс өмнө сонголтуудыг унш. Өнгөрсөн асуултад бүү гацаарай.','Уншлага 35 минут: үг нөхөх 8, дараалал 7, эх 20 минут. Эхэд асуултаа эхлээд унш.','Бичих 40 минут: 1-р даалгавар 12, 2-р даалгавар 23, шалгах 5 минут. Мэддэг үг, бүтнээр нь зөв өгүүлбэр.','Мэдэхгүй асуултыг хоосон бүү орхи.'].forEach(function(x){tip.append(el('p','',x))});
box.append(e,sc,tip);if(open&&open.hasAttribute('data-err'))e.open=true}
render();
})();
