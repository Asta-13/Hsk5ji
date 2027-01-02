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
      /* 학꾜 → «хаккёо» (гурван к бичихгүй) */
      if(prev&&prev.t&&on.length===2&&on===CT[prev.t]+CT[prev.t])on=CT[prev.t];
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
var NEW_PER_DAY=10;
var PHASES=[
  {from:0,to:14,lv:0,name:'한글 үсэг ба дуудлага'},
  {from:14,to:104,lv:1,name:'TOPIK 1 · анхан шат'},
  {from:104,to:194,lv:2,name:'TOPIK 2 · суурь харилцаа'},
  {from:194,to:284,lv:3,name:'TOPIK 3 · дунд шат'},
  {from:284,to:374,lv:4,name:'TOPIK 4 · ахисан дунд шат'},
  {from:374,to:464,lv:5,name:'TOPIK 5 · ахисан шат'},
  {from:464,to:554,lv:6,name:'TOPIK 6 · өндөр түвшин'},
  {from:554,to:584,lv:6,exam:true,name:'Шалгалтын бэлтгэл'}];
var PLAN_DAYS=584;
function planDay(start,now){
  var a=start.split('-'),d=new Date(now);
  return Math.max(0,Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(+a[0],a[1]-1,+a[2]))/864e5));
}
function phaseOf(d,list){var P=list||PHASES;for(var i=0;i<P.length;i++)if(d<P[i].to)return P[i];return P[P.length-1]}
/* 6 сарын хурдан зам: TOPIK 4 хүртэл, өдөрт 20 шинэ үг */
var FAST=[
  {from:0,to:10,lv:0,name:'한글 үсэг ба дуудлага'},
  {from:10,to:40,lv:1,name:'TOPIK 1 · анхан шат'},
  {from:40,to:70,lv:2,name:'TOPIK 2 · суурь харилцаа'},
  {from:70,to:120,lv:3,name:'TOPIK 3 · дунд шат'},
  {from:120,to:168,lv:4,name:'TOPIK 4 · ахисан дунд шат'},
  {from:168,to:182,lv:4,exam:true,name:'Шалгалтын бэлтгэл'}];
/* Жишиг шалгалтын барагцаа түвшин. I: сонсох+унших (%), II: бичихийг оруулаагүй, 300 оноонд хөрвүүлнэ */
function estimate(type,lp,rp){
  var score=type===1?Math.round(lp+rp):Math.round((lp+rp)*1.5),cut=type===1?[[140,2],[80,1]]:[[230,6],[190,5],[150,4],[120,3]];
  for(var i=0;i<cut.length;i++)if(score>=cut[i][0])return{score:score,level:cut[i][1]};
  return{score:score,level:0};
}
/* Алдааны дэвтэр: дараалан 2 зөв хариулбал гарна (бичлэг нь синкэд үлдэнэ) */
function noteAnswer(mis,key,ok,data,now){
  var m=mis[key];
  if(!ok){mis[key]=Object.assign({},data,{n:((m&&m.n)||0)+1,ok:0,at:now})}
  else if(m&&m.ok<2){m.ok++;m.at=now}
}
/* Хоёр төхөөрөмжийн ахицыг нэгтгэнэ; өгөгдөл алдахгүй байх талд нь */
function mergeProgress(a,b){
  a=a||{};b=b||{};
  var nw=(b.mod||0)>(a.mod||0)?b:a,old=nw===a?b:a,out=Object.assign({},old,nw);
  function keys(x,y){return Object.keys(Object.assign({},x,y))}
  function by(f,pick){var x=a[f]||{},y=b[f]||{},r={};keys(x,y).forEach(function(k){r[k]=x[k]===undefined?y[k]:y[k]===undefined?x[k]:pick(x[k],y[k],k)});out[f]=r}
  var max=function(x,y){return Math.max(x,y)},latest=function(x,y){return (y.at||0)>(x.at||0)?y:x};
  by('days',max);
  // Matching records are elapsed seconds. A shorter result is better.
  by('best',function(x,y,key){return /^match[1-6]$/.test(key)?Math.min(x,y):max(x,y)});by('units',max);by('done',max);by('unstar',max);by('stars',latest);by('mis',latest);
  by('course',function(x,y){
    return Object.assign({},latest(x,y),{done:!!(x.done||y.done),best:Math.max(x.best||0,y.best||0)});
  });
  by('srs',function(x,y){var p=(x.at||0)-(y.at||0);return p>0?x:p<0?y:(y.due>x.due?y:x)});
  Object.keys(out.stars).forEach(function(k){if((out.unstar[k]||0)>(out.stars[k].at||0))delete out.stars[k]});
  out.drafts=Object.assign({},old.drafts,nw.drafts);
  out.xp=Math.max(a.xp||0,b.xp||0);out.stage=nw.stage===undefined?(old.stage||0):nw.stage;
  var pa=a.planAt||0,pb=b.planAt||0,ps=pb>pa?b:pa>pb?a:(nw.plan?nw:old);
  out.plan=ps.plan?JSON.parse(JSON.stringify(ps.plan)):null;out.planAt=Math.max(pa,pb);
  var other=ps===a?b:a;
  if(out.plan&&other.plan&&other.plan.start===out.plan.start)Object.keys(other.plan.done||{}).forEach(function(d){out.plan.done[d]=Object.assign({},other.plan.done[d],out.plan.done[d])});
  var seen={};out.mocks=(a.mocks||[]).concat(b.mocks||[]).filter(function(m){if(seen[m.t])return false;seen[m.t]=1;return true}).sort(function(x,y){return x.t-y.t}).slice(-10);
  out.mod=Math.max(a.mod||0,b.mod||0);
  return out;
}
function streak(days,now){
  var d=new Date(now),n=0;if(!days[dayKey(d)])d.setDate(d.getDate()-1);
  while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}
  return n;
}

/* ---------- Үйл үг хувиргагч ---------- */
/* ㅂ, ㄷ, 으, 르, ㄹ дүрмийн бус хувирал, эгшгийн хураалт */
var BIRR=['덥다','춥다','어렵다','쉽다','무섭다','부끄럽다','외롭다','즐겁다','맵다','가볍다','무겁다','귀엽다','아름답다','가깝다','반갑다'],
DIRR=['듣다','걷다','묻다'];
function setSyl(ch,o){var s=split(ch),l=o.l!==undefined?o.l:L.indexOf(s.l),v=o.v!==undefined?o.v:s.v,t=o.t!==undefined?o.t:T.indexOf(s.t);return compose(l,v,t)}
/* 아/어 залгасан хэлбэр (요, 서, 도, ㅆ어요-гийн суурь) */
function aeo(dict){
  var stem=dict.slice(0,-1),head=stem.slice(0,-1),last=stem.slice(-1),s=split(last),V_=function(x){return V.indexOf(x)};
  if(last==='하')return head+'해';
  if(BIRR.indexOf(dict)>-1)return head+setSyl(last,{t:0})+'워';
  var yang=function(ch){var q=split(ch);return q&&(q.v===V_('ㅏ')||q.v===V_('ㅗ'))};
  if(DIRR.indexOf(dict)>-1){var x=setSyl(last,{t:T.indexOf('ㄹ')});return head+x+(yang(last)?'아':'어')}
  if(!s.t){
    var v=V[s.v];
    if(v==='ㅡ'){
      var prev=head.slice(-1),p=prev&&split(prev);
      if(s.l==='ㄹ'&&p&&!p.t)return head.slice(0,-1)+setSyl(prev,{t:T.indexOf('ㄹ')})+(yang(prev)?'라':'러');
      return head+setSyl(last,{v:V_(prev&&yang(prev)?'ㅏ':'ㅓ')});
    }
    if(v==='ㅏ'||v==='ㅓ'||v==='ㅐ'||v==='ㅔ'||v==='ㅕ')return stem;
    if(v==='ㅗ')return head+setSyl(last,{v:V_('ㅘ')});
    if(v==='ㅜ')return head+setSyl(last,{v:V_('ㅝ')});
    if(v==='ㅣ')return head+setSyl(last,{v:V_('ㅕ')});
    if(v==='ㅚ')return head+setSyl(last,{v:V_('ㅙ')});
    return stem+'어';
  }
  return stem+(yang(last)?'아':'어');
}
function conjugate(dict){
  if(dict.slice(-1)!=='다'||!split(dict.slice(-2,-1)))return null;
  var stem=dict.slice(0,-1),head=stem.slice(0,-1),last=stem.slice(-1),s=split(last),a=aeo(dict),al=a.slice(-1),fut;
  var past=a.slice(0,-1)+setSyl(al,{t:T.indexOf('ㅆ')})+'어요';
  if(BIRR.indexOf(dict)>-1)fut=head+setSyl(last,{t:0})+'울';
  else if(DIRR.indexOf(dict)>-1)fut=head+setSyl(last,{t:T.indexOf('ㄹ')})+'을';
  else if(!s.t)fut=head+setSyl(last,{t:T.indexOf('ㄹ')});
  else if(s.t==='ㄹ')fut=stem;
  else fut=stem+'을';
  return{now:a+'요',past:past,future:fut+' 거예요',want:stem+'고 싶어요',neg:'안 '+a+'요',because:a+'서'};
}

function analyzeKoreanSentence(input){
  var original=String(input||''),text=original.trim().replace(/[ \t]+/g,' '),issues=[];
  function add(kind,title,detail,before,after){
    issues.push({kind:kind,title:title,detail:detail,before:before||'',after:after||''});
  }
  if(!text)return{normalized:'',issues:[{kind:'info',title:'Эхлээд өгүүлбэр бичээрэй',detail:'Жишээ өгүүлбэрээс сонгох эсвэл өөрийн мэдэх үгээр 3–8 үгтэй өгүүлбэр бичээд шалгаарай.'}],count:0};
  if(!/[가-힣]/.test(text)){
    add('warn','Солонгос үсэг олдсонгүй','Өгүүлбэрээ 한글 үсгээр бичээрэй. Жишээ: 저는 학교에 가요.');
    return{normalized:text,issues:issues,count:Array.from(text).length};
  }
  if(/[ \t]{2,}/.test(original))add('fix','Илүү зай байна','Үг хооронд нэг зай үлдээгээрэй.',original.trim().replace(/[ \t]+/g,' '),text);
  var spaced=text
    .replace(/안(?=(?:먹|가|오|하|보|읽|마시|자|배우|공부|만나|좋아|싫어|기다리|듣|쓰|입|사|보내|일하|운동하))/g,'안 ')
    .replace(/(수)(있|없)(?=다|어요|습니다|습니까|을|는|고|지)/g,'$1 $2')
    .replace(/것(?=같)/g,'것 ');
  if(spaced!==text){
    add('fix','Үг хоорондын зай','Эдгээр хэллэгийг тусад нь бичдэг.',''+text,spaced);
    text=spaced;
  }
  var particleRules=[
    {re:/(한국어|한국말|영어|일본어|중국어)가 (공부(?:해|하|합))/g,to:'$1를 $2',title:'Үйлдлийн тусагдахуун -를/-을',detail:'공부하다 үйл үгийн өмнө сурч байгаа хэлээ тусагдахуун болгон -를/-을 хэрэглэнэ.'},
    {re:/밥이 (먹(?:어|습니다|어요|었))/g,to:'밥을 $1',title:'먹다-тай -을/-를 хэрэглэнэ',detail:'밥 бол 먹다 үйл үгийн тусагдахуун тул 밥을 먹어요 гэж хэлнэ.'},
    {re:/학교를 (가(?:요|요|ㅂ니다|ㄴ다)?)/g,to:'학교에 $1',title:'Очих газрын -에',detail:'가다-тай очих газрыг ихэвчлэн -에 гэж тэмдэглэнэ: 학교에 가요.'},
    {re:/집을 (가(?:요|요|ㅂ니다|ㄴ다)?)/g,to:'집에 $1',title:'Очих газрын -에',detail:'가다-тай очих газрыг ихэвчлэн -에 гэж тэмдэглэнэ: 집에 가요.'}
  ];
  particleRules.forEach(function(rule){
    var next=text.replace(rule.re,rule.to);
    if(next!==text){add('fix',rule.title,rule.detail,text,next);text=next}
  });
  var last=text.match(/(^| )([가-힣]+다)([.!?]?)$/);
  if(last&&last[2]!=='이다'&&last[2]!=='아니다'){
    var form=conjugate(last[2]);
    if(form&&form.now){
      var next=text.slice(0,last.index)+last[1]+form.now+last[3];
      add('suggest','Ярианы эелдэг хэлбэр','Толь бичгийн -다 хэлбэрийг өдөр тутмын эелдэг ярианд ихэвчлэн -아요/-어요 болгоно.',text,next);
    }
  }
  if(!/[.!?。]$/.test(text))add('suggest','Цэг тэмдэг нэмээрэй','Бичгийн өгүүлбэрийн төгсгөлд цэг тавих нь уншихад ойлгомжтой болгоно.',text,text+'.');
  if(Array.from(text).length<4)add('info','Өгүүлбэрээ дэлгэрүүлээрэй','Нэг үгнээс эхэлсэн нь сайн. Дараа нь хэн? хаана? юу хийж байна? гэсэн мэдээлэл нэмээрэй.');
  if(issues.length===0)add('good','Эхний шалгалт OK','Танигдсан түгээмэл бичлэгийн алдаа илэрсэнгүй. Энэ нь өгүүлбэрийн бүх дүрэм, утга 100% зөв гэсэн баталгаа биш.');
  return{normalized:text,issues:issues,count:Array.from(text).length};
}
if(typeof module!=='undefined'){module.exports={distinct:distinct,practiceOptions:practiceOptions,levelRoute:levelRoute,analyzeSentence:analyzeKoreanSentence,kindOf:function(k){return kindOf(k)},search:function(rows,k){return searchBank(rows,k)},conjugate:conjugate,streak:streak,dayKey:dayKey,read:read,compose:compose,planDay:planDay,phaseOf:phaseOf,PHASES:PHASES,FAST:FAST,estimate:estimate,noteAnswer:noteAnswer,merge:mergeProgress,split:split,L:L,V:V,T:T};}
if(typeof document==='undefined')return;

var main=document.getElementById('ko-main'),DATA=null,STORE='hsk-ko-v1';
var st={tab:'basic',lv:1,unit:'',q:'',done:{},course:{},srs:{},best:{},rd:true,days:{},hide:false,units:{},xp:0,stage:0,stars:{},wlv:1,glv:1,plan:null,drafts:{},coach:'',rev:false,mis:{},mocks:[],unstar:{},mod:0,planAt:0,owner:''};
var KEYS=['lv','course','done','srs','best','rd','days','units','xp','stage','stars','wlv','glv','plan','drafts','coach','rev','mis','mocks','unstar','mod','planAt','owner'];
function snapshot(){var o={};KEYS.forEach(function(k){o[k]=st[k]});return o}
try{var saved=JSON.parse(localStorage.getItem(STORE)||'{}');KEYS.forEach(function(k){if(saved[k]!==undefined)st[k]=saved[k]})}catch(e){}
function store(){try{localStorage.setItem(STORE,JSON.stringify(snapshot()))}catch(e){
  if(!document.getElementById('ko-storage'))main.before(el('p',{id:'ko-storage',class:'ko-warn',text:'Ахиц хадгалагдсангүй. Хөтчийн хадгалах зайг шалгаарай.'}));
}}
function save(){st.mod=Date.now();store();queueSync()}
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
function allWords(lv){var out=[];if(lv>=3&&lv<=6&&BANK[lv])return BANK[lv].map(function(r){return[r[0],r[4],r[6],r[8]]});DATA.words.forEach(function(u){if(!lv||u.lv===lv)out=out.concat(u.w)});return out}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function chips(list,cur,fn){var d=el('div',{class:'chips'});list.forEach(function(x){d.appendChild(btn(x[1],function(){fn(x[0])},x[0]===cur))});return d}
function lvChips(){
  return lvRow(st.lv,6,function(v){go(st.tab+'-'+v)});
}
// The dictionary keeps every sense. A round needs one unambiguous tile per answer.
function distinct(rows,columns){
  const seen=columns.map(()=>new Set());
  return rows.filter(row=>{
    if(columns.some((col,i)=>!row[col]||seen[i].has(row[col])))return false;
    columns.forEach((col,i)=>seen[i].add(row[col]));
    return true;
  });
}
function practiceOptions(pool,word){
  const other=pool.filter(x=>x[0]!==word[0]&&x[1]!==word[1]&&(!word[2]||x[2]!==word[2]));
  return shuffle(distinct(shuffle(other),[0,1]).slice(0,3).concat([word]));
}
function rdToggle(){return chips([[true,'Кирилл дуудлага харуулах']],st.rd,function(){st.rd=!st.rd;save();render()})}

/* ---------- Анхан шат ---------- */
var syl={l:0,v:0,t:0};
var JAMO_SAY={'ㄱ':'가','ㄴ':'나','ㄷ':'다','ㄹ':'라','ㅁ':'마','ㅂ':'바','ㅅ':'사','ㅇ':'아','ㅈ':'자','ㅊ':'차','ㅋ':'카','ㅌ':'타','ㅍ':'파','ㅎ':'하','ㄲ':'까','ㄸ':'따','ㅃ':'빠','ㅆ':'싸','ㅉ':'짜'};
function sayOf(s){if(JAMO_SAY[s])return JAMO_SAY[s];var v=V.indexOf(s);return v>-1?compose(11,v,0):s.split(' / ').join(', ')}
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
var beginnerLessons;
function topikStart(){go('topik-1')}
function basic(){
  var intro=el('section',{class:'card beginner-start'},
    el('h2',{text:'Солонгос хэлийг тэгээс эхэлье'}),
    el('p',{text:'Өдөр бүрийн энгийн арга · Үсгээ сонсож даган хэлээд, бичиж үзээрэй. Дараа нь өгүүлбэр бүтээж, алдсан хэсгээ давтана.'}),
    el('p',{class:'hint',text:'Кирилл галиг ойролцоо дуудлагыг л заана. Боломжтой бол аудиотой хамт сураарай.'}));
  main.appendChild(intro);
  Course.catalog(main,'ko',beginnerLessons,st);
  main.appendChild(btn('TOPIK 1 эхлэх →',topikStart));
  if(DATA.guide)main.appendChild(guide());
}
function beginnerLesson(){
  var id=Number(location.hash.slice(8));
  if(!beginnerLessons[id-1])return basic();
  Course.lesson(main,{
    lang:'ko',id:id,list:beginnerLessons,state:st,sound:sayOf,
    save:function(n,r){
      r.title=beginnerLessons[n-1].t;
      st.course[n]=r;
      if(n<=DATA.basics.length&&r.done)st.done[n-1]=1;
      mark();
    },
    supplement:function(body,n,l){
      if(n===3)body.appendChild(builder());
      if(n<=5){
        var letters=l.i.map(function(x){return x[0]}).filter(function(s){return s.length===1&&/[ㄱ-ㅣ가-힣]/.test(s)});
        if(letters.length)body.appendChild(tracer(letters));
      }
    },
    graduate:function(){return btn('TOPIK 1 эхлэх →',topikStart)}
  });
}
/* Анхан шатны тайлбар: блок бүр нь гарчиг, догол мөр, хүснэгт эсвэл жишээ */
var openGuide=null;
function guide(){
  var box=el('section',{class:'card ko-guide'},el('h2',{text:'📘 Анхан шатны тайлбар'}),el('p',{class:'hint',text:'Хичээл эхлэхээс өмнө уншаарай. Солонгос үсэгтэй нүд дээр дарвал дуудна.'}));
  DATA.guide.forEach(function(g,i){
    var open=openGuide===i,head=btn(g.t,function(){openGuide=open?null:i;render()});
    head.setAttribute('aria-expanded',String(open));box.appendChild(head);
    if(!open)return;
    g.b.forEach(function(x){
      if(x.h)box.appendChild(el('h3',{text:x.h}));
      if(x.p)box.appendChild(el('p',{text:x.p}));
      if(x.ex)x.ex.forEach(function(e){box.appendChild(row(e[0],e[1]))});
      if(x.rows){
        var t=el('table'),tr=el('tr');x.head.forEach(function(h){tr.appendChild(el('th',{text:h}))});t.appendChild(tr);
        x.rows.forEach(function(r){
          var line=el('tr');
          r.forEach(function(c){
            var td=el('td');
            if(/[ㄱ-ㅣ가-힣]/.test(c)&&!/[а-яөүё]/i.test(c))td.appendChild(el('button',{type:'button',class:'ko',lang:'ko',text:c,on:function(){speak(sayOf(c))}}));
            else td.textContent=c;
            line.appendChild(td);
          });
          t.appendChild(line);
        });
        box.appendChild(t);
      }
    });
  });
  return box;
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

/* ---------- Үгийн сан (TOPIK 1–6) ба хайлт ---------- */
/* мөр: [үг, дуудлага, ханз, үгсийн аймаг, монгол, тайлбар, 中文, pinyin, жишээ] */
var BANK={},loading={},openW=null,shownN=50,wq={pos:'',han:false},bankDeck=null;
function loadLv(n){
  if(BANK[n])return Promise.resolve(BANK[n]);
  if(!loading[n])loading[n]=fetch('data/kobank/'+n+'.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(rows){
    rows.forEach(function(r){r.lv=n;if(r[6])DATA.py[r[6]]=r[7]});BANK[n]=rows;return rows;
  }).catch(function(e){delete loading[n];throw e});
  return loading[n];
}
function entry(r){return[r[0],r[4],r[6]]}
function findKey(r){return r[0]+'|'+r[2]+'|'+r[4]}
function wordCard(r,redraw){
  var key=findKey(r),open=openW===key,saved=!!st.stars[key];
  var box=el('div',{class:'word'+(open?' open':'')});
  var head=btn('',function(){openW=open?null:key;redraw()});head.className='word-head';head.setAttribute('aria-expanded',String(open));
  head.appendChild(el('span',{class:'ko',lang:'ko',text:r[0]}));
  if(st.rd)head.appendChild(el('span',{class:'rd word-pron',text:'['+read(r[1]||r[0])+']'}));
  if(r[2])head.appendChild(el('span',{class:'hanja',lang:'zh-Hant',text:r[2]}));
  head.appendChild(el('span',{class:'tag',text:'TOPIK '+r.lv}));
  head.appendChild(el('span',{class:'mean',text:r[4]}));
  box.appendChild(el('div',{class:'row'},head,sayBtn(r[0])));
  if(open){
    var d=el('div',{class:'word-body'});
    if(st.rd)d.appendChild(el('div',{class:'pron-card'},el('span',{class:'hint',text:'Дуудлага'}),el('b',{class:'rd',text:read(r[1]||r[0])}),el('span',{class:'hint',text:r[1]&&r[1]!==r[0]?'Дуудлагын бичлэг: '+r[1]:'Ойролцоо кирилл галиг (автоматаар тооцоолсон)'})));
    d.appendChild(el('div',{class:'word-meta'},el('span',{class:'tag',text:r[3]||'Үгийн аймаг тодорхойгүй'}),el('span',{class:'tag',text:'TOPIK '+r.lv})));
    if(r[5])d.appendChild(el('section',{class:'meaning-panel'},el('b',{text:'Утга, тайлбар'}),el('p',{text:r[5]})));
    if(r[2])d.appendChild(el('div',{class:'hint',text:'Ханз (байвал): '+r[2]}));
    if(r[6]){
      d.appendChild(el('section',{class:'meaning-panel'},el('b',{text:'Хятад хэлтэй харьцуулалт'}),zhLine(r[6])));
      if(r[7])d.appendChild(el('div',{class:'hint',text:'Хятад пиньинь: '+r[7]}));
    }
    if(r[8])d.appendChild(el('section',{class:'example-panel'},el('b',{text:'Жишээ өгүүлбэр'}),el('div',{class:'ko example-ko',lang:'ko',text:r[8]}),st.rd?el('div',{class:'rd',text:'['+read(r[8])+']'}):null,el('div',{class:'hint',text:'Өгүүлбэрийг сонсоод дагаж хэлээрэй.'}),sayBtn(r[8])));
    d.appendChild(el('div',{class:'chips word-actions'},
      btn('🔊 Үгийг сонсох',function(){speak(r[0])}),
      btn(saved?'★ Хадгалсан':'☆ Хадгалах',function(){if(saved){delete st.stars[key];st.unstar[key]=Date.now()}else st.stars[key]={lv:r.lv,w:r[0],at:Date.now()};save();redraw()},saved),
      btn(st.srs[r[0]]?'✓ Картанд байгаа':'＋ Картанд нэмэх',function(){if(!st.srs[r[0]]){st.srs[r[0]]={box:0,due:Date.now()};save();redraw()}},!!st.srs[r[0]])));
    box.appendChild(d);
  }
  return box;
}
/* Латин тэмдэггүй pinyin, эхний гийгүүлэгчийн (초성) хайлт */
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s,']/g,'').toLowerCase()}
function initials(w){return Array.from(w).map(function(c){var s=split(c);return s?s.l:c}).join('')}
function score(r,k,kind){
  var w=r[0];
  if(w===k)return 100;
  if(kind==='cho')return initials(w).indexOf(k)===0?60:0;
  if(kind==='ko'){
    if(w.indexOf(k)===0)return 80;
    if(w.indexOf(k)>-1)return 60;
    /* 해요 хэлбэрээр хайвал толь бичгийн хэлбэрийг олно: 가요 → 가다 */
    if(w.slice(-1)==='다'&&k.length>1){var f=conjugate(w);if(f&&(f.now===k||f.past===k))return 90}
    return 0;
  }
  if(kind==='han')return r[2].indexOf(k)>-1||r[6].indexOf(k)>-1?(r[6].split('，').indexOf(k)>-1||r[2]===k?90:50):0;
  var mn=r[4].toLowerCase(),parts=mn.split(/[,;]\s*/);
  if(parts.indexOf(k)>-1)return 90;
  if(parts.some(function(p){return p.indexOf(k)===0}))return 70;
  if(mn.indexOf(k)>-1)return 40;
  if(kind==='lat'&&r[7]){var p=plain(r[7]),q=plain(k);if(q&&p.indexOf(q)===0)return 50}
  return 0;
}
function kindOf(k){
  if(/^[ㄱ-ㅎ]+$/.test(k))return'cho';
  if(/[가-힣ㅏ-ㅣ]/.test(k))return'ko';
  if(/[\u3400-\u9fff]/.test(k))return'han';
  if(/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s']+$/i.test(k))return'lat';
  return'mn';
}
function searchBank(rows,k){
  var kind=kindOf(k),out=[];
  rows.forEach(function(r){var s=score(r,k,kind);if(s)out.push([s,r.lv,r])});
  out.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]||(a[2][0]<b[2][0]?-1:1)});
  return out.map(function(x){return x[2]});
}
function studyBank(rows){
  var now=Date.now(),due=rows.filter(function(r){var s=st.srs[r[0]];return s&&s.due<=now}),fresh=shuffle(rows.filter(function(r){return!st.srs[r[0]]})).slice(0,10);
  var seen={},list=shuffle(due).slice(0,30).concat(fresh).filter(function(r){if(seen[r[0]])return false;seen[r[0]]=1;return true});
  go('cards',function(){bankDeck={src:rows.map(entry),name:'TOPIK '+rows[0].lv};deck=list.map(entry);flipped=false});
}
function quizBank(rows){
  var pool=rows.map(entry);
  go('play',function(){st.lv=rows[0].lv;mode='mean';quiz={kind:'mean',items:shuffle(pool).slice(0,10),i:0,score:0,pool:pool,picked:null,exam:false,wrong:[],tag:'b'+rows[0].lv}});
}
function words(){
  main.appendChild(chips([[1,'TOPIK 1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],['star','★'],['unit','Хичээлийн']],st.wlv,function(v){if(location.hash==='#words-'+v){st.q='';openW=null;shownN=50;render()}else go('words-'+v)}));
  if(st.wlv==='unit'){unitWords();return}
  var q=el('input',{type:'search',placeholder:'TOPIK 1–6 · 학교, сургууль, ㅎㄱ','aria-label':'Үг хайх',autocomplete:'off'});q.value=st.q;main.appendChild(q);
  var pos=el('select',{'aria-label':'Үгсийн аймаг'});
  [['','Бүх үгсийн аймаг'],['명사','Нэр үг (명사)'],['동사','Үйл үг (동사)'],['형용사','Тэмдэг нэр (형용사)'],['부사','Дайвар үг (부사)']].forEach(function(x){pos.appendChild(el('option',{value:x[0],text:x[1]}))});
  pos.value=wq.pos;pos.addEventListener('change',function(){wq.pos=pos.value;shownN=50;fill()});main.appendChild(el('div',{class:'filters'},pos,btn('漢 ханзтай',function(){wq.han=!wq.han;shownN=50;render()},wq.han)));
  var tools=el('div',{}),list=el('div',{class:'card'});main.appendChild(tools);main.appendChild(list);
  var ticket=0,timer=null;
  function paint(rows,searching){
    var f=rows.filter(function(r){return(!wq.pos||r[3]===wq.pos)&&(!wq.han||r[2])});
    tools.textContent='';list.textContent='';
    var unique=distinct(f,[0]);
    var learned=unique.filter(function(r){return st.srs[r[0]]&&st.srs[r[0]].box>=3}).length;
    var due=unique.filter(function(r){return st.srs[r[0]]&&st.srs[r[0]].due<=Date.now()}).length;
    var savedCount=f.filter(function(r){return !!st.stars[findKey(r)]}).length;
    tools.appendChild(el('div',{class:'stats word-stats'},
      el('div',{},el('b',{text:String(unique.length)}),el('span',{text:'Үг'})),
      el('div',{},el('b',{text:String(learned)}),el('span',{text:'Тогтоосон'})),
      el('div',{},el('b',{text:String(due)}),el('span',{text:'Давтах'}))));
    if(!searching&&st.wlv!=='star'&&f.length)tools.appendChild(el('div',{class:'chips'},btn('Карт давтах',function(){studyBank(unique)}),unique.length>=4?btn(Math.min(10,unique.length)+' асуулт',function(){quizBank(unique)}):null,btn('★ Хадгалсан '+savedCount,function(){go('words-star')}),el('a',{href:'#topik-'+st.wlv,text:'Хичээл рүү →'})));
    list.appendChild(el('div',{class:'hint',text:f.length+(searching?' илэрц (TOPIK 1–6)':' утга')+(f.length?' · дарвал дэлгэрэнгүй':'' )}));
    if(!f.length)list.appendChild(el('p',{text:searching?'Олдсонгүй. Өөр бичлэгээр оролдоорой.':st.wlv==='star'?'Үг дээр дарж «☆ Хадгалах» гэвэл энд цугларна.':'Энэ шүүлтүүрт үг алга.'}));
    f.slice(0,shownN).forEach(function(r){list.appendChild(wordCard(r,function(){paint(rows,searching)}))});
    if(f.length>shownN)list.appendChild(btn('Цааш үзэх ('+(f.length-shownN)+')',function(){shownN+=50;paint(rows,searching)}));
  }
  function fill(){
    var k=st.q.trim().toLowerCase(),mine=++ticket;
    var need=k?[1,2,3,4,5,6]:st.wlv==='star'?[...new Set(Object.keys(st.stars).map(function(x){return st.stars[x].lv}))]:[st.wlv];
    if(need.some(function(n){return!BANK[n]})){list.textContent='';list.appendChild(el('p',{class:'hint',text:'Үгийн санг ачаалж байна…'}))}
    Promise.all(need.map(loadLv)).then(function(){
      if(mine!==ticket||!list.isConnected)return;
      var rows;
      if(k){rows=[];for(var n=1;n<=6;n++)rows=rows.concat(BANK[n]);rows=searchBank(rows,k)}
      else if(st.wlv==='star'){rows=[];[1,2,3,4,5,6].forEach(function(n){(BANK[n]||[]).forEach(function(r){if(st.stars[findKey(r)])rows.push(r)})})}
      else rows=BANK[st.wlv];
      paint(rows,!!k);
    }).catch(function(){if(mine!==ticket)return;list.textContent='';list.appendChild(el('p',{text:'Үгийн сан ачаалж чадсангүй. Интернэтээ шалгана уу.'}));list.appendChild(btn('Дахин оролдох',fill))});
  }
  q.addEventListener('input',function(){st.q=q.value;shownN=50;openW=null;clearTimeout(timer);timer=setTimeout(fill,220)});
  main.appendChild(el('p',{class:'hint'},'Эх сурвалж: ',el('a',{href:'https://krdict.korean.go.kr',rel:'noopener',target:'_blank',text:'한국어기초사전'}),' (국립국어원), ',el('a',{href:'data/kobank/LICENSE.txt',text:'CC BY-SA 2.0 KR'}),'. TOPIK хуваарь нь ойролцоо, албан ёсны жагсаалт биш.'));
  fill();
}
function unitWords(){
  const courseLevel=st.lv===2?2:1;
  main.appendChild(lvRow(courseLevel,2,function(v){st.lv=v;st.unit='';save();render()}));main.appendChild(rdToggle());
  var units=DATA.words.filter(function(u){return u.lv===courseLevel});
  main.appendChild(chips([['','Бүгд']].concat(units.map(function(u){return[u.t,u.t]})),st.unit,function(v){st.unit=v;render()}));
  var list=el('div',{class:'card'}),src=[];main.appendChild(list);
  units.filter(function(u){return!st.unit||u.t===st.unit}).forEach(function(u){src=src.concat(u.w)});
  list.appendChild(el('div',{class:'hint',text:src.length+' үг (сургалтын замын үг)'}));
  src.forEach(function(w){list.appendChild(row(w[0],w[1],w[2]))});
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
    var b=btn(x[0],function(){if(game.pick!==null)return;game.pick=x[0];if(x===w)game.score++;beep(x===w);mark();render()});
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
  main.appendChild(bankDeck?chips([['x','✕ '+bankDeck.name+' үгийн сан']],'x',function(){bankDeck=null;deck=null;render()}):lvChips());
  if(!deck){
    var now=Date.now(),all=distinct(allWords(st.lv),[0]);
    var due=all.filter(function(w){var s=st.srs[w[0]];return s&&s.due<=now});
    var fresh=all.filter(function(w){return!st.srs[w[0]]}).slice(0,10);
    deck=shuffle(due).concat(fresh);flipped=false;
  }
  var src=bankDeck?bankDeck.src:distinct(allWords(st.lv),[0]),learned=src.filter(function(w){return st.srs[w[0]]&&st.srs[w[0]].box>=3}).length;
  main.appendChild(el('div',{class:'hint',text:'Үлдсэн: '+deck.length+' · Сайн тогтоосон: '+learned+' / '+src.length}));
  if(!deck.length){main.appendChild(el('div',{class:'card'},el('b',{text:'Өнөөдрийн карт дууслаа 🎉'}),el('div',{class:'chips'},btn(bankDeck?'Өөр багц сонгох':'Дараагийн 10 шинэ үг',function(){if(bankDeck)go('flash');else{deck=null;render()}}))));return}
  var w=deck[0],isG=!!(bankDeck&&bankDeck.gram),c=el('div',{class:'card'});
  var koFace=function(){c.appendChild(el('span',{class:isG?'big small':'big',lang:'ko',text:w[0]}));if(!isG)c.appendChild(sayBtn(w[0]))};
  if(st.rev){c.appendChild(el('p',{class:'center lead',text:w[1]}));c.appendChild(zhLine(w[2]));if(flipped){koFace();if(!isG)c.appendChild(el('p',{class:'rd center',text:'['+read(w[0])+']'}))}}
  else{koFace();if(flipped){if(!isG)c.appendChild(el('p',{class:'rd',text:'['+read(w[0])+']'}));c.appendChild(el('p',{text:w[1]}));c.appendChild(zhLine(w[2]))}}
  if(isG&&flipped)(bankDeck.ex[w[0]]||[]).forEach(function(x){c.appendChild(row(x[0],x[1],x[2]))})
  c.className='card flash'+(flipped?' flipped':'');
  main.appendChild(c);
  var x0=null,dx=0;
  c.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;x0=e.clientX;dx=0;c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',function(e){if(x0===null)return;dx=e.clientX-x0;if(flipped){c.style.transform='translateX('+dx+'px) rotate('+dx/25+'deg)';c.classList.toggle('yes',dx>60);c.classList.toggle('no',dx<-60)}});
  c.addEventListener('pointerup',function(){if(x0===null)return;x0=null;if(!flipped){if(Math.abs(dx)<10){flipped=true;render()}return}if(Math.abs(dx)>90){grade(dx>0)}else{c.style.transform='';c.classList.remove('yes','no')}});
  c.addEventListener('pointercancel',function(){x0=null;c.style.transform='';c.classList.remove('yes','no')});
  function grade(ok){beep(ok);
    var s=st.srs[w[0]]||{box:0};s.box=ok?Math.min(s.box+1,6):0;s.due=Date.now()+DAYS[s.box]*864e5;s.at=Date.now();st.srs[w[0]]=s;
    if(!isG)noteWord(w,ok);
    deck.shift();if(!ok)deck.push(w);flipped=false;mark();render();
  }
  main.appendChild(el('div',{class:'chips'},flipped?btn('✗ Мартсан',function(){grade(false)}):btn('Утгыг харах',function(){flipped=true;render()}),flipped?btn('✓ Мэдсэн',function(){grade(true)}):null));
}

/* ---------- Дасгал ба шалгалт ---------- */
var quiz=null,mode='mean';
var MODES=[['mean','Утга таах'],['rev','Солонгосоор нь'],['listen','Сонсоод таах'],['type','Бичих'],['zh','中文 → 한국어']];
function newQuiz(kind,count){
  var pool=distinct(allWords(st.lv),kind==='zh'||kind==='mix'?[0,2]:[0]);
  quiz={kind:kind,items:shuffle(pool).slice(0,count),i:0,score:0,pool:pool,picked:null,exam:count>10,wrong:[]};
}
function question(){
  var w=quiz.items[quiz.i],kind=quiz.kind==='mix'?['mean','rev','listen','zh'][quiz.i%4]:quiz.kind;
  var c=el('div',{class:'card'},el('div',{class:'hint',text:(quiz.i+1)+' / '+quiz.items.length+' · оноо '+quiz.score}));
  if(kind==='listen'){c.appendChild(btn('🔊 Сонсох',function(){speak(w[0])}));if(quiz.picked===null)speak(w[0])}
  else c.appendChild(el('span',{class:'big',text:kind==='mean'?w[0]:kind==='zh'?w[2]:w[1]}));
  var answer=function(x){return kind==='mean'||kind==='listen'?x[1]:x[0]};
  function done(ok,given){noteWord(w,ok);mark();beep(ok);quiz.picked=given;quiz.ok=ok;if(ok)quiz.score++;else quiz.wrong.push(w);render()}
  if(kind==='type'){
    var inp=el('input',{type:'text',lang:'ko',autocomplete:'off',placeholder:'Солонгосоор бич (한글 гар)','aria-label':'Хариулт'});
    if(quiz.picked!==null){inp.value=quiz.picked;inp.disabled=true}
    c.appendChild(inp);
    if(quiz.picked===null)c.appendChild(el('div',{class:'chips'},btn('Шалгах',function(){var v=inp.value.trim();if(v)done(v===w[0],v)})));
  }else{
    if(!quiz.opts){
      quiz.opts=practiceOptions(quiz.pool,w);
      if(quiz.opts.length<4&&BANK[st.lv])quiz.opts=practiceOptions(BANK[st.lv].map(entry),w);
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
  var pct=Math.round(quiz.score/quiz.items.length*100),key=(quiz.exam?'exam':quiz.kind)+(quiz.tag||st.lv);
  if(!quiz.paid){quiz.paid=true;addXp(quiz.score);if(pct>=80)setTimeout(confetti,50)}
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

/* ---------- Хөдөлгөөн, дуу ---------- */
var actx=null;
function beep(ok){
  try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
    (ok?[660,990]:[220,160]).forEach(function(f,i){var o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+.17)});
  }catch(e){}
  if(!ok&&navigator.vibrate)navigator.vibrate(60);
}
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti(){
  if(still)return;var box=el('div',{class:'confetti','aria-hidden':'true'});
  for(var i=0;i<60;i++){var s=el('i',{class:'c'+i%5});s.style.left=Math.random()*100+'%';s.style.animationDelay=Math.random()*.5+'s';s.style.animationDuration=1.4+Math.random()*1.2+'s';box.appendChild(s)}
  document.body.appendChild(box);setTimeout(function(){box.remove()},3200);
}
function addXp(n){
  st.xp=(st.xp||0)+n;mark();
  var t=el('div',{class:'toast',role:'status',text:'+'+n+' XP ✨'});document.body.appendChild(t);setTimeout(function(){t.remove()},1600);
}

/* ---------- Сургалтын зам ---------- */
function units(lv){
  var chunks=[];
  if(lv<=2){
    DATA.words.filter(function(u){return u.lv===lv}).forEach(function(u){
      var n=Math.max(1,Math.round(u.w.length/8)),size=Math.ceil(u.w.length/n);
      for(var i=0;i<n;i++)chunks.push({t:u.t+(n>1?' '+(i+1):''),w:u.w.slice(i*size,(i+1)*size)});
    });
  }else if(BANK[lv]){
    var rows=BANK[lv],size=20;
    for(var i=0;i<rows.length;i+=size){
      var batch=rows.slice(i,i+size).map(function(r){return[r[0],r[4],r[6],r[8]]});
      chunks.push({t:'Үгийн багц '+(Math.floor(i/size)+1),w:batch});
    }
  }
  var gs=DATA.grammar.filter(function(g){return g.lv===lv});
  if(!gs.length)return chunks;
  chunks.forEach(function(c,i){c.id=lv+':'+c.w[0][0];c.g=gs[i%gs.length]});
  return chunks;
}
var run=null;
function startUnit(u){
  var steps=[];
  u.w.forEach(function(w){steps.push({k:'learn',w:w})});
  shuffle(u.w).forEach(function(w){steps.push({k:'mean',w:w})});
  shuffle(u.w).slice(0,3).forEach(function(w){steps.push({k:'listen',w:w})});
  steps.push({k:'grammar',g:u.g});
  u.g.e.forEach(function(e){if(e[0].split(' ').length>1)steps.push({k:'build',e:e})});
  run={u:u,steps:steps,i:0,right:0,total:0,state:{}};go('unit');
}
function nextStepRun(){run.i++;run.state={};render()}
/* Үг эвлүүлж өгүүлбэр бүтээх */
function builderTiles(e,state,done){
  var words=e[0].split(' ');
  if(!state.tiles){state.tiles=shuffle(words.map(function(w,i){return{w:w,i:i}}));if(state.tiles.every(function(t,i){return t.i===i}))state.tiles.reverse();state.picked=[];state.ok=null}
  var c=el('div',{},el('p',{text:e[1]}),zhLine(e[2]));
  var line=el('div',{class:'answer','aria-label':'Таны өгүүлбэр'}),bank=el('div',{class:'chips'});
  state.picked.forEach(function(t,n){line.appendChild(btn(t.w,function(){if(state.ok!==null)return;state.picked.splice(n,1);render()}))});
  state.tiles.forEach(function(t){if(state.picked.indexOf(t)<0)bank.appendChild(btn(t.w,function(){
    if(state.ok!==null)return;state.picked.push(t);
    if(state.picked.length===words.length){state.ok=state.picked.map(function(x){return x.w}).join(' ')===e[0];beep(state.ok);if(state.ok)speak(e[0]);done(state.ok)}
    render();
  }))});
  line.className='answer'+(state.ok===true?' good':state.ok===false?' bad':'');
  c.appendChild(line);c.appendChild(bank);
  if(state.ok!==null)c.appendChild(el('p',{},el('b',{text:state.ok?'✓ Зөв! ':'✗ Зөв нь: '}),el('span',{lang:'ko',text:e[0]}),el('span',{class:'rd',text:' ['+read(e[0])+']'})));
  return c;
}
function grammarCard(g){
  var c=el('div',{},el('h2',{lang:'ko',text:g.p}),el('p',{text:g.m}),
    el('div',{class:'formula'},el('b',{text:'Залгах: '}),g.f),
    el('div',{class:'warnbox'},el('b',{text:'⚠️ Анхаар: '}),g.x),
    el('div',{class:'side zh-side'},el('b',{text:'中'}),el('div',{class:'main'},zhLine(g.z))));
  g.e.forEach(function(x){c.appendChild(row(x[0],x[1],x[2]))});
  return c;
}
function unit(){
  if(!run){go('path');return}
  var s=run.steps[run.i];
  if(!s){
    var pct=run.total?Math.round(run.right/run.total*100):100,stars=pct>=90?3:pct>=70?2:pct>=50?1:0;
    if(!run.finished){run.finished=true;if(stars){st.units[run.u.id]=Math.max(st.units[run.u.id]||0,stars);run.u.w.forEach(function(w){if(!st.srs[w[0]])st.srs[w[0]]={box:1,due:Date.now()+864e5}})}addXp(10+stars*5);if(stars)setTimeout(confetti,50)}
    main.appendChild(el('div',{class:'card finish'},el('div',{class:'stars',text:'★★★'.slice(0,stars)+'☆☆☆'.slice(0,3-stars)}),el('h2',{text:stars?'Нэгж дууслаа!':'Дахиад нэг оролдоорой'}),el('p',{text:run.right+' / '+run.total+' зөв ('+pct+'%)'}),
      el('div',{class:'chips'},btn('Үргэлжлүүлэх →',function(){run=null;go('path')}),btn('Дахин хийх',function(){startUnit(run.u)}))));
    return;
  }
  main.appendChild(el('div',{class:'unit-top'},btn('✕',function(){run=null;go('path')}),el('progress',{max:run.steps.length,value:run.i})));
  var c=el('div',{class:'card step'}),S=run.state;
  function score(ok){run.total++;if(ok)run.right++}
  if(s.k==='learn'){
    c.appendChild(el('div',{class:'hint',text:'Шинэ үг'}));c.appendChild(el('span',{class:'big',lang:'ko',text:s.w[0]}));
    c.appendChild(el('div',{class:'rd center',text:'['+read(s.w[0])+']'}));c.appendChild(el('p',{class:'center lead',text:s.w[1]}));c.appendChild(zhLine(s.w[2]));
    if(s.w[3])c.appendChild(el('section',{class:'example-panel'},el('b',{text:'Жишээ өгүүлбэр'}),el('p',{class:'ko example-ko',lang:'ko',text:s.w[3]}),el('p',{class:'rd',text:'['+read(s.w[3])+']'}),sayBtn(s.w[3])));
    c.appendChild(el('div',{class:'chips'},sayBtn(s.w[0]),btn('Дараах →',nextStepRun)));
    if(!S.spoke){S.spoke=1;speak(s.w[0])}
  }else if(s.k==='mean'||s.k==='listen'){
    var w=s.w;
    if(!S.opts){S.opts=practiceOptions(allWords(st.lv),w);S.pick=null}
    c.appendChild(el('div',{class:'hint',text:s.k==='mean'?'Утга нь юу вэ?':'Сонсоод утгыг сонго'}));
    if(s.k==='mean')c.appendChild(el('span',{class:'big',lang:'ko',text:w[0]}));
    else{c.appendChild(btn('🔊 Дахин сонсох',function(){speak(w[0])}));
      c.appendChild(btn('Бичгээр харах',function(){S.reveal=true;render()}));
      if(S.reveal)c.appendChild(el('span',{class:'big',lang:'ko',text:w[0]}));
      if(!S.spoke){S.spoke=1;speak(w[0])}}
    var o=el('div',{class:'opts'});
    S.opts.forEach(function(x){
      var b=btn(x[1],function(){if(S.pick!==null)return;S.pick=x[0];score(x===w);beep(x===w);
        if(x!==w)st.srs[w[0]]={box:0,due:Date.now(),at:Date.now()};
        noteWord(w,x===w);mark();render()});
      if(S.pick!==null){if(x===w)b.className='good';else if(x[0]===S.pick)b.className='bad'}
      o.appendChild(b);
    });
    c.appendChild(o);
    if(S.pick!==null){c.appendChild(el('p',{text:w[0]+' ['+read(w[0])+'] — '+w[1]}));c.appendChild(btn('Дараах →',nextStepRun))}
  }else if(s.k==='grammar'){
    c.appendChild(el('div',{class:'hint',text:'Энэ нэгжийн дүрэм'}));c.appendChild(grammarCard(s.g));c.appendChild(btn('Ойлголоо, дасгал хийе →',nextStepRun));
  }else{
    c.appendChild(el('div',{class:'hint',text:'Үгсийг дарааллаар нь дарж солонгосоор хэл'}));c.appendChild(builderTiles(s.e,S,score));
    if(S.ok!==null&&S.ok!==undefined)c.appendChild(btn('Дараах →',nextStepRun));
  }
  main.appendChild(c);
}
function hangulDone(){return Object.keys(st.done).length}
function path(){
  var today=st.days[dayKey(new Date())]||0,goal=20;
  main.appendChild(el('div',{class:'stats'},
    el('div',{},el('b',{text:'🔥 '+streak(st.days,Date.now())}),el('span',{text:'өдөр дараалан'})),
    el('div',{},el('b',{text:'✨ '+(st.xp||0)}),el('span',{text:'XP'})),
    el('div',{},el('b',{text:Math.min(today,goal)+'/'+goal}),el('span',{text:'өнөөдрийн зорилго'}))));
  var pc=btn('',function(){go('plan')});pc.className='plan-card';
  pc.appendChild(el('b',{text:'🎯 Анхан шатнаас TOPIK 6 хүртэл'}));pc.appendChild(el('small',{text:st.plan?'Өнөөдрийн даалгавраа харах →':'6 сарын хурдан эсвэл 18 сарын зам сонгох →'}));main.appendChild(pc);
  const levels=chips([[0,'한글 Үсэг'],[1,'TOPIK 1'],[2,'TOPIK 2'],[3,'TOPIK 3'],[4,'TOPIK 4'],[5,'TOPIK 5'],[6,'TOPIK 6']],st.stage,function(v){go(v?'topik-'+v:'course')});
  levels.classList.add('path-levels');
  main.appendChild(levels);
  if(!st.stage){basic();return}
  st.lv=st.stage;
  if(hangulDone()<DATA.basics.length)main.appendChild(el('div',{class:'hint',text:'Үсэг уншиж чаддаггүй бол эхлээд «한글 Үсэг» хэсгийг дуусга.'}));
  main.appendChild(el('div',{class:'ko-tools'},
    el('a',{href:'#words-'+st.lv,text:'Үгийн сан'}),el('a',{href:'#play-'+st.lv,text:'Сорил'}),
    el('a',{href:'#match-'+st.lv,text:'Хос тааруулах'})));
  var us=units(st.lv),cur=-1,done=0,i;
  for(i=0;i<us.length;i++){if(st.units[us[i].id])done++;else if(cur<0)cur=i}
  main.appendChild(el('div',{class:'card'},el('b',{text:'TOPIK '+st.lv+' зам: '+done+' / '+us.length+' нэгж'}),el('progress',{max:us.length,value:done})));
  var map=el('div',{class:'path'});
  us.forEach(function(u,n){
    var s=st.units[u.id]||0,node=btn(s?'★':n===cur?'▶':String(n+1),function(){startUnit(u)});
    node.className='node'+(s?' done':'')+(n===cur?' current':'');node.setAttribute('aria-label',(n+1)+'-р нэгж: '+u.t);
    map.appendChild(el('div',{class:'stop p'+n%4},node,el('div',{class:'cap'},el('b',{text:u.t}),el('small',{text:u.g.p+(s?' · '+'★★★'.slice(0,s):'')}))));
  });
  main.appendChild(map);
  var c=map.querySelector('.current');if(c&&entering&&cur>1)setTimeout(function(){c.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})},250);
}

/* ---------- Дүрэм ---------- */
var openG=null,gq='',gtry={};
function gram(){
  main.appendChild(lvRow(st.glv,6,function(v){st.glv=v;openG=null;save();render()}));main.appendChild(rdToggle());
  var q=el('input',{type:'search',placeholder:'Дүрэм хайх: монгол, солонгос, хятадаар','aria-label':'Дүрэм хайх'});q.value=gq;main.appendChild(q);
  var box=el('div',{});main.appendChild(box);
  function fill(){
    var k=gq.trim().toLowerCase();box.textContent='';
    DATA.grammar.forEach(function(g,i){
      if(k?[g.p,g.m,g.z,g.f].join(' ').toLowerCase().indexOf(k)<0:g.lv!==st.glv)return;
      var open=openG===i,sec=el('section',{class:'card gm'+(open?' open':'')});
      var head=btn('',function(){openG=open?null:i;gtry={};pick={};render()});head.className='gm-head';head.setAttribute('aria-expanded',String(open));
      head.appendChild(el('b',{lang:'ko',text:g.p}));head.appendChild(el('span',{text:g.m}));sec.appendChild(head);
      if(open){
        var body=grammarCard(g);body.removeChild(body.firstChild);body.removeChild(body.firstChild);sec.appendChild(body);
        if(g.c){sec.appendChild(el('h2',{text:'✅ Өөрийгөө шалга'}));sec.appendChild(question4('g'+i,clozeQ(g),function(ok){if(ok)addXp(3)}))}
        var ex=g.e.filter(function(e){return e[0].split(' ').length>1})[0];
        if(ex){sec.appendChild(el('h2',{text:'🧩 Өөрөө бүтээ'}));sec.appendChild(builderTiles(ex,gtry,function(ok){if(ok)addXp(3)}));
          if(gtry.ok!==null&&gtry.ok!==undefined)sec.appendChild(btn('↻ Дахин',function(){gtry={};render()}))}
      }
      box.appendChild(sec);
    });
  }
  q.addEventListener('input',function(){gq=q.value;fill()});fill();
}

/* ---------- Үйл үг хувиргагч ---------- */
var verb='가다';
function conj(){
  var verbs=allWords(0).filter(function(w){return w[0].slice(-1)==='다'});
  var s=el('select',{'aria-label':'Үйл үг сонгох'});
  verbs.forEach(function(w){s.appendChild(el('option',{value:w[0],text:w[0]+' — '+w[1]}))});
  s.value=verb;s.addEventListener('change',function(){verb=s.value;render()});
  main.appendChild(el('div',{class:'card'},el('h2',{text:'🔁 Үйл үг, тэмдэг нэр хувиргагч'}),el('p',{class:'hint',text:'Толь бичгийн хэлбэр (-다) яриан дээр яаж өөрчлөгдөхийг үз.'}),s));
  var f=conjugate(verb),w=verbs.filter(function(x){return x[0]===verb})[0];
  var adj=['좋다','나쁘다','크다','작다','많다','적다','비싸다','싸다','덥다','춥다','맛있다','재미있다','어렵다','쉽다','바쁘다','예쁘다','필요하다','중요하다','편리하다','복잡하다','친절하다','유명하다','특별하다','다르다','비슷하다','기쁘다','슬프다','피곤하다','아프다','배고프다','배부르다','심심하다','무섭다','부끄럽다','행복하다','외롭다','따뜻하다'].indexOf(verb)>-1;
  var list=el('div',{class:'card'});list.appendChild(zhLine(w[2]));
  [['now','Одоо (해요)'],['past','Өнгөрсөн'],['future',adj?'Таамаг (байх биз)':'Ирээдүй'],['because','Шалтгаан (-아서/어서)'],['want','Хүсэл (-고 싶다)'],['neg','Үгүйсгэл']].forEach(function(k){
    if(adj&&k[0]==='want')return;
    var val=f[k[0]];if(k[0]==='neg'){if(verb==='있다')val='없어요';else if(verb==='없다'||verb==='모르다'||verb==='알다')return;else if(/하다$/.test(verb)&&!adj&&verb.length>2&&verb!=='좋아하다'&&verb!=='사랑하다')val=verb.slice(0,-2)+' 안 해요'}
    list.appendChild(row(val,k[1]));
  });
  main.appendChild(list);
}

/* ---------- Хос тааруулах ---------- */
var match=null;
function matching(){
  main.appendChild(lvChips());
  if(!match){var ws=distinct(shuffle(allWords(st.lv)),[0,1]).slice(0,6);
    match={tiles:shuffle(ws.map(function(w){return{w:w,ko:true}}).concat(ws.map(function(w){return{w:w,ko:false}}))),sel:null,got:{},miss:0,bad:[],t0:Date.now(),end:0}}
  var m=match,left=m.tiles.length/2-Object.keys(m.got).length;
  if(!left){
    var sec=Math.max(1,Math.round((m.end-m.t0)/1000)),k='match'+st.lv;
    if(!m.saved){m.saved=true;if(!st.best[k]||sec<st.best[k])st.best[k]=sec;addXp(10);setTimeout(confetti,50)}
    main.appendChild(el('div',{class:'card finish'},el('h2',{text:sec+' секунд!'}),el('p',{text:'Алдаа: '+m.miss+' · Шилдэг: '+st.best[k]+' сек'}),btn('Дахин тоглох',function(){match=null;render()})));return;
  }
  main.appendChild(el('p',{class:'hint',text:'Солонгос үгийг утгатай нь хослуул. Үлдсэн '+left+' · Алдаа '+m.miss}));
  var g=el('div',{class:'pairs'});
  m.tiles.forEach(function(t,i){
    var b=btn(t.ko?t.w[0]:t.w[1],function(){
      if(m.got[t.w[0]])return;m.bad=[];
      if(m.sel===null||m.tiles[m.sel].ko===t.ko){m.sel=i;if(t.ko)speak(t.w[0])}
      else if(m.tiles[m.sel].w===t.w){m.got[t.w[0]]=1;m.sel=null;beep(true);speak(t.w[0]);if(Object.keys(m.got).length===m.tiles.length/2)m.end=Date.now()}
      else{m.bad=[i,m.sel];m.sel=null;m.miss++;beep(false)}
      render();
    });
    b.setAttribute('aria-pressed',String(m.sel===i));
    if(m.got[t.w[0]]){b.className='gone';b.disabled=true}else if(m.sel===i)b.className='sel';else if(m.bad.indexOf(i)>-1)b.className='bad';
    g.appendChild(b);
  });
  main.appendChild(g);
}

/* ---------- TOPIK 4 зам: төлөвлөгөө, унших, сонсох, бичих, дүрмийн сорил ---------- */
var tlv=0;
function lvRow(cur,max,fn){var a=[];for(var i=1;i<=max;i++)a.push([i,'TOPIK '+i]);return chips(a,cur,fn)}
function grammarIndex(lv){var out=[];DATA.grammar.forEach(function(g,i){if(g.lv===lv)out.push(i)});return out}
function curLv(){
  if(tlv)return tlv;
  if(st.plan){var p=phaseOf(planDay(st.plan.start,Date.now()),phases());return Math.max(1,p.lv)}
  return 1;
}
function setLv(v){tlv=v;pick={};render()}

/* Асуулт: зөв хариулт o[0]; дэлгэцэнд холино */
var pick={};
function question4(id,q,after,ctx){
  var s=pick[id]||(pick[id]={order:shuffle([0,1,2,3]),got:null});
  var box=el('div',{class:'q'},el('p',{},el('b',{lang:'ko',text:q.q}))),o=el('div',{class:'opts'});
  s.order.forEach(function(n){
    var b=btn(q.o[n],function(){if(s.got!==null)return;s.got=n;beep(n===0);noteQ(q,n===0,ctx);mark();if(after)after(n===0);render()});
    if(!(ctx&&ctx.mn))b.lang='ko';if(s.got!==null){if(n===0)b.className='good';else if(n===s.got)b.className='bad'}
    o.appendChild(b);
  });
  box.appendChild(o);
  if(s.got!==null&&q.x)box.appendChild(el('p',{class:'hint',text:(s.got===0?'✓ ':'✗ ')+q.x}));
  return box;
}
function allAnswered(id,n){for(var i=0;i<n;i++){var s=pick[id+':'+i];if(!s||s.got===null)return false}return true}
function scoreOf(id,n){var r=0;for(var i=0;i<n;i++)if(pick[id+':'+i].got===0)r++;return r}
function finishSet(item){
  var n=item.q.length;if(!allAnswered(item.id,n))return;
  var pct=Math.round(scoreOf(item.id,n)/n*100);if(!(st.best[item.id]>=pct)){st.best[item.id]=pct;save()}
}
var openSet=null;
function setList(items,body){
  var lv=curLv();main.appendChild(lvRow(lv,6,setLv));
  items.filter(function(x){return x.lv===lv}).forEach(function(item){
    var open=openSet===item.id,sec=el('section',{class:'card'});
    var head=btn((st.best[item.id]!==undefined?(st.best[item.id]===100?'✅ ':'🔸 '):'')+item.t,function(){openSet=open?null:item.id;pick={};render()});
    head.setAttribute('aria-expanded',String(open));sec.appendChild(head);
    if(open)body(item,sec);
    main.appendChild(sec);
  });
}
function reading(){
  main.appendChild(el('p',{class:'hint',text:'Эхлээд орчуулгагүй уншиж хариул. Дараа нь орчуулга, дуудлагыг нээж шалга.'}));
  setList(DATA.read,function(item,sec){
    sec.appendChild(el('p',{class:'passage',lang:'ko',text:item.text}));
    item.q.forEach(function(q,i){sec.appendChild(question4(item.id+':'+i,q,function(){finishSet(item)},{text:item.text}))});
    if(allAnswered(item.id,item.q.length)){
      sec.appendChild(el('div',{class:'formula'},el('b',{text:'Орчуулга: '}),item.mn));
      sec.appendChild(btn('🔊 Эхийг сонсох',function(){speak(item.text)}));
      sec.appendChild(btn('↻ Дахин',function(){pick={};render()}));
    }
  });
}
function playLines(lines,rate){
  if(!window.speechSynthesis)return;speechSynthesis.cancel();
  var v=speechSynthesis.getVoices().filter(function(x){return /^ko/i.test(x.lang)})[0];
  lines.forEach(function(x){var u=new SpeechSynthesisUtterance(x[1]);u.lang='ko-KR';if(v)u.voice=v;u.rate=rate;u.pitch=x[0]==='A'?1.15:.85;speechSynthesis.speak(u)});
}
function listening(){
  main.appendChild(el('p',{class:'hint',text:'Текстийг харалгүй 2 удаа хүртэл сонсоод хариул. Дуу нь төхөөрөмжийн хиймэл хоолой тул бодит яриа, драм, подкастыг заавал нэмж сонс.'}));
  setList(DATA.listen,function(item,sec){
    var rate=item.lv<3?.8:.95;
    sec.appendChild(el('div',{class:'chips'},btn('▶ Сонсох',function(){playLines(item.s,rate)}),btn('🐢 Удаан',function(){playLines(item.s,.65)})));
    item.q.forEach(function(q,i){sec.appendChild(question4(item.id+':'+i,q,function(){finishSet(item)},{s:item.s}))});
    if(allAnswered(item.id,item.q.length)){
      sec.appendChild(el('h2',{text:'Эх бичвэр'}));
      item.s.forEach(function(x){var r=row(x[1],x[2]);r.insertBefore(el('b',{class:'who',text:x[0]}),r.firstChild);sec.appendChild(r)});
      sec.appendChild(btn('↻ Дахин',function(){pick={};render()}));
    }
  });
}
var openW51=null,showModel=false;
function sentenceCoach(){
  main.appendChild(el('section',{class:'card coach-intro'},el('h2',{text:'🧑‍🏫 Өөрийн өгүүлбэрээ шалгая'}),el('p',{text:'Солонгосоор өөрийн өгүүлбэрээ бич. Туслах нь түгээмэл бичлэг, зай, зарим анхан шатны дүрмийн алдааг тайлбарлана.'}),el('p',{class:'hint',text:'Энэ нь интернэтгүй ажиллах дүрэмд суурилсан эхний туслах болохоос бүх утга, нөхцөлийг ойлгодог AI багш биш. Илрүүлээгүй алдаа байж болно.'})));
  var ta=el('textarea',{rows:4,lang:'ko','aria-label':'Шалгуулах солонгос өгүүлбэр',placeholder:'예: 저는 한국어를 공부해요.'});ta.value=st.coach||'';
  ta.addEventListener('input',function(){st.coach=ta.value;save()});
  main.appendChild(ta);
  var samples=el('div',{class:'chips'});
  [['Би оюутан','저는 학생이에요.'],['Би сургууль руу явна','저는 학교에 가요.'],['Би солонгос хэл сурч байна','저는 한국어를 공부해요.'],['Би хоол иднэ','저는 밥을 먹어요.']].forEach(function(x){samples.appendChild(btn(x[0],function(){st.coach=x[1];coachResult=null;save();render()}))});
  main.appendChild(el('p',{class:'hint',text:'Жишээ өгүүлбэрээс сонгох эсвэл өөрөө бичээд «Шалгах» товчийг дар.'}));main.appendChild(samples);
  main.appendChild(btn('🔎 Өгүүлбэр шалгах',function(){coachResult=analyzeKoreanSentence(st.coach);mark();render()}));
  if(coachResult){
    var result=el('section',{class:'card coach-results'},el('div',{class:'stats'},el('div',{},el('b',{text:String(coachResult.count)}),el('span',{text:'тэмдэгт'})),el('div',{},el('b',{text:String(coachResult.issues.length)}),el('span',{text:'санал'})),el('div',{},el('b',{text:'한글'}),el('span',{text:'өгүүлбэр'}))));
    result.appendChild(el('h2',{text:'Шалгалтын санал'}));
    coachResult.issues.forEach(function(x){var item=el('div',{class:'coach-item '+x.kind},el('b',{text:(x.kind==='good'?'✓ ':x.kind==='fix'?'✎ ':x.kind==='warn'?'⚠ ':'💡 ')+x.title}),el('p',{text:x.detail}));
      if(x.before)item.appendChild(el('p',{class:'hint',lang:'ko',text:'Одоогийн: '+x.before}));
      if(x.after)item.appendChild(el('p',{class:'coach-after',lang:'ko',text:'Санал: '+x.after}));result.appendChild(item)});
    if(coachResult.normalized)result.appendChild(el('div',{class:'chips'},btn('🔊 Санал болгосон өгүүлбэрийг сонсох',function(){speak(coachResult.normalized)}),btn('Засварыг текстэд оруулах',function(){st.coach=coachResult.normalized;coachResult=null;save();render()})));
    result.appendChild(el('p',{class:'hint',text:'Санамж: зарим засвар нь өгүүлбэрийн утга, нөхцөлөөс хамаарна. Саналыг ойлгож байж ашиглаарай.'}));main.appendChild(result);
  }
}
var coachResult=null;
function writing(){
  main.appendChild(el('p',{class:'hint',text:'TOPIK II-ын бичих хэсэг (51-54). Өөрөө бичсэний дараа л жишээг нээ. Оноог автоматаар тавихгүй тул бичсэнээ багш, солонгос найзаар засуулбал хамгийн үр дүнтэй.'}));
  DATA.write.forEach(function(w){
    var open=openW51===w.id,sec=el('section',{class:'card'}),draft=st.drafts[w.id]||'';
    var head=btn((draft.length>=w.min?'✍️ ':'')+w.t,function(){openW51=open?null:w.id;showModel=false;render()});head.setAttribute('aria-expanded',String(open));sec.appendChild(head);
    if(open){
      sec.appendChild(el('p',{},el('b',{text:w.task})));sec.appendChild(el('p',{class:'passage',lang:'ko',text:w.text}));
      var ta=el('textarea',{rows:w.n>=54?14:w.n===53?9:4,lang:'ko','aria-label':'Таны бичвэр',placeholder:'여기에 쓰십시오'});ta.value=draft;
      var count=el('div',{class:'hint'});
      function upd(){var n=ta.value.replace(/\n/g,'').length;count.textContent=n+' тэмдэгт (зайтай) · шаардлага '+w.min+'–'+w.max+(n>w.max?' · хэтэрсэн':n>=w.min?' · ✓':'')}
      ta.addEventListener('input',function(){st.drafts[w.id]=ta.value;upd();save()});upd();
      sec.appendChild(ta);sec.appendChild(count);
      sec.appendChild(btn(showModel?'Жишээг нуух':'Жишээ хариулт харах',function(){showModel=!showModel;if(showModel)mark();render()}));
      if(showModel){
        sec.appendChild(el('p',{class:'passage',lang:'ko',text:w.model}));
        w.check.forEach(function(c){sec.appendChild(el('label',{class:'tick'},el('input',{type:'checkbox'}),' '+c))});
      }
    }
    main.appendChild(sec);
  });
}
var drill=null;
function clozeQ(g){return{q:g.c[0],o:g.c.slice(1),x:g.p+' — '+g.m}}
function cloze(){
  var lv=drill?drill.lv:Math.max(3,curLv());
  main.appendChild(chips([[3,'TOPIK 3'],[4,'TOPIK 4'],[5,'TOPIK 5'],[6,'TOPIK 6']],lv,function(v){tlv=v;drill=null;pick={};render()}));
  if(!drill||drill.lv!==lv){drill={lv:lv,list:shuffle(grammarIndex(lv)).slice(0,10),i:0,right:0};pick={}}
  if(drill.i>=drill.list.length){
    main.appendChild(el('div',{class:'card finish'},el('h2',{text:drill.right+' / '+drill.list.length+' зөв'}),btn('Дахин 10 асуулт',function(){drill=null;render()})));return;
  }
  var g=DATA.grammar[drill.list[drill.i]],id='c'+drill.i,c=el('div',{class:'card'},el('div',{class:'hint',text:(drill.i+1)+' / '+drill.list.length+' · Хоосон зайд тохирохыг сонго'}));
  c.appendChild(question4(id,clozeQ(g),function(ok){if(ok)drill.right++}));
  if(pick[id].got!==null){
    g.e.forEach(function(x){c.appendChild(row(x[0],x[1],x[2]))});
    c.appendChild(btn('Дараах →',function(){drill.i++;render()}));
  }
  main.appendChild(c);
}

/* Банкны үг: шинэ үг болон давталт */
function bankLoadError(){var t=el('div',{class:'toast',role:'status',text:'Үгийн сан ачаалж чадсангүй. Интернэтээ шалгана уу.'});document.body.appendChild(t);setTimeout(function(){t.remove()},2500)}
function openDeck(list,name){
  if(!list.length){var t=el('div',{class:'toast',role:'status',text:'Одоогоор карт алга 🎉'});document.body.appendChild(t);setTimeout(function(){t.remove()},1800);return}
  go('cards',function(){bankDeck={src:list.map(entry),name:name};deck=list.map(entry);flipped=false});
}
function newWords(lv){
  loadLv(lv).then(function(rows){openDeck(distinct(rows,[0]).filter(function(r){return!st.srs[r[0]]}).slice(0,perDay()),'TOPIK '+lv+' шинэ үг')}).catch(bankLoadError);
}
function reviewDue(maxLv){
  var lvs=[];for(var i=1;i<=maxLv;i++)lvs.push(i);
  Promise.all(lvs.map(loadLv)).then(function(sets){
    var now=Date.now(),seen={},list=[];
    sets.forEach(function(rows){rows.forEach(function(r){var s=st.srs[r[0]];if(s&&s.due<=now&&!seen[r[0]]){seen[r[0]]=1;list.push(r)}})});
    openDeck(shuffle(list).slice(0,100),'Давталт');
  }).catch(bankLoadError);
}

function todayTasks(d){
  var p=phaseOf(d,phases()),lv=p.lv,t=[],into=d-p.from,fast=isFast();
  function add(id,title,note,fn){t.push({id:id,title:title,note:note,fn:fn})}
  if(!lv){
    add('hangul','한글 хичээл','Өдөрт 1 хичээл + бичих дасгал',function(){st.stage=0;go('path')});
    add('cards','Эхний үгсийн карт','5–10 үг',function(){st.lv=1;go('cards')});
  }else{
    add('review','Давталт','Өмнө үзсэн үгс',function(){reviewDue(Math.min(lv,6))});
    if(!p.exam){
      add('words',perDay()+' шинэ үг','TOPIK '+lv+' үгийн сан',function(){newWords(lv)});
      if(lv<=6)add('unit','Замын 1 нэгж','Үг, жишээ, сонсгол, өгүүлбэр бүтээх',function(){st.stage=lv;st.lv=lv;go('path')});
      var gi=grammarIndex(lv),i=gi[Math.min(gi.length-1,Math.floor(into*gi.length/(p.to-p.from)))];
      add('gram','Дүрэм: '+DATA.grammar[i].p,DATA.grammar[i].m,function(){gq='';st.glv=lv;openG=i;gtry={};go('gram')});
    }else add('drill','Дүрмийн сорил',(fast?'TOPIK 3–4':'TOPIK 3–6')+', 10 асуулт',function(){tlv=3+(into%(fast?2:4));drill=null;go('cloze')});
    var ls=DATA.listen.filter(function(x){return x.lv===lv}),rd=DATA.read.filter(function(x){return x.lv===lv});
    add('listen','Сонсох: '+ls[d%ls.length].t,'Дасгал давтагдвал текстгүйгээр дагаж хэл',function(){tlv=lv;openSet=ls[d%ls.length].id;pick={};go('listen')});
    add('read','Унших: '+rd[d%rd.length].t,'Хугацаа тавьж унш',function(){tlv=lv;openSet=rd[d%rd.length].id;pick={};go('read')});
    if(lv>=3&&d%2===0){var w=DATA.write[Math.floor(d/2)%DATA.write.length];add('write','Бичих: '+w.t,'Өөрөө бичээд жишээтэй тулга',function(){openW51=w.id;showModel=false;go('write')})}
  }
  var bad=activeMistakes().length;if(bad)add('mis','Алдаагаа давт',bad+' асуулт хүлээж байна',function(){go('mistakes')});
  if(lv&&(p.exam?d%3===0:d%14===13))add('mock','Жишиг шалгалт','Цаг барьж өг',function(){go('mock')});
  if(p.exam)add('past','Өмнөх жилийн шалгалт','topik.go.kr-ийн материал, хугацаа барьж',null);
  else add('book','Сурах бичиг 1 сэдэв','Сайтаас гадуур: дунд шатны номоор',null);
  add('media','Богино солонгос сонсгол','Эхлээд 5–10 минутын удаан, ойлгомжтой аудио сонс.',null);
  return t;
}
var resetAsk=false;
function isFast(){return !!(st.plan&&st.plan.mode==='fast')}
function phases(){return isFast()?FAST:PHASES}
function perDay(){return isFast()?20:NEW_PER_DAY}
function startPlan(mode){st.plan={start:dayKey(new Date()),mode:mode,done:{}};st.planAt=Date.now();save();render()}
function plan(){
  if(!st.plan){
    main.appendChild(el('div',{class:'card'},el('h2',{text:'🚀 6 сард TOPIK 4'}),
      el('p',{text:'Эрчимтэй зам: 한글 → TOPIK 1 → 2 → 3 → 4 → шалгалтын бэлтгэл. Өдөрт 20 шинэ үг.'}),
      el('div',{class:'warnbox'},el('b',{text:'Бодит хүлээлт: '}),'анхан шатнаас бол өдөрт 3–4 цаг шаардана. Сайтаас гадуур их уншиж, сонсох хэрэгтэй. Шалгалтын баталгаа биш.'),
      btn('Хурдан замыг эхлэх',function(){startPlan('fast')})));
    main.appendChild(el('div',{class:'card'},el('h2',{text:'🎯 Тэгээс TOPIK 6 хүртэл'}),
      el('p',{text:'18–19 сарын уян хатан зам: өдөрт 10 шинэ үг, 45–90 минут. TOPIK 4-т 12 орчим сард хүрнэ.'}),
      btn('Өнөөдрөөс эхлэх',function(){startPlan('full')})));
    return;
  }
  var d=planDay(st.plan.start,Date.now()),P=phases(),total=P[P.length-1].to,p=phaseOf(d,P),today=dayKey(new Date()),done=st.plan.done[today]||{},tasks=todayTasks(d);
  var n=tasks.filter(function(t){return done[t.id]}).length;
  main.appendChild(el('div',{class:'card'},el('b',{text:(d+1)+' дэх өдөр · '+(Math.floor(d/7)+1)+'-р долоо хоног'}),el('h2',{text:p.name}),el('progress',{max:total,value:Math.min(d+1,total)}),el('div',{class:'hint',text:'Өнөөдөр: '+n+' / '+tasks.length+' · 🔥 '+streak(st.days,Date.now())+' өдөр дараалан'})));
  var list=el('div',{class:'card'});
  tasks.forEach(function(t){
    var box=el('input',{type:'checkbox','aria-label':t.title+' хийсэн'});box.checked=!!done[t.id];
    box.addEventListener('change',function(){var m=st.plan.done[today]||(st.plan.done[today]={});st.planAt=Date.now();if(box.checked){m[t.id]=1;mark()}else{delete m[t.id];save()}render()});
    var r=el('div',{class:'row task'+(done[t.id]?' done':'')},box,el('div',{class:'main'},el('b',{text:t.title}),el('div',{class:'hint',text:t.note})));
    if(t.fn)r.appendChild(btn('Эхлэх',t.fn));
    list.appendChild(r);
  });
  main.appendChild(list);
  var road=el('div',{class:'card'},el('h2',{text:'🗺️ Таны сурах зам'}));
  P.forEach(function(x){road.appendChild(el('div',{class:'row'},el('div',{class:'main'},el('b',{text:(x===p?'▶ ':d>=x.to?'✓ ':'')+x.name}),el('div',{class:'hint',text:(x.from/7+1)+'–'+(x.to/7)+'-р долоо хоног'}))))});
  main.appendChild(road);
  main.appendChild(btn(resetAsk?'Дахин дарвал төлөвлөгөө устна':'Төлөвлөгөөг шинээр эхлэх',function(){if(resetAsk){st.plan=null;st.planAt=Date.now();resetAsk=false;save()}else resetAsk=true;render()}));
}

/* ---------- Картын төв ---------- */
function grammarDeck(lv){
  var gs=DATA.grammar.filter(function(g){return g.lv===lv}),ex={};
  gs.forEach(function(g){ex[g.p]=g.e});
  var list=gs.map(function(g){return[g.p,g.m,g.z]});
  go('cards',function(){bankDeck={src:list,name:'TOPIK '+lv+' дүрэм',gram:true,ex:ex};deck=shuffle(list);flipped=false});
}
function savedDeck(){
  var keys=Object.keys(st.stars),lvs=[];keys.forEach(function(k){if(lvs.indexOf(st.stars[k].lv)<0)lvs.push(st.stars[k].lv)});
  Promise.all(lvs.map(loadLv)).then(function(sets){
    var list=[];sets.forEach(function(rows){rows.forEach(function(r){if(st.stars[findKey(r)])list.push(r)})});
    openDeck(shuffle(list),'★ Хадгалсан');
  }).catch(bankLoadError);
}
function flashHub(){
  main.appendChild(el('h2',{text:'🃏 Flashcard'}));
  main.appendChild(chips([[false,'한국어 → Монгол'],[true,'Монгол → 한국어']],st.rev,function(v){st.rev=v;save();render()}));
  var c=el('div',{class:'card'},el('b',{text:'Үгийн карт (TOPIK 1–6)'}),el('p',{class:'hint',text:'Нэг удаад '+NEW_PER_DAY+' шинэ үг. Эхлээд цөөн үг тогтоож, дараа нь давталтаар бататгаарай.'}));
  var g=el('div',{class:'grid'});[1,2,3,4,5,6].forEach(function(n){g.appendChild(btn('TOPIK '+n,function(){newWords(n)}))});c.appendChild(g);
  c.appendChild(el('div',{class:'chips'},btn('⏰ Давтах',function(){reviewDue(6)}),btn('★ Хадгалсан ('+Object.keys(st.stars).length+')',savedDeck)));
  main.appendChild(c);
  var d=el('div',{class:'card'},el('b',{text:'Дүрмийн карт'}),el('p',{class:'hint',text:'Урд талд дүрэм, ард талд утга ба жишээ.'}));
  var g2=el('div',{class:'grid'});[1,2,3,4,5,6].forEach(function(n){g2.appendChild(btn('TOPIK '+n,function(){grammarDeck(n)}))});d.appendChild(g2);main.appendChild(d);
}

/* ---------- Дасгалын төв ---------- */
var HUB=[['plan','🎯','Төлөвлөгөө','6 сар: TOPIK 4 · 18 сар: TOPIK 6'],['mock','⏱️','Жишиг шалгалт','Цагтай TOPIK I / II'],['mistakes','📕','Алдааны дэвтэр','Буруу хариулсныг давтах'],['speak','🎙️','Дуудлага','Бичээд харьцуулах'],['read','📖','Унших','Эх, асуулт'],['listen','🎧','Сонсох','Яриа, зарлал'],['write','✍️','Бичих','TOPIK 51–54'],['coach','🧑‍🏫','Өгүүлбэр шалгах','Өөрөө бичиж, тайлбар авах'],['cloze','🧠','Дүрмийн сорил','TOPIK 3–6'],['flash','🃏','Карт давтах','Чирж баруун тийш = мэдсэн'],['play','🎯','Дасгал','Утга, сонсгол, бичих'],['match','🧩','Хос тааруулах','Хугацаатай тоглоом'],['talk','💬','Яриа','Өдөр тутмын харилцаа'],['conj','🔁','Үйл үг хувиргагч','Цаг, хэлбэр'],['exam','📝','Шалгалт','30 асуулт']];
function hub(){
  var due=Object.keys(st.srs).filter(function(k){return st.srs[k].due<=Date.now()}).length;
  if(due)main.appendChild(el('div',{class:'card'},el('b',{text:'⏰ Давтах цаг болсон '+due+' үг байна'}),el('div',{class:'chips'},btn('Одоо давтах',function(){go('cards')}))));
  var g=el('div',{class:'hub'});
  HUB.forEach(function(h){var b=btn('',function(){go(h[0])});b.appendChild(el('i',{text:h[1]}));b.appendChild(el('b',{text:h[2]}));b.appendChild(el('small',{text:h[3]}));g.appendChild(b)});
  main.appendChild(g);main.appendChild(syncCard());
}

/* ---------- Алдааны дэвтэр ---------- */
function noteWord(w,ok){noteAnswer(st.mis,'w:'+w[0],ok,{w:[w[0],w[1],w[2]]},Date.now());save()}
function noteQ(q,ok,ctx){
  var key=ctx&&ctx.key||'q:'+q.q+'|'+q.o[0],data={q:q};
  if(ctx&&ctx.text)data.text=ctx.text;if(ctx&&ctx.s)data.s=ctx.s;
  if(ctx&&ctx.key&&st.mis[key]){data=Object.assign({},st.mis[key])}
  noteAnswer(st.mis,key,ok,data,Date.now());save();
}
function activeMistakes(){return Object.keys(st.mis).filter(function(k){return st.mis[k].ok<2}).sort(function(a,b){return st.mis[b].at-st.mis[a].at})}
var mrun=null;
function mistakes(){
  var keys=activeMistakes();
  if(!mrun){
    main.appendChild(el('div',{class:'card'},el('b',{text:'📕 Алдааны дэвтэр: '+keys.length}),el('p',{class:'hint',text:'Буруу хариулсан үг, асуулт энд автоматаар орно. Дараалан 2 удаа зөв хариулбал гарна.'}),
      keys.length?btn('Давтаж эхлэх',function(){mrun={keys:keys.slice(0,15),i:0};pick={};render()}):el('p',{text:'Одоогоор алдаа алга 🎉'})));
    return;
  }
  if(mrun.i>=mrun.keys.length){main.appendChild(el('div',{class:'card finish'},el('h2',{text:'Дууслаа 👏'}),btn('Буцах',function(){mrun=null;render()})));return}
  var key=mrun.keys[mrun.i],m=st.mis[key],id='m'+mrun.i,q=m.q,ctx={key:key};
  if(m.w){
    if(!mrun.q||mrun.qi!==mrun.i){
      var seen={};seen[m.w[1]]=1;
      var other=shuffle(allWords(0)).filter(function(x){if(seen[x[1]])return false;seen[x[1]]=1;return true}).slice(0,3).map(function(x){return x[1]});
      mrun.qi=mrun.i;mrun.q={q:m.w[0],o:[m.w[1]].concat(other),x:read(m.w[0])+' · '+m.w[2]+' '+pinyin(m.w[2])};
    }
    q=mrun.q;ctx.mn=true;
  }
  var c=el('div',{class:'card'},el('div',{class:'hint',text:(mrun.i+1)+' / '+mrun.keys.length+' · '+m.n+' удаа алдсан'}));
  if(m.text)c.appendChild(el('p',{class:'passage',lang:'ko',text:m.text}));
  if(m.s)c.appendChild(btn('▶ Сонсох',function(){playLines(m.s,.85)}));
  if(m.w)c.appendChild(sayBtn(m.w[0]));
  c.appendChild(question4(id,q,null,ctx));
  if(pick[id].got!==null)c.appendChild(btn('Дараах →',function(){mrun.i++;render()}));
  main.appendChild(c);
}

/* ---------- Жишиг шалгалт ---------- */
var mock=null,mockTimer=null;
function newMock(type){
  var lo=type===1?1:3,hi=type===1?2:6,n=type===1?10:15;
  function inLv(x){return x.lv>=lo&&x.lv<=hi}
  function flat(list,kind){var out=[];list.filter(inLv).forEach(function(it){it.q.forEach(function(q){out.push({kind:kind,item:it,q:q})})});return shuffle(out)}
  var L=flat(DATA.listen,'l').slice(0,n),R=flat(DATA.read,'r').slice(0,type===1?n:10);
  if(type===2)R=R.concat(shuffle(DATA.grammar.filter(function(g){return inLv(g)&&g.c})).slice(0,n-R.length).map(function(g){return{kind:'g',q:clozeQ(g)}}));
  else if(R.length<n){var w=shuffle(allWords(1).concat(allWords(2)));R=R.concat(w.slice(0,n-R.length).map(function(x,i){return{kind:'g',mn:true,q:{q:x[0],o:[x[1]].concat(w.slice(n+i*3,n+i*3+3).map(function(y){return y[1]}))}}}))}
  var list=L.concat(R);list.forEach(function(e){e.order=shuffle([0,1,2,3]);e.got=null});
  mock={type:type,list:list,end:Date.now()+(type===1?20:30)*60000,plays:{},res:null};
  if(mockTimer)clearInterval(mockTimer);
  mockTimer=setInterval(tickMock,1000);render();
}
function clock(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function tickMock(){
  if(!mock||mock.res){clearInterval(mockTimer);return}
  if(Date.now()>=mock.end){endMock();return}
  var t=document.getElementById('mock-time');if(t)t.textContent='⏱️ '+clock(mock.end-Date.now());
}
function endMock(){
  clearInterval(mockTimer);if(window.speechSynthesis)speechSynthesis.cancel();
  var l=[0,0],r=[0,0];
  mock.list.forEach(function(e){
    var p=e.kind==='l'?l:r,ok=e.got===0;p[1]++;if(ok)p[0]++;
    noteAnswer(st.mis,'q:'+e.q.q+'|'+e.q.o[0],ok,e.kind==='l'?{q:e.q,s:e.item.s}:e.kind==='r'?{q:e.q,text:e.item.text}:{q:e.q},Date.now());
  });
  var lp=l[1]?l[0]/l[1]*100:0,rp=r[1]?r[0]/r[1]*100:0,res=estimate(mock.type,lp,rp);
  res.l=l;res.r=r;mock.res=res;
  st.mocks=st.mocks.concat({t:Date.now(),type:mock.type,score:res.score,level:res.level}).slice(-10);
  addXp(l[0]+r[0]);mark();if(st.tab==='mock'){render();window.scrollTo(0,0)}
}
function mockView(){
  if(!mock){
    main.appendChild(el('div',{class:'card'},el('h2',{text:'⏱️ Жишиг шалгалт'}),el('p',{class:'hint',text:'Жинхэнэ TOPIK-ээс богино бөгөөд албан ёсны асуулт биш. Гарсан түвшин бол барагцаа. Бичих хэсэг ороогүй. Сонсголыг асуулт бүрд 2 удаа тоглуулна.'}),
      el('div',{class:'chips'},btn('TOPIK I · 20 мин',function(){newMock(1)}),btn('TOPIK II · 30 мин',function(){newMock(2)}))));
    st.mocks.slice().reverse().forEach(function(m){var d=new Date(m.t);main.appendChild(el('div',{class:'row'},el('div',{class:'main',text:dayKey(d)+' · TOPIK '+(m.type===1?'I':'II')+' · '+m.score+' оноо · '+(m.level?m.level+'-р түвшин':'тэнцээгүй')})))});
    return;
  }
  var res=mock.res;
  if(res){
    main.appendChild(el('div',{class:'card finish'},el('h2',{text:res.level?'Барагцаагаар TOPIK '+res.level:'Түвшинд хүрээгүй'}),el('p',{text:res.score+' / '+(mock.type===1?200:300)+' оноо · сонсох '+res.l[0]+'/'+res.l[1]+' · унших '+res.r[0]+'/'+res.r[1]}),el('p',{class:'hint',text:'Алдсан асуултууд алдааны дэвтэрт орсон.'}),btn('Дахин өгөх',function(){mock=null;render()})));
  }else main.appendChild(el('div',{class:'card mock-bar'},el('b',{id:'mock-time',text:'⏱️ '+clock(mock.end-Date.now())})));
  mock.list.forEach(function(e,i){
    var c=el('section',{class:'card'},el('div',{class:'hint',text:(i+1)+' / '+mock.list.length+(e.kind==='l'?' · Сонсох':' · Унших')}));
    if(e.kind==='l'){
      var left=2-(mock.plays[i]||0),pb=btn(res?'▶ Дахин сонсох':'▶ Сонсох ('+left+')',function(){if(!res){if((mock.plays[i]||0)>=2)return;mock.plays[i]=(mock.plays[i]||0)+1}playLines(e.item.s,.9);render()});
      pb.disabled=!res&&left<1;c.appendChild(pb);
      if(res)e.item.s.forEach(function(x){c.appendChild(el('p',{class:'hint',lang:'ko',text:x[0]+': '+x[1]}))});
    }
    if(e.kind==='r')c.appendChild(el('p',{class:'passage',lang:'ko',text:e.item.text}));
    c.appendChild(el('p',{},el('b',{lang:'ko',text:e.q.q})));
    var o=el('div',{class:'opts'});
    e.order.forEach(function(n){
      var b=btn(e.q.o[n],function(){if(mock.res)return;e.got=n;render()},res?undefined:e.got===n);
      if(res){if(n===0)b.className='good';else if(n===e.got)b.className='bad'}
      o.appendChild(b);
    });
    c.appendChild(o);main.appendChild(c);
  });
  if(!res)main.appendChild(el('div',{class:'chips'},btn('✓ Дуусгаж дүнгээ харах ('+mock.list.filter(function(e){return e.got!==null}).length+'/'+mock.list.length+')',endMock),btn('Болих',function(){clearInterval(mockTimer);mock=null;render()})));
}

/* ---------- Дуудлага ---------- */
var sp={lv:1,i:0,url:'',rec:null,msg:''};
function dropTake(){if(sp.url)URL.revokeObjectURL(sp.url);sp.url=''}
function stopRec(){if(sp.rec&&sp.rec.state!=='inactive')sp.rec.stop()}
function startRec(){
  sp.msg='';
  if(!navigator.mediaDevices||!window.MediaRecorder){sp.msg='Энэ хөтөч дуу бичихийг дэмжихгүй байна.';render();return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var off=function(){stream.getTracks().forEach(function(t){t.stop()})};
    if(st.tab!=='speak'){off();return}
    if(window.speechSynthesis)speechSynthesis.cancel();
    var rec=new MediaRecorder(stream),parts=[],at=sp.lv+':'+sp.i;
    rec.ondataavailable=function(e){parts.push(e.data)};
    rec.onstop=function(){off();sp.rec=null;if(at!==sp.lv+':'+sp.i||st.tab!=='speak')return;dropTake();sp.url=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));mark();render()};
    sp.rec=rec;rec.start();render();
    setTimeout(function(){if(rec.state!=='inactive')rec.stop()},15000);
  }).catch(function(){sp.msg='Микрофоны зөвшөөрөл өгөөгүй байна. Хөтчийн тохиргооноос нээнэ үү.';render()});
}
function speaking(){
  var list=[];DATA.grammar.forEach(function(g){if(g.lv===sp.lv)list=list.concat(g.e)});
  function move(n){stopRec();dropTake();sp.i=(n+list.length)%list.length;render()}
  main.appendChild(lvRow(sp.lv,6,function(v){stopRec();dropTake();sp.lv=v;sp.i=0;render()}));
  var x=list[sp.i],on=!!sp.rec;
  var c=el('div',{class:'card'},el('div',{class:'hint',text:(sp.i+1)+' / '+list.length+' · Жишээг сонсоод, өөрийн хоолойгоо бичиж харьцуул'}),el('span',{class:'big say',lang:'ko',text:x[0]}),el('p',{class:'hint',text:'['+read(x[0])+']'}),el('p',{text:x[1]}));
  c.appendChild(el('div',{class:'chips'},btn('▶ Жишээ',function(){speak(x[0])}),btn(on?'⏹ Зогсоох':'⏺ Бичих',on?stopRec:startRec),sp.url?btn('👂 Миний дуу',function(){new Audio(sp.url).play()}):null));
  if(sp.msg)c.appendChild(el('p',{class:'hint',text:sp.msg}));
  c.appendChild(el('p',{class:'hint',text:'Дууг хаашаа ч илгээхгүй, хадгалахгүй. Автомат оноо өгөхгүй тул чихээрээ харьцуул.'}));
  c.appendChild(el('div',{class:'chips'},btn('← Өмнөх',function(){move(sp.i-1)}),btn('Дараах →',function(){move(sp.i+1)})));
  main.appendChild(c);
}

/* ---------- Синк (Хятад хэсгийн нэвтрэлтээр) ---------- */
var SB={url:'https://nyrhcrsylkhdkzahtgnl.supabase.co',key:'sb_publishable_nQd1gT78flu0FR9QmVLEAA_0Nb83DKP'};
var sync={sb:null,uid:'',state:'off',timer:null,busy:false,again:false,applying:false};
function queueSync(){if(!sync.uid||sync.applying)return;clearTimeout(sync.timer);sync.timer=setTimeout(doSync,3000)}
function doSync(first){
  if(!sync.uid)return;
  if(sync.busy){sync.again=true;return}
  sync.busy=true;clearTimeout(sync.timer);
  var t=sync.sb.from('ko_progress');
  t.select('data').eq('uid',sync.uid).maybeSingle().then(function(r){
    if(r.error)throw r.error;
    var remote=r.data&&r.data.data,local=snapshot();
    if(st.owner&&st.owner!==sync.uid){ /* өөр хүний ахицыг энэ бүртгэлд холихгүй */
      try{localStorage.setItem(STORE+':'+st.owner,JSON.stringify(local))}catch(e){}
      local={done:{},course:{},srs:{},best:{},days:{},units:{},stars:{},drafts:{},mis:{},mocks:[],unstar:{},plan:null,xp:0,stage:0,coach:'',lv:1,wlv:1,glv:1,rd:true,rev:false,mod:0,planAt:0};
    }
    var m=mergeProgress(local,remote);m.owner=sync.uid;
    KEYS.forEach(function(k){if(m[k]!==undefined)st[k]=m[k]});
    sync.applying=true;store();sync.applying=false;
    return sync.sb.from('ko_progress').upsert({uid:sync.uid,data:snapshot(),updated_at:new Date().toISOString()}).then(function(w){if(w.error)throw w.error});
  }).then(function(){sync.state='ok'},function(){sync.state='err'}).then(function(){
    sync.busy=false;
    if(first&&levelRoute(location.hash.slice(1))?.level)selectView();
    if(DATA&&((first&&st.tab!=='lesson')||st.tab==='practice'))render();
    if(sync.again){sync.again=false;queueSync()}
  });
}
function startSync(){
  if(!window.supabase)return;
  try{sync.sb=window.supabase.createClient(SB.url,SB.key)}catch(e){return}
  sync.sb.auth.getSession().then(function(r){var s=r.data&&r.data.session;if(s){sync.uid=s.user.id;sync.state='wait';doSync(true)}else if(DATA&&st.tab==='practice')render()});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')doSync()});
}
function syncCard(){
  var text={off:'Ахиц зөвхөн энэ төхөөрөмжид байна. Хятад хэсэгт нэвтэрвэл утас, компьютерт адилхан харагдана.',wait:'☁️ Синк хийж байна…',ok:'☁️ Ахиц бүртгэлтэй тань синк хийгдсэн.',err:'⚠️ Синк амжилтгүй. Ахиц энэ төхөөрөмжид хадгалагдсан; дараа дахин оролдоно.'}[sync.state];
  var c=el('div',{class:'card'},el('p',{class:'hint',text:text}));
  if(sync.state==='off')c.appendChild(el('a',{href:'index.html#me',text:'Нэвтрэх →'}));
  return c;
}

/* ---------- Чиглүүлэлт ---------- */
var VIEWS={course:basic,lesson:beginnerLesson,path:path,unit:unit,words:words,gram:gram,practice:hub,compare:compare,talk:talk,cards:cards,play:play,match:matching,exam:exam,conj:conj,plan:plan,read:reading,listen:listening,write:writing,coach:sentenceCoach,cloze:cloze,flash:flashHub,mistakes:mistakes,mock:mockView,speak:speaking};
var PARENT={course:'path',lesson:'path',unit:'path',talk:'practice',cards:'flash',play:'practice',match:'practice',exam:'practice',conj:'practice',read:'practice',listen:'practice',write:'practice',coach:'practice',cloze:'practice',plan:'path',mistakes:'practice',mock:'practice',speak:'practice'},entering=true,shown='';
function render(){
  var y=window.scrollY;main.textContent='';
  entering=shown!==st.tab;shown=st.tab;
  var top=PARENT[st.tab]||st.tab;
  document.querySelectorAll('.ko-tabs button').forEach(function(b){if(b.dataset.tab===top)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  document.body.classList.toggle('in-unit',st.tab==='unit');document.querySelector('.hero').hidden=st.tab!=='path';
  if(st.tab==='cards')main.appendChild(btn('← Карт',function(){go('flash')}));
  if(PARENT[st.tab]==='practice')main.appendChild(btn('← Дасгал',function(){go('practice')}));
  // A fresh link or reload can arrive before the advanced bank is in memory.
  const lv=st.tab==='path'?st.stage:st.lv, tab=st.tab;
  const needsBank=['path','match','play','exam','cards'].includes(tab)&&lv>=3&&lv<=6&&!BANK[lv]&&!bankDeck;
  if(needsBank){
    const loading=el('div',{class:'card',text:'TOPIK '+lv+' үгийн санг ачаалж байна…'});
    main.append(loading);
    loadLv(lv).then(()=>{
      if(loading.isConnected){shown='';render()}
    }).catch(()=>{
      if(loading.isConnected)loading.replaceChildren(el('p',{text:'Үгийн сан ачаалагдсангүй.'}),btn('Дахин оролдох',render));
    });
  }else VIEWS[st.tab]();
  main.classList.remove('enter');if(entering){void main.offsetWidth;main.classList.add('enter')}
  window.scrollTo(0,entering?0:y);
}
var after=null;
function go(tab,then){
  after=then||null;
  if(location.hash!=='#'+tab){location.hash=tab;return}
  quiz=null;deck=null;game=null;match=null;bankDeck=null;
  route();
}
function levelRoute(h){
  const parts=/^(topik|words|cards|play|exam|match)-([1-6])$/.exec(h);
  if(parts)return {view:parts[1]==='topik'?'path':parts[1],level:Number(parts[2])};
  if(h==='topik')return {view:'path',level:1};
  if(h==='words-star'||h==='words-unit')return {view:'words',level:h.slice(6)};
  if(h.startsWith('lookup/')){
    try{return {view:'words',query:decodeURIComponent(h.slice(7))}}
    catch{return {view:'words',query:''}}
  }
  return null;
}
function selectView(){
  const h=location.hash.slice(1),target=levelRoute(h);
  st.tab=target?target.view:viewName(h);
  if(st.tab==='unit'&&!run){
    st.tab='path';
    history.replaceState(null,'','#path');
  }
  if(!target)return;
  if(st.tab==='words'){
    st.wlv=target.level||st.lv;
    st.q=target.query||'';st.unit='';openW=null;shownN=50;wq={pos:'',han:false};
  }else{
    st.lv=target.level;
    if(st.tab==='path')st.stage=target.level;
  }
}
function route(){
  selectView();
  if(after){const apply=after;after=null;apply()}
  if(st.tab!=='unit')save();
  if(DATA)render();
}
function viewName(h){
  if(/^lesson-[1-9]\d*$/.test(h))return 'lesson';
  return Object.prototype.hasOwnProperty.call(VIEWS,h)?h:'path';
}
window.addEventListener('hashchange',function(){if(window.speechSynthesis)speechSynthesis.cancel();stopRec();mrun=null;quiz=null;deck=null;game=null;match=null;bankDeck=null;route()});
document.querySelectorAll('.ko-tabs button').forEach(function(b){b.addEventListener('click',function(){run=null;go(b.dataset.tab)})});
selectView();
if(levelRoute(location.hash.slice(1))?.level)save();
function voiceCheck(){var vs=window.speechSynthesis?speechSynthesis.getVoices():[];document.getElementById('ko-voice').hidden=!window.speechSynthesis?false:!vs.length||vs.some(function(v){return /^ko/i.test(v.lang)})}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=voiceCheck;voiceCheck();
function getJson(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function loadKorean(){
  main.textContent='Ачаалж байна…';
  Promise.all([getJson('data/korean.json'),getJson('data/korean-topik.json'),getJson('data/course-practice.json')]).then(function(a){
  var d=a[0],t=a[1];d.grammar=d.grammar.concat(t.grammar);Object.keys(t.py).forEach(function(k){d.py[k]=t.py[k]});d.read=t.read;d.listen=t.listen;d.write=t.write;DATA=d;
    beginnerLessons=Course.lessons('ko',d,a[2]);render();startSync()
  }).catch(function(){main.replaceChildren(el('p',{text:'Хичээл ачаалагдсангүй. Холболтоо шалгаарай.'}),btn('Дахин оролдох',loadKorean))});
}
loadKorean();
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
})();

/* Өгүүлбэр шалгагчийн үр дүнгийн загвар */
