(function(){
'use strict';
var root=document.getElementById('exam-box');
if(!root)return;
var base,extra,reading,section=0,remaining=0,interval=null,answers={},audioPlayed={},essayTexts=['',''],started=false,ended=false;
var launch=document.getElementById('exam-open'),practice=document.getElementById('box'),nav=document.querySelector('body nav');
if(launch)launch.addEventListener('click',function(){launch.hidden=true;if(nav)nav.hidden=true;if(practice)practice.hidden=true;root.hidden=false;});
function backToPractice(){clearInterval(interval);if(window.speechSynthesis)window.speechSynthesis.cancel();root.hidden=true;if(launch)launch.hidden=false;if(nav)nav.hidden=false;if(practice)practice.hidden=false;}
var sections=[{name:'听力 · Сонсгол',seconds:25*60},{name:'阅读 · Уншлага',seconds:35*60},{name:'写作 · Бичих',seconds:40*60}];
function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function btn(txt,fn,cls){var b=el('button',cls||'opt',txt);b.type='button';b.addEventListener('click',fn);return b}
function shuffle(a){var x=a.slice();for(var i=x.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=x[i];x[i]=x[j];x[j]=t}return x}
function show(){root.replaceChildren.apply(root,arguments)}
function note(txt){root.append(el('p','exam-muted',txt))}
function get(id){return fetch('data/'+id).then(function(r){if(!r.ok)throw Error(id);return r.json()})}
function header(){var h=el('div','exam-head');h.append(el('b','',sections[section].name),el('span','exam-clock',fmt(remaining)));root.append(h)}
function fmt(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function startClock(){clearInterval(interval);interval=setInterval(function(){if(ended)return;remaining--;var c=root.querySelector('.exam-clock');if(c)c.textContent=fmt(Math.max(0,remaining));if(remaining<=0){clearInterval(interval);advance(true)}},1000)}
function setAnswer(id,val){answers[id]=val}
function question(card,id,q,opts,right){var title=el('p','exam-q',q);card.append(title);var wrap=el('div','exam-options');shuffle(opts.map(function(x,i){return{x:x,i:i}})).forEach(function(o){var b=btn(o.x,function(){if(ended||answers[id]!==undefined)return;setAnswer(id,o.i);wrap.querySelectorAll('button').forEach(function(z){z.disabled=true});b.classList.add('selected')});wrap.append(b)});card.append(wrap);card.dataset.answer=id;card.dataset.right=right}
function audio(card,id,text){var b=btn('🔊 Сонсох · 1 удаа',function(){if(audioPlayed[id])return;audioPlayed[id]=true;b.disabled=true;b.textContent='✓ Сонссон';if(!window.speechSynthesis){b.textContent='Аудио дэмжихгүй';return}window.speechSynthesis.cancel();var lines=text.split('\n');lines.forEach(function(line){var pitch=line.indexOf('男：')===0?0.78:line.indexOf('女：')===0?1.15:1;(line.match(/[^。！？]+[。！？]?/g)||[]).forEach(function(part){var u=new SpeechSynthesisUtterance(part.replace(/^[男女]：/,''));u.lang='zh-CN';u.rate=.88;u.pitch=pitch;window.speechSynthesis.speak(u)})})});card.append(b,el('small','exam-muted','Энэ бичлэгийг зөвхөн нэг удаа сонсож болно. Браузерын TTS аудио.'))}
function makeListening(){show();header();note('35 асуулт · 25 минут. Хариулт, зөв/буруу тэмдэглэгээ шалгалт дуусах хүртэл харагдахгүй.');
var d=base.dialog.concat(extra.dialog),long=base.long.concat(extra.long),num=0;
root.append(el('h3','','第一部分 · Богино харилцан яриа (19)'));
d.slice(0,19).forEach(function(x,i){var c=el('article','exam-card');c.append(el('small','exam-muted','Асуулт '+(++num)));audio(c,'d'+i,x[0]);question(c,'l'+num,x[1],x[2],x[3]);root.append(c)});
root.append(el('h3','','第二部分 · Урт сонсгол (16)'));
long.forEach(function(x,i){var c=el('article','exam-card');c.append(el('small','exam-muted','Эх '+(i+1)+' · '+x[1].length+' асуулт'));audio(c,'p'+i,x[0]);x[1].forEach(function(q){question(c,'l'+(++num),q[0],q[1],q[2])});root.append(c)});
}
function makeReading(){show();header();note('35 асуулт · 35 минут. Хэсэг тус бүрийн асуултыг өөрийн хурдаар гүйцэтгээрэй.');
var n=0;root.append(el('h3','','第一部分 · Үг нөхөх (10)'));
base.cloze.slice(0,4).forEach(function(x,ci){var c=el('article','exam-card');var text=x[0];if(ci===3){text=text.replace('（②）',x[1][1][0][x[1][1][1]]).replace('（③）',x[1][2][0][x[1][2][1]])}c.append(el('p','exam-chinese',text));x[1].forEach(function(q,qi){if(n>=10)return;var k='r'+(++n);question(c,k,'（'+['①','②','③'][qi]+'）',q[0],q[1])});root.append(c)});
root.append(el('h3','','第二部分 · Өгүүлбэрийн дараалал (10)'));
base.order.slice(0,2).forEach(function(lines,i){var c=el('article','exam-card'),picked=[],pool=el('div','exam-options'),out=el('p','exam-muted','Сонгосон дараалал энд харагдана.');c.append(el('small','exam-muted','Багц '+(i+1)+' · өгүүлбэрүүдийг зөв дарааллаар сонго'));shuffle(lines.map(function(s,j){return{s:s,j:j}})).forEach(function(o){var b=btn(o.s,function(){if(picked.length>=5)return;picked.push(o.j);b.disabled=true;out.textContent=picked.map(function(j){return lines[j]}).join(' → ');if(picked.length===5)setAnswer('o'+i,picked.slice())});pool.append(b)});c.append(pool,out);root.append(c)});
root.append(el('h3','','第三部分 · Эх уншиж ойлгох (15)'));
reading.slice(0,5).forEach(function(p,i){var c=el('article','exam-card');c.append(el('p','exam-chinese',p.z||p.t||''));(p.q||[]).slice(0,3).forEach(function(q){question(c,'r'+(++n),q[0],q[1],q[2])});root.append(c)});
}
function countChars(s){return (s.match(/[\u3400-\u9fff]/g)||[]).length}
function makeWriting(){show();header();note('2 даалгавар · 40 минут. Хятад ханзны тоог доор автоматаар тоолно. Бичвэрүүд автоматаар оноологдохгүй.');
var tasks=[base.write[0],base.write[3]],mins=[100,200];tasks.forEach(function(w,i){var c=el('article','exam-card'),ta=el('textarea','exam-writing'),counter=el('small','exam-muted','0 / '+mins[i]+' ханз');ta.lang='zh-CN';ta.rows=9;ta.placeholder='请用中文写作……';ta.value=essayTexts[i];ta.addEventListener('input',function(){essayTexts[i]=ta.value;counter.textContent=countChars(ta.value)+' / '+mins[i]+' ханз';setAnswer('w'+i,ta.value)});c.append(el('h3','',i===0?'写作任务一 · Зурагт өгүүлэмж':'写作任务二 · Сэдэвт бичвэр'),el('p','exam-chinese',w[1]),el('small','exam-muted',i===0?'Дөрвөн зурагт дарааллыг текстэн дүрслэлээр орлуулсан дасгал.':'Хамгийн багадаа 200 ханз бич.'),ta,counter);root.append(c)})}
function advance(auto){if(window.speechSynthesis)window.speechSynthesis.cancel();clearInterval(interval);if(section<2){section++;remaining=sections[section].seconds;render();if(auto)note('Өмнөх хэсгийн хугацаа дууссан.');}else finish()}
function render(){if(section===0)makeListening();else if(section===1)makeReading();else makeWriting();root.append(btn(section===2?'Шалгалтыг дуусгах':'Хэсгийг дуусгаж дараагийнх руу →',function(){if(confirm('Энэ хэсгийг дуусгаад дараагийн хэсэгт шилжих үү?'))advance(false)},'exam-next'));startClock()}
function finish(){ended=true;clearInterval(interval);if(window.speechSynthesis)window.speechSynthesis.cancel();show();var total=0,correct=0,wrong=[],unanswered=0;
function check(id,right,label,correctText){total++;if(answers[id]===undefined){unanswered++;wrong.push(label+' · хариулаагүй · зөв: '+correctText)}else if(answers[id]===right)correct++;else wrong.push(label+' · буруу · зөв: '+correctText)}
var d=base.dialog.concat(extra.dialog),long=base.long.concat(extra.long),i=0;
d.slice(0,19).forEach(function(x){i++;check('l'+i,x[3],'Сонсгол '+i,x[2][x[3]])});
long.forEach(function(x){x[1].forEach(function(q){i++;check('l'+i,q[2],'Сонсгол '+i,q[1][q[2]])})});
var n=0;base.cloze.slice(0,4).forEach(function(x){x[1].forEach(function(q){if(n<10){n++;check('r'+n,q[1],'Үг нөхөх '+n,q[0][q[1]]);}});});
base.order.slice(0,2).forEach(function(lines,j){var a=answers['o'+j];for(var k=0;k<5;k++){total++;if(!a){unanswered++;wrong.push('Дараалал '+(j+1)+' · '+(k+1)+' байрлал · зөв: '+lines[k])}else if(a[k]===k)correct++;else wrong.push('Дараалал '+(j+1)+' · '+(k+1)+' байрлал буруу · зөв: '+lines[k])}});
reading.slice(0,5).forEach(function(p){(p.q||[]).slice(0,3).forEach(function(q){n++;check('r'+n,q[2],'Уншлага '+n,q[1][q[2]])})});
var h=el('h2','','Шалгалтын дүн'),score=el('div','exam-score',correct+' / '+total);root.append(h,score,el('p','', 'Объектив хэсэг: '+Math.round(correct/total*100)+'% · Хариулаагүй: '+unanswered),el('p','exam-muted','Бичих 2 даалгаврыг автоматаар оноолоогүй. Доорх шалгуураар өөрөө шалгаарай.'));
essayTexts.forEach(function(s,j){var c=countChars(s),min=j?200:100;root.append(el('p','', 'Бичих '+(j+1)+': '+c+' / '+min+' ханз '+(c>=min?'✓':'— дутуу')));var rubric=el('ul','exam-rubric');['Даалгаврын шаардлагыг бүрэн биелүүлсэн','Өгүүлбэрийн бүтэц, дараалал ойлгомжтой','Холбоос үгсийг зөв хэрэглэсэн','Дүрэм, үгийн сонголт, бичгийн алдаа шалгасан'].forEach(function(t){var li=el('li','');var cb=document.createElement('input');cb.type='checkbox';li.append(cb,document.createTextNode(t));rubric.append(li)});root.append(rubric)});
if(wrong.length){root.append(el('h3','','Алдаатай болон хоосон асуултууд'));wrong.forEach(function(x){root.append(el('p','exam-muted',x))})}
root.append(btn('Дахин шалгалт өгөх',function(){location.reload()},'exam-next'));
}
get('hsk5-exam.json').then(function(x){base=x;return Promise.all([get('hsk5-3-mock.json'),get('hsk5-reading.json')])}).then(function(a){extra=a[0];reading=a[1];var structure=el('ul','exam-rubric');['听力: 35 асуулт · 25 минут','阅读: 35 асуулт · 35 минут','写作: 2 даалгавар · 40 минут'].forEach(function(t){structure.append(el('li','',t))});var picker=el('select','exam-select');[['1','Mock 1'],['2','Mock 2']].forEach(function(x){var o=el('option','',x[1]);o.value=x[0];picker.append(o)});var start=btn('Шалгалт эхлүүлэх',function(){if(started)return;started=true;start.disabled=true;var v=picker.value;if(v==='2'){Promise.all([get('hsk5-exam-2.json'),get('hsk5-3-mock-2.json'),get('hsk5-reading-2.json')]).then(function(a){base=a[0];extra=a[1];reading=a[2];remaining=sections[0].seconds;render()}).catch(function(){started=false;start.disabled=false;root.append(el('p','exam-muted','Mock 2 ачаалж чадсангүй. Дахин оролдоно уу.'))})}else{remaining=sections[0].seconds;render()}},'exam-next');root.replaceChildren(el('h3','','HSK 5 · 3.0 жишиг шалгалт'),el('p','','72 даалгавар · 100 минутын үндсэн хугацаа (зааварчилгаатай нийлээд ойролцоогоор 110 минут).'),structure,el('p','exam-muted','Сонсголын аудио браузерын TTS. Зурагт бичих даалгаврыг 4 зурагны оронд дарааллын дүрслэлээр өгсөн. Энэ нь албан ёсны материал биш, бэлтгэлийн шинэ асуултууд юм.'),el('label','exam-muted','Mock хувилбар'),picker,start,btn('← Дасгал руу буцах',backToPractice,'exam-back'))}).catch(function(){root.textContent='Шалгалтын өгөгдөл ачаалж чадсангүй. Интернэтээ шалгаад дахин нээнэ үү.'});
})();