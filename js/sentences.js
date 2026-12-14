(function(){'use strict';
var $=function(i){return document.getElementById(i)},bank=[],dict=new Set(),own={},page=0,ready,made={},queue=Promise.resolve();
var API='http://127.0.0.1:8787';
function get(f){return fetch('data/'+f+'.json').then(function(r){if(!r.ok)throw Error(f);return r.json()}).catch(function(){return null})}
function add(z,m,src,k){if(z&&m&&m!=='—')bank.push({z:z,m:m,src:src,k:k})}
function load(){return Promise.all(['examples','grammar','talk','scenarios','graded-stories','stories','world','hsk-words','book-words'].map(get)).then(function(d){
var ex=d[0]||{};Object.keys(ex).forEach(function(k){add(ex[k][0],ex[k][1],'Жишээ',k)});
String(d[1]||'').split('\n').forEach(function(l){var p=l.split('|');add(p[3],p[4],'Дүрэм')});
((d[2]||{}).sc||[]).forEach(function(s){s.turns.forEach(function(t){add(t.z,t.m,'Яриа');(t.o||[]).forEach(function(o){if(o.ok)add(o.z,o.m,'Яриа')})})});
(d[3]||[]).forEach(function(s){s.z.forEach(function(z,i){add(z,s.m[i],'Харилцан яриа')})});
((d[4]||{}).stories||[]).forEach(function(s){s.lines.forEach(function(l){add(l.z,l.m||(l.t&&l.t[0]),'Өгүүллэг')})});
((d[5]||{}).items||[]).forEach(function(s){(s.lines||[]).forEach(function(l){add(l.zh,l.mn,'Видео')})});
((d[6]||{}).items||[]).forEach(function(w){add(w.zh,w.mn,'Дэлхий')});
Object.values(d[7]||{}).forEach(function(v){String(v).split(',').forEach(function(x){dict.add(x.split('|')[0])})});
((d[8]||{}).w||[]).forEach(function(w){dict.add(w[0])});
var seen=new Set();bank=bank.filter(function(s){if(seen.has(s.z))return false;seen.add(s.z);return true})})}
// хамгийн урт үгээр хуваана: 本 нь 日本 дотроос таарахгүй
function split(z){var out=[],i=0;while(i<z.length){var n=Math.min(6,z.length-i);while(n>1&&!dict.has(z.substr(i,n)))n--;out.push(z.substr(i,n));i+=n}return out}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function line(s,w){var d=el('div','s'),z=el('div','z');z.lang='zh-CN';s.z.split(w).forEach(function(part,i){if(i)z.append(el('mark','',w));z.append(part)});d.append(z,el('div','',s.m),el('small','',s.src));return d}
function ask(w){return fetch(API+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[
{role:'system',content:'Чи хятад хэлний багш. Өгсөн үгийг яг тэр хэвээр нь ашиглаж, энгийн, байгалийн нэг хятад өгүүлбэр зохио. Зөвхөн нэг мөр хариул: хятад өгүүлбэр|монгол орчуулга'},
{role:'user',content:w}]})}).then(function(r){return r.json().then(function(d){if(!r.ok)throw Error(d.detail||r.status);return d})}).then(function(d){
var l=String(d.message&&d.message.content||'').split('\n').map(function(x){return x.split('|')}).filter(function(p){return p.length>1&&p[0].indexOf(w)>-1&&/[\u0400-\u04ff]/.test(p[1])})[0];
if(!l)throw Error('AI-ийн хариу шаардлага хангасангүй. Дахин оролдоно уу.');return{z:l[0].trim(),m:l[1].trim(),src:'AI · шалгаагүй'}})}
// локал загвар удаан тул нэг нэгээр нь асууна
function generate(w,box,btn){btn.disabled=true;btn.textContent='Зохиож байна…';queue=queue.then(function(){return ask(w)}).then(function(s){made[w]=s;box.replaceChildren(line(s,w));btn.textContent='✨ Дахин зохиох'}).catch(function(e){box.replaceChildren(el('small','',e instanceof TypeError?'AI сервер холбогдсонгүй (Miku сервер асаалттай юу?).':e.message));btn.textContent='✨ AI-аар зохиох'}).then(function(){btn.disabled=false})}
function words(){return Array.from(new Set($('q').value.split(/[\s,，、;；]+/).filter(function(w){return /\p{Script=Han}/u.test(w)})))}
function render(){var ws=words(),none=0;ws.forEach(function(w){dict.add(w)});
var cards=ws.slice(0,50).map(function(w){
var hit=bank.filter(function(s){return s.z.includes(w)&&(s.k===w||split(s.z).indexOf(w)>-1)});
if(own[w])hit.unshift({z:own[w],m:'',src:'Миний жишээ (шалгаагүй)'});
var a=el('article'),h=el('h2','',w);h.lang='zh-CN';a.append(h);
var miss=!hit.length;if(miss){none++;a.append(el('small','','Санд өгүүлбэр алга.'))}
var start=hit.length?(page*3)%hit.length:0;hit.slice(start,start+3).forEach(function(s){a.append(line(s,w))});
var box=el('div'),btn=el('button','','✨ AI-аар зохиох');if(made[w]){box.append(line(made[w],w));btn.textContent='✨ Дахин зохиох'}
btn.addEventListener('click',function(){generate(w,box,btn)});a.append(box,btn);if(miss&&!made[w])generate(w,box,btn);return a});
$('list').replaceChildren.apply($('list'),cards);
$('count').textContent=ws.length?cards.length+' үг · '+none+' үгэнд өгүүлбэр алга'+(ws.length>50?' · эхний 50-ийг харуулав':''):'Ханзтай үг оруулна уу.'}
function myWords(){var out=[];try{Object.keys(localStorage).forEach(function(k){if(k!=='hsk-v3'&&k.indexOf('hsk-snap-')!==0)return;var j=JSON.parse(localStorage.getItem(k)),S=k==='hsk-v3'?j:j.S;Object.values((S&&S.words)||{}).forEach(function(w){if(w.h){out.push(w.h);if(w.e&&w.e.includes(w.h))own[w.h]=w.e}})})}catch(e){}return Array.from(new Set(out))}
function run(){page=0;ready.then(render)}
$('count').textContent='Ачаалж байна…';
ready=load();ready.then(function(){$('count').textContent=bank.length+' өгүүлбэр бэлэн.'});
$('go').addEventListener('click',run);
$('mine').addEventListener('click',function(){var w=myWords();if(!w.length){$('count').textContent='Энэ төхөөрөмж дээр хадгалсан үг олдсонгүй.';return}$('q').value=w.join(', ');run()});
$('next').addEventListener('click',function(){page++;ready.then(render)});
})();
