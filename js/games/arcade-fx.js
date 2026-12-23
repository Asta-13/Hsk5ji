(function(root){
'use strict';
let ctx=null,enabled=true;
try{enabled=localStorage.getItem('hsk-arcade-sound')!=='off'}catch(e){}
function sound(kind){if(!enabled)return;try{const AC=root.AudioContext||root.webkitAudioContext;if(!AC)return;ctx=ctx||new AC();if(ctx.state==='suspended')ctx.resume();const now=ctx.currentTime,notes=kind==='win'?[660,880,1100]:kind==='error'?[180,140]:kind==='card'?[420,560]:kind==='tile'?[520,690]:kind==='dice'?[260,390,520]:[440];notes.forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='win'?'triangle':'sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,now+i*.07);g.gain.exponentialRampToValueAtTime(kind==='win'?.085:.045,now+i*.07+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.07+.13);o.connect(g);g.connect(ctx.destination);o.start(now+i*.07);o.stop(now+i*.07+.15)})}catch(e){}}
function setSound(v){enabled=!!v;try{localStorage.setItem('hsk-arcade-sound',enabled?'on':'off')}catch(e){}}
function toast(rootEl,text,kind='info'){if(!rootEl)return;let old=rootEl.querySelector('.arcade-toast');if(old)old.remove();const n=document.createElement('div');n.className='arcade-toast '+kind;n.textContent=text;n.setAttribute('role','status');rootEl.appendChild(n);setTimeout(()=>{if(n.isConnected)n.classList.add('out')},1600);setTimeout(()=>{if(n.isConnected)n.remove()},2050)}
function escape(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
root.HSKArcadeFX={sound,setSound,get soundEnabled(){return enabled},toast,escape};
document.querySelectorAll('[data-sound-toggle]').forEach(b=>b.textContent=enabled?'🔊':'🔇');
document.addEventListener('click',function(e){const b=e.target.closest('button');if(!b||b.disabled||b.hasAttribute('data-silent')||b.hasAttribute('data-sound'))return;if(b.hasAttribute('data-sound-toggle')){setSound(!enabled);b.textContent=enabled?'🔊':'🔇';return}sound('click')});
})(window);
