/* HSK exam countdown + simple pacing hint.
   Stores one local value ("hsk-exam-date", YYYY-MM-DD). Reads the bundled word list only to count words
   of the level shown on the Today page. It does not touch profile, SRS, auth or Supabase data. */
(function(){
  'use strict';
  var root=document.getElementById('examGoalCard');
  if(!root)return;
  var KEY='hsk-exam-date';
  var C={
    mn:{k:'ШАЛГАЛТЫН ТООЛУУР',t:'HSK шалгалт хүртэл',intro:'Шалгалтын өдрөө оруулбал үлдсэн хоног, өдөр бүр хэдэн үг сурах хэрэгтэйг тооцож өгнө.',set:'Огноо хадгалах',change:'Өөрчлөх',clear:'Устгах',days:'өдөр үлдсэн',weeks:'долоо хоног',today:'Өнөөдөр шалгалтын өдөр! Амжилт хүсье.',past:'Энэ огноо өнгөрсөн байна. Шинэ огноо оруулна уу.',pace:function(n,w,d){return 'HSK '+n+' түвшинд '+w+' үг бий. Бүгдийг шинээр сурах бол өдөрт ойролцоогоор '+d+' үг.'},foot:'Тооцоо нь яг хэдэн үг мэддэгийг тооцохгүй, зөвхөн ерөнхий чиглэл.',label:'Шалгалтын огноо'},
    en:{k:'EXAM COUNTDOWN',t:'Time until your HSK exam',intro:'Enter your exam date to see the days left and a rough number of words to learn each day.',set:'Save date',change:'Change',clear:'Clear',days:'days left',weeks:'weeks',today:'Exam day is today! Good luck.',past:'That date has passed. Please enter a new one.',pace:function(n,w,d){return 'HSK '+n+' has '+w+' words. Learning all of them from scratch would take about '+d+' new words per day.'},foot:'This does not count words you already know; it is only a rough guide.',label:'Exam date'},
    ru:{k:'ОБРАТНЫЙ ОТСЧЁТ',t:'До экзамена HSK',intro:'Укажите дату экзамена: покажем, сколько осталось дней и примерно сколько слов учить в день.',set:'Сохранить дату',change:'Изменить',clear:'Удалить',days:'дн. осталось',weeks:'нед.',today:'Сегодня день экзамена! Удачи.',past:'Эта дата уже прошла. Укажите новую.',pace:function(n,w,d){return 'В HSK '+n+' — '+w+' слов. Чтобы выучить все с нуля, нужно примерно '+d+' новых слов в день.'},foot:'Расчёт не учитывает уже известные слова — это лишь ориентир.',label:'Дата экзамена'},
    ja:{k:'試験カウントダウン',t:'HSK試験まで',intro:'試験日を入力すると、残り日数と1日あたりの目安の単語数が表示されます。',set:'日付を保存',change:'変更',clear:'削除',days:'日',weeks:'週間',today:'今日が試験日です。頑張って！',past:'この日付は過ぎています。新しい日付を入力してください。',pace:function(n,w,d){return 'HSK'+n+'には'+w+'語あります。ゼロから全部覚えるなら、1日約'+d+'語が目安です。'},foot:'すでに知っている単語は考慮しない、おおまかな目安です。',label:'試験日'}
  };
  function lang(){var v='mn';try{v=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}return C[v]?v:'mn'}
  function tr(k){return C[lang()][k]||C.mn[k]}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function get(){try{var v=localStorage.getItem(KEY);return /^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:''}catch(e){return ''}}
  function put(v){try{if(v)localStorage.setItem(KEY,v);else localStorage.removeItem(KEY)}catch(e){}}
  function parse(v){var p=v.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
  function daysLeft(v){var t=new Date(),a=new Date(t.getFullYear(),t.getMonth(),t.getDate()),b=parse(v);return Math.round((b-a)/86400000)}
  function level(){var e=document.getElementById('lvTitle'),m=e&&e.textContent.match(/HSK\s*([1-6])/i);return m?m[1]:''}
  function words(lv){var d=window.DATA||{},raw=d.HSKRAW||{};return lv&&raw[lv]?String(raw[lv]).split(',').filter(Boolean).length:0}
  function form(extra){
    var min=new Date(),iso=min.getFullYear()+'-'+String(min.getMonth()+1).padStart(2,'0')+'-'+String(min.getDate()).padStart(2,'0');
    return '<form class="guided-answer" data-eg-form><input type="date" min="'+iso+'" value="'+esc(get())+'" aria-label="'+esc(tr('label'))+'" required><button class="btn" type="submit">'+esc(tr('set'))+'</button></form>'+(extra||'');
  }
  function render(editing){
    var v=get(),head='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3>'+esc(tr('t'))+'</h3></div><span class="guided-mark" aria-hidden="true">⏳</span></div>';
    if(!v||editing){root.innerHTML=head+'<p class="guided-copy">'+esc(tr('intro'))+'</p>'+form();bind();return}
    var n=daysLeft(v),body;
    if(n<0)body='<p class="guided-copy">'+esc(tr('past'))+'</p>'+form();
    else if(n===0)body='<div class="guided-feedback good">'+esc(tr('today'))+'</div><div class="guided-actions"><button class="btn" type="button" data-eg-clear>'+esc(tr('clear'))+'</button></div>';
    else{
      var lv=level(),w=words(lv),pace=w?'<p class="guided-copy">'+esc(C[lang()].pace(lv,w,Math.ceil(w/n)))+'</p>':'';
      body='<div class="guided-score">'+n+'<small> '+esc(tr('days'))+(n>=14?' · ≈ '+Math.round(n/7)+' '+esc(tr('weeks')):'')+'</small></div>'+pace+'<p class="guided-foot">'+esc(tr('foot'))+'</p><div class="guided-actions"><button class="btn" type="button" data-eg-change>'+esc(tr('change'))+'</button><button class="btn" type="button" data-eg-clear>'+esc(tr('clear'))+'</button></div>';
    }
    root.innerHTML=head+body;bind();
  }
  function bind(){
    var f=root.querySelector('[data-eg-form]');
    if(f)f.addEventListener('submit',function(e){e.preventDefault();var v=f.querySelector('input').value;if(v){put(v);render()}});
    var c=root.querySelector('[data-eg-clear]');if(c)c.addEventListener('click',function(){put('');render()});
    var ch=root.querySelector('[data-eg-change]');if(ch)ch.addEventListener('click',function(){render(true)});
  }
  function wait(){var n=0,t=setInterval(function(){n++;if(level()||n>60){clearInterval(t);render()}},150)}
  root.hidden=false;
  render();
  window.addEventListener('hsk:data-ready',wait,{once:true});
  if(window.DATA&&window.DATA.HSKRAW)wait();
})();
