/* Өрөөний холболт: Supabase Realtime (нэвтрэхгүйгээр, кодоор нэгдэнэ). */
(function(){
'use strict';
var URL='https://nyrhcrsylkhdkzahtgnl.supabase.co',KEY='sb_publishable_nQd1gT78flu0FR9QmVLEAA_0Nb83DKP';
var sb=null;
function newId(){var a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)}
/* Таб бүр өөрийн ID-тай; refresh хийхэд хэвээр үлдэнэ. */
function myId(){var k='hsk-room-peer';try{var v=sessionStorage.getItem(k);if(!v){v=newId();sessionStorage.setItem(k,v)}return v}catch(e){return newId()}}
window.HSKRoom={join:function(topic){
  if(!window.supabase)return Promise.reject(new Error('supabase'));
  if(!sb)sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'hsk-room-anon'}});
  var id=myId(),handlers={},peerFns=[],ch=sb.channel('hsk-play:'+topic,{config:{broadcast:{self:false},presence:{key:id}}});
  var room={id:id,
    on:function(ev,fn){handlers[ev]=fn;return room},
    emit:function(ev,data){return ch.send({type:'broadcast',event:'m',payload:{ev:ev,from:id,data:data}})},
    peers:function(){return Object.keys(ch.presenceState())},
    onPeers:function(fn){peerFns.push(fn)},
    leave:function(){return sb.removeChannel(ch)}};
  ch.on('broadcast',{event:'m'},function(x){var p=x.payload||{},fn=handlers[p.ev];if(fn&&p.from!==id)fn({peer:p.from,data:p.data,isMe:false})});
  ['join','leave'].forEach(function(type){ch.on('presence',{event:type},function(x){
    if(x.key===id)return;
    /* leave: өөр холболт үлдсэн бол гарсанд тооцохгүй */
    if(type==='leave'&&room.peers().indexOf(x.key)>-1)return;
    var c={joined:[],left:[]};c[type==='join'?'joined':'left'].push({peer:x.key});peerFns.forEach(function(f){f(c)})})});
  return new Promise(function(resolve,reject){var done=false;
    var t=setTimeout(function(){if(!done){done=true;sb.removeChannel(ch);reject(new Error('timeout'))}},10000);
    ch.subscribe(function(status){
      if(status==='SUBSCRIBED'){ch.track({at:Date.now()});if(!done){done=true;clearTimeout(t);resolve(room)}}
      else if(!done&&(status==='CHANNEL_ERROR'||status==='TIMED_OUT')){done=true;clearTimeout(t);sb.removeChannel(ch);reject(new Error(status))}
    })});
}};
})();
