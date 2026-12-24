(function(root){
'use strict';
const SUITS=['万','筒','条'],WINDS=['东','南','西','北'],DRAGONS=['中','发','白'];
const tiles=[];
SUITS.forEach((s,si)=>{for(let n=1;n<=9;n++)for(let copy=0;copy<4;copy++)tiles.push({id:tiles.length,key:si*9+n-1,kind:'suit',suit:si,rank:n,label:n+s})});
WINDS.forEach((s,i)=>{for(let copy=0;copy<4;copy++)tiles.push({id:tiles.length,key:27+i,kind:'wind',rank:i,label:s})});
DRAGONS.forEach((s,i)=>{for(let copy=0;copy<4;copy++)tiles.push({id:tiles.length,key:31+i,kind:'dragon',rank:i,label:s})});
const FLOWERS=['春','夏','秋','冬','梅','兰','竹','菊'].map((label,i)=>({id:136+i,key:34+i,kind:'flower',rank:i,label}));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const counts=h=>{const c=Array(34).fill(0);h.forEach(t=>{if(t.key<34)c[t.key]++});return c};
function sevenPairs(c){return c.every(n=>n===0||n===2||n===4)&&c.reduce((a,n)=>a+n,0)===14}
function thirteenOrphans(c){const ids=[0,8,9,17,18,26,27,28,29,30,31,32,33];return ids.every(i=>c[i]>=1)&&ids.reduce((a,i)=>a+c[i],0)===14&&c.some(n=>n===2)}
function decompose(c,sets,done){let i=c.findIndex(n=>n>0);if(i<0){done(sets);return}if(c[i]>=3){c[i]-=3;decompose(c,sets.concat([{type:'pung',key:i}]),done);c[i]+=3}if(i<27&&i%9<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;decompose(c,sets.concat([{type:'chow',key:i}]),done);c[i]++;c[i+1]++;c[i+2]++}}
function decompositions(hand,meldCount=0){const c=counts(hand),need=4-meldCount,out=[];for(let i=0;i<34;i++)if(c[i]>=2){c[i]-=2;decompose(c,[],sets=>{if(sets.length===need)out.push({pair:i,sets:sets.slice()})});c[i]+=2}return out}
function isWinning(hand,melds=[]){const needed=14-melds.length*3;if(hand.length!==needed)return false;if(!melds.length&&sevenPairs(counts(hand)))return true;if(!melds.length&&thirteenOrphans(counts(hand)))return true;return decompositions(hand,melds.length).length>0}
const fanCatalog=[
['大四喜',88],['大三元',88],['绿一色',88],['九莲宝灯',88],['四杠',88],['连七对',88],['十三幺',88],
['清幺九',64],['小四喜',64],['小三元',64],['字一色',64],['四暗刻',64],['一色双龙会',64],
['一色四同顺',48],['一色四节高',48],['一色四步高',32],['三杠',32],['混幺九',32],
['七对子',24],['清一色',24],['一色三同顺',24],['一色三节高',24],['全大',24],['全中',24],['全小',24],
['清龙',16],['三色双龙会',16],['一色三步高',16],['全带五',16],['三同刻',16],['三暗刻',16],
['大于五',12],['小于五',12],['三风刻',12],['花龙',8],['推不倒',8],['三色三同顺',8],['三色三节高',8],['无番和',8],['妙手回春',8],['海底捞月',8],['杠上开花',8],['抢杠和',8],
['碰碰和',6],['混一色',6],['三色三步高',6],['五门齐',6],['全求人',6],['双暗杠',6],
['箭刻',2],['圈风刻',2],['门风刻',2],['门前清',2],['平和',2],['四归一',2],['双同刻',2],['双暗刻',2],['暗杠',2],['断幺九',2],
['一般高',1],['喜相逢',1],['连六',1],['老少副',1],['幺九刻',1],['明杠',1],['缺一门',1],['无字',1],['边张',1],['嵌张',1],['单钓将',1],['自摸',1],['花牌',1]
];
function score(hand,melds=[],opts={}){if(!isWinning(hand,melds))return{fan:0,patterns:[],valid:false};const c=counts(hand),all=hand.concat(melds.flatMap(m=>m.tiles||[])),suitSet=new Set(all.filter(t=>t.kind==='suit').map(t=>t.suit)),hasHonors=all.some(t=>t.kind!=='suit'),patterns=[],add=(n,f)=>patterns.push({name:n,fan:f});let fan=0;const put=(n,f)=>{if(!patterns.some(p=>p.name===n)){add(n,f);fan+=f}};
if(!melds.length&&sevenPairs(c))put('七对子',24);
if(!melds.length&&thirteenOrphans(c))put('十三幺',88);
if(suitSet.size===1&&!hasHonors)put('清一色',24);else if(suitSet.size===1&&hasHonors)put('混一色',6);
if(all.every(t=>t.kind!=='suit'))put('字一色',64);
if(all.every(t=>t.kind==='suit'&&(t.rank===1||t.rank===9)))put('清幺九',64);
if(all.every(t=>t.kind==='suit'&&(t.rank===1||t.rank===9||t.kind!=='suit')))put('混幺九',32);
if(all.every(t=>t.kind==='suit'&&t.rank>=2&&t.rank<=8))put('断幺九',2);
const groups=decompositions(hand,melds.length);
const pungKeys=groups.length?groups[0].sets.filter(s=>s.type==='pung').map(s=>s.key):[];
const dragonPungs=[31,32,33].filter(k=>c[k]>=3||melds.some(m=>(m.type==='pung'||m.type==='kong')&&m.key===k));
dragonPungs.forEach(()=>put('箭刻',2));
const windPungs=[27,28,29,30].filter(k=>c[k]>=3||melds.some(m=>(m.type==='pung'||m.type==='kong')&&m.key===k));
if(opts.seatWind!=null&&windPungs.includes(27+opts.seatWind))put('门风刻',2);if(opts.roundWind!=null&&windPungs.includes(27+opts.roundWind))put('圈风刻',2);
if(windPungs.length>=3)put('三风刻',12);
if(windPungs.length===4)put('大四喜',88);
if(dragonPungs.length===3)put('大三元',88);
if(dragonPungs.length===2&&groups.length&&groups[0].pair>=31)put('小三元',64);
if(windPungs.length===3&&groups.length&&groups[0].pair>=27&&groups[0].pair<=30)put('小四喜',64);
if(groups.length&&groups.every(g=>g.sets.every(s=>s.type==='pung'))&&melds.every(m=>m.type!=='chow'))put('碰碰和',6);
if(melds.length===0&&!opts.claimed)put('门前清',2);
if(opts.selfDraw)put('自摸',1);
if(opts.flowerCount){fan+=opts.flowerCount;patterns.push({name:'花牌 ×'+opts.flowerCount,fan:opts.flowerCount})}
if(melds.some(m=>m.type==='kong'&&!m.open))put('暗杠',2);if(melds.some(m=>m.type==='kong'&&m.open))put('明杠',1);
if(!fan&&groups.length)put('无番和',8);
return{fan,patterns,valid:fan>=(opts.minFan||8),decomposition:groups[0]||null}}
function canClaimDiscard(hand,tile,melds=[]){const c=counts(hand);c[tile.key]++;const hu=isWinning(hand.concat([tile]),melds);return{hu,pong:c[tile.key]>=3,kong:c[tile.key]>=4,chi:tile.kind==='suit'&&hand.some(t=>t.kind==='suit'&&t.suit===tile.suit&&Math.abs(t.rank-tile.rank)<=2)}}
function createGame(){const wall=shuffle(tiles.concat(FLOWERS));const hands=[[],[],[],[]],flowers=[[],[],[],[]];for(let p=0;p<4;p++)for(let i=0;i<13;i++)hands[p].push(wall.pop());return{wall,hands,flowers,discards:[[],[],[],[]],melds:[[],[],[],[]],dealer:0,turn:0,roundWind:0,phase:'draw',lastDiscard:null,over:false,history:[]}}
function draw(g,p){if(g.over||!g.wall.length){g.over=true;g.result='流局';return null}let t=g.wall.pop();while(t&&t.kind==='flower'){g.flowers[p].push(t);g.history.push({type:'flower',player:p,tile:t});if(!g.wall.length){g.over=true;g.result='流局';return null}t=g.wall.pop()}g.hands[p].push(t);g.turn=p;g.phase='discard';return t}
function discard(g,p,tileId){if(g.over||g.turn!==p||g.phase!=='discard')return false;const i=g.hands[p].findIndex(t=>t.id===tileId);if(i<0)return false;const t=g.hands[p].splice(i,1)[0];g.discards[p].push(t);g.lastDiscard={player:p,tile:t};g.phase='claim';g.history.push({type:'discard',player:p,tile:t});return t}
function claim(g,p,kind){if(g.over||g.phase!=='claim'||!g.lastDiscard||p===g.lastDiscard.player)return false;const t=g.lastDiscard.tile,h=g.hands[p],c=canClaimDiscard(h,t,g.melds[p]);if(kind==='hu'&&c.hu&&score(h.concat([t]),g.melds[p],{claimed:true,minFan:g.minFan}).valid){g.over=true;g.result='胡牌';g.winner=p;g.history.push({type:'hu',player:p,tile:t});return true}
if(kind==='pong'&&c.pong){const a=[];for(let n=0;n<2;n++){const i=h.findIndex(x=>x.key===t.key);a.push(h.splice(i,1)[0])}g.melds[p].push({type:'pung',key:t.key,tiles:a.concat([t]),open:true});g.discards[g.lastDiscard.player].pop();g.lastDiscard=null;g.turn=p;g.phase='discard';return true}
if(kind==='kong'&&c.kong){const a=[];for(let n=0;n<3;n++){const i=h.findIndex(x=>x.key===t.key);a.push(h.splice(i,1)[0])}g.melds[p].push({type:'kong',key:t.key,tiles:a.concat([t]),open:true});g.discards[g.lastDiscard.player].pop();g.lastDiscard=null;g.turn=p;g.phase='draw';return draw(g,p)}
if(kind==='chi'&&p===(g.lastDiscard.player+1)%4&&c.chi){const suit=t.suit,opts=[[t.rank-2,t.rank-1],[t.rank-1,t.rank+1],[t.rank+1,t.rank+2]].filter(pair=>pair[0]>=1&&pair[1]<=9&&pair.every(r=>h.some(x=>x.kind==='suit'&&x.suit===suit&&x.rank===r)));const pair=opts[0];if(!pair)return false;const a=pair.map(r=>{const i=h.findIndex(x=>x.kind==='suit'&&x.suit===suit&&x.rank===r);return h.splice(i,1)[0]});g.melds[p].push({type:'chow',key:t.key,tiles:a.concat([t]),open:true});g.discards[g.lastDiscard.player].pop();g.lastDiscard=null;g.turn=p;g.phase='discard';return true}
return false}
function next(g){if(g.over)return;g.turn=(g.turn+1)%4;g.phase='draw';g.lastDiscard=null;if(!g.wall.length){g.over=true;g.result='流局'}}
function selfKongOptions(g,p){if(!g||g.over||g.turn!==p||g.phase!=='discard')return[];const h=g.hands[p],c=counts(h),out=[];for(let k=0;k<34;k++){if(c[k]===4)out.push({key:k,kind:'concealed'});else if(c[k]===1&&g.melds[p].some(m=>m.type==='pung'&&m.key===k))out.push({key:k,kind:'added'})}return out}
function selfKong(g,p,key){const option=selfKongOptions(g,p).find(x=>x.key===key);if(!option)return false;const h=g.hands[p],meld=g.melds[p];if(option.kind==='concealed'){const cards=[];for(let i=0;i<4;i++){const n=h.findIndex(t=>t.key===key);cards.push(h.splice(n,1)[0])}meld.push({type:'kong',key,tiles:cards,open:false})}else{const m=meld.find(x=>x.type==='pung'&&x.key===key),n=h.findIndex(t=>t.key===key);m.type='kong';m.tiles.push(h.splice(n,1)[0])}g.history.push({type:'self-kong',player:p,key,kind:option.kind});g.phase='draw';return draw(g,p)}
/* Tiles still needed before the hand is ready: 0 = one tile from winning, -1 = complete. */
function shanten(hand,meldCount=0){const c=new Array(34).fill(0);hand.forEach(t=>c[t.key]++);let best=8;
const need=4-meldCount;
(function walk(i,sets,parts,pair){while(i<34&&!c[i])i++;if(i>=34){const p=Math.min(parts,need-sets);best=Math.min(best,8-2*(meldCount+sets)-p-pair);return}
const suited=i<27,r=i%9;
if(c[i]>=3){c[i]-=3;walk(i,sets+1,parts,pair);c[i]+=3}
if(suited&&r<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;walk(i,sets+1,parts,pair);c[i]++;c[i+1]++;c[i+2]++}
if(c[i]>=2){c[i]-=2;if(!pair)walk(i,sets,parts,1);if(sets+parts<need)walk(i,sets,parts+1,pair);c[i]+=2}
if(sets+parts<need&&suited){if(r<=7&&c[i+1]){c[i]--;c[i+1]--;walk(i,sets,parts+1,pair);c[i]++;c[i+1]++}if(r<=6&&c[i+2]){c[i]--;c[i+2]--;walk(i,sets,parts+1,pair);c[i]++;c[i+2]++}}
const n=c[i];c[i]=0;walk(i+1,sets,parts,pair);c[i]=n})(0,0,0,0);
if(!meldCount)best=Math.min(best,6-c.filter(n=>n>=2).length);
return best}
/* Suit worth collecting for a flush (needed to reach 8 番), or -1. */
function flushSuit(hand,melds){const all=hand.concat(melds.flatMap(m=>m.tiles||[])),n={};all.forEach(t=>{if(t.kind==='suit')n[t.suit]=(n[t.suit]||0)+1});const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(top===undefined)return-1;const honors=all.filter(t=>t.kind!=='suit').length;if(n[top]+honors<9)return-1;if(melds.some(m=>(m.tiles||[]).some(t=>t.kind==='suit'&&String(t.suit)!==top)))return-1;return top}
function analyzeDiscard(g,p){const h=g.hands[p],melds=g.melds[p]||[],suit=(g.minFan||8)>1?flushSuit(h,melds):-1,seen=new Array(34).fill(0);
h.forEach(t=>seen[t.key]++);(g.discards||[]).forEach(d=>d.forEach(t=>seen[t.key]++));(g.melds||[]).forEach(m=>m.forEach(x=>(x.tiles||[]).forEach(t=>seen[t.key]++)));
let best=null;const done=new Set();
h.forEach((t,i)=>{if(done.has(t.key))return;done.add(t.key);const rest=h.slice(0,i).concat(h.slice(i+1)),sh=shanten(rest,melds.length);let useful=0;
for(let k=0;k<34;k++){const left=4-seen[k];if(left<=0)continue;const probe=tiles.find(x=>x.key===k);if(shanten(rest.concat([probe]),melds.length)<sh)useful+=left}
let value=sh*100-useful;
if(suit!==-1&&t.kind==='suit'&&String(t.suit)!==suit)value-=130;
if(t.kind!=='suit')value-=1;else if(t.rank===1||t.rank===9)value-=.5;
if(!best||value<best.value)best={tile:t,value,shanten:sh,useful}});
return best}
function botDiscard(g,p){if(g.minFan===1&&Math.random()<.3){const h=g.hands[p];return h[Math.floor(Math.random()*h.length)]}return analyzeDiscard(g,p).tile}
/* Which call, if any, actually brings a bot closer to winning. */
function botClaim(g,p){const tile=g.lastDiscard.tile,h=g.hands[p],melds=g.melds[p]||[],can=canClaimDiscard(h,tile,melds),now=shanten(h,melds.length);
const strict=(g.minFan||8)>1,suit=strict?flushSuit(h.concat([tile]),melds):-1;
const fits=!strict||(tile.kind!=='suit'?tile.key>=31||suit!==-1:String(tile.suit)===suit);
if(!fits)return'';
const without=list=>{const r=h.slice();for(const k of list){const i=r.findIndex(t=>t.key===k);if(i<0)return null;r.splice(i,1)}return r};
const after=r=>Math.min(...r.map((_,i)=>shanten(r.slice(0,i).concat(r.slice(i+1)),melds.length+1)));
if(can.pong){const r=without([tile.key,tile.key]);if(r&&after(r)<now)return'pong'}
if(can.chi&&p===(g.lastDiscard.player+1)%4){const k=tile.key,r0=k%9;for(const [a,b,ok] of [[k-2,k-1,r0>=2],[k-1,k+1,r0>=1&&r0<=7],[k+1,k+2,r0<=6]]){if(!ok)continue;const r=without([a,b]);if(r&&after(r)<now)return'chi'}}
return''}
function botAction(g,p){if(g.phase==='draw')return draw(g,p);if(g.phase==='discard'){const kong=selfKongOptions(g,p)[0];if(kong)return selfKong(g,p,kong.key);const t=botDiscard(g,p);return discard(g,p,t.id)}if(g.phase==='claim'&&g.lastDiscard){const c=canClaimDiscard(g.hands[p],g.lastDiscard.tile,g.melds[p]);if(c.hu&&score(g.hands[p].concat([g.lastDiscard.tile]),g.melds[p],{claimed:true,minFan:g.minFan}).valid)return claim(g,p,'hu');const k=botClaim(g,p);if(k&&claim(g,p,k))return true;next(g);return true}return false}
root.HSKMahjong={tiles:tiles,flowers:FLOWERS,shuffle:shuffle,counts:counts,isWinning:isWinning,score:score,fanCatalog:fanCatalog,canClaimDiscard:canClaimDiscard,createGame:createGame,draw:draw,discard:discard,claim:claim,next:next,selfKongOptions:selfKongOptions,selfKong:selfKong,botAction:botAction,botDiscard:botDiscard,botClaim:botClaim,analyzeDiscard:analyzeDiscard,shanten:shanten};
})(typeof window!=='undefined'?window:globalThis);
