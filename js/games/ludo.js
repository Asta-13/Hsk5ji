(function(){
const COL=['var(--c0)','var(--c1)','var(--c2)','var(--c3)'];
const CN=['Улаан','Ногоон','Шар','Цэнхэр'];
// ---- board geometry (15x15 grid) ----
const T=[];
for(let x=1;x<=5;x++)T.push([x,6]);for(let y=5;y>=0;y--)T.push([6,y]);T.push([7,0],[8,0]);
for(let y=1;y<=5;y++)T.push([8,y]);for(let x=9;x<=14;x++)T.push([x,6]);T.push([14,7],[14,8]);
for(let x=13;x>=9;x--)T.push([x,8]);for(let y=9;y<=14;y++)T.push([8,y]);T.push([7,14],[6,14]);
for(let y=13;y>=9;y--)T.push([6,y]);for(let x=5;x>=0;x--)T.push([x,8]);T.push([0,7],[0,6]);
const HOME=[[1,2,3,4,5].map(x=>[x,7]),[1,2,3,4,5].map(y=>[7,y]),[13,12,11,10,9].map(x=>[x,7]),[13,12,11,10,9].map(y=>[7,y])];
const ORG=[[0,0],[9,0],[9,9],[0,9]];
const DIR=[[-1,0],[0,-1],[1,0],[0,1]];
const isSafe=a=>a%13===0||a%13===8;
const ITEM_KINDS=['c','b','r','e'];
const ITEM_CAP=24,BOARD_ITEM_TARGET=3,BOARD_ITEM_CAP=12;
function pos(s,p,i){
  if(p<0)return[ORG[s][0]+(i%2?4:2),ORG[s][1]+(i>1?4:2)];
  if(p<=50){const c=T[(13*s+p)%52];return[c[0]+.5,c[1]+.5]}
  if(p<=55){const c=HOME[s][p-51];return[c[0]+.5,c[1]+.5]}
  const d=DIR[s],o=(i-1.5)*.3;return[7.5+d[0]*.9-d[1]*o,7.5+d[1]*.9+d[0]*o];
}
// ---- state ----
let S=null,isHost=false,R=null,myPeer=null,hostPeer=null,TM=null,lastRid=0,lastState=0,joinTimer=null,err='';
let myName='';try{myName=localStorage.getItem('ludoName')||''}catch(e){}
const $=s=>document.querySelector(s);
const app=$('#app');
const rnd=n=>Math.floor(Math.random()*n);
const active=t=>t==='human'||t==='bot';
function me(){if(!S)return -1;if(isHost)return 0;return S.seats.findIndex(x=>x.peer&&x.peer===myPeer)}
// ---- engine (runs on host only) ----
const SKN={c:'Нүүдэл сонгох',b:'Бүрэн бамбай',r:'Нэмэлт шоо'};
function stacked(q,j){
  const p=S.pc[q][j];if(p<0||p>50)return false;
  const cell=(13*q+p)%52;
  return S.pc[q].filter(x=>x>=0&&x<=50&&(13*q+x)%52===cell).length>=2;
}
const prot=(q,j)=>S.sh[q][j]||S.bs[q]||(S.tm&&S.bs[(q+2)%4])||stacked(q,j);
const own=seat=>S.tm?[seat,(seat+2)%4]:[seat];
const mate=(a,b)=>S.tm&&a%2===b%2;
function legalV(seat,v){const out=[];if(!v)return out;own(seat).forEach(o=>S.pc[o].forEach((p,i)=>{if(p<0?v===6:(p<56&&p+v<=56))out.push(o*4+i)}));return out}
function combos(seat){const set=new Set(),out=[];S.dv.forEach((v,di)=>legalV(seat,v).forEach(pid=>{const k=v+':'+pid;if(!set.has(k)){set.add(k);out.push({pid,di,v})}}));return out}
function spawnItems(){let totalAttempts=0;for(const k of ITEM_KINDS){let attempts=0;while(S.it.filter(x=>x.k===k).length<BOARD_ITEM_TARGET&&S.it.length<BOARD_ITEM_CAP&&attempts++<160&&totalAttempts++<ITEM_KINDS.length*160){const c=rnd(52);if(isSafe(c)||S.it.some(x=>x.c===c))continue;if(S.pc.some((r,q)=>r.some(p=>p>=0&&p<=50&&(13*q+p)%52===c)))continue;S.it.push({c,k});}}}
function nextTurn(note){S.bn=false;S.ex=false;S.dv=[];if(S.sixRun)S.sixRun[S.turn]=0;let t=S.turn;
  for(let k=0;k<4;k++){t=(t+1)%4;if(active(S.seats[t].t))break}
  S.turn=t;S.bs[t]=false;S.qz[t]=false;S.ph='roll';spawnItems();S.msg=note||''}
function doRoll(seat){
  if(!S||S.st!=='play'||S.ph!=='roll'||S.turn!==seat)return;
  const a=1+rnd(6),nm=S.seats[seat].n||CN[seat];
  if(a===6){S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=(S.sixRun[seat]||0)+1;
    if(S.sixRun[seat]>=3){S.sixRun[seat]=0;S.bn=false;S.ex=false;S.dv=[];S.dd=[0,0];S.rid++;nextTurn(nm+': Гурван удаа дараалан 6 буулгасан тул ээлж хүчингүй боллоо! 三个六，回合结束');pub();return}
  }else{S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=0}
  S.dd=[a,0];S.dv=[a,0];S.rid++;S.bn=a===6;S.ex=false;let m=nm+': '+a+' буулаа';
  if(!combos(seat).length){S.ph='wait';m+=', нүүх хөл алга'}else S.ph='move';
  S.msg=m;pub();
}
function wouldCapture(o,np){if(np>50)return false;const a=(13*o+np)%52;if(isSafe(a))return false;
  for(let q=0;q<4;q++){if(q===o||!active(S.seats[q].t)||mate(q,o))continue;if(S.pc[q].some((x,j)=>x>=0&&x<=50&&(13*q+x)%52===a&&!prot(q,j)))return true}return false}
function doMove(seat,pid,di){
  if(!S||S.st!=='play'||S.ph!=='move'||S.turn!==seat)return;
  const v=S.dv[di];if(!v||!legalV(seat,v).includes(pid))return;
  const o=pid>>2,i=pid&3,p=S.pc[o][i],np=p<0?0:p+v,nm=S.seats[seat].n||CN[seat];S.dv[di]=0;let cap=false,blk=false;
  if(np<=50){const a=(13*o+np)%52;if(!isSafe(a))for(let q=0;q<4;q++){if(q===o||!active(S.seats[q].t)||mate(q,o))continue;
    S.pc[q].forEach((x,j)=>{if(x>=0&&x<=50&&(13*q+x)%52===a){if(S.bs[q]||(S.tm&&S.bs[(q+2)%4])){blk=true}else if(S.sh[q][j]){S.sh[q][j]=false;blk=true}else{S.pc[q][j]=-1;cap=true}}})}}
  S.pc[o][i]=np;let got='',fullItem=false;if(np<=50){const cell=(13*o+np)%52;for(let k=S.it.length-1;k>=0;k--){const item=S.it[k];if(item.c!==cell)continue;if(item.k==='e'){S.it.splice(k,1);S.bn=true;S.ex=true;got=got||'e';continue}if(['c','b','r'].includes(item.k)){if(S.sk[seat].length<ITEM_CAP){S.sk[seat].push(item.k);S.it.splice(k,1);got=got||item.k}else fullItem=true}}}
  if(own(seat).every(q=>S.pc[q].every(x=>x===56))){S.st='over';S.win=seat;S.msg=S.tm?'Баг ялалаа! 太棒了！':nm+' ялалаа! 太棒了！胜利！';pub();return}
  let m=nm+': '+v+' нүүлээ';
  if(cap){S.bn=true;m=nm+' хөл идлээ! Дахин шидэнэ · 吃掉了！好厉害！'}
  else if(blk)m=nm+': бамбай хамгаалж, хөл идэгдсэнгүй'; 
  if(got==='e')m+=' · +1 нүдэнд зогсов, дахин шидэнэ';else if(got)m+=' · '+SKN[got]+' авлаа';if(fullItem)m+=' · чадварын цүнх дүүрсэн тул item самбар дээр үлдлээ';
  if(np===56){S.bn=true;m+=' · гэртээ орлоо, дахин шидэнэ · 回家啦！'}
  else if(S.bn&&!cap&&S.dd.includes(6))m+=' · 6 буусан тул дахин шидэнэ';
  S.msg=m;
  if(!S.dv.some(x=>x)||!combos(seat).length){if(S.bn){S.ph='roll';S.dv=[]}else nextTurn(m)}
  pub();
}
function doSkill(seat,a){
  if(!S||S.st!=='play'||S.turn!==seat||(S.ph!=='roll'&&S.ph!=='move'))return false;
  const k=S.sk[seat].indexOf(a.s);if(k<0)return false;const nm=S.seats[seat].n||CN[seat];
  if(a.s==='c'){const v=a.v|0;if(v<1||v>6)return false;
    if(!(S.ph==='roll'||(S.ph==='move'&&S.dd[1]===0&&S.dv[0]>0&&S.dv[0]===S.dd[0])))return false;
    if(v===6){S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=(S.sixRun[seat]||0)+1;
      if(S.sixRun[seat]>=3){S.sixRun[seat]=0;S.bn=false;S.ex=false;S.dv=[];S.dd=[0,0];S.rid++;nextTurn(nm+': Гурван удаа дараалан 6 буулгасан тул ээлж хүчингүй боллоо! 三个六，回合结束');pub();return true}
    }else{S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=0}
    S.dd=[v,0];S.dv=[v,0];S.rid++;S.bn=v===6||!!S.ex;S.ex=false;S.msg=nm+': '+v+' нүүдлийг сонголоо';S.ph=combos(seat).length?'move':'wait'}
  else if(a.s==='b'){if(S.bs[seat])return false;S.bs[seat]=true;S.msg=nm+': бүх хөлөө бамбайлаж, нэг тойрог хамгаалагдлаа'}
  else if(a.s==='r'){if(S.ph!=='move'||S.dd[1]!==0||!S.dv[0])return false;
    const y=1+rnd(6);
    if(y===6){S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=(S.sixRun[seat]||0)+1;
      if(S.sixRun[seat]>=3){S.sixRun[seat]=0;S.bn=false;S.ex=false;S.dv=[];S.dd=[0,0];S.rid++;nextTurn(nm+': Гурван удаа дараалан 6 буулгасан тул ээлж хүчингүй боллоо! 三个六，回合结束');pub();return true}
    }else{S.sixRun=S.sixRun||[0,0,0,0];S.sixRun[seat]=0}
    S.dd[1]=y;S.dv[1]=y;S.rid++;S.bn=S.bn||y===6;S.msg=nm+': нэмэлт шоо '+y+' буулаа'}
  else return false;
  S.sk[seat].splice(k,1);pub();return true;
}
function doQuiz(seat){
  if(!S||S.st!=='play'||S.turn!==seat||S.ph==='wait'||S.qz[seat])return;
  if(S.sk[seat].length>=ITEM_CAP){S.msg='Арсенал дүүрэн (24/24). Item ашиглаад зай гаргаарай.';pub();return}
  S.qz[seat]=true;const k=['c','b','r'][rnd(3)];S.sk[seat].push(k);
  S.msg=(S.seats[seat].n||CN[seat])+' үг зөв таалаа: '+SKN[k]+' авлаа';pub();
}
function wouldBeThreatened(seat,np){
  if(np<0||np>50)return false;if(np<0||np>50)return false;const cell=(13*seat+np)%52;if(isSafe(cell))return false;for(let q=0;q<4;q++){if(q===seat||!active(S.seats[q].t)||mate(q,seat))continue;for(let j=0;j<4;j++){const p=S.pc[q][j];if(p<0||p>50||prot(q,j))continue;const distance=(cell-(13*q+p)+52)%52;if(distance>=1&&distance<=6)return true}}return false}
function botPick(seat){
  let best=null,bs=-1e9;
  for(const c of combos(seat)){const o=c.pid>>2,p=S.pc[o][c.pid&3],np=p<0?0:p+c.v;let sc=np*.16;
    if(wouldCapture(o,np))sc+=180;
    if(np===56)sc+=240;
    if(p<0)sc+=58;
    if(np>50&&p<=50)sc+=34;
    if(p>=0&&p<=50&&np<=50&&np>p){const progress=np-p;sc+=progress*1.1}
    if(np<=50){const cell=(13*o+np)%52;const friendly=S.pc[o].filter((x,j)=>j!==(c.pid&3)&&x>=0&&x<=50&&(13*o+x)%52===cell).length;if(friendly)sc+=10;}
    if(np<=50&&S.pc[o].some((x,j)=>j!==(c.pid&3)&&x>=0&&x<=50&&(13*o+x)%52===(13*o+np)%52))sc+=12;
    if(np<=50&&isSafe((13*o+np)%52))sc+=24;
    if(wouldBeThreatened(o,np))sc-=95;
    if(np<=50){const cell=(13*o+np)%52;let enemyThreats=0;for(let q=0;q<4;q++){if(q===o||!active(S.seats[q].t)||mate(q,o))continue;for(let j=0;j<4;j++){const ep=S.pc[q][j];if(ep>=0&&ep<=50&&!prot(q,j)&&((cell-(13*q+ep)+52)%52)<=6&&((cell-(13*q+ep)+52)%52)>0)enemyThreats++}}sc-=enemyThreats*11;}
    if(np<=50&&S.it.some(x=>x.c===(13*o+np)%52)&&S.sk[seat].length<ITEM_CAP)sc+=22;
    if(sc>bs){bs=sc;best=c}}
  return best;
}
function botSkill(t){
  const h=S.sk[t];
  if(h.includes('c')&&S.ph==='roll'){for(const v of [6,5,4,3,2,1]){for(const pid of legalV(t,v)){const o=pid>>2,p=S.pc[o][pid&3],np=p<0?0:p+v;if(np===56||wouldCapture(o,np))return doSkill(t,{s:'c',v})}}}
  if(h.includes('b')&&!S.bs[t]&&own(t).some(o=>S.pc[o].some(p=>p>=0&&p<56&&wouldBeThreatened(o,p))))return doSkill(t,{s:'b'});
  if(h.includes('r')&&S.ph==='move'&&S.dd[1]===0&&S.dv[0]>0&&combos(t).length)return doSkill(t,{s:'r'});
  return false;
}
function plan(){
  clearTimeout(TM);if(!isHost||!S||S.st!=='play')return;
  const t=S.turn,seat=S.seats[t];
  if(S.ph==='wait')TM=setTimeout(()=>{if(S.bn){S.ph='roll';S.dv=[]}else nextTurn(S.msg);pub()},1300);
  else if(S.ph==='roll'&&seat.t==='human')TM=setTimeout(()=>doRoll(t),Math.max(0,S.dl-Date.now()));
  else if(S.ph==='roll'&&seat.t==='bot')TM=setTimeout(()=>{if(!botSkill(t))doRoll(t)},900);
  else if(S.ph==='move'){
    if(seat.t==='bot')TM=setTimeout(()=>{if(!botSkill(t)){const c=botPick(t);if(c)doMove(t,c.pid,c.di)}},850);
    else{const c=combos(t);TM=setTimeout(()=>{const b=botPick(t);if(b)doMove(t,b.pid,b.di)},c.length===1?750:Math.max(0,S.dl-Date.now()))}
  }
}
function startGame(){
  S.st='play';S.sixRun=[0,0,0,0];S.pc=[0,1,2,3].map(()=>[-1,-1,-1,-1]);S.sh=[0,1,2,3].map(()=>[false,false,false,false]);S.sk=[[],[],[],[]];S.bs=[false,false,false,false];
  S.qz=[false,false,false,false];S.dv=[];S.dd=[0,0];S.bn=false;S.sixRun=[0,0,0,0];S.win=-1;S.it=[];spawnItems();S.msg='';S.ph='roll';
  S.seats.forEach(x=>{if(x.t==='empty')x.t='off'});
  let t=0;while(!active(S.seats[t].t))t++;S.turn=t;pub();
}
function bc(){if(R){S.hn=Date.now();R.emit('state',S).catch(()=>{})}}
let dlKey='';
function pub(){S.seq++;
  if(S.st==='play'&&S.seats[S.turn].t==='human'&&(S.ph==='roll'||S.ph==='move')){const k=S.turn+'|'+S.ph+'|'+S.dv.join();if(k!==dlKey){dlKey=k;S.dl=Date.now()+10000}}else{dlKey='';S.dl=0}
  render();bc();plan()}
// ---- network ----
async function connect(code){
  try{R=await window.HSKRoom.join('ludo-'+code)}catch(e){R=null;return false}
  myPeer=R.id;
  R.on('hello',()=>{if(isHost&&S)bc()});
  R.on('state',m=>{
    if(isHost||m.isMe)return;
    if(hostPeer&&hostPeer!==m.peer)return;
    hostPeer=m.peer;lastState=Date.now();S=m.data;render();
  });
  R.on('join',m=>{if(!isHost||!S||m.isMe)return;
    if(S.seats.some(x=>x.peer===m.peer))return;
    if(S.st!=='lobby')return;
    const k=S.seats.findIndex(x=>x.t==='empty');if(k<0)return;
    S.seats[k]={t:'human',n:String((m.data&&m.data.n)||'Тоглогч').slice(0,12),peer:m.peer};pub()});
  R.on('act',m=>{if(!isHost||!S||m.isMe)return;const k=S.seats.findIndex(x=>x.peer===m.peer);if(k<0)return;
    const a=m.data||{};if(a.k==='roll')doRoll(k);else if(a.k==='move')doMove(k,a.p|0,a.di|0);else if(a.k==='skill')doSkill(k,a);else if(a.k==='quiz')doQuiz(k)});
  R.onPeers(ch=>{
    if(!isHost||!S)return;
    let dirty=false;
    ch.left.forEach(p=>{const k=S.seats.findIndex(x=>x.peer===p.peer);if(k<0)return;dirty=true;
      if(S.st==='lobby')S.seats[k]={t:'empty',n:'',peer:''};else{S.seats[k].t='bot';S.seats[k].peer='';S.seats[k].n=(S.seats[k].n||'')+' (бот)'}});
    if(dirty||ch.joined.length)pub();
  });
  R.emit('hello',{}).catch(()=>{});
  return true;
}
function newGame(mode){const solo=mode!=='online';
  const name=($('#nm').value.trim()||'Тоглогч').slice(0,12);saveName(name);
  const code=String(1000+rnd(9000));isHost=true;
  S={code,seats:[{t:'human',n:name,peer:''},{t:solo?'bot':'empty',n:'',peer:''},{t:solo?'bot':'empty',n:'',peer:''},{t:solo?'bot':'empty',n:'',peer:''}],
     st:'lobby',tm:mode==='team',turn:0,ph:'roll',dd:[0,0],dv:[],pc:[],sh:[],sk:[],it:[],bs:[false,false,false,false],dl:0,hn:0,bn:false,msg:'',win:-1,sixRun:[0,0,0,0],seq:0,rid:0};
  render();
  connect(code).then(ok=>{if(!ok){err='Онлайн холболт алга: зөвхөн ботуудтай тоглох боломжтой.';render()}else{setInterval(()=>{if(S&&R)bc()},2500)}});
  if(solo)startGame();
}
async function joinGame(){
  const name=($('#nm').value.trim()||'Тоглогч').slice(0,12);saveName(name);
  const code=$('#cd').value.replace(/\D/g,'').slice(0,4);
  if(code.length!==4){err='4 оронтой код оруулна уу';render();return}
  err='Холбогдож байна…';render();
  const ok=await connect(code);
  if(!ok){err='Онлайн холболт боломжгүй байна. Интернэтээ шалгана уу.';render();return}
  const ask=()=>{R.emit('join',{n:name}).catch(()=>{})};ask();
  let tries=0;clearInterval(joinTimer);
  joinTimer=setInterval(()=>{tries++;if(S&&me()>=0){clearInterval(joinTimer);return}
    if(tries>6){clearInterval(joinTimer);if(!S){err='Өрөө олдсонгүй. Кодоо шалгана уу.';R=null;hostPeer=null;render()}else if(me()<0){err='Өрөө дүүрсэн эсвэл тоглоом эхэлсэн.';render()}return}
    if(!S)R.emit('hello',{}).catch(()=>{});ask()},1200);
}
function saveName(n){try{localStorage.setItem('ludoName',n)}catch(e){}}
function act(a){
  const m=me();if(m<0)return;
  if(isHost){if(a.k==='roll')doRoll(m);else if(a.k==='move')doMove(m,a.p,a.di);else if(a.k==='quiz')doQuiz(m);else doSkill(m,a)}else if(R)R.emit('act',a).catch(()=>{});
}
// ---- UI ----
const pipMap={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieHTML(d,tumble){
  if(!d)return'<div class="die q">?</div>';
  return'<div class="die'+(tumble?' tumble':'')+'">'+[0,1,2,3,4,5,6,7,8].map(k=>'<i'+(pipMap[d].includes(k)?' class="p"':'')+'></i>').join('')+'</div>';
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
let boardBuilt=false,pieceEls=[];
function render(){
  const qz=$('#quiz');if(qz)qz.hidden=!S||S.st!=='play';
  if(!S){renderMenu();return}
  if(S.st==='lobby'){boardBuilt=false;renderLobby();return}
  renderGame();
}
function renderMenu(){
  const v=$('#nm')?$('#nm').value:myName,c=$('#cd')?$('#cd').value:'';
  app.innerHTML=`<h1><span>L</span><span>U</span><span>D</span><span>O</span></h1>
  <p>4 хүртэл хүн өөр өөрийнхөө утаснаас холбогдож тоглоно. Хүн дутвал бот нөхнө.</p>
  <div class="card"><label for="nm">Таны нэр</label><input id="nm" maxlength="12" placeholder="Жишээ: Бямба" value="${esc(v)}" autocomplete="off">
    <button id="mk">Шинэ өрөө үүсгэх</button><div class="row"><button class="alt" id="solo">Ботуудтай ганцаараа</button><button class="alt" id="team">Ботуудтай 2v2</button></div></div>
  <div class="card"><label for="cd">Найзынхаа өрөөнд орох</label><div class="row"><input id="cd" inputmode="numeric" maxlength="4" placeholder="4 оронтой код" value="${esc(c)}"><button id="jn">Орох</button></div>
    <p class="note ${err.startsWith('Холбогдож')?'':'err'}">${esc(err)}</p></div>
  <p class="note">Найзууд энэ хуудсыг өөрийн утаснаас нээгээд кодыг оруулна. Хост хуудсаа хаавал тоглоом зогсоно.</p>`;
  $('#mk').onclick=()=>{err='';newGame('online')};$('#solo').onclick=()=>{err='';newGame('solo')};$('#team').onclick=()=>{err='';newGame('team')};$('#jn').onclick=joinGame;
}
function renderLobby(){
  const m=me();
  app.innerHTML=`<h1>Өрөөний код</h1>
  <div class="card"><div class="code">${esc(S.code)}</div><p style="text-align:center">Найзууддаа энэ кодыг хэлээд, тэд "Орох" дээр оруулна.</p></div>
  <div class="card">${S.seats.map((x,i)=>`<div class="seat"><span class="dot" style="background:${COL[i]}"></span>
    <span class="nm">${S.tm?'<span class="tag">Баг '+(i%2?'B':'A')+'</span> ':''}${x.t==='human'?esc(x.n||'Тоглогч')+(i===m?'<span class="tag">Та</span>':'')+(i===0?'<span class="tag">хост</span>':''):x.t==='bot'?'Бот':'<span style="color:var(--muted)">Хүлээж байна…</span>'}</span>
    ${isHost&&i>0&&x.t!=='human'?`<button class="alt" data-s="${i}">${x.t==='bot'?'Ботыг авах':'Бот нэмэх'}</button>`:''}</div>`).join('')}</div>
  ${err?`<p class="err note">${esc(err)}</p>`:''}
  ${isHost?`<button class="alt" id="tm">${S.tm?'✓ ':''}2v2 баг: Улаан+Шар vs Ногоон+Цэнхэр</button><p class="note">2v2 горимд хамтрагчийнхаа хөлийг ч нүүлгэж болно (4 суудал бүгд дүүрэх ёстой).</p><button id="go" ${(S.tm?S.seats.filter(x=>active(x.t)).length<4:S.seats.filter(x=>active(x.t)).length<2)?'disabled':''}>Тоглоом эхлүүлэх</button>`:`<p>Хост тоглоомыг эхлүүлэхийг хүлээж байна… ${m<0?'<span class="err">(суудал олдсонгүй)</span>':''}</p>`}`;
  app.querySelectorAll('button[data-s]').forEach(b=>b.onclick=()=>{const k=+b.dataset.s;S.seats[k].t=S.seats[k].t==='bot'?'empty':'bot';pub()});
  if(isHost){$('#go').onclick=startGame;$('#tm').onclick=()=>{S.tm=!S.tm;pub()}}
}
function buildBoard(){
  let h='<svg viewBox="0 0 15 15" role="img" aria-label="Ludo самбар"><rect width="15" height="15" rx=".6" fill="var(--surface)"/>';
  for(let s=0;s<4;s++){const[ox,oy]=ORG[s];
    h+=`<rect x="${ox}" y="${oy}" width="6" height="6" fill="${COL[s]}" rx=".4"/><rect x="${ox+1}" y="${oy+1}" width="4" height="4" fill="var(--surface)" rx=".5"/>`;
    for(let i=0;i<4;i++){const[x,y]=pos(s,-1,i);h+=`<circle cx="${x}" cy="${y}" r=".62" fill="${COL[s]}" opacity=".28"/>`}
    h+=`<rect id="q${s}" x="${ox+.05}" y="${oy+.05}" width="5.9" height="5.9" rx=".4" fill="none" stroke="var(--ink)" stroke-width=".12" opacity="0"/>`}
  T.forEach((c,i)=>{const st=i%13===0;h+=`<rect x="${c[0]}" y="${c[1]}" width="1" height="1" fill="${st?COL[i/13]:'var(--cell)'}" stroke="var(--line)" stroke-width=".05"/>`;
    if(i%13===8){const cx=c[0]+.5,cy=c[1]+.5;let pts='';for(let k=0;k<10;k++){const r=k%2?.14:.34,a=-Math.PI/2+k*Math.PI/5;pts+=(cx+r*Math.cos(a)).toFixed(2)+','+(cy+r*Math.sin(a)).toFixed(2)+' '}h+=`<polygon points="${pts}" fill="var(--muted)"/>`}});
  HOME.forEach((col,s)=>col.forEach(c=>{h+=`<rect x="${c[0]}" y="${c[1]}" width="1" height="1" fill="${COL[s]}" opacity=".75" stroke="var(--line)" stroke-width=".05"/>`}));
  h+=`<polygon points="6,6 6,9 7.5,7.5" fill="${COL[0]}"/><polygon points="6,6 9,6 7.5,7.5" fill="${COL[1]}"/><polygon points="9,6 9,9 7.5,7.5" fill="${COL[2]}"/><polygon points="6,9 9,9 7.5,7.5" fill="${COL[3]}"/>`;

  for(let s=0;s<4;s++)for(let i=0;i<4;i++)h+=`<g class="piece" id="pc${s}${i}"><circle r=".42" cy=".06" fill="#000" opacity=".25"/><circle r=".4" fill="${COL[s]}" stroke="#fff" stroke-width=".08"/><circle r=".16" cx="-.1" cy="-.12" fill="#fff" opacity=".5"/><circle class="shd" r=".56"/><circle class="ring" r=".5"/><circle r=".6" fill="transparent"/></g>`;
  h+='<g id="items" pointer-events="none"></g>';
  return h+'</svg>';
}
let selDie=0,pend=null,canNow=new Set(),localDl=0;
function onPiece(s,i){
  const m=me(),pid=s*4+i;if(m<0||!S||S.st!=='play')return;
  if(pend==='s'){if(canNow.has(pid)){act({k:'skill',s:'s',p:pid});pend=null}return}
  if(canNow.has(pid))act({k:'move',p:pid,di:selDie});
}
function renderGame(){
  const m=me();
  if(!boardBuilt){
    app.innerHTML=`<div class="players" id="pl"></div><div class="ludo-play-layout"><section class="ludo-board-column"><div class="boardwrap" id="bw"></div></section><aside class="ludo-control-column"><div class="status" id="stt"></div><div class="tmr"><i id="tb"></i></div><div class="bar" id="bar"></div><div class="skills" id="sk"></div><div id="end"></div></aside></div>`;
    $('#bw').innerHTML=buildBoard();boardBuilt=true;
    pieceEls=[0,1,2,3].map(s=>[0,1,2,3].map(i=>{const e=$('#pc'+s+i);e.addEventListener('click',()=>onPiece(s,i));return e}));
    S.pc.forEach((r,s)=>r.forEach((p,i)=>{const[x,y]=pos(s,p,i);pieceEls[s][i].style.transform=`translate(${x}px,${y}px)`}));
  }
  const playing=S.st==='play',myTurn=playing&&S.turn===m;
  localDl=playing&&S.dl?(isHost?S.dl:Date.now()+(S.dl-S.hn)):0;
  if(!myTurn||S.ph==='wait')pend=null;
  // pick a usable die
  if(myTurn&&S.ph==='move'&&(!S.dv[selDie]||!legalV(m,S.dv[selDie]).length)){const k=S.dv.findIndex(v=>v&&legalV(m,v).length);if(k>=0)selDie=k}
  // which pieces can be clicked
  canNow=new Set();
  if(myTurn&&pend==='s'){own(m).forEach(o=>S.pc[o].forEach((p,i)=>{if(p>=0&&p<56&&!S.sh[o][i])canNow.add(o*4+i)}))}
  else if(myTurn&&S.ph==='move'){legalV(m,S.dv[selDie]).forEach(x=>canNow.add(x))}
  const tgt=myTurn&&pend==='f';
  $('#pl').innerHTML=S.seats.map((x,i)=>{const ok=false;
    return `<div class="chip ${S.turn===i&&playing?'on':''} ${active(x.t)?'':'off'} ${ok?'tgt':''}" data-t="${ok?i:''}" style="--col:${COL[i]}"><div class="dot" style="background:${COL[i]}"></div><b>${esc(x.t==='bot'?(x.n||'Бот'):x.n||CN[i])}</b><small>${i===m?'Та · ':''}${S.tm?'Баг '+(i%2?'B':'A')+' · ':''}${S.pc[i].filter(p=>p===56).length}/4 · ${S.sk[i].length} item${S.bs[i]?' · бамбайтай':''}</small></div>`}).join('');
  document.querySelectorAll('.chip.tgt').forEach(c=>c.onclick=()=>{act({k:'skill',s:'f',t:+c.dataset.t});pend=null});
  // pieces
  const groups={};
  S.pc.forEach((r,s)=>r.forEach((p,i)=>{if(!active(S.seats[s].t))return;const[x,y]=pos(s,p,i);const k=x+','+y;(groups[k]=groups[k]||[]).push([s,i,x,y])}));
  for(let s=0;s<4;s++)for(let i=0;i<4;i++){const e=pieceEls[s][i];e.style.display=active(S.seats[s].t)?'':'none';
    e.classList.toggle('can',canNow.has(s*4+i));e.classList.toggle('shielded',!!(S.sh[s]&&prot(s,i)))}
  Object.values(groups).forEach(g=>g.forEach(([s,i,x,y],k)=>{let sc=1,dx=0,dy=0;if(g.length>1&&S.pc[s][i]>=0){const a=k*2*Math.PI/g.length;dx=Math.cos(a)*.2;dy=Math.sin(a)*.2;sc=.8}
    pieceEls[s][i].style.transform=`translate(${x+dx}px,${y+dy}px) scale(${sc})`}));
  const IC={s:['#12a4a0','<path d="M0,-.24 L.2,-.14 V.04 C.2,.17 0,.26 0,.26 C0,.26 -.2,.17 -.2,.04 V-.14Z" fill="#fff"/>'],
    c:['#7a4fe0','<text y=".11" text-anchor="middle" font-size=".3" font-weight="700" fill="#fff">1-6</text>'],
    r:['#e8871e','<rect x="-.19" y="-.19" width=".38" height=".38" rx=".07" fill="#fff"/><circle cx="-.08" cy="-.08" r=".05" fill="#222"/><circle cx=".08" cy=".08" r=".05" fill="#222"/><circle r=".05" fill="#222"/>'],
    b:['#2f6fdb','<path d="M0,-.26 L.22,-.15 V.04 C.22,.18 0,.28 0,.28 C0,.28 -.22,.18 -.22,.04 V-.15Z" fill="#fff"/><path d="M0,-.14 L.1,-.08 V.04 C.1,.1 0,.15 0,.15 C0,.15 -.1,.1 -.1,.04 V-.08Z" fill="#2f6fdb"/>'],
    e:['#2f9e55','<text y=".14" text-anchor="middle" font-size=".4" font-weight="700" fill="#fff">+1</text>']};
  $('#items').innerHTML=(S.it||[]).map(x=>{const c=T[x.c],v=IC[x.k],occupied=S.pc.some((r,q)=>r.some(p=>p>=0&&p<=50&&(13*q+p)%52===x.c));return `<g transform="translate(${c[0]+.5},${c[1]+.5}) scale(${occupied ? .72 : 1})" opacity="${occupied ? .82 : 1}"><circle r=".4" fill="${v[0]}" stroke="#fff" stroke-width=".07"><animate attributeName="r" values=".37;.43;.37" dur="1.6s" repeatCount="indefinite"/></circle>${v[1]}</g>`}).join('');
  for(let s=0;s<4;s++){const q=$('#q'+s);if(q)q.setAttribute('opacity',playing&&S.turn===s?'1':'0')}
  // status
  const tname=S.seats[S.turn].n||CN[S.turn];let line='';
  if(S.st==='over')line=`<b style="color:${COL[S.win]}">${S.tm?'Баг '+(S.win%2?'B':'A')+' ('+esc(S.seats[S.win].n||CN[S.win])+' ба хамтрагч) ялалаа!':esc(S.seats[S.win].n||CN[S.win])+' ялалаа!'}</b>`;
  else if(pend==='s')line='Бамбай өмсүүлэх хөлөө сонгоно уу.';
  
  else if(myTurn)line=S.ph==='roll'?'Таны ээлж. Шоогоо хаяна уу.':S.ph==='move'?'Гэрэлтэж буй хөлөө дарна уу.':'';
  else line=esc(tname)+'-ийн ээлж';
  $('#stt').innerHTML=line+(S.msg&&playing?`<small>${esc(S.msg)}</small>`:'');
  // dice + roll
  const tumble=S.rid!==lastRid;lastRid=S.rid;
  const mine=myTurn&&S.ph==='roll';
  $('#bar').style.setProperty('--turn',m>=0?COL[m]:'var(--ink)');
  $('#bar').innerHTML='<div class="dice">'+[0,1].filter(di=>di===0||S.dd[1]>0).map(di=>`<button class="dieb ${S.dv[di]===0&&S.dd[di]?'used':''} ${myTurn&&S.ph==='move'&&selDie===di&&S.dv[di]?'sel':''}" data-di="${di}" aria-label="Шоо ${di+1}" ${myTurn&&S.ph==='move'&&S.dv[di]?'':'disabled'}>${dieHTML(S.dd[di],tumble&&S.dd[di]>0&&S.ph!=='roll')}</button>`).join('')+`</div><button id="roll" ${mine?'':'disabled'}>${mine?'Шоо хаях':S.st==='over'?'Дууслаа':'Хүлээнэ үү'}</button>`;
  $('#roll').onclick=()=>act({k:'roll'});
  document.querySelectorAll('.dieb').forEach(b=>b.onclick=()=>{const d=+b.dataset.di;if(S.dv[d]&&legalV(m,S.dv[d]).length){selDie=d;renderGame()}});
  // skills
  const hand=m>=0&&S.sk[m]?S.sk[m]:[];
  $('#sk').innerHTML=playing&&m>=0?'<div class="inventory-head"><b>Арсенал</b><small>'+hand.length+'/'+ITEM_CAP+' item</small></div>'+['c','b','r'].map(k=>{const n=hand.filter(x=>x===k).length;
    const usable=myTurn&&n>0&&(S.ph==='roll'||S.ph==='move')&&(k!=='b'||!S.bs[m])&&(k!=='c'||S.ph==='roll'||(S.ph==='move'&&S.dd[1]===0&&S.dv[0]>0&&S.dv[0]===S.dd[0]))&&(k!=='r'||(S.ph==='move'&&S.dd[1]===0&&S.dv[0]>0));
    return `<button data-k="${k}" class="${pend===k?'on':''}" ${usable?'':'disabled'}>${SKN[k]}<b>${n}</b></button>`}).join(''):'';
  if(playing&&m>=0&&pend==='c'&&myTurn)$('#sk').insertAdjacentHTML('beforeend','<div class="pick">'+[1,2,3,4,5,6].map(v=>`<button data-v="${v}">${v}</button>`).join('')+'</div>');
  document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{act({k:'skill',s:'c',v:+b.dataset.v});pend=null});
  document.querySelectorAll('#sk>button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='r'||k==='b'){act({k:'skill',s:k})}else{pend=pend===k?null:k;renderGame()}});
  $('#end').innerHTML=playing?`<p class="note">Самбар дээр item-ууд үе үе шинээр гарна. Нэг тоглогч 24 хүртэл item хадгалж, ижил төрлийн item-ууд давхарлан тоологдоно; цүнх дүүрвэл item самбар дээр үлдэнэ. Нүүдэл сонгох: 1-6 дотроос хүссэн нүүдлээ сонгоно. Бүрэн бамбай: бүх хөлийг нэг тойрог хамгаална. Нэмэлт шоо: хоёр дахь шоо нэмнэ. Ногоон +1 нүдэнд зогсвол нэг удаа дахин шиднэ. Нэг ээлжид 10 секунд, хугацаа хэтэрвэл автоматаар нүүнэ. 6 буусан, хөл идсэн, гэртээ орсон бол дахин шидэнэ.</p>`:S.st==='over'?(isHost?'<div class="row"><button id="again">Дахин тоглох</button><button class="alt" id="quit">Гарах</button></div>':'<p>Хост дахин эхлүүлэхийг хүлээж байна…</p>'):'';
  if(S.st==='over'){if($('#again'))$('#again').onclick=()=>{S.seats.forEach(x=>{if(x.t==='off')x.t='empty'});startGame()};if($('#quit'))$('#quit').onclick=()=>location.reload()}
}
setInterval(()=>{const b=$('#tb');if(!b)return;if(!localDl||!S||S.st!=='play'){b.style.width='0';return}
  const r=Math.max(0,Math.min(1,(localDl-Date.now())/10000));b.style.width=(r*100)+'%';b.style.background=COL[S.turn]},200);
// stale host notice
setInterval(()=>{if(!isHost&&S&&lastState&&Date.now()-lastState>9000&&!$('#lost')){const d=document.createElement('p');d.id='lost';d.className='err note';d.textContent='Хостоос дохио ирэхгүй байна. Холболт тасарсан байж магадгүй.';app.appendChild(d)}
  else if(!isHost&&Date.now()-lastState<9000&&$('#lost'))$('#lost').remove()},2000);
render();
window.HSKWords.quiz($('#quiz'),ok=>{if(ok)act({k:'quiz'})},'Зөв бол чадвар авна (ээлж бүрт 1)');
})();
