/* Солонгос хэл: анхан шат → үг → дүрэм → карт → дасгал → шалгалт. Өгөгдөл: data/korean.json */
(function(){
'use strict';
var L=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'],
V=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'],
T=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
/* Кирилл галиг (ойролцоо) */
var CL={'ㄱ':'к','ㄲ':'кк','ㄴ':'н','ㄷ':'т','ㄸ':'тт','ㄹ':'р','ㅁ':'м','ㅂ':'п','ㅃ':'пп','ㅅ':'с','ㅆ':'сс','ㅇ':'','ㅈ':'ч','ㅉ':'чч','ㅊ':'чх','ㅋ':'кх','ㅌ':'тх','ㅍ':'пх','ㅎ':'х'},
VOICED={'ㄱ':'г','ㄷ':'д','ㅂ':'б','ㅈ':'ж'},
CV=['а','э','я','е','о','э','ё','е','у','ва','вэ','вэ','ёо','ү','во','вэ','ви','юү','ы','ый','и'],
CT={'ㄱ':'к','ㄴ':'н','ㄷ':'т','ㄹ':'л','ㅁ':'м','ㅂ':'п','ㅇ':'нг'},
/* төгсгөлийн авиаг 7 үндсэн авиа болгоно */
NEUT={'ㄲ':'ㄱ','ㅋ':'ㄱ','ㄳ':'ㄱ','ㄺ':'ㄱ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ','ㅍ':'ㅂ','ㅄ':'ㅂ','ㄿ':'ㅂ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㅀ':'ㄹ','ㄻ':'ㅁ'},
SPLIT={'ㄳ':['ㄱ','ㅅ'],'ㄵ':['ㄴ','ㅈ'],'ㄶ':['ㄴ','ㅎ'],'ㄺ':['ㄹ','ㄱ'],'ㄻ':['ㄹ','ㅁ'],'ㄼ':['ㄹ','ㅂ'],'ㄽ':['ㄹ','ㅅ'],'ㄾ':['ㄹ','ㅌ'],'ㄿ':['ㄹ','ㅍ'],'ㅀ':['ㄹ','ㅎ'],'ㅄ':['ㅂ','ㅅ']},
ASP={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'};
function compose(l,v,t){return String.fromCharCode(0xAC00+(l*21+v)*28+t)}
function split(ch){var c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return null;return{l:L[Math.floor(c/588)],v:Math.floor(c%588/28),t:T[c%28]}}
/* Үндсэн дуудлагын дүрэм: холбогдох, ㅎ, хамрын авиа, ㄹ. Чангарах дүрмийг тооцохгүй. */
function read(text){
  return text.split(/(\s+)/).map(function(word){
    var s=Array.from(word).map(function(c){return split(c)||{raw:c}});
    for(var i=0;i<s.length-1;i++){
      var a=s[i],b=s[i+1];if(a.raw!==undefined||b.raw!==undefined||!a.t)continue;
      var sp=SPLIT[a.t];
      if(b.l==='ㅇ'){
        if(a.t==='ㅇ')continue;
        if(a.t==='ㅎ'){a.t='';continue}
        if(sp){a.t=sp[0];b.l=sp[1]==='ㅎ'?sp[0]:sp[1];if(sp[1]==='ㅎ')a.t='';continue}
        if((a.t==='ㄷ'||a.t==='ㅌ')&&b.v===20){b.l=a.t==='ㄷ'?'ㅈ':'ㅊ'}else b.l=a.t;
        a.t='';continue;
      }
      if((a.t==='ㅎ'||a.t==='ㄶ'||a.t==='ㅀ')&&ASP[b.l]){b.l=ASP[b.l];a.t=sp?sp[0]:'';continue}
      var n=NEUT[a.t]||a.t;
      if(b.l==='ㅎ'&&ASP[n]){b.l=ASP[n];a.t='';continue}
      if(b.l==='ㄹ'&&(n==='ㅁ'||n==='ㅇ'))b.l='ㄴ';
      if(n==='ㄴ'&&b.l==='ㄹ')n='ㄹ';
      if(n==='ㄹ'&&b.l==='ㄴ')b.l='ㄹ';
      if(b.l==='ㄴ'||b.l==='ㅁ'){if(n==='ㄱ')n='ㅇ';else if(n==='ㄷ')n='ㄴ';else if(n==='ㅂ')n='ㅁ'}
      a.t=n;
    }
    var prev=null,out='';
    s.forEach(function(x){
      if(x.raw!==undefined){out+=x.raw;prev=null;return}
      var on=CL[x.l];
      if(prev){
        if(VOICED[x.l]&&(!prev.t||'ㄴㄹㅁㅇ'.indexOf(prev.t)>-1))on=VOICED[x.l];
        if(x.l==='ㄹ'&&prev.t==='ㄹ')on='л';
      }
      var v=CV[x.v];
      if((x.l==='ㅅ'||x.l==='ㅆ')&&x.v===20)on=x.l==='ㅅ'?'ш':'щ';
      if((x.l==='ㅈ'||x.l==='ㅉ'||x.l==='ㅊ'))v=v.replace(/^я/,'а').replace(/^ё/,'о').replace(/^ю[үу]/,'ү');
      var t=x.t?(NEUT[x.t]||x.t):'';
      out+=on+v+(t?CT[t]:'');prev={t:t};
    });
    return out;
  }).join('');
}

function dayKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function streak(days,now){
  var d=new Date(now),n=0;if(!days[dayKey(d)])d.setDate(d.getDate()-1);
  while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}
  return n;
}

if(typeof module!=='undefined'){module.exports={streak:streak,dayKey:dayKey,read:read,compose:compose,split:split,L:L,V:V,T:T};}
if(typeof document==='undefined')return;

var main=document.getElementById('ko-main'),DATA=null,STORE='hsk-ko-v1';
var st={tab:'basic',lv:1,unit:'',q:'',done:{},srs:{},best:{},rd:true,days:{},hide:false};
try{var saved=JSON.parse(localStorage.getItem(STORE)||'{}');['lv','done','srs','best','rd','tab','days'].forEach(function(k){if(saved[k]!==undefined)st[k]=saved[k]})}catch(e){}
function save(){try{localStorage.setItem(STORE,JSON.stringify({lv:st.lv,done:st.done,srs:st.srs,best:st.best,rd:st.rd,tab:st.tab,days:st.days}))}catch(e){}}
/* Өдрийн дараалал: карт, асуулт, яриа бүр тоологдоно */
function mark(){var k=dayKey(new Date());st.days[k]=(st.days[k]||0)+1;save()}
function el(tag,attrs){
  var n=document.createElement(tag),i,a;
  for(a in attrs||{}){if(a==='text')n.textContent=attrs[a];else if(a==='on')n.addEventListener('click',attrs[a]);else n.setAttribute(a,attrs[a])}
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c)n.appendChild(typeof c==='string'?document.createTextNode(c):c)}
  return n;
}
function btn(text,fn,pressed){var b=el('button',{type:'button',text:text,on:fn});if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));return b}
function speak(t,lang){if(!window.speechSynthesis)return;lang=lang||'ko-KR';speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang=lang;u.rate=.8;var v=speechSynthesis.getVoices().filter(function(x){return x.lang.replace('_','-').toLowerCase()===lang.toLowerCase()})[0];if(v)u.voice=v;speechSynthesis.speak(u)}
function sayBtn(t){var b=btn('🔊',function(){speak(t)});b.setAttribute('aria-label',t+' сонсох');return b}
function pinyin(zh){return DATA.py[zh]||''}
/* Хятад мөр: ханз + пиньинь + хятад дуу */
function zhLine(zh){
  if(!/[\u4e00-\u9fff]/.test(zh))return el('div',{class:'hint',text:zh});
  var b=btn('🔊 中',function(){speak(zh.replace(/[（(].*?[)）]/g,''),'zh-CN')});b.className='zhsay';b.setAttribute('aria-label',zh+' хятадаар сонсох');
  return el('div',{class:'zhl'},el('span',{class:'zh',lang:'zh',text:zh}),el('span',{class:'py',text:pinyin(zh)}),b);
}
function row(ko,mn,extra,say){
  var m=el('div',{class:'main'},el('div',{class:'ko',lang:'ko',text:ko}),st.rd&&/[가-힣]/.test(ko)?el('div',{class:'rd',text:'['+read(ko)+']'}):null,el('div',{text:mn}),extra?zhLine(extra):null);
  return el('div',{class:'row'},m,sayBtn(say||ko));
}
function allWords(lv){var out=[];DATA.words.forEach(function(u){if(!lv||u.lv===lv)out=out.concat(u.w)});return out}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function chips(list,cur,fn){var d=el('div',{class:'chips'});list.forEach(function(x){d.appendChild(btn(x[1],function(){fn(x[0])},x[0]===cur))});return d}
function lvChips(){return chips([[1,'TOPIK 1'],[2,'TOPIK 2']],st.lv,function(v){st.lv=v;st.unit='';deck=null;quiz=null;save();render()})}
function rdToggle(){return chips([[true,'Кирилл дуудлага харуулах']],st.rd,function(){st.rd=!st.rd;save();render()})}

/* ---------- Анхан шат ---------- */
var openLesson=null,syl={l:0,v:0,t:0};
var JAMO_SAY={'ㄱ':'가','ㄴ':'나','ㄷ':'다','ㄹ':'라','ㅁ':'마','ㅂ':'바','ㅅ':'사','ㅇ':'아','ㅈ':'자','ㅊ':'차','ㅋ':'카','ㅌ':'타','ㅍ':'파','ㅎ':'하','ㄲ':'까','ㄸ':'따','ㅃ':'빠','ㅆ':'싸','ㅉ':'짜'};
function sayOf(s){if(JAMO_SAY[s])return JAMO_SAY[s];var v=V.indexOf(s);return v>-1?compose(11,v,0):s.split(' / ').join(', ')}
var check=null;
function lessonCheck(ls,i){
  var box=el('div',{class:'card'});
  if(!check||check.lesson!==i){box.appendChild(btn('📝 Өөрийгөө шалгах (5 асуулт)',function(){check={lesson:i,q:shuffle(ls.i).slice(0,5),n:0,score:0,pick:null,opts:null};render()}));return box}
  if(check.n>=check.q.length){
    var pass=check.score>=4;
    box.appendChild(el('b',{text:check.score+' / '+check.q.length+(pass?' — сайн байна, хичээл тэмдэглэгдлээ':' — дахиад нэг үзээрэй')}));
    box.appendChild(btn('Дахин',function(){check=null;render()}));return box;
  }
  var w=check.q[check.n];
  if(!check.opts){var seen={};seen[w[1]]=1;check.opts=shuffle(shuffle(ls.i).filter(function(x){if(seen[x[1]])return false;seen[x[1]]=1;return true}).slice(0,3).concat([w]))}
  box.appendChild(el('div',{class:'hint',text:(check.n+1)+' / '+check.q.length}));
  box.appendChild(el('span',{class:'big',lang:'ko',text:w[0]}));
  var o=el('div',{class:'opts'});
  check.opts.forEach(function(x){
    var b=btn(x[1],function(){if(check.pick!==null)return;check.pick=x[0];if(x===w)check.score++;mark();render()});
    if(check.pick!==null){if(x===w)b.className='good';else if(x[0]===check.pick)b.className='bad'}
    o.appendChild(b);
  });
  box.appendChild(o);
  if(check.pick!==null)box.appendChild(btn('Дараах →',function(){check.n++;check.pick=null;check.opts=null;if(check.n>=check.q.length&&check.score>=4){st.done[i]=1;save()}render()}));
  return box;
}
/* Дагаж бичих самбар */
var traceCh='ㄱ';
function tracer(letters){
  if(letters.indexOf(traceCh)<0)traceCh=letters[0];
  var box=el('div',{class:'card'},el('b',{text:'✍️ Дагаж бичих'}),el('div',{class:'hint',text:'Үсгээ сонгоод бүдэг хэлбэрийг хуруугаараа дага. Зурах дараалал: дээрээс доош, зүүнээс баруун.'}));
  var pick=el('div',{class:'chips'}),cv=el('canvas',{width:300,height:300,class:'trace','aria-label':'Бичих самбар'}),cx=cv.getContext('2d'),down=false;
  function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
  function clear(){cx.clearRect(0,0,300,300);cx.fillStyle=css('--line');cx.font='220px system-ui,"Noto Sans KR",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(traceCh,150,160)}
  letters.forEach(function(ch){var b=btn(ch,function(){traceCh=ch;Array.prototype.forEach.call(pick.children,function(x){x.setAttribute('aria-pressed',String(x===b))});clear();speak(sayOf(ch))},ch===traceCh);pick.appendChild(b)});
  function at(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]}
  cv.addEventListener('pointerdown',function(e){down=true;cv.setPointerCapture(e.pointerId);var p=at(e);cx.strokeStyle=css('--accent');cx.lineWidth=12;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0]+.1,p[1]);cx.stroke()});
  cv.addEventListener('pointermove',function(e){if(!down)return;var p=at(e);cx.lineTo(p[0],p[1]);cx.stroke()});
  ['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(){down=false})});
  box.appendChild(pick);box.appendChild(cv);box.appendChild(btn('Арилгах',clear));clear();return box;
}
function nextStep(){
  var next=-1;for(var i=0;i<DATA.basics.length;i++)if(!st.done[i]){next=i;break}
  if(next>-1)return btn('▶ Үргэлжлүүлэх: '+DATA.basics[next].t,function(){openLesson=next;render()});
  return btn('▶ Дараагийн алхам: TOPIK 1 карт',function(){st.tab='cards';st.lv=1;deck=null;save();render()});
}
function basic(){
  var n=Object.keys(st.done).length;
  main.appendChild(el('div',{class:'card'},el('b',{text:'Ахиц: '+n+' / '+DATA.basics.length+' хичээл'}),el('progress',{max:DATA.basics.length,value:n}),el('div',{class:'hint',text:'🔥 Дараалсан өдөр: '+streak(st.days,Date.now())+' · өнөөдөр '+(st.days[dayKey(new Date())]||0)+' дасгал'}),nextStep()));
  DATA.basics.forEach(function(ls,i){
    var card=el('section',{class:'card'}),open=openLesson===i;
    var head=btn((st.done[i]?'✅ ':'')+ls.t,function(){openLesson=open?null:i;render()});
    head.setAttribute('aria-expanded',String(open));card.appendChild(head);
    if(open){
      card.appendChild(el('p',{text:ls.n}));
      var g=el('div',{class:'grid'}),lesson3=i===2;
      ls.i.forEach(function(x){g.appendChild(el('button',{type:'button',on:function(){speak(sayOf(x[0]))}},el('span',{class:'ko',lang:'ko',text:x[0]}),el('small',{text:x[1]}),el('small',{class:'hint',text:x[2]})))});
      card.appendChild(g);
      if(lesson3)card.appendChild(builder());
      var letters=ls.i.map(function(x){return x[0]}).filter(function(x){return x.length===1&&/[ㄱ-ㅣ가-힣]/.test(x)});
      if(i<5&&letters.length)card.appendChild(tracer(letters));
      if(ls.e.length){card.appendChild(el('b',{text:'Жишээ'}));ls.e.forEach(function(x){card.appendChild(row(x[0],x[1],x[2]))})}
      card.appendChild(lessonCheck(ls,i));
      card.appendChild(btn(st.done[i]?'Тэмдэглэгээг болих':'✓ Үзсэн',function(){if(st.done[i])delete st.done[i];else{st.done[i]=1;openLesson=i+1<DATA.basics.length?i+1:null}save();render()}));
    }
    main.appendChild(card);
  });
}
function builder(){
  var box=el('div',{class:'card'},el('b',{text:'Үе угсрагч'})),out=el('span',{class:'big',lang:'ko'}),rd=el('div',{class:'hint'});
  function upd(){var c=compose(syl.l,syl.v,syl.t);out.textContent=c;rd.textContent='['+read(c)+']'}
  var g=el('div',{class:'build'});
  [['l',L,'Эхний гийгүүлэгч'],['v',V,'Эгшиг'],['t',T,'Төгсгөл (받침)']].forEach(function(d){
    var s=el('select',{'aria-label':d[2]});
    d[1].forEach(function(x,i){s.appendChild(el('option',{value:i,text:x||'—'}))});
    s.value=syl[d[0]];s.addEventListener('change',function(){syl[d[0]]=+s.value;upd()});g.appendChild(s);
  });
  box.appendChild(g);box.appendChild(out);box.appendChild(rd);box.appendChild(btn('🔊 Сонсох',function(){speak(compose(syl.l,syl.v,syl.t))}));upd();return box;
}

/* ---------- Үг ---------- */
function words(){
  main.appendChild(lvChips());main.appendChild(rdToggle());
  var q=el('input',{type:'search',placeholder:'Хайх: солонгос, монгол эсвэл хятадаар','aria-label':'Үг хайх'});q.value=st.q;main.appendChild(q);
  var units=DATA.words.filter(function(u){return u.lv===st.lv});
  main.appendChild(chips([['','Бүгд']].concat(units.map(function(u){return[u.t,u.t]})),st.unit,function(v){st.unit=v;render()}));
  var list=el('div',{class:'card'});main.appendChild(list);
  function fill(){
    var k=st.q.trim().toLowerCase(),src=[];
    (k?DATA.words:units.filter(function(u){return!st.unit||u.t===st.unit})).forEach(function(u){src=src.concat(u.w)});
    if(k)src=src.filter(function(w){return w.join(' ').toLowerCase().indexOf(k)>-1});
    list.textContent='';list.appendChild(el('div',{class:'hint',text:src.length+' үг · мөр бүр: солонгос, монгол, 中文'}));
    src.forEach(function(w){list.appendChild(row(w[0],w[1],w[2]))});
  }
  q.addEventListener('input',function(){st.q=q.value;fill()});fill();
}

/* ---------- Дүрэм ---------- */
function gram(){
  main.appendChild(lvChips());main.appendChild(rdToggle());
  DATA.grammar.filter(function(g){return g.lv===st.lv}).forEach(function(g){
    var c=el('section',{class:'card'},el('h2',{lang:'ko',text:g.p}),el('p',{text:g.m}));
    g.e.forEach(function(x){c.appendChild(row(x[0],x[1],x[2]))});main.appendChild(c);
  });
}

/* ---------- Яриа ---------- */
function talk(){
  main.appendChild(rdToggle());
  main.appendChild(chips([[true,'Орчуулгыг нууж өөрийгөө шалгах']],st.hide,function(){st.hide=!st.hide;render()}));
  DATA.dialogs.forEach(function(d){
    var c=el('section',{class:'card'},el('h2',{text:d.t}));
    d.l.forEach(function(x){
      var r=row(x[1],x[2],x[3]);r.insertBefore(el('b',{class:'who',text:x[0]}),r.firstChild);
      if(st.hide){var m=r.querySelector('.main'),hidden=Array.prototype.slice.call(m.children,st.rd?2:1);hidden.forEach(function(n){n.hidden=true});
        var show=btn('Орчуулга харах',function(){hidden.forEach(function(n){n.hidden=false});show.remove();mark()});m.appendChild(show)}
      c.appendChild(r);
    });
    c.appendChild(btn('▶ Бүгдийг сонсох',function(){
      if(!window.speechSynthesis)return;speechSynthesis.cancel();
      d.l.forEach(function(x){var u=new SpeechSynthesisUtterance(x[1]);u.lang='ko-KR';u.rate=.8;u.pitch=x[0]==='A'?1:1.2;speechSynthesis.speak(u)});mark();
    }));
    main.appendChild(c);
  });
}

/* ---------- 中 ↔ 한 харьцуулах ---------- */
var sec='same',game=null;
function compare(){
  main.appendChild(chips([['same','Ижил ханз'],['false','Андуурдаг үг'],['sound','Авианы зүй'],['gram','Дүрэм'],['game','Таах тоглоом']],sec,function(v){sec=v;game=null;render()}));
  var H=DATA.hanja;
  if(sec==='same'||sec==='false'){
    main.appendChild(el('p',{class:'hint',text:sec==='same'?'Солонгос үгийн их хэсэг нь хятад ханзнаас гаралтай. Хятад үгээ мэдвэл эдгээрийг хурдан тогтооно.':'Ханз нь адил ч утга нь өөр. Эдгээрийг тусад нь цээжил.'}));
    var list=el('div',{class:'card'});
    H[sec].forEach(function(r){list.appendChild(pair(r))});main.appendChild(list);
  }else if(sec==='sound'){
    main.appendChild(el('p',{class:'hint',text:'Энэ нь ойролцоо зүй тогтол, бүх үгэнд тохирохгүй.'}));
    H.sound.forEach(function(s){
      var c=el('section',{class:'card'},el('h2',{text:s.t}));
      s.r.forEach(function(x){c.appendChild(el('div',{class:'row'},el('div',{class:'main duo'},zhLine(x[0]),el('div',{class:'arrow',text:'→'}),el('div',{},el('span',{class:'ko',lang:'ko',text:x[2]}),el('div',{class:'rd',text:'['+read(x[2])+']'}))),sayBtn(x[2])))});
      main.appendChild(c);
    });
  }else if(sec==='gram'){
    DATA.compare.forEach(function(g){
      main.appendChild(el('section',{class:'card'},el('h2',{text:g.t}),el('p',{class:'hint',text:g.n}),
        el('div',{class:'side ko-side'},el('b',{text:'한'}),el('div',{class:'main'},el('div',{class:'ko',lang:'ko',text:g.ko}),el('div',{class:'rd',text:'['+read(g.ko)+']'})),sayBtn(g.ko)),
        el('div',{class:'side zh-side'},el('b',{text:'中'}),el('div',{class:'main'},zhLine(g.zh))),
        el('div',{text:g.mn})));
    });
  }else hanjaGame();
}
function pair(r){
  return el('div',{class:'row'},el('div',{class:'main'},
    el('div',{class:'duo'},el('span',{class:'ko',lang:'ko',text:r[0]}),el('span',{class:'rd',text:'['+read(r[0])+']'}),el('span',{class:'hanja',lang:'zh-Hant',text:r[1]})),
    zhLine(r[2]),el('div',{text:r[3]})),sayBtn(r[0]));
}
function hanjaGame(){
  var all=DATA.hanja.same;
  if(!game)game={q:shuffle(all).slice(0,10),i:0,score:0,pick:null,opts:null};
  if(game.i>=game.q.length){main.appendChild(el('div',{class:'card'},el('b',{text:'Дүн: '+game.score+' / '+game.q.length}),btn('Дахин',function(){game=null;render()})));return}
  var w=game.q[game.i];
  if(!game.opts)game.opts=shuffle(shuffle(all).filter(function(x){return x[0]!==w[0]}).slice(0,3).concat([w]));
  var c=el('div',{class:'card'},el('div',{class:'hint',text:(game.i+1)+' / '+game.q.length+' · Энэ хятад үг солонгосоор аль нь вэ?'}),el('span',{class:'big',lang:'zh',text:w[2]}),el('div',{class:'py center',text:pinyin(w[2])}));
  var o=el('div',{class:'opts'});
  game.opts.forEach(function(x){
    var b=btn(x[0],function(){if(game.pick!==null)return;game.pick=x[0];if(x===w)game.score++;speak(w[0]);mark();render()});
    if(game.pick!==null){if(x===w)b.className='good';else if(x[0]===game.pick)b.className='bad'}
    o.appendChild(b);
  });
  c.appendChild(o);
  if(game.pick!==null){c.appendChild(el('p',{text:w[0]+' ['+read(w[0])+'] · '+w[1]+' · '+w[3]}));c.appendChild(btn('Дараах →',function(){game.i++;game.pick=null;game.opts=null;render()}))}
  main.appendChild(c);
}

/* ---------- Карт (SRS) ---------- */
var deck=null,flipped=false,DAYS=[0,1,2,4,8,16,32];
function cards(){
  main.appendChild(lvChips());
  if(!deck){
    var now=Date.now(),all=allWords(st.lv);
    var due=all.filter(function(w){var s=st.srs[w[0]];return s&&s.due<=now});
    var fresh=all.filter(function(w){return!st.srs[w[0]]}).slice(0,10);
    deck=shuffle(due).concat(fresh);flipped=false;
  }
  var learned=allWords(st.lv).filter(function(w){return st.srs[w[0]]&&st.srs[w[0]].box>=3}).length;
  main.appendChild(el('div',{class:'hint',text:'Үлдсэн: '+deck.length+' · Сайн тогтоосон: '+learned+' / '+allWords(st.lv).length}));
  if(!deck.length){main.appendChild(el('div',{class:'card'},el('b',{text:'Өнөөдрийн карт дууслаа 🎉'}),el('div',{class:'chips'},btn('Дараагийн 10 шинэ үг',function(){deck=null;render()}))));return}
  var w=deck[0],c=el('div',{class:'card'},el('span',{class:'big',lang:'ko',text:w[0]}),sayBtn(w[0]));
  if(flipped){c.appendChild(el('p',{class:'rd',text:'['+read(w[0])+']'}));c.appendChild(el('p',{text:w[1]}));c.appendChild(zhLine(w[2]))}
  main.appendChild(c);
  function grade(ok){
    var s=st.srs[w[0]]||{box:0};s.box=ok?Math.min(s.box+1,6):0;s.due=Date.now()+DAYS[s.box]*864e5;st.srs[w[0]]=s;
    deck.shift();if(!ok)deck.push(w);flipped=false;mark();render();
  }
  main.appendChild(el('div',{class:'chips'},flipped?btn('✗ Мартсан',function(){grade(false)}):btn('Утгыг харах',function(){flipped=true;render()}),flipped?btn('✓ Мэдсэн',function(){grade(true)}):null));
}

/* ---------- Дасгал ба шалгалт ---------- */
var quiz=null,mode='mean';
var MODES=[['mean','Утга таах'],['rev','Солонгосоор нь'],['listen','Сонсоод таах'],['type','Бичих'],['zh','中文 → 한국어']];
function newQuiz(kind,count){
  var pool=allWords(st.lv);
  quiz={kind:kind,items:shuffle(pool).slice(0,count),i:0,score:0,pool:pool,picked:null,exam:count>10,wrong:[]};
}
function question(){
  var w=quiz.items[quiz.i],kind=quiz.kind==='mix'?['mean','rev','listen','zh'][quiz.i%4]:quiz.kind;
  var c=el('div',{class:'card'},el('div',{class:'hint',text:(quiz.i+1)+' / '+quiz.items.length+' · оноо '+quiz.score}));
  if(kind==='listen'){c.appendChild(btn('🔊 Сонсох',function(){speak(w[0])}));if(quiz.picked===null)speak(w[0])}
  else c.appendChild(el('span',{class:'big',text:kind==='mean'?w[0]:kind==='zh'?w[2]:w[1]}));
  var answer=function(x){return kind==='mean'||kind==='listen'?x[1]:x[0]};
  function done(ok,given){mark();quiz.picked=given;quiz.ok=ok;if(ok)quiz.score++;else quiz.wrong.push(w);render()}
  if(kind==='type'){
    var inp=el('input',{type:'text',lang:'ko',autocomplete:'off',placeholder:'Солонгосоор бич (한글 гар)','aria-label':'Хариулт'});
    if(quiz.picked!==null){inp.value=quiz.picked;inp.disabled=true}
    c.appendChild(inp);
    if(quiz.picked===null)c.appendChild(el('div',{class:'chips'},btn('Шалгах',function(){var v=inp.value.trim();if(v)done(v===w[0],v)})));
  }else{
    if(!quiz.opts){
      var seen={};seen[answer(w)]=1;
      var other=shuffle(quiz.pool).filter(function(x){var a=answer(x);if(seen[a]||x[1]===w[1]||x[2]===w[2])return false;seen[a]=1;return true}).slice(0,3);
      quiz.opts=shuffle(other.concat([w]));
    }
    var o=el('div',{class:'opts'});
    quiz.opts.forEach(function(x){
      var b=btn(answer(x),function(){if(quiz.picked===null)done(x===w,x[0])});
      if(quiz.picked!==null){if(x===w)b.className='good';else if(x[0]===quiz.picked)b.className='bad'}
      o.appendChild(b);
    });
    c.appendChild(o);
  }
  if(quiz.picked!==null){
    c.appendChild(el('p',{text:(quiz.ok?'✓ Зөв: ':'✗ Зөв хариулт: ')+w[0]+' ['+read(w[0])+'] — '+w[1]+' · '+w[2]+' '+pinyin(w[2])}));
    c.appendChild(btn('Дараах →',function(){quiz.i++;quiz.picked=null;quiz.opts=null;render()}));
  }
  main.appendChild(c);
}
function result(){
  var pct=Math.round(quiz.score/quiz.items.length*100),key=(quiz.exam?'exam':quiz.kind)+st.lv;
  if(!(st.best[key]>=pct)){st.best[key]=pct;save()}
  var c=el('div',{class:'card'},el('b',{text:'Дүн: '+quiz.score+' / '+quiz.items.length+' ('+pct+'%)'}),el('div',{class:'hint',text:'Шилдэг: '+st.best[key]+'%'}));
  quiz.wrong.forEach(function(w){c.appendChild(row(w[0],w[1],w[2]))});
  c.appendChild(btn('Дахин',function(){quiz=null;render()}));main.appendChild(c);
}
function play(){
  main.appendChild(lvChips());
  main.appendChild(chips(MODES,mode,function(v){mode=v;quiz=null;render()}));
  if(!quiz)newQuiz(mode,10);
  if(quiz.i>=quiz.items.length)result();else question();
}
function exam(){
  main.appendChild(lvChips());
  if(!quiz){
    main.appendChild(el('div',{class:'card'},el('b',{text:'TOPIK '+st.lv+' үгийн сорил'}),el('p',{class:'hint',text:'30 асуулт: утга, солонгос үг, сонсгол, хятад үг холимог. Энэ нь албан ёсны TOPIK шалгалтын загвар биш, үгийн сангийн шалгалт.'}),btn('Эхлэх',function(){newQuiz('mix',30);render()})));
    return;
  }
  if(quiz.i>=quiz.items.length)result();else question();
}

var VIEWS={basic:basic,words:words,gram:gram,talk:talk,compare:compare,cards:cards,play:play,exam:exam};
function render(){
  var y=window.scrollY;main.textContent='';
  document.querySelectorAll('.ko-tabs button').forEach(function(b){if(b.dataset.tab===st.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  VIEWS[st.tab]();window.scrollTo(0,y);
}
document.querySelectorAll('.ko-tabs button').forEach(function(b){b.addEventListener('click',function(){st.tab=b.dataset.tab;quiz=null;deck=null;check=null;game=null;save();window.scrollTo(0,0);if(DATA)render()})});
if(!VIEWS[st.tab])st.tab='basic';
function voiceCheck(){var vs=window.speechSynthesis?speechSynthesis.getVoices():[];document.getElementById('ko-voice').hidden=!window.speechSynthesis?false:!vs.length||vs.some(function(v){return /^ko/i.test(v.lang)})}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=voiceCheck;voiceCheck();
fetch('data/korean.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){DATA=d;render()}).catch(function(){main.textContent='Өгөгдөл ачаалж чадсангүй. Интернэтээ шалгаад хуудсыг дахин нээнэ үү.'});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
