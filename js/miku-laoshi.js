(function(){'use strict';
var API='http://127.0.0.1:8787', $=function(x){return document.getElementById(x)}, history=[],busy=false;
var db={hsk:{},mn:{},rad:{},words:[],bookWords:[],grammar:[],grammarTranslations:{},lessons:[],ocr:{}},loaded={};
function setStatus(c,t){$('status').className='status '+c;$('status').textContent=t}
function add(role,text,context){var a=document.createElement('article'),av=document.createElement('b'),b=document.createElement('div'),s=document.createElement('small'),p=document.createElement('p');a.className='msg '+role;av.className='avatar';av.textContent=role==='user'?'我':'文';b.className='bubble';s.textContent=role==='user'?'YOU':'MIKU LAOSHI · 老师';p.textContent=text;b.append(s,p);if(context){var d=document.createElement('div');d.className='context';d.textContent=context;b.appendChild(d)}a.append(av,b);$('messages').appendChild(a);$('messages').scrollTop=$('messages').scrollHeight;return a}
function parseJsonText(s){try{return JSON.parse(s)}catch(e){return s}}
function parsePairs(s){var o={};String(s||'').split('|').forEach(function(x){var i=x.indexOf('=');if(i>0)o[x.slice(0,i).trim()]=x.slice(i+1).trim()});return o}
function addWord(w){if(!w||!w.word)return;db.words.push(w)}
function indexData(){
 db.words=[];
 Object.keys(db.hsk).forEach(function(level){if(typeof db.hsk[level]!=='string')return;db.hsk[level].split(',').forEach(function(x){var p=x.split('|');if(p[0])addWord({word:p[0],py:p[1]||'',level:level,source:'HSK '+level})})});
 Object.keys(db.mn).forEach(function(w){var found=db.words.find(function(x){return x.word===w});if(found)found.mn=db.mn[w]});
 db.bookWords.forEach(function(a){if(Array.isArray(a)&&a[0])addWord({word:a[0],py:a[1]||'',pos:a[2]||'',mn:a[3]||'',en:a[4]||'',note:a[5]||'',book:a[6]||'',level:a[7]||'',source:'Номын үгс'})});
}
function loadOne(key,path){return fetch(path,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error(path+' HTTP '+r.status);return r.json()}).then(function(v){db[key]=v;loaded[key]=true}).catch(function(e){console.warn('Miku data load:',path,e);loaded[key]=false})}
async function load(){
 await Promise.all([
  loadOne('hsk','data/hsk-words.json'),loadOne('mn','data/hsk-mongolian.json'),
  loadOne('rad','data/radicals.json'),loadOne('bookRaw','data/book-words.json'),
  loadOne('grammarRaw','data/grammar.json'),loadOne('grammarTranslations','data/grammar-translations.json'),
  loadOne('lessons','data/course-lessons.json'),loadOne('ocr','data/books/zhongji-zonghe-2/ocr.json'),
  loadOne('library','data/books/library.json')
 ]);
 db.mn=parsePairs(db.mn);
 var radicalMap={};if(Array.isArray(db.rad))db.rad.forEach(function(x){if(Array.isArray(x)&&x[0])radicalMap[x[0]]=x[1]||[]});else if(db.rad&&typeof db.rad==='object')radicalMap=db.rad;db.rad=radicalMap;
 var bw=db.bookRaw&&db.bookRaw.w?parseJsonText(db.bookRaw.w):[];
 db.bookWords=Array.isArray(bw)?bw:[];
 var gr=typeof db.grammarRaw==='string'?db.grammarRaw:'';
 db.grammar=gr.split(/\r?\n/).map(function(line){var p=line.split('|');return p.length>=4?{level:p[0],pattern:p[1],mn:p[2],example:p[3],translation:p.slice(4).join('|')}:null}).filter(Boolean);
 Object.keys(db.grammarTranslations||{}).forEach(function(k){db.grammarTranslations[k]=parseJsonText(db.grammarTranslations[k])});
 indexData();
}
function addUnique(out,seen,s){if(s&&!seen[s]){seen[s]=1;out.push(s)}}
function relevantWords(q){
 return db.words.filter(function(w){return w.word&&w.word.length>=(q===w.word?1:2)&&q.indexOf(w.word)>=0})
 .sort(function(a,b){return b.word.length-a.word.length}).slice(0,18)
}
function grammarHits(q){
 return db.grammar.filter(function(g){
  if(q.indexOf(g.pattern)>=0)return true;
  var anchors=g.pattern.split(/……|…|\.\.\./).map(function(x){return x.replace(/[（）()]/g,'').trim()}).filter(Boolean);
  return anchors.length>1&&anchors.every(function(x){return q.indexOf(x)>=0});
 }).slice(0,8)
}
function localContext(q){
 var out=[],seen={},hits=relevantWords(q),gh=grammarHits(q);
 hits.forEach(function(w){var line='Үг: '+w.word+' | pinyin: '+w.py+(w.mn?' | Монгол: '+w.mn:'')+(w.pos?' | аймаг: '+w.pos:'')+(w.level?' | түвшин: '+w.level:'')+(w.book?' | ном: '+w.book:'')+(w.note?' | тэмдэглэл: '+w.note:'');addUnique(out,seen,line)});
 Object.keys(db.rad||{}).forEach(function(ch){if(q.indexOf(ch)>=0&&db.rad[ch])addUnique(out,seen,'Ханзны бүрэлдэхүүн (сайтын mnemonic): '+ch+' = '+db.rad[ch].join(' + '))});
 gh.forEach(function(g){addUnique(out,seen,'Дүрэм ('+g.level+'): '+g.pattern+' — '+g.mn+' | Жишээ: '+g.example+' | Орчуулга: '+g.translation)});
 Object.keys(db.grammarTranslations||{}).forEach(function(k){if(q.indexOf(k)>=0){var v=db.grammarTranslations[k];if(v&&typeof v==='object')addUnique(out,seen,'Дүрмийн нэмэлт орчуулга '+k+': '+JSON.stringify(v))}});
 (db.lessons||[]).forEach(function(l,i){var hay=(l.t||'')+' '+(l.n||'');var matched=hits.some(function(w){return w.word.length>1&&hay.indexOf(w.word)>=0});if(matched)addUnique(out,seen,'Сайтын хичээл '+(i+1)+' — '+l.t+': '+l.n)});
 var ocrPages=db.ocr&&db.ocr.pages?db.ocr.pages:{},ocrMatches=[];
 Object.keys(ocrPages).forEach(function(pg){var lines=(ocrPages[pg]||[]).map(function(a){return a&&a[4]?a[4]:''}).filter(Boolean);var found=lines.filter(function(line){return hits.some(function(w){return w.word.length>1&&line.indexOf(w.word)>=0})||gh.some(function(g){return line.indexOf(g.pattern.replace(/……|…/g,''))>=0})});if(found.length)ocrMatches.push({page:pg,lines:found.slice(0,3)})});
 ocrMatches.slice(0,3).forEach(function(x){addUnique(out,seen,'Номын OCR · 中级综合 2 · хуудас '+x.page+' (эх текст, OCR тул алдаа байж болно): '+x.lines.join(' / '))});
 var sources=[];if(loaded.hsk)sources.push('HSK үгс');if(loaded.mn)sources.push('Монгол орчуулга');if(loaded.bookRaw)sources.push('Номын үгс');if(loaded.grammarRaw)sources.push('Дүрэм');if(loaded.grammarTranslations)sources.push('Дүрмийн орчуулга');if(loaded.lessons)sources.push('Хичээлүүд');if(loaded.ocr)sources.push('Номын OCR');if(loaded.rad)sources.push('Ханзны бүрэлдэхүүн');
 var text=out.slice(0,35).join('\n');
 return {text:text.slice(0,8500)||'Энэ асуултад шууд тохирох өгөгдөл олдсонгүй. Ерөнхий мэдлэгээр тайлбарлахдаа үүнийг сайтын баталгаатай мэдээллээс ялгаж хэл.',sources:sources.join(', '),count:out.length};
}
function isComparisonQuestion(q){
 var s=String(q||'');
 return /区别|差别|不同|比较|对比|有什么不一样| ялгаа|харьцуул|difference|compare|\bvs\b/i.test(s)||
  (/难怪/.test(s)&&/怪不得/.test(s))||(/了解/.test(s)&&/理解/.test(s))||(/觉得/.test(s)&&/认为/.test(s));
}
function comparisonNotes(q){
 var s=String(q||''),notes=[];
 if(s.indexOf('难怪')>=0&&s.indexOf('怪不得')>=0)notes.push('难怪 / 怪不得：两者在现代汉语中高度近义，通常都表示“得知原因后觉得结果不奇怪”，可对应蒙古语“Аргагүй юм байна / Тийм байх нь аргагүй юм байна”，日语可辅助说明为“どうりで／なるほど、だからか”。不要编造“难怪更口语、怪不得更正式/书面”这类固定规则。语气和句式有细微倾向，但受上下文影响，很多场合可互换。例句必须自然、因果关系清楚；不要把“因为”重复堆在“怪不得”后面造成生硬句子。');
 if(s.indexOf('了解')>=0&&s.indexOf('理解')>=0)notes.push('了解 / 理解：了解偏向获取、掌握某人/某事的情况与信息（事情を知る・把握する）；理解偏向领会意思、理由、内容或感受（意味・理由・気持ちがわかる）。两者有重叠，不能机械地说一个只是“知道”、另一个永远是“懂”。');
 if(s.indexOf('觉得')>=0&&s.indexOf('认为')>=0)notes.push('觉得 / 认为：觉得常表达个人感受、印象或主观判断（感じる・思う）；认为更常用于提出看法、判断或观点（～と考える・思う）。两者可重叠，不能说觉得只用于感觉、认为只用于正式书面语。');
 return notes.length?'针对本题的语言学核对要点：\n- '+notes.join('\n- '):'本题未命中内置词对。请依据现代汉语真实用法分析，不要为了制造差异而夸大区别。';
}
function systemPrompt(q,ctx){
 return 'Чи бол Miku Laoshi — хятад хэлний чадварлаг, нягт нямбай багш. Хэрэглэгч монгол кирилл, монгол латин галиг, хятад, япон, англи хэлийг хольж бичиж болно. Гол зорилго нь орчуулгыг хүчээр монголчлох биш, эх утга болон хэрэглээг алдагдуулахгүй зөв ойлгуулах.\n\nХЭЛ СОНГОХ БОДЛОГО:\n1. Үндсэн тайлбарыг ойлгомжтой, байгалийн монгол хэлээр өг. Гэхдээ монгол орчуулга утгыг гажуудуулах, эвгүй эсвэл хэт урт болох үед япон хэлний байгалийн тайлбар (自然な日本語) ашиглаж болно. Монгол + япон хосолсон тайлбар зөвшөөрөгдөнө.\n2. Япон хэл ашиглавал түүний гол санааг монголоор нэг өгүүлбэрээр заавал тайлбарла. Япон хэлээр дангаар нь хариулах нь хэрэглэгч япон хэлээр хүссэн эсвэл япон хэлээр асуусан үед л тохиромжтой.\n3. Хятад хэлний үг, ханз, жишээ өгүүлбэрийг эх хэлбэрээр нь хадгал. Pinyin болон ая (tone)-г шалгаж бич.\n4. Хэрэглэгчийн бичсэн хэлний холимогт хүндэтгэлтэй ханд. Монгол латин галигийг ойлгохыг хичээ; шаардлагагүй бол хэрэглэгчийг кириллээр дахин бич гэж бүү шаард.\n5. Шууд үгчилсэн орчуулгаас илүү тухайн нөхцөлд байгалийн утга, хэрэглээг чухалчил. Нэг хятад үгэнд ганц тогтмол монгол/япон орчуулга оноож болохгүй.\n\nОРЧУУЛГЫН ЧАНАРЫН ДҮРЭМ:\n- Сайтын монгол орчуулгыг эх сурвалжийн нэг санал гэж үз; буруу, дутуу, эсвэл тухайн өгүүлбэрт тохироогүй байвал сохроор давтаж болохгүй. Үүнийг “сайтын сан дахь утга” ба “энэ нөхцөл дэх байгалийн утга” гэж ялгаж тайлбарла.\n- Монгол хэлээр эвгүй сонсогдох хиймэл хэллэг, утгагүй үгчилсэн орчуулга бүү гарга.\n- Эргэлзээтэй үед япон хэлний ойролцоо утгыг туслах тайлбар болгон ашигла: жишээ нь “了解 = 知っている・把握する／事情を知る”, “理解 = 意味・理由・気持ちがわかる”. Эдгээр нь нөхцөлөөс хамаарна гэдгийг дурд.\n- Монгол, япон хоёр хэлний утга яг давхцахгүй бол ялгааг нь тодорхой хэл. Япон орчуулгыг хятад үгийн шууд тэнцүү утга мэт бүү тулга.\n- Өөрийн таамгийг сайтын баталгаатай мэдээлэл мэт бүү үзүүл.\n\nЭХ СУРВАЛЖИЙН ДҮРЭМ:\n1. Доорх HSK5жи өгөгдлийг үг, pinyin, HSK түвшин, дүрмийн эх сурвалж болгон ашигла. Сайтын утгыг контекстгүйгээр шууд хуулж хариулахгүй.\n2. Өгөгдөлд байхгүй үг, pinyin, түвшин, дүрмийг байгаа мэт бүү хэл. Олдохгүй бол “сайтын санд олдсонгүй” гэж тэмдэглээд ерөнхий хэлний мэдлэгээр тайлбарлаж байгаагаа хэл.\n3. OCR бол таньсан эх текст тул үсгийн алдаа байж болно. Дангаар нь баталгаа гэж бүү үз.\n4. Үг олон утга/дуудлагатай бол тухайн өгүүлбэрийн нөхцөлөөр тайлбарла. Үг хоорондын ялгааг хэт хатуу зохиомол дүрэм болгохгүй.\n\nХАРИУЛТЫН ХЭЛБЭР:\n- Үг тайлбарлах: ханз + pinyin/ая + үгийн аймаг + үндсэн утга + япон ойролцоо утга (шаардлагатай үед) + түгээмэл холбоо үг + 2 байгалийн жишээ (хятад, pinyin, монгол утга).\n- Ижил төстэй үг харьцуулах: тус бүрийн гол санаа, ямар нөхцөлд хэрэглэдэг, ялгааг харуулсан хос жишээ. Япон хэлний тайлбарыг утгын нарийн ялгааг тодруулахад ашигла.\n- Өгүүлбэр засах: хэрэглэгчийн санааг хадгал; зөв эсэхийг эхлээд хэл; алдаатай хэсгийг заа; зөв хувилбар, яагаад, илүү байгалийн хувилбар өг. Алдаа байхгүй бол хүчээр засахгүй.\n- Өгүүлбэр зохиох: хэрэглэгчийн хүссэн үг/дүрмийг бодитоор ашигласан 2–3 шинэ өгүүлбэр зохио. Тус бүрд ханз, pinyin, байгалийн монгол утга өг.\n- Дүрэм тайлбарлах: бүтэц, байрлал, хэрэглээ, анхаарах ялгаа, жишээ.\n- Хариултыг хэрэггүй урт болгохгүй; гэхдээ утгын чухал ялгааг орхихгүй.\n- Өөрийн зохиосон жишээг сайтын эх жишээ мэт бүү танилцуул.\n- Хариулахаасаа өмнө ханз-pinyin-утга, жишээ-орчуулга хоорондоо таарч байгаа эсэхийг шалга.\n\nҮГ, ХЭЛЛЭГ ХАРЬЦУУЛАХ ТУСГАЙ ПРОТОКОЛ:\n1. Эхлээд хоёр үг ижил утгатай эсэх, давхцах хүрээг тогтоо. Бодит ялгаа байхгүй бол “ихэнх нөхцөлд ижил/харилцан орлуулж болно” гэж шууд хэл; хиймэл ялгаа зохиохгүй.\n2. Ялгаа байвал утга, хэрэглээ, хэлзүйн байрлал, өнгө аясыг тус тусад нь авч үз. Албан/ярианы ялгааг нотолгоогүйгээр бүү оноо.\n3. Жишээ бүрийг хятад хэлний байгалийн хэрэглээ, шалтгаан-үр дагаврын логик, pinyin, монгол орчуулгаар дотроо шалга. Эвгүй жишээг хас эсвэл зас.\n4. Монгол орчуулга утгыг алдагдуулбал япон хэлний ойролцоо илэрхийллийг туслах болгон ашигла; эцэст нь монголоор утгыг буцаан тайлбарла.\n5. Хариултын төгсгөлд “Товч дүгнэлт” өг; хэт туйлширсан дүрэм бүү гарга.\n'+comparisonNotes(q)+'\n\nHSK5жи-ээс энэ асуултад холбогдох олдвор:\n'+ctx.text+'\n\nАшигласан сайтын өгөгдлийн сангууд: '+(ctx.sources||'өгөгдөл олдоогүй')+'. Олдворын тоо: '+ctx.count+'.';
}

function shouldQualityCheck(q){
 return /[\u3400-\u9fff]/.test(q)||/хятад|ханз|pinyin|пиньинь|үг|дүрэм|өгүүлбэр|орчуул|харьцуул|ялгаа/i.test(q);
}
function requiresMongolian(q){return !/(日本語で|日语|用日语|in Japanese|япон хэлээр|англи хэлээр|in English|用英语|中文回答|用中文)/i.test(q);}
function qualitySignals(q,answer){
 var issues=[],a=String(answer||''),asksPinyin=/拼音|pinyin|пиньинь/i.test(q),asksExamples=/例句|例子|жишээ|өгүүлбэр зохио|жишээ өг/i.test(q);
 var hasChinese=/[\u3400-\u9fff]/.test(a),hasMongolian=/[ӨөҮүЁёА-Яа-я]/.test(a);
 if(requiresMongolian(q)&&!hasMongolian)issues.push('Монгол кирилл тайлбар алга');
 if((asksPinyin||asksExamples)&&hasChinese&&!/拼音|pinyin/i.test(a))issues.push('Pinyin хэсэг алга');
 if(/不要用英语|不使用英语|англи хэл бүү|англиар биш/i.test(q)&&/\b(no wonder|it means|the difference|because|however|turns out)\b/i.test(a))issues.push('Англи тайлбар орсон');
 if(/难怪/.test(q)&&/怪不得/.test(q)){
  if(/难怪.{0,45}(更口语|更正式|更书面)|怪不得.{0,45}(更口语|更正式|更书面)/s.test(a))issues.push('难怪/怪不得-д нотолгоогүй албан/ярианы ялгаа оноосон байж болзошгүй');
  if(/怪不得.{0,35}(表示|意思是|用于).{0,20}(责怪|责备)|怪不得.{0,35}(就是|等于).{0,15}(责怪|责备)/s.test(a))issues.push('怪不得-ийг责怪/责备 гэсэн утгаар андуурсан байж болзошгүй');
  if(/pinyin|拼音/i.test(q)&&(!/nán\s*guài/i.test(a)||!/guài\s*bu\s*de/i.test(a)))issues.push('难怪/怪不得-ийн үндсэн pinyin шалгалт дутуу');
 }
 return issues;
}
async function qualityReview(q,ctx,answer,repair){
 var sys='Чи Miku Laoshi-ийн хараат бус чанарын хянагч. Хэрэглэгчийн асуулт, HSK5жи-ийн өгөгдөл, эхний хариултыг шалга. Монгол кирилл хэлний байгалийн найруулга; хятад хэлний утга ба бодит хэрэглээ; ханз-pinyin-ийн тохирол ба дөрвөн тон; жишээ өгүүлбэрийн байгалийн байдал; жишээ-орчуулгын утгын таарал; зохиомол дүрмийн ялгаа; хэрэглэгчийн хэлний зааврыг шалга. Pinyin эсвэл дүрмийн баримтыг эргэлзээтэй үед таамгаар бүү нөх; тодорхойгүйг ил тод тэмдэглэ. Сайтын өгөгдлийг зөвхөн нотолгоо хүрэх хэмжээнд ашигла. Хариултыг сайжруулж, зөвхөн эцсийн хариултыг буцаа. Хэрэггүй шинэ мэдээлэл нэмж болохгүй.';
 if(repair)sys+='\nӨмнөх хяналтын дараа автомат шалгалт дараах асуудлыг илрүүлсэн: '+repair.join('; ')+'. Эдгээрийг заавал зас. Хэрэв баттай засах боломжгүй бол тухайн хэсгийг хасаж, хязгаарлалтыг Монгол хэлээр товч тэмдэглэ.';
 var messages=[{role:'system',content:sys+'\n\nХэрэглэгчийн асуулт: '+q+'\n\nHSK5жи контекст: '+(ctx.text||'Олдворгүй')+'\nӨгөгдлийн эх сурвалж: '+(ctx.sources||'байхгүй')},{role:'user',content:'Эхний хариултыг нягталж, шаардлагатай бол зас. Зөвхөн эцсийн хариулт:\n\n'+answer}];
 var r=await fetch(API+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages})});
 if(!r.ok)throw Error('review HTTP '+r.status);
 var d=await r.json(),out=d.message&&d.message.content;
 if(!out||!out.trim())throw Error('review empty');
 return out.trim();
}
async function health(){try{var r=await fetch(API+'/health');if(!r.ok)throw Error();var d=await r.json();setStatus('ok','● Local AI · '+d.default_model+' · HSK5жи холбогдсон')}catch(e){setStatus('bad','● API offline · 127.0.0.1:8787')}}
var dataReady=load();
async function send(value){await dataReady;var q=(value||$('input').value).trim();if(!q||busy)return;busy=true;$('send').disabled=true;$('input').value='';add('user',q);history.push({role:'user',content:q});var pending=add('assistant','Сайтын мэдлэгийн сангаас хайж байна…');pending.querySelector('p').className='typing';try{var ctx=localContext(q);pending.querySelector('p').textContent='Олдсон мэдээллийг шалгаж байна…';var r=await fetch(API+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:systemPrompt(q,ctx)}].concat(history.slice(-12))})});var d=await r.json();if(!r.ok)throw Error(d.detail||('HTTP '+r.status));var answer=d.message&&d.message.content;if(!answer)throw Error('Empty response');if(shouldQualityCheck(q)){
 pending.querySelector('p').textContent='Монгол хэл, хятад хэрэглээ, pinyin болон жишээг давхар нягталж байна…';
 try{
  answer=await qualityReview(q,ctx,answer,null);
  var issues=qualitySignals(q,answer);
  if(issues.length){
   pending.querySelector('p').textContent='Илэрсэн асуудлыг дахин засаж байна…';
   answer=await qualityReview(q,ctx,answer,issues);
   issues=qualitySignals(q,answer);
  }
  if(issues.length){
   console.warn('Miku quality gate could not verify answer:',issues);
   answer='Энэ удаагийн хариулт чанарын шалгалтын шаардлагыг бүрэн хангаж чадсангүй. Буруу мэдээлэл өгөхөөс сэргийлж баталгаагүй тайлбарыг харуулахгүй байна. Асуултаа арай нарийвчилж эсвэл жишээ өгүүлбэрээ тусад нь явуулж болно.';
  }
 }catch(reviewErr){
  console.warn('Miku quality review unavailable; keeping draft with warning:',reviewErr);
  answer+='\\n\\n⚠️ Давхар чанарын шалгалт ажилласангүй. Pinyin болон нарийн хэрэглээг баталгаатай гэж үзэхээс өмнө нягтлаарай.';
 }
 }pending.remove();add('assistant',answer,'Ашигласан эх сурвалж: '+(ctx.sources||'Сайтын сангаас шууд тохирох мэдээлэл олдсонгүй'));history.push({role:'assistant',content:answer});setStatus('ok','● Local AI · '+d.model+' · өгөгдөл холбогдсон')}catch(e){pending.remove();add('assistant','Miku API-тэй холбогдож чадсангүй: '+e.message+'\n\nProject-Miku API ажиллаж байгаа эсэхийг шалгаарай.');setStatus('bad','● Local API алдаа')}finally{busy=false;$('send').disabled=false;$('input').focus()}}
$('send').addEventListener('click',function(){send()});$('input').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
$('clear').addEventListener('click',function(){history=[];$('messages').textContent='';add('assistant','Шинэ хичээлээ эхэлье. Үг, дүрэм, өгүүлбэрээ явуулаарай.')});
document.addEventListener('click',function(e){var ex=e.target.closest('[data-example]');if(ex){send(ex.dataset.example);return}var m=e.target.closest('.mode');if(m){document.querySelectorAll('.mode').forEach(function(x){x.classList.remove('active')});m.classList.add('active');$('input').value=m.dataset.prompt;$('input').focus()}});
health();setInterval(health,25000);
})();