/* FIDE-style legal chess core for HSK5ji. No bot or engine dependency. */
(function(){
'use strict';
var FILES='abcdefgh',KNIGHT=[-33,-31,-18,-14,14,18,31,33],BISHOP=[-17,-15,15,17],ROOK=[-16,-1,1,16],KING=[-17,-16,-15,-1,1,15,16,17];
function on(i){return i>=0&&i<128&&!(i&0x88)}
function color(p){return !p||p==='.'?0:p===p.toUpperCase()?1:-1}
function square(i){return FILES[i&7]+(8-(i>>4))}
function index(s){return (8-Number(s[1]))*16+FILES.indexOf(s[0])}
function fromFen(fen){
 var f=String(fen).trim().split(/\s+/),rows=f[0].split('/'),b=Array(128).fill('.');
 if(rows.length!==8||! /^[wb]$/.test(f[1])||! /^(?:-|K?Q?k?q?)$/.test(f[2])||! /^(?:-|[a-h][36])$/.test(f[3]||'-'))throw Error('Invalid FEN');
 rows.forEach(function(row,r){var c=0;for(var p of row){if(/[1-8]/.test(p))c+=Number(p);else{if(!/[prnbqkPRNBQK]/.test(p)||c>=8)throw Error('Invalid FEN rank');b[r*16+c++]=p}}if(c!==8)throw Error('Invalid FEN rank')});
 if(b.filter(function(p){return p==='K'}).length!==1||b.filter(function(p){return p==='k'}).length!==1)throw Error('FEN must contain both kings');
 return {b:b,t:f[1]==='w'?1:-1,c:(f[2].includes('K')?1:0)|(f[2].includes('Q')?2:0)|(f[2].includes('k')?4:0)|(f[2].includes('q')?8:0),ep:f[3]&&f[3]!=='-'?index(f[3]):-1,half:Math.max(0,Number(f[4])||0),full:Math.max(1,Number(f[5])||1)};
}
function toFen(s){
 var rows=[];for(var r=0;r<8;r++){var row='',empty=0;for(var c=0;c<8;c++){var p=s.b[r*16+c];if(p==='.')empty++;else{if(empty)row+=empty;empty=0;row+=p}}if(empty)row+=empty;rows.push(row)}
 var rights='';if(s.c&1)rights+='K';if(s.c&2)rights+='Q';if(s.c&4)rights+='k';if(s.c&8)rights+='q';
 return rows.join('/')+' '+(s.t===1?'w':'b')+' '+(rights||'-')+' '+(s.ep<0?'-':square(s.ep))+' '+s.half+' '+s.full;
}
function attacked(s,target,by){
 for(var f=0;f<128;f++){if(!on(f)||color(s.b[f])!==by)continue;var p=s.b[f].toLowerCase();
  if(p==='p'){if(target===f-16*by-1||target===f-16*by+1)return true;continue}
  var dirs=p==='n'?KNIGHT:p==='b'?BISHOP:p==='r'?ROOK:KING;
  for(var d of dirs){for(var t=f+d;on(t);t+=d){if(t===target)return true;if(s.b[t]!=='.'||p==='n'||p==='k')break}}
 }
 return false;
}
function check(s,side){side=side||s.t;return attacked(s,s.b.indexOf(side===1?'K':'k'),-side)}
function apply(s,m){
 var f=m[0],t=m[1],promo=m[2],flag=m[3],b=s.b.slice(),piece=b[f],captured=flag==='ep'?b[t+16*s.t]:b[t],rights=s.c;
 b[f]='.';b[t]=promo?(s.t===1?promo.toUpperCase():promo):piece;
 if(flag==='ep')b[t+16*s.t]='.';
 if(flag==='castle'){var rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rt]=b[rf];b[rf]='.'}
 if(piece==='K')rights&=~3;if(piece==='k')rights&=~12;
 var rookRights={119:1,112:2,7:4,0:8};
 if(piece.toLowerCase()==='r')rights&=~(rookRights[f]||0);
 if(captured.toLowerCase()==='r'){var capSq=flag==='ep'?t+16*s.t:t;rights&=~(rookRights[capSq]||0)}
 return {b:b,t:-s.t,c:rights,ep:piece.toLowerCase()==='p'&&Math.abs(t-f)===32?(t+f)/2:-1,half:piece.toLowerCase()==='p'||captured!=='.'?0:s.half+1,full:s.full+(s.t===-1?1:0)};
}
function pseudo(s){
 var out=[];function add(f,t,flag){var p=s.b[f].toLowerCase();if(s.b[t].toLowerCase()==='k')return;if(p==='p'&&(t>>4===0||t>>4===7))['q','r','b','n'].forEach(function(q){out.push([f,t,q,flag||''])});else out.push([f,t,'',flag||''])}
 for(var f=0;f<128;f++){if(!on(f)||color(s.b[f])!==s.t)continue;var p=s.b[f].toLowerCase();
  if(p==='p'){var t=f-16*s.t;if(on(t)&&s.b[t]==='.'){add(f,t);var two=t-16*s.t;if((f>>4)===(s.t===1?6:1)&&s.b[two]==='.')add(f,two)}
   for(var d of [-1,1]){var u=t+d;if(!on(u))continue;if(color(s.b[u])===-s.t)add(f,u);else if(u===s.ep&&s.b[u]==='.'&&s.b[u+16*s.t]===(s.t===1?'p':'P'))add(f,u,'ep')}
  }else{var dirs=p==='n'?KNIGHT:p==='b'?BISHOP:p==='r'?ROOK:KING;
   for(var d of dirs){for(var t=f+d;on(t);t+=d){if(color(s.b[t])===s.t)break;add(f,t);if(s.b[t]!=='.'||p==='n'||p==='k')break}}
   if(p==='k'){var home=s.t===1?116:4,rook=s.t===1?'R':'r',bits=s.t===1?[1,2]:[4,8];
    if(f===home&&!check(s)){if((s.c&bits[0])&&s.b[f+3]===rook&&s.b[f+1]==='.'&&s.b[f+2]==='.'&&!attacked(s,f+1,-s.t)&&!attacked(s,f+2,-s.t))add(f,f+2,'castle');if((s.c&bits[1])&&s.b[f-4]===rook&&s.b[f-1]==='.'&&s.b[f-2]==='.'&&s.b[f-3]==='.'&&!attacked(s,f-1,-s.t)&&!attacked(s,f-2,-s.t))add(f,f-2,'castle')}
   }
  }
 }
 return out;
}
function legal(s){return pseudo(s).filter(function(m){return !check(apply(s,m),s.t)})}
function moveKey(m){return square(m[0])+square(m[1])+(m[2]||'')}
function san(s,m){
 var f=m[0],t=m[1],piece=s.b[f],p=piece.toLowerCase(),capture=s.b[t]!=='.'||m[3]==='ep',out='';
 if(m[3]==='castle')out=t>f?'O-O':'O-O-O';
 else{
  if(p!=='p'){out=piece.toUpperCase();var others=legal(s).filter(function(x){return x[0]!==f&&x[1]===t&&s.b[x[0]]===piece});if(others.length){var sameFile=others.some(function(x){return (x[0]&7)===(f&7)}),sameRank=others.some(function(x){return (x[0]>>4)===(f>>4)});out+=!sameFile? square(f)[0]:!sameRank?square(f)[1]:square(f)}}
  else if(capture)out=square(f)[0];
  out+=(capture?'x':'')+square(t)+(m[2]?'='+m[2].toUpperCase():'');
 }
 var next=apply(s,m);return out+(check(next)?(legal(next).length?'+':'#'):'');
}
function insufficient(s){
 var minors=[];for(var i=0;i<128;i++)if(on(i)&&s.b[i]!=='.'&&s.b[i].toLowerCase()!=='k')minors.push({p:s.b[i].toLowerCase(),sq:i});
 if(!minors.length)return true;
 if(minors.length===1&&/^[bn]$/.test(minors[0].p))return true;
 return minors.every(function(x){return x.p==='b'})&&new Set(minors.map(function(x){return ((x.sq>>4)+(x.sq&7))%2})).size===1;
}
window.HSKChessCore={fromFen:fromFen,toFen:toFen,apply:apply,legal:legal,check:check,square:square,index:index,color:color,san:san,moveKey:moveKey,insufficient:insufficient};
})();