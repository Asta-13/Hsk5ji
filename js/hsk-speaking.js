/* HSK 3.0 speaking practice — local-only voice recording, no upload. */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function fmt(seconds){seconds=Math.max(0,Math.ceil(seconds));return Math.floor(seconds/60)+':'+('0'+seconds%60).slice(-2)}
  function mount(level){
    var prefix='h'+level+'-speaking',open=$(prefix+'-open'),root=$(prefix+'-box');
    if(!open||!root)return;
    var data=null,timer=null,phase='intro',taskIndex=0,taskList=[],deadline=0,remaining=0;
    var recorder=null,stream=null,chunks=[],audioUrl='',played={},answers=[],sessionActive=false;
    function stopMedia(){
      if(timer){clearInterval(timer);timer=null}
      if(window.speechSynthesis)window.speechSynthesis.cancel();
      if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;recorder.ondataavailable=null;try{recorder.stop()}catch(e){}}
      if(stream){stream.getTracks().forEach(function(track){track.stop()});stream=null}
      chunks=[];recorder=null;
    }
    function clearAudio(){
      if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=''}
    }
    function close(){
      stopMedia();clearAudio();sessionActive=false;root.hidden=true;open.hidden=false;root.replaceChildren();
    }
    function showError(message){
      root.innerHTML='<div class="sp-card"><p class="sp-error">'+esc(message)+'</p><button type="button" class="sp-btn" data-sp-retry>Дахин ачаалах</button><button type="button" class="sp-btn sp-secondary" data-sp-close>Хаах</button></div>';
    }
    function flatten(){
      taskList=[];
      data.sections.forEach(function(section){
        section.tasks.forEach(function(task,index){
          taskList.push({type:section.type,section:section.title,instruction:section.instruction,task:task,sectionIndex:index});
        });
      });
    }
    function intro(){
      phase='intro';root.hidden=false;open.hidden=true;
      root.innerHTML='<div class="sp-head"><div><b>'+esc(data.title)+'</b><small>HSK'+level+' · 3.0 · Ярианы дадлага</small></div><button type="button" class="sp-close" data-sp-close aria-label="Хаах">×</button></div>'+
        '<div class="sp-card"><div class="sp-stats"><span><b>'+data.sections.reduce(function(n,s){return n+s.tasks.length},0)+'</b><small>даалгавар</small></span><span><b>'+data.durationMinutes+' мин</b><small>нийт хугацаа</small></span><span><b>'+data.prepMinutes+' мин</b><small>бэлтгэл</small></span></div>'+
        '<p>Албан ёсны бүтцийн 3 төрлийн даалгаврыг дарааллаар дадлага хийнэ: сонсоод ярих, зураг тайлбарлах, асуултад хариулах.</p>'+
        '<p class="sp-note">Эхүүдийг энэ дадлагад зориулж бэлтгэсэн. Сонсголын дуу нь браузерын TTS бөгөөд албан ёсны шалгалтын аудио биш. Дууны бичлэг зөвхөн энэ хөтөчийн тухайн сессэд хадгалагдана; сервер рүү илгээхгүй.</p>'+
        '<ul class="sp-list"><li>Бэлтгэл: '+data.prepMinutes+' минут</li><li>Хариулт: '+data.responseMinutes+' минут</li><li>5 даалгавар тус бүрт дуугаа бичиж, сонсож болно.</li><li>Дууссаны дараа өөрийн үнэлгээний шалгуур гарна.</li></ul>'+
        '<button type="button" class="sp-btn" data-sp-start>Бэлтгэл эхлүүлэх · '+data.prepMinutes+':00</button></div>';
    }
    function timerText(){
      var label=phase==='prep'?'Бэлтгэл дуусахад':'Шалгалт дуусахад';
      var el=root.querySelector('[data-sp-clock]');
      var ph=root.querySelector('[data-sp-phase]');
      if(el)el.textContent=fmt(remaining);
      if(ph)ph.textContent=label;
    }
    function startTimer(seconds,next){
      remaining=seconds;deadline=Date.now()+seconds*1000;
      if(timer)clearInterval(timer);
      timer=setInterval(function(){
        remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));timerText();
        if(remaining<=0){clearInterval(timer);timer=null;next()}
      },250);
      timerText();
    }
    function beginPrep(){
      phase='prep';taskIndex=0;answers=[];played={};sessionActive=true;
      root.innerHTML='<div class="sp-head"><div><b>Бэлтгэл хийх хугацаа</b><small>HSK'+level+' ярианы сорил</small></div><span class="sp-clock" data-sp-clock></span></div>'+
        '<div class="sp-card"><div class="sp-phase" data-sp-phase>Бэлтгэл дуусахад</div><h3>Даалгаврын бүтэцтэй танилцаарай</h3><p>Бүх даалгаврын заавар, асуулт болон сэдвийг уншиж төлөвлөгөө гарга. Хугацаа дуусмагц хариултын хэсэг эхэлнэ.</p>'+
        data.sections.map(function(s){return '<div class="sp-section"><b>'+esc(s.title)+'</b><small>'+esc(s.instruction)+'</small><ul>'+s.tasks.map(function(t){return '<li>'+esc(t.prompt||t.mnPrompt||t.sceneTitle||'Даалгавар')+'</li>'}).join('')+'</ul></div>'}).join('')+
        '<button type="button" class="sp-btn" data-sp-skip-prep>Бэлтгэлээ дуусгаад хариулж эхлэх</button><button type="button" class="sp-btn sp-secondary" data-sp-close>Гарах</button></div>';
      startTimer(data.prepMinutes*60,function(){beginAnswers()});
    }
    function speak(text,id){
      if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return false;
      window.speechSynthesis.cancel();
      var utterance=new SpeechSynthesisUtterance(text);utterance.lang='zh-CN';utterance.rate=level===4?.88:.9;
      window.speechSynthesis.speak(utterance);played[id]=true;return true;
    }
    function taskMarkup(item,index){
      var t=item.task,html='<div class="sp-card"><div class="sp-task-meta">'+(index+1)+' / '+taskList.length+' · '+esc(item.section)+'</div><p class="sp-instruction">'+esc(item.instruction)+'</p><h3>'+esc(t.prompt||t.sceneTitle||'Даалгавар')+'</h3>';
      if(item.type==='retell'){
        html+='<p class="sp-note">Эхийг сонсоод гол санааг өөрийн үгээр ярь. Сонсох товч нэг удаа идэвхжинэ.</p><button type="button" class="sp-btn sp-secondary" data-sp-speak="'+index+'" '+(played[index]?'disabled':'')+'>🔊 Эхийг сонсох · TTS</button><details class="sp-reveal"><summary>Хариулсны дараа эхийг харах</summary><p lang="zh">'+esc(t.audioText)+'</p></details>';
      }else if(item.type==='picture'){
        html+='<div class="sp-scene" role="img" aria-label="'+esc(t.sceneTitle)+'"><h4>'+esc(t.sceneTitle)+'</h4><div class="sp-scene-items">'+t.sceneItems.map(function(x){return '<div><span>'+esc(x.emoji)+'</span><small>'+esc(x.label)+'</small></div>'}).join('')+'</div></div>';
      }else{
        html+='<div class="sp-question" lang="zh">'+esc(t.prompt)+'</div><p class="sp-translation">'+esc(t.mnPrompt)+'</p>';
      }
      html+='<div class="sp-record"><div class="sp-record-actions"><button type="button" class="sp-btn" data-sp-record="'+index+'">🎙 Бичлэг эхлүүлэх</button><button type="button" class="sp-btn sp-stop" data-sp-stop="'+index+'" hidden>Бичлэг зогсоох</button></div><p class="sp-record-status" data-sp-status>Микрофон зөвшөөрвөл хариултаа бичиж болно.</p><audio controls data-sp-audio hidden></audio></div>'+
        '<div class="sp-actions"><button type="button" class="sp-btn" data-sp-next>'+(index===taskList.length-1?'Үр дүн харах':'Дараагийн даалгавар →')+'</button><button type="button" class="sp-btn sp-secondary" data-sp-close>Гарах</button></div></div>';
      return html;
    }
    function beginAnswers(){
      if(timer){clearInterval(timer);timer=null}
      phase='answer';taskIndex=0;renderTask();
      startTimer(data.responseMinutes*60,function(){finish(true)});
    }
    function renderTask(){
      phase='answer';clearAudio();
      var item=taskList[taskIndex];
      root.innerHTML='<div class="sp-head"><div><b>Хариултын хэсэг</b><small>HSK'+level+' · '+esc(item.section)+'</small></div><div class="sp-timer-wrap"><small data-sp-phase>Шалгалт дуусахад</small><span class="sp-clock" data-sp-clock>'+fmt(remaining)+'</span></div></div>'+
        '<div class="sp-progress sp-progress-'+(taskIndex+1)+'"><i></i></div>'+taskMarkup(item,taskIndex);
      timerText();
    }
    function startRecord(index){
      var status=root.querySelector('[data-sp-status]'),start=root.querySelector('[data-sp-record]'),stop=root.querySelector('[data-sp-stop]'),next=root.querySelector('[data-sp-next]');
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){
        if(status)status.textContent='Энэ хөтөч микрофон бичлэг дэмжихгүй байна. Бусад бичлэгийн апп ашиглаад амаар хариулж болно.';return;
      }
      start.disabled=true;
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
        stream=s;chunks=[];recorder=new MediaRecorder(stream);var activeRecorder=recorder;
        if(next)next.disabled=true;
        recorder.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
        recorder.onstop=function(){
          var blob=new Blob(chunks,{type:activeRecorder.mimeType||(chunks[0]&&chunks[0].type)||'audio/webm'});chunks=[];recorder=null;clearAudio();audioUrl=URL.createObjectURL(blob);
          var audio=root.querySelector('[data-sp-audio]');if(audio){audio.src=audioUrl;audio.hidden=false}
          if(stream){stream.getTracks().forEach(function(track){track.stop()});stream=null}
          if(status)status.textContent='Бичлэг бэлэн. Өөрийн яриаг сонсоод дахин бичих эсвэл дараагийн даалгаварт шилжиж болно.';
          if(start){start.disabled=false;start.textContent='🎙 Дахин бичих'}
          if(stop)stop.hidden=true;if(next)next.disabled=false;
        };
        recorder.start();if(stop)stop.hidden=false;if(status)status.textContent='Бичиж байна… Яриагаа дуусгаад зогсоох товчийг дар.';
      }).catch(function(err){
        start.disabled=false;if(next)next.disabled=false;if(status)status.textContent=err&&err.name==='NotAllowedError'?'Микрофоны зөвшөөрөл өгөөгүй байна. Хөтчийн тохиргооноос зөвшөөрнө үү.':'Микрофон нээж чадсангүй. Дахин оролдоно уу.';
      });
    }
    function stopRecord(){
      if(recorder&&recorder.state!=='inactive')recorder.stop();
    }
    function finish(auto){
      stopMedia();phase='done';clearAudio();root.innerHTML='<div class="sp-head"><div><b>Ярианы сорил дууслаа</b><small>HSK'+level+' · Өөрийн үнэлгээ</small></div><button type="button" class="sp-close" data-sp-close>×</button></div>'+
        '<div class="sp-card"><p>'+(auto?'Хугацаа дууссан тул сорилыг хаалаа.':'Бүх даалгаврыг дуусгалаа.')+' Дууны бичлэг серверт илгээгдээгүй бөгөөд энэ сессээс гарахад устна.</p><h3>Өөрийгөө үнэлэх шалгуур</h3><p class="sp-note">Энэ нь албан ёсны оноо биш. Өөрийн яриаг сонсоод бодитоор үнэлээрэй.</p>'+
        ['Асуулт болон даалгаврын шаардлагыг бүрэн ойлгож хариулсан.','Гол санааг логик дарааллаар, ойлгомжтой илэрхийлсэн.','Үгийн сан, дүрмийн бүтцийг зөв бөгөөд олон янзаар ашигласан.','Дуудлага, аялга, ярианы хурд ойлгомжтой байсан.','Жишээ, шалтгаан, дэлгэрэнгүй тайлбар нэмж чадсан.'].map(function(x,i){return '<label class="sp-check"><input type="checkbox" data-sp-rubric="'+i+'"><span>'+x+'</span></label>'}).join('')+
        '<p class="sp-score" data-sp-score>Өөрийн үнэлгээ: 0 / 5</p><button type="button" class="sp-btn" data-sp-restart>Дахин дадлага хийх</button><button type="button" class="sp-btn sp-secondary" data-sp-close>Хаах</button></div>';
    }
    open.addEventListener('click',function(){if(!data){open.disabled=true;open.textContent='Өгөгдөл ачаалж байна…';fetch('data/hsk'+level+'-speaking.json').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(x){data=x;flatten();intro();open.disabled=false;open.textContent='Ярианы сорил эхлүүлэх'}).catch(function(){open.disabled=false;open.textContent='Дахин ачаалах';root.hidden=false;showError('Ярианы сорилын өгөгдөл ачаалж чадсангүй.')})}else intro()});
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-sp-close')){close();return}
      if(b.hasAttribute('data-sp-retry')){data=null;open.click();return}
      if(b.hasAttribute('data-sp-start')){beginPrep();return}
      if(b.hasAttribute('data-sp-skip-prep')){beginAnswers();return}
      if(b.hasAttribute('data-sp-speak')){var i=Number(b.getAttribute('data-sp-speak'));if(played[i])return;var ok=speak(taskList[i].task.audioText,i);if(!ok)b.textContent='Энэ хөтөч TTS дэмжихгүй байна';else{b.disabled=true;b.textContent='✓ Сонссон'}return}
      if(b.hasAttribute('data-sp-record')){startRecord(Number(b.getAttribute('data-sp-record')));return}
      if(b.hasAttribute('data-sp-stop')){stopRecord();return}
      if(b.hasAttribute('data-sp-next')){stopRecord();taskIndex++;if(taskIndex>=taskList.length)finish(false);else renderTask();return}
      if(b.hasAttribute('data-sp-restart')){intro();return}
    });
    root.addEventListener('change',function(e){
      if(e.target.matches('[data-sp-rubric]')){
        var count=root.querySelectorAll('[data-sp-rubric]:checked').length,score=root.querySelector('[data-sp-score]');
        if(score)score.textContent='Өөрийн үнэлгээ: '+count+' / 5';
      }
    });
    window.addEventListener('pagehide',function(){stopMedia();clearAudio()});
  }
  mount(4);mount(5);
})();
