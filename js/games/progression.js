/* HSK5ji Arcade progression — independent from HSK study XP. */
(function(){
'use strict';
var KEY='hsk-arcade-progress-v1',DAILY_CAP=300,MAX_REWARDS=250;
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function fresh(){return {schema:1,xp:0,gamesPlayed:0,wins:0,losses:0,streak:0,lastPlayed:'',daily:{date:today(),xp:0},games:{},achievements:[],rewarded:[],started:[]}}
function read(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s||s.schema!==1) return fresh();s.games=s.games||{};s.achievements=Array.isArray(s.achievements)?s.achievements:[];s.rewarded=Array.isArray(s.rewarded)?s.rewarded:[];s.started=Array.isArray(s.started)?s.started:[];s.daily=s.daily||{date:today(),xp:0};return s}catch(e){return fresh()}}
var state=read();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function xpForLevel(level){return 100+(Math.max(1,level)-1)*50}
function levelInfo(xp){var left=Math.max(0,Number(xp)||0),level=1,need=xpForLevel(level);while(left>=need&&level<999){left-=need;level++;need=xpForLevel(level)}return {level:level,into:left,needed:need,progress:Math.min(100,Math.floor(left/need*100))}}
function start(sessionId,gameId){var id=String(sessionId||'');if(!id||state.started.indexOf(id)>=0)return {ok:false,duplicate:true,profile:snapshot()};state.started.push(id);state.started=state.started.slice(-500);state.gamesPlayed++;var g=state.games[gameId]||(state.games[gameId]={played:0,wins:0,losses:0,bestScore:0,bestTime:0});g.played++;save();var result={ok:true,profile:snapshot()};try{window.dispatchEvent(new CustomEvent('hsk-arcade-progress',{detail:result}))}catch(e){}return result}
function snapshot(){var l=levelInfo(state.xp);return {xp:state.xp,level:l.level,into:l.into,needed:l.needed,progress:l.progress,gamesPlayed:state.gamesPlayed,wins:state.wins,losses:state.losses,streak:state.streak,dailyXp:state.daily.date===today()?state.daily.xp:0,dailyCap:DAILY_CAP,games:state.games,achievements:state.achievements}}
function award(sessionId,gameId,outcome,baseXp,details){
 var id=String(sessionId||'');if(!id||state.rewarded.indexOf(id)>=0)return {ok:false,duplicate:true,profile:snapshot()};
 var now=today();if(state.daily.date!==now)state.daily={date:now,xp:0};
 var amount=Math.max(0,Math.min(MAX_REWARDS,Math.round(Number(baseXp)||0))),allowed=Math.max(0,DAILY_CAP-state.daily.xp),earned=Math.min(amount,allowed);
 state.xp+=earned;state.daily.xp+=earned;if(state.started.indexOf(id)<0){state.gamesPlayed++;var startedGame=state.games[gameId]||(state.games[gameId]={played:0,wins:0,losses:0,bestScore:0,bestTime:0});startedGame.played++}
 var win=outcome==='win';if(win)state.wins++;else if(outcome==='loss')state.losses++;
 if(state.lastPlayed!==now){var y=new Date();y.setDate(y.getDate()-1);var yesterday=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');state.streak=state.lastPlayed===yesterday?state.streak+1:1;state.lastPlayed=now}
 var g=state.games[gameId]||(state.games[gameId]={played:0,wins:0,losses:0,bestScore:0,bestTime:0});if(win)g.wins++;else if(outcome==='loss')g.losses++;
 details=details||{};g.bestScore=Math.max(g.bestScore,Math.max(0,Number(details.score)||0));if(details.time&&(!g.bestTime||Number(details.time)<g.bestTime))g.bestTime=Number(details.time);
 var earnedBadges=[];
 function badge(key,condition){if(condition&&state.achievements.indexOf(key)<0){state.achievements.push(key);earnedBadges.push(key)}}
 badge('first-game',state.gamesPlayed>=1);badge('first-win',state.wins>=1);badge('five-wins',state.wins>=5);badge('ten-games',state.gamesPlayed>=10);badge('seven-day-streak',state.streak>=7);
 state.rewarded.push(id);state.rewarded=state.rewarded.slice(-250);save();
 var result={ok:true,earned:earned,requested:amount,capped:earned<amount,levelUp:levelInfo(state.xp).level>levelInfo(state.xp-earned).level,badges:earnedBadges,profile:snapshot()};
 try{window.dispatchEvent(new CustomEvent('hsk-arcade-progress',{detail:result}))}catch(e){}
 return result;
}
function render(target){
 var el=typeof target==='string'?document.querySelector(target):target;if(!el)return;
 var p=snapshot(),l=levelInfo(p.xp),next=l.needed-l.into;
 el.innerHTML='<section class="arcade-profile" aria-label="Тоглоомын ахиц"><div class="ap-top"><div><span class="ap-kicker">ARCADE PROFILE</span><h2>Тоглогчийн түвшин</h2><p>Тоглоом тоглож XP цуглуулан дараагийн түвшинд хүр.</p></div><div class="ap-level"><strong>Lv '+p.level+'</strong><small>'+p.xp+' XP</small></div></div><div class="ap-progress"><span style="width:'+l.progress+'%"></span></div><div class="ap-next">'+l.into+' / '+l.needed+' XP · Дараагийн түвшин хүртэл '+next+' XP</div><div class="ap-stats"><span>🎮 <b>'+p.gamesPlayed+'</b><small>Тоглолт</small></span><span>🏆 <b>'+p.wins+'</b><small>Ялалт</small></span><span>🔥 <b>'+p.streak+'</b><small>Өдрийн streak</small></span><span>⚡ <b>'+p.dailyXp+'/'+p.dailyCap+'</b><small>Өдрийн XP</small></span></div><div class="ap-achievements"><b>Амжилтын тэмдэг</b><span>'+ (p.achievements.length?p.achievements.map(function(a){return '<i title="'+a+'">'+({ 'first-game':'🎮','first-win':'🏆','five-wins':'🥇','ten-games':'🎯','seven-day-streak':'🔥'}[a]||'⭐')+'</i>'}).join(''):'Одоогоор байхгүй — эхний тоглолтоо эхлүүлээрэй.')+'</span></div></section>';
}
window.HSKArcadeProgress={snapshot:snapshot,levelInfo:levelInfo,start:start,award:award,render:render};
window.addEventListener('hsk-arcade-progress',function(){document.querySelectorAll('[data-arcade-profile]').forEach(render)});\ndocument.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[data-arcade-profile]').forEach(render)});
})();