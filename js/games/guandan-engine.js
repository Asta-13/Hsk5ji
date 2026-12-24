(function(root){
'use strict';
const SUITS=['♣','♦','♥','♠'],RANKS=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
function createDeck(){const d=[];for(let pack=0;pack<2;pack++){for(let s=0;s<4;s++)for(let r=0;r<13;r++)d.push({id:d.length,pack,suit:s,rank:r+2,label:RANKS[r]+SUITS[s],joker:0});d.push({id:d.length,pack,suit:4,rank:16,label:'小王',joker:1});d.push({id:d.length,pack,suit:4,rank:17,label:'大王',joker:2})}return d}
function shuffle(a,rng=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function deal(rng=Math.random){const d=shuffle(createDeck(),rng),hands=[[],[],[],[]];for(let i=0;i<108;i++)hands[i%4].push(d[i]);hands.forEach(h=>h.sort((a,b)=>a.rank-b.rank||a.suit-b.suit));return hands}
function strength(r,level=2){if(r===level)return 15;if(r===16)return 16;if(r===17)return 17;return r}
function classify(cards,level=2){if(!cards||!cards.length)return null;const a=cards.slice(),n=a.length,rs=a.map(c=>c.rank),ss=[...new Set(rs)],counts=ss.map(r=>rs.filter(x=>x===r).length).sort((x,y)=>y-x),values=a.map(c=>strength(c.rank,level)),sorted=values.slice().sort((x,y)=>x-y),flush=a.every(c=>c.suit===a[0].suit&&c.suit<4),uniq=[...new Set(sorted)];
if(n===1)return{type:'single',size:1,power:sorted[0],ranks:uniq};
if(n===2&&a.every(c=>c.joker)&&new Set(rs).size===2)return{type:'rocket',size:2,power:99,ranks:uniq};
if(ss.length===1){if(n===2)return{type:'pair',size:n,power:sorted[0],ranks:uniq};if(n===3)return{type:'triple',size:n,power:sorted[0],ranks:uniq};if(n>=4)return{type:'bomb',size:n,power:sorted[0],ranks:uniq}}
if(n===5&&counts[0]===3&&counts[1]===2)return{type:'fullHouse',size:n,power:strength(ss.find(r=>rs.filter(x=>x===r).length===3),level),ranks:uniq};
const seq=(arr)=>arr.every((v,i)=>!i||v===arr[i-1]+1);
if(n===5&&flush&&seq(sorted)&&sorted.every(v=>v<15))return{type:'straightFlush',size:n,power:sorted[n-1],ranks:uniq};
if(n===5&&uniq.length===5&&seq(sorted)&&sorted.every(v=>v<15))return{type:'straight',size:n,power:sorted[4],ranks:uniq};
if(n===6&&ss.length===3&&counts.every(x=>x===2)&&seq(uniq.map(r=>strength(r,level))))return{type:'consecutivePairs',size:n,power:Math.max(...uniq.map(r=>strength(r,level))),ranks:uniq};
if(n===9&&ss.length===3&&counts.every(x=>x===3)&&seq(uniq.map(r=>strength(r,level))))return{type:'consecutiveTriples',size:n,power:Math.max(...uniq.map(r=>strength(r,level))),ranks:uniq};
if(n===8&&counts[0]===4&&counts.length===3&&counts.slice(1).every(x=>x===2))return{type:'fourWithTwoPairs',size:n,power:strength(ss.find(r=>rs.filter(x=>x===r).length===4),level),ranks:uniq};
return null}
function beats(a,b){if(!a)return false;if(!b)return true;const bombs=['bomb','straightFlush','rocket'];const ab=bombs.includes(a.type),bb=bombs.includes(b.type);if(ab||bb){if(!ab)return false;if(!bb)return true;if(a.type!==b.type)return bombs.indexOf(a.type)>bombs.indexOf(b.type);if(a.type==='bomb')return a.size!==b.size?a.size>b.size:a.power>b.power;return a.power>b.power}return a.type===b.type&&a.size===b.size&&a.power>b.power}
function combinations(hand,level=2){const out=[],seen=new Set(),by=new Map();hand.forEach(c=>{if(!by.has(c.rank))by.set(c.rank,[]);by.get(c.rank).push(c)});
const add=a=>{const z=classify(a,level);if(!z)return;const key=a.map(c=>c.id).sort((x,y)=>x-y).join(',');if(!seen.has(key)){seen.add(key);out.push({cards:a,combo:z})}};
by.forEach(g=>{Array.from({length:Math.min(g.length,8)},(_,i)=>i+1).forEach(n=>{if(g.length>=n)add(g.slice(0,n))})});
const ranks=[...by.keys()].filter(r=>r>=3&&r<=14).sort((a,b)=>a-b);
for(let i=0;i<ranks.length;i++){for(let len=5;len<=Math.min(12,ranks.length-i);len++){const q=ranks.slice(i,i+len);if(q.every((r,j)=>!j||r===q[j-1]+1)){add(q.map(r=>by.get(r)[0]));if(len===5)add(q.map(r=>by.get(r)[0]))}}}
const pairRanks=ranks.filter(r=>by.get(r).length>=2);for(let i=0;i<pairRanks.length-2;i++){const q=pairRanks.slice(i,i+3);if(q.every((r,j)=>!j||r===q[j-1]+1))add(q.flatMap(r=>by.get(r).slice(0,2)))}
const tripleRanks=ranks.filter(r=>by.get(r).length>=3);for(let i=0;i<tripleRanks.length-2;i++){const q=tripleRanks.slice(i,i+3);if(q.every((r,j)=>!j||r===q[j-1]+1))add(q.flatMap(r=>by.get(r).slice(0,3)))}
for(const [tr,g3] of by){if(g3.length<3)continue;for(const [pr,g2] of by){if(pr!==tr&&g2.length>=2)add(g3.slice(0,3).concat(g2.slice(0,2)))}}
for(const [qr,g4] of by){if(g4.length<4)continue;const ps=[...by.entries()].filter(([r,g])=>r!==qr&&g.length>=2);for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)add(g4.slice(0,4).concat(ps[i][1].slice(0,2),ps[j][1].slice(0,2)))}
for(let suit=0;suit<4;suit++){const sr=ranks.filter(r=>by.get(r).some(c=>c.suit===suit));for(let i=0;i<=sr.length-5;i++){const q=sr.slice(i,i+5);if(q.every((r,j)=>!j||r===q[j-1]+1))add(q.map(r=>by.get(r).find(c=>c.suit===suit))) }}
return out}
function chooseMove(hand,target,opts={}){const level=opts.level||2,partner=opts.partnerCards||0,partnerWinning=!!opts.partnerWinning;const all=combinations(hand,level).filter(x=>beats(x.combo,target));if(!all.length)return null;if(partnerWinning&&partner<=3)return null;
const bomb=x=>['bomb','straightFlush','rocket'].includes(x.combo.type);
all.sort((a,b)=>{const score=x=>{let s=x.combo.power*.4+x.cards.length*.7;if(bomb(x))s+=35;if(x.cards.length===hand.length)s-=200;if(x.combo.type==='single'&&hand.filter(c=>c.rank===x.cards[0].rank).length>1)s+=9;if(x.combo.type==='pair'&&hand.filter(c=>c.rank===x.cards[0].rank).length>2)s+=7;return s};return score(a)-score(b)});return all[0]}
function chooseLead(hand,level=2){const all=combinations(hand,level);if(!all.length)return[hand.slice().sort((a,b)=>strength(a.rank,level)-strength(b.rank,level))[0]];const rankCounts=new Map();hand.forEach(c=>rankCounts.set(c.rank,(rankCounts.get(c.rank)||0)+1));all.sort((a,b)=>{const cost=x=>{let s=x.combo.power*.16+x.cards.length*.25;if(['bomb','straightFlush','rocket'].includes(x.combo.type))s+=40;if(x.combo.type==='single'&&rankCounts.get(x.cards[0].rank)>1)s+=5;if(x.combo.type==='pair'&&rankCounts.get(x.cards[0].rank)>2)s+=3;if(x.cards.length===hand.length)s-=100;return s};return cost(a)-cost(b)});return all[0].cards}
function team(p){return p%2===0?0:1}
function botChoose(hands,p,target,lastPlayer,level=2){const partner=(p+2)%4,partnerLed=lastPlayer===partner;let move=target?chooseMove(hands[p],target,{level,partnerCards:hands[partner].length,partnerWinning:partnerLed&&hands[partner].length<=4}):null;
/* Team play: do not overtake the partner, and keep bombs for when they matter. */
if(move&&move.cards.length<hands[p].length){const bomb=['bomb','straightFlush','rocket'].includes(move.combo.type),foes=Math.min(hands[(p+1)%4].length,hands[(p+3)%4].length);if(partnerLed||(bomb&&foes>10&&hands[p].length>10&&target.size<4))move=null}return move?{type:'play',cards:move.cards}:target?{type:'pass'}:{type:'play',cards:chooseLead(hands[p],level)}}
function removeCards(hand,cards){const ids=new Set(cards.map(c=>c.id));return hand.filter(c=>!ids.has(c.id))}
root.HSKGuandan={createDeck,shuffle,deal,strength,classify,beats,combinations,chooseMove,chooseLead,botChoose,removeCards,team};
})(typeof window!=='undefined'?window:globalThis);
