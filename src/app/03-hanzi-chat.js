  /* ---------- Ханзи багштай ярилцах: интернетгүй, дүрэмт яриа (үг заах · яриа · шалгалт · зөвлөгөө · хайлт) ---------- */
  var HZD={
    chatBtn:["💬 Багштай ярих","💬 Chat with teacher","💬 Поговорить","💬 先生と話す"],
    sub:["онлайн · таны хятад хэлний багш","online · your Chinese teacher","онлайн · ваш учитель китайского","オンライン · 中国語の先生"],
    ph:["Хятад үг, пиньинь эсвэл асуулт бич…","Type a Chinese word, pinyin or a question…","Слово, пиньинь или вопрос…","中国語・ピンイン・質問を入力…"],
    hiGuest:[["你好！Сайн уу! Би Ханзи багш.","Сайн уу! 你好！Би Ханзи багш байна."],["你好! I'm Teacher Hanzi.","Hi there! 你好! I'm Teacher Hanzi."],"你好! Я учитель Ханзи.","你好！ハンジ先生です。"],
    hello2:[["Юу хийх вэ? Доорх товчийг дар, эсвэл надад шууд бич.","Өнөөдөр хамт юу сурах вэ? Сонгоорой."],["What shall we do? Tap below or just write to me.","What should we learn today? Pick one."],"Что делаем? Нажми кнопку или напиши мне.","何をしましょう？下のボタンか、直接書いてね。"],
    greetDue:["Өнөөдөр {n} үг давтах цаг болсон байна. Эхлээд тэрийг хийвэл дээр, гэхдээ чи сонго!","{n} words are waiting for review today. I'd start there, but you choose!","Сегодня {n} слов ждут повторения. Начнём с них, но выбирай ты!","今日は復習が{n}語あります。そこから始めるのがおすすめですが、選んでね！"],
    greetStreak:["🔥 {n} өдөр дараалан сурлаа — 太棒了! Үргэлжлүүлье.","🔥 {n} days in a row — 太棒了! Let's keep going.","🔥 {n} дней подряд — 太棒了! Продолжаем.","🔥 {n}日連続！太棒了！続けましょう。"],
    q_teach:["📚 Шинэ үг заа","📚 Teach me a word","📚 Новое слово","📚 新しい単語"],
    q_role:["🗣 Яриа хийе","🗣 Let's talk","🗣 Поговорим","🗣 会話しよう"],
    q_quiz:["🧠 Шалгаарай","🧠 Quiz me","🧠 Проверь меня","🧠 クイズ"],
    q_advice:["💡 Зөвлөгөө","💡 Advice","💡 Совет","💡 アドバイス"],
    q_more:["➡ Дараагийн үг","➡ Next word","➡ Следующее","➡ 次の単語"],
    q_listen:["🔊 Дахин сонс","🔊 Listen again","🔊 Ещё раз","🔊 もう一度"],
    q_ex:["🧩 Жишээ","🧩 Examples","🧩 Примеры","🧩 例文"],
    q_add:["＋ Үгэндээ нэм","＋ Add to my words","＋ В мои слова","＋ 単語帳に追加"],
    q_stop:["✋ Болъё","✋ Stop","✋ Стоп","✋ やめる"],
    q_hsk:["🔎 Үгийн сан","🔎 Word bank","🔎 Словарь","🔎 単語帳"],
    q_tr:["✍ Орчуулж бичье","✍ Translate to Chinese","✍ Переведи на китайский","✍ 中国語に訳そう"],
    trAsk:["Хятадаар бич ({i}/{n}):\n«{m}»","Write it in Chinese ({i}/{n}):\n“{m}”","Напиши по-китайски ({i}/{n}):\n«{m}»","中国語で書いて（{i}/{n}）：\n「{m}」"],
    trPerfect:["Төгс! 👏","Perfect! 👏","Идеально! 👏","完璧！👏"],
    trClose:["Бараг зөв! Жаахан зөрүүтэй байна. Зөв нь:","Almost! Small differences. Correct:","Почти! Небольшие различия. Правильно:","惜しい！正しくは："],
    trNo:["Одоохондоо биш. Зөв хариу:","Not yet. The answer:","Пока нет. Ответ:","まだです。答え："],
    trNeedZh:["Хятад иероглифээр бичээрэй (пиньинь биш).","Please type Chinese characters (not pinyin).","Пиши иероглифами, не пиньинем.","漢字で入力してね（ピンインではなく）。"],
    trHint:["💡 Сануулга","💡 Hint","💡 Подсказка","💡 ヒント"],
    trSkip:["⏭ Алгасах","⏭ Skip","⏭ Пропустить","⏭ スキップ"],
    trNone:["Одоохондоо тохирох өгүүлбэр олдсонгүй.","No suitable sentences yet.","Подходящих предложений пока нет.","適切な文がまだありません。"],
    trEnd:["Дасгал дууслаа: {a}/{b}. {c}","Practice done: {a}/{b}. {c}","Практика окончена: {a}/{b}. {c}","練習終了：{a}/{b}。{c}"],
    q_gram:["📖 Дүрэм","📖 Grammar","📖 Грамматика","📖 文法"],
    q_cards:["🗂 Карт давтах","🗂 Review cards","🗂 Повторить","🗂 復習カード"],
    q_again:["🔁 Өөр яриа","🔁 Another dialogue","🔁 Другой диалог","🔁 別の会話"],
    q_menu:["🏠 Цэс","🏠 Menu","🏠 Меню","🏠 メニュー"],
    wod:["📚 Өнөөдрийн үг: {w} ({p}) — {m}. Дарж ярилцаж сур!","📚 Word of the day: {w} ({p}) — {m}. Tap to learn!","📚 Слово дня: {w} ({p}) — {m}. Нажми, чтобы выучить!","📚 今日の単語：{w}（{p}）— {m}。タップして学ぼう！"],
    teachIntro:[["Өнөөдөр {w} гэдэг үгийг сурцгаая!","Нэг сайхан үг заая — {w}!","{w} гэдэг үгийг мэдэх үү? Хамт үзье!"],["Let's learn {w} today!","Here's a nice one — {w}!","Do you know {w}? Let's look at it together!"],"Давай выучим {w}!","今日は「{w}」を覚えましょう！"],
    tone:["Өнгө","Tones","Тоны","声調"],
    noWord:["Энэ түвшний шинэ үг дууссан байна 👏 Үгийн сангаас өөр түвшин сонгоорой.","You've covered all new words at this level 👏 Try another level in the word bank.","Новые слова этого уровня закончились 👏 Попробуй другой уровень.","このレベルの新しい単語は終わりました 👏 別のレベルも試してね。"],
    noEx:["Энэ үгэнд жишээ алга. Дараагийн үгийг үзье!","No example for this word. Let's try the next one!","Для этого слова нет примера. Давай следующее!","この単語には例文がありません。次へ！"],
    noLast:["Эхлээд нэг үг заалгаарай 😊","Ask me to teach a word first 😊","Сначала попроси новое слово 😊","まず単語を教えてもらってね 😊"],
    needLogin:["Үгээ хадгалахын тулд эхлээд нэвтэрнэ үү.","Please sign in first so I can save words for you.","Войди, чтобы я сохранил слова.","保存するにはログインしてね。"],
    added:["{w}-г үгийн санд чинь нэмлээ! 好！Дараа давтана.","{w} is in your words now! 好! We'll review it later.","{w} добавлено в твои слова! 好!","「{w}」を単語帳に追加しました！好！"],
    dup:["Энэ үг чамд аль хэдийн байна. 很好！","You already have this word. 很好!","Это слово уже у тебя. 很好!","この単語はもうあります。很好！"],
    addFail:["Орчуулга алга тул нэмж чадсангүй.","I couldn't add it — no translation available.","Не получилось добавить — нет перевода.","訳がないため追加できませんでした。"],
    quizAsk:["「{w}」 ({p}) юу гэсэн үг вэ?","What does 「{w}」 ({p}) mean?","Что значит 「{w}」 ({p})?","「{w}」（{p}）の意味は？"],
    quizOk:[["对！很好！","正确！太棒了！","Яг зөв! 👏"],["对! 很好!","Correct! 太棒了! 👏","Exactly right! 👏"],"对! Правильно! 👏","正解！很好！👏"],
    quizNo:["没关系！Зөв хариулт: {a}. Дараа нь санаарай.","没关系! The answer is {a}. You'll remember next time.","没关系! Правильно: {a}. В следующий раз запомнишь.","没关系！答えは {a}。次は覚えよう。"],
    quizEnd:["Шалгалт дууслаа: {a}/{b}. {c}","Quiz done: {a}/{b}. {c}","Тест окончен: {a}/{b}. {c}","クイズ終了：{a}/{b}。{c}"],
    quizNone:["Шалгах үг алга. Эхлээд шинэ үг сурцгаая!","Nothing to quiz yet. Let's learn a new word first!","Пока нечего проверять. Сначала выучим слово!","まだ出題できません。まず新しい単語を！"],
    c_hi:["太棒了！Гайхалтай 🎉","太棒了! Fantastic 🎉","太棒了! Отлично 🎉","太棒了！素晴らしい 🎉"],
    c_mid:["不错！Муугүй, давтаад үзээрэй.","不错! Not bad — review once more.","不错! Неплохо, повтори ещё.","不错！もう一度復習しよう。"],
    c_lo:["加油！Бүү санаа зов, дахин давтъя.","加油! No worries, we'll practise again.","加油! Не переживай, повторим.","加油！また練習しよう。"],
    roleStart:["「{t}」 сэдвээр яриа хийцгээе. Би эхэлье, чи хариулаарай!","Let's practise: 「{t}」. I'll start, you answer!","Практикуем: 「{t}」. Я начну, ты отвечай!","「{t}」の会話をしましょう。私から始めます！"],
    roleYou:["Чиний ээлж — зөв хариуг сонго, эсвэл хятадаар бич:","Your turn — pick the right reply or type it in Chinese:","Твоя очередь — выбери ответ или напиши по-китайски:","あなたの番です。答えを選ぶか、中国語で入力："],
    roleOk:[["对！","很好！","完美！"],["对!","很好!","Perfect!"],"对! Отлично!","いいね！对！"],
    roleHint:["Зөв хариулт: {z}  ({m})","Better reply: {z}  ({m})","Лучше было так: {z}  ({m})","正しい答え：{z}（{m}）"],
    roleEnd:["太好了！Яриа дууслаа. {a}/{b} зөв хариуллаа. {c}","太好了! Dialogue finished. {a}/{b} correct. {c}","太好了! Диалог окончен. Верно {a}/{b}. {c}","太好了！会話終了。{a}/{b} 正解。{c}"],
    roleNone:["Тохирох яриа олдсонгүй.","No dialogue found.","Подходящего диалога нет.","会話が見つかりません。"],
    advHead:["Чиний явцыг харлаа:","Here's what I see in your progress:","Вот что я вижу в твоём прогрессе:","進捗を見ました："],
    advDue:["🔁 {n} үг давтах цаг болсон — эхлээд тэрийг хийе.","🔁 {n} words are due — start with those.","🔁 Пора повторить {n} слов — начни с них.","🔁 復習が{n}語あります。まずそこから。"],
    advNoDeck:["📚 Үгийн сан чинь хоосон. Өдөрт 5 шинэ үг нэмж эхэл.","📚 Your word list is empty. Start with 5 new words a day.","📚 Список слов пуст. Начни с 5 новых слов в день.","📚 単語帳が空です。1日5語から始めよう。"],
    advPace:["🎯 HSK {l}-д {t} үг үлдсэн, шалгалтад {d} хоног. Өдөрт ~{n} шинэ үг сурвал амжина.","🎯 HSK {l}: {t} words left, {d} days to the exam. About {n} new words a day will do it.","🎯 HSK {l}: осталось {t} слов, до экзамена {d} дн. ~{n} новых слов в день.","🎯 HSK{l}：残り{t}語、試験まで{d}日。1日約{n}語でOK。"],
    advStreak:["🔥 {n} өдөр дараалан суралцлаа — хадгалаарай!","🔥 {n} days in a row — keep it up!","🔥 {n} дней подряд — так держать!","🔥 {n}日連続！この調子で。"],
    advTasks:["✅ Өнөөдрийн {n} даалгавар үлдсэн байна.","✅ {n} tasks left for today.","✅ На сегодня осталось заданий: {n}.","✅ 今日のタスクが{n}件残っています。"],
    advListen:["🎧 Өдөр бүр 10 минут хятад аудио сонс — чих дасна.","🎧 Listen to Chinese 10 minutes a day — your ear adapts.","🎧 Слушай китайский по 10 минут в день.","🎧 毎日10分、中国語を聞こう。"],
    advGuest:["Зочин тул ерөнхий зөвлөгөө өгье:","You're a guest, so here's general advice:","Ты гость, поэтому общий совет:","ゲストなので一般的なアドバイス："],
    lookupHead:["«{q}»-г задлав:","Breaking down «{q}»:","Разбор «{q}»:","「{q}」を分解："],
    lookupNote:["Өгүүлбэрийг бүхлээр нь орчуулж чадахгүй, харин HSK үг бүрийг тайлбарлав.","I can't translate whole sentences, but I explained each HSK word.","Целое предложение я не перевожу, но разобрал каждое слово HSK.","文全体は訳せませんが、HSKの単語ごとに説明しました。"],
    lookupNone:["HSK жагсаалтаас танигдсан үг алга.","No HSK words recognised.","Слов HSK не найдено.","HSKの単語が見つかりません。"],
    searchHead:["«{q}» -р олсон үгс:","Words matching «{q}»:","Найдено по «{q}»:","「{q}」の検索結果："],
    searchNone:["«{q}» гэсэн үг олдсонгүй. Өөр бичлэгээр оролдоорой.","Nothing found for «{q}». Try another spelling.","По «{q}» ничего. Попробуй иначе.","「{q}」は見つかりません。別の書き方で。"],
    unknown:[["Ойлгосонгүй 😅 Хятад үг бичвэл тайлбарлая, эсвэл доорх товчийг дар.","Хм… Хятад үг, пиньинь эсвэл монгол утгаар нь хайж болно. Эсвэл товчоо сонго."],["I didn't get that 😅 Type a Chinese word and I'll explain it, or tap a button.","Hmm… try a Chinese word, pinyin or a meaning. Or pick a button."],"Не понял 😅 Напиши китайское слово — объясню, или нажми кнопку.","わかりませんでした 😅 中国語の単語を書くか、ボタンを押してね。"],
    inQuiz:["Хариултаа доорх товчоор сонго, эсвэл «Болъё» гэж бич.","Pick your answer below, or type “stop”.","Выбери ответ ниже или напиши «стоп».","下から選ぶか「やめる」と入力。"],
    st_hi:[["你好！Сайн уу, {n}!","Сайн сайхан уу! 你好！"],["你好! Hi, {n}!","Hello! 你好!"],"你好! Привет!","你好！こんにちは！"],
    st_thanks:[["不客气！Зүгээр дээ 😊","Зүгээр, {n}! Үргэлжлүүлье!"],["不客气! You're welcome 😊","Anytime, {n}! Shall we continue?"],"不客气! Пожалуйста 😊","不客气！どういたしまして 😊"],
    st_how:[["我很好！Би сайн, баярлалаа. Чи яаж байна?","Би бүр сайн! Чамтай хамт сурах дуртай."],["我很好! I'm great, thanks. And you?","Doing great! I love learning with you."],"我很好! Отлично, а ты как?","我很好！元気です。あなたは？"],
    st_who:["Би Ханзи багш — таны хятад хэлний туслах. Үг заана, ярилцана, шалгана, зөвлөгөө өгнө.","I'm Teacher Hanzi — your Chinese helper. I teach words, hold dialogues, quiz you and give advice.","Я учитель Ханзи — помощник по китайскому: слова, диалоги, тесты и советы.","ハンジ先生です。単語、会話、クイズ、アドバイスをします。"],
    st_bye:["再见！Дараа уулзъя 👋","再见! See you soon 👋","再见! До встречи 👋","再见！またね 👋"],
    stopped:["За, болъё. Хэрэгтэй үедээ дуудаарай!","OK, let's stop. Call me whenever you need!","Хорошо, остановимся. Зови, когда нужно!","わかりました。いつでも呼んでね！"],
    gramGo:["Дүрмийн хэсэгт үзье:","Let's look at it in Grammar:","Посмотрим в разделе грамматики:","文法セクションで見よう："]
  };
  setTimeout(function(){try{hzRender()}catch(e){}},0);
  function HT(k,v){
    var a=HZD&&HZD[k];if(!a)return k;
    var s=a[LI[lang]];if(s==null||s==='')s=a[1];
    if(Array.isArray(s))s=s[Math.floor(Math.random()*s.length)];
    if(v)s=s.replace(/\{(\w+)\}/g,function(m,n){return v[n]!=null?v[n]:m});
    return s;
  }
  var HZC={q:Promise.resolve(),last:null,seen:[],mode:null,quiz:null,role:null,rseen:[],voice:true,wod:null};
  try{HZC.voice=localStorage.getItem('hsk-hzvoice')!=='0'}catch(e){}
  function hzLv(){return hasProfile()?(lvOf()||1):1}
  function hzShuf(a){return a.slice().sort(function(){return Math.random()-.5})}
  function hzUnseen(){
    var lv=hzLv(),have=haveSet(),out=[];
    (HR()[lv]||'').split(',').forEach(function(it){var h=it.split('|')[0];if(h&&!have[h]&&hM(h))out.push(h)});
    return out;
  }
  function hzPick(){
    var pool=hzUnseen().filter(function(h){return HZC.seen.indexOf(h)<0});
    if(!pool.length&&HZC.seen.length){HZC.seen=[];pool=hzUnseen()}
    if(!pool.length)return null;
    var s=hzShuf(pool).slice(0,40);
    for(var i=0;i<s.length;i++)if(exFor(s[i]).length)return s[i];
    return s[0];
  }
  function hzWod(){
    try{
      var key=TODAY+'|'+hzLv()+'|'+Object.keys(S.words||{}).length;
      if(HZC.wod&&HZC.wod.k===key)return HZC.wod.h;
      var pool=hzUnseen();if(!pool.length)return null;
      var n=0;for(var i=0;i<TODAY.length;i++)n=(n*31+TODAY.charCodeAt(i))>>>0;
      HZC.wod={k:key,h:pool[n%pool.length]};return HZC.wod.h;
    }catch(e){return null}
  }
  function hzTones(p){
    var M={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4},out=[];
    String(p||'').split(/\s+/).forEach(function(s){for(var i=0;i<s.length;i++)if(M[s[i]]){out.push(M[s[i]]);return}out.push('·')});
    return out.join(' ');
  }
  function hzCard(h){
    var hit=hskLookup(h)||{},p=hP(h,hit.p),tn=hzTones(p);
    return '<div class="hzw"><div><span class="h" lang="zh">'+esc(h)+'</span>'+(hit.l?' <span class="badge">HSK '+hit.l+'</span>':'')+'</div><div class="p">'+esc(p)+(tn?' <small>'+esc(HT('tone'))+': '+esc(tn)+'</small>':'')+'</div><div class="m">'+esc(hM(h)||'—')+'</div></div>';
  }
  function hzSayBtn(z){return '<button class="btn small ghost" type="button" data-speak="'+esc(z)+'" aria-label="Audio">🔊</button>'}
  function hzScroll(){var L=$('hzcLog');if(L)L.scrollTop=L.scrollHeight}
  function hzAppend(cls,html){var d=document.createElement('div');d.className='hzm '+cls;d.innerHTML='<div class="hzb">'+html+'</div>';$('hzcLog').appendChild(d);hzScroll()}
  function hzUser(html){hzAppend('me',html)}
  function hzBot(html,mood,say){
    HZC.q=HZC.q.then(function(){return new Promise(function(res){
      var L=$('hzcLog'),tp=document.createElement('div');tp.className='hzm bot typing';tp.innerHTML='<div class="hzb"><i></i><i></i><i></i></div>';L.appendChild(tp);hzScroll();
      if(window.Hanzi)Hanzi.mood($('hzcAv'),'think');
      var n=String(html).replace(/<[^>]+>/g,'').length,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function(){
        tp.remove();hzAppend('bot',html);
        if(window.Hanzi)Hanzi.mood($('hzcAv'),mood||'hi',true);
        if(say&&HZC.voice&&window.speechSynthesis){try{speak(say)}catch(e){}}
        res();
      },rm?120:Math.min(1000,300+n*8));
    })});
    return HZC.q;
  }
  function hzChips(list){
    HZC.q=HZC.q.then(function(){
      $('hzcQ').innerHTML=list.map(function(c){return '<button type="button" class="chip" data-hza="'+c.a+'"'+(c.d!=null?' data-hzd="'+esc(String(c.d))+'"':'')+'>'+esc(c.t)+'</button>'}).join('');
    });
  }
  function hzMain(){return [{t:HT('q_teach'),a:'teach'},{t:HT('q_role'),a:'role'},{t:HT('q_quiz'),a:'quiz'},{t:HT('q_tr'),a:'tr'},{t:HT('q_advice'),a:'advice'},{t:HT('q_hsk'),a:'go',d:'hsk'},{t:HT('q_gram'),a:'go',d:'gram'}]}
  function hzComment(a,b){var r=b?a/b:0;return HT(r>=.8?'c_hi':r>=.5?'c_mid':'c_lo')}
  function hzGo(tab){
    hzClose();
    if(!hasProfile()&&GUEST_TABS.indexOf(tab)<0){if(isGuest())openAuth(true);return}
    showTab(tab);
  }
  function hzOpen(){
    var m=$('hzChat');if(!m||!m.hidden)return;
    m.hidden=false;document.body.classList.add('hzopen');
    $('hzcTtl').textContent=T('hzName');$('hzcSub').textContent=HT('sub');$('hzcIn').placeholder=HT('ph');
    $('hzcVoice').textContent=HZC.voice?'🔊':'🔇';
    if(window.Hanzi&&!$('hzcAv').firstChild)Hanzi.mount($('hzcAv'),'hi');
    if(!$('hzcLog').children.length){
      var p=S.profile||{},nick=hasProfile()?(p.nick||''):'',h=new Date().getHours(),g=h<5?'hzNight':h<11?'hzMorn':h<17?'hzDay':h<22?'hzEve':'hzNight';
      hzBot(nick?T(g,{n:esc(nick)}):HT('hiGuest'),'hi');
      var due=0;try{due=wordsArr().filter(function(w){return w.due&&w.due<=TODAY}).length+srsDue().length}catch(e){}
      var st=0;try{st=streakNow()}catch(e){}
      hzBot(due?HT('greetDue',{n:due}):st>=2?HT('greetStreak',{n:st}):HT('hello2'),due?'think':'cheer');
      hzChips(hzMain());
    }
  }
  function hzClose(){var m=$('hzChat');if(m&&!m.hidden){m.hidden=true;document.body.classList.remove('hzopen');try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}}

  /* ── үг заах ── */
  function hzTeach(h,noIntro){
    if(!DATA.EXD&&window.ensureData){
      hzBot('Жишээ өгүүлбэр ачаалж байна…','think');
      window.ensureData('EXD').then(function(){hzTeach(h,noIntro)}).catch(function(){hzBot('Жишээ өгүүлбэрийг ачаалж чадсангүй. Дахин оролдоорой.','oops')});
      return;
    }
    h=h||hzPick();
    if(!h){hzBot(HT('noWord'),'think');hzChips(hzMain());return}
    HZC.last=h;if(HZC.seen.indexOf(h)<0)HZC.seen.push(h);
    var ex=exFor(h)[0];
    if(!noIntro)hzBot(HT('teachIntro',{w:h}),'cheer');
    hzBot(hzCard(h)+(ex?'<div class="exz"><span lang="zh">'+esc(ex.z)+'</span> '+hzSayBtn(ex.z)+'</div>'+(ex.m?'<div class="m">'+esc(ex.m)+'</div>':''):''),'hi',h);
    hzChips([{t:HT('q_listen'),a:'listen'},{t:HT('q_ex'),a:'ex'},{t:HT('q_add'),a:'add'},{t:HT('q_more'),a:'teach'},{t:HT('q_quiz'),a:'quiz'}]);
  }
  function hzExamples(){
    if(!DATA.EXD&&window.ensureData){
      hzBot('Жишээ өгүүлбэр ачаалж байна…','think');
      window.ensureData('EXD').then(hzExamples).catch(function(){hzBot('Жишээ өгүүлбэрийг ачаалж чадсангүй. Дахин оролдоорой.','oops')});
      return;
    }
    var h=HZC.last;if(!h){hzBot(HT('noLast'),'think');hzChips(hzMain());return}
    var r=exFor(h).slice(0,3);
    if(!r.length)hzBot(HT('noEx'),'think');
    else hzBot(r.map(function(e){return '<div class="exz"><span lang="zh">'+esc(e.z)+'</span> '+hzSayBtn(e.z)+'</div>'+(e.m?'<div class="m">'+esc(e.m)+'</div>':'')}).join('<hr class="hzhr">'),'hi',r[0].z);
    hzChips([{t:HT('q_listen'),a:'listen'},{t:HT('q_add'),a:'add'},{t:HT('q_more'),a:'teach'},{t:HT('q_quiz'),a:'quiz'}]);
  }
  function hzAdd(){
    var h=HZC.last;
    if(!h){hzBot(HT('noLast'),'think');hzChips(hzMain());return}
    if(!hasProfile()){if(isGuest())openAuth(true);hzBot(HT('needLogin'),'think');hzChips(hzMain());return}
    if(haveSet()[h])hzBot(HT('dup'),'cheer');
    else if(mediaAdd(h)){syncSummary(TODAY);renderAll();hzBot(HT('added',{w:h}),'cheer')}
    else hzBot(HT('addFail'),'oops');
    hzChips([{t:HT('q_more'),a:'teach'},{t:HT('q_quiz'),a:'quiz'},{t:HT('q_menu'),a:'menu'}]);
  }

  /* ── шалгалт ── */
  function hzQuizStart(){
    hskLookup('');
    var all=Object.keys(HSKD||{}),src=wordsArr().map(function(w){return w.h}).filter(function(h){return hM(h)});
    if(src.length<4)src=src.concat(HZC.seen).concat(hzShuf(hzUnseen()).slice(0,8));
    src=hzShuf(src.filter(function(h,i){return src.indexOf(h)===i})).slice(0,5);
    if(src.length<2){hzBot(HT('quizNone'),'think');hzChips(hzMain());return}
    var qs=src.map(function(h){
      var ans=hM(h),opts=[ans],guard=0;
      while(opts.length<4&&guard++<80){var x=all[Math.floor(Math.random()*all.length)],m=hM(x);if(m&&opts.indexOf(m)<0)opts.push(m)}
      opts=hzShuf(opts);return {h:h,p:hP(h,(hskLookup(h)||{}).p),ans:ans,opts:opts};
    });
    HZC.mode='quiz';HZC.quiz={qs:qs,i:0,ok:0};hzQuizAsk();
  }
  function hzQuizAsk(){
    var Q=HZC.quiz,q=Q.qs[Q.i];
    hzBot(HT('quizAsk',{w:q.h,p:q.p}),'think',q.h);
    hzChips(q.opts.map(function(o,i){return {t:o,a:'qa',d:i}}).concat([{t:HT('q_stop'),a:'stop'}]));
  }
  function hzQuizAnswer(i){
    var Q=HZC.quiz;if(!Q)return;var q=Q.qs[Q.i],ok=q.opts[i]===q.ans;
    hzUser(esc(q.opts[i]));
    if(ok){Q.ok++;hzBot(HT('quizOk'),'cheer')}else hzBot(HT('quizNo',{a:q.ans}),'oops');
    Q.i++;
    if(Q.i<Q.qs.length)hzQuizAsk();
    else{hzBot(HT('quizEnd',{a:Q.ok,b:Q.qs.length,c:hzComment(Q.ok,Q.qs.length)}),Q.ok>=Q.qs.length/2?'cheer':'hi');HZC.mode=null;HZC.quiz=null;hzChips([{t:HT('q_quiz'),a:'quiz'},{t:HT('q_teach'),a:'teach'},{t:HT('q_advice'),a:'advice'},{t:HT('q_menu'),a:'menu'}])}
  }

  /* ── яриа (дүр тоглох): сценарийн дагуу багш нэг дүр, хэрэглэгч нөгөө дүр ── */
  function hzSim(a,b){
    var x=String(a).replace(/[^\u4e00-\u9fff]/g,''),y=String(b).replace(/[^\u4e00-\u9fff]/g,'');
    if(!x||!y)return 0;var hit=0;for(var i=0;i<x.length;i++)if(y.indexOf(x[i])>-1)hit++;
    return hit/Math.max(x.length,y.length);
  }
  function hzLcs(a,b){
    var x=String(a).replace(/[^\u4e00-\u9fff]/g,''),y=String(b).replace(/[^\u4e00-\u9fff]/g,'');
    if(!x||!y)return 0;var m=[],i,j;for(i=0;i<=x.length;i++){m[i]=[];for(j=0;j<=y.length;j++)m[i][j]=0}
    for(i=1;i<=x.length;i++)for(j=1;j<=y.length;j++)m[i][j]=x[i-1]===y[j-1]?m[i-1][j-1]+1:Math.max(m[i-1][j],m[i][j-1]);
    return m[x.length][y.length]/Math.max(x.length,y.length);
  }
  function hzTrStart(){
    if(!DATA.EXD&&window.ensureData){
      hzBot('Жишээ өгүүлбэр ачаалж байна…','think');
      window.ensureData('EXD').then(hzTrStart).catch(function(){hzBot('Жишээ өгүүлбэрийг ачаалж чадсангүй. Дахин оролдоорой.','oops')});
      return;
    }
    var lv=hzLv(),all=Object.keys(HSKD||buildD(HSKRAW)),pool=[],seen={};
    all.sort(function(){return Math.random()-.5});
    for(var i=0;i<all.length&&pool.length<5;i++){
      var h=all[i],hit=hskLookup(h);if(!hit||hit.l>lv)continue;
      var e=exFor(h).filter(function(x){var n=x.z.replace(/[^\u4e00-\u9fff]/g,'').length;return x.m&&n>=3&&n<=14})[0];
      if(e&&!seen[e.z]){seen[e.z]=1;pool.push({z:e.z,m:e.m,h:h})}
    }
    if(!pool.length){hzBot(HT('trNone'),'think');hzChips(hzMain());return}
    HZC.mode='tr';HZC.tr={q:pool,i:0,ok:0};hzTrAsk();
  }
  function hzTrAsk(){
    var R=HZC.tr,q=R.q[R.i];
    hzBot(esc(HT('trAsk',{i:R.i+1,n:R.q.length,m:q.m})).replace(/\n/g,'<br>'),'think');
    hzChips([{t:HT('trHint'),a:'trh'},{t:HT('trSkip'),a:'trs'},{t:HT('q_stop'),a:'stop'}]);
  }
  function hzTrNext(){
    var R=HZC.tr;R.i++;
    if(R.i<R.q.length){hzTrAsk();return}
    hzBot(HT('trEnd',{a:R.ok,b:R.q.length,c:hzComment(R.ok,R.q.length)}),R.ok>=R.q.length/2?'cheer':'hi');
    HZC.mode=null;HZC.tr=null;
    hzChips([{t:HT('q_tr'),a:'tr'},{t:HT('q_teach'),a:'teach'},{t:HT('q_quiz'),a:'quiz'},{t:HT('q_menu'),a:'menu'}]);
  }
  function hzTrAnswer(t){
    var R=HZC.tr,q=R.q[R.i];
    if(!/[\u4e00-\u9fff]/.test(t)){hzUser(esc(t));hzBot(HT('trNeedZh'),'think');return}
    hzUser(esc(t));
    var s=hzLcs(t,q.z),ans='<div class="exz"><span lang="zh">'+esc(q.z)+'</span> '+hzSayBtn(q.z)+'</div>';
    if(s>=.95){R.ok++;hzBot(HT('trPerfect')+ans,'cheer',q.z)}
    else if(s>=.6){R.ok+=.5;hzBot(HT('trClose')+ans,'hi',q.z)}
    else hzBot(HT('trNo')+ans,'oops',q.z);
    hzTrNext();
  }
  function hzRoleStart(){
    var lv=hzLv(),SC=(window.DATA&&DATA.SCN)||[],pool=SC.filter(function(x){return x.l<=lv&&HZC.rseen.indexOf(x)<0});
    if(!pool.length){HZC.rseen=[];pool=SC.filter(function(x){return x.l<=lv})}
    if(!pool.length)pool=SC;
    if(!pool.length){hzBot(HT('roleNone'),'oops');hzChips(hzMain());return}
    var sc=pool[Math.floor(Math.random()*pool.length)];HZC.rseen.push(sc);
    var bot=sc.w[0],me=bot==='A'?'B':'A';
    HZC.mode='role';HZC.role={sc:sc,bot:bot,me:me,i:0,ok:0,n:0,opts:null,lv:lv};
    hzBot(HT('roleStart',{t:esc(sc.t)}),'cheer');hzRoleStep();
  }
  function hzRoleStep(){
    var R=HZC.role,s=R.sc;
    while(R.i<s.z.length&&s.w[R.i]===R.bot){
      var z=s.z[R.i],m=s.m[R.i];
      hzBot('<span lang="zh" class="hzz">'+esc(z)+'</span> '+hzSayBtn(z)+(m?'<div class="m">'+esc(m)+'</div>':''),'hi',z);R.i++;
    }
    if(R.i>=s.z.length){
      hzBot(HT('roleEnd',{a:R.ok,b:R.n,c:hzComment(R.ok,R.n)}),R.ok>=R.n/2?'cheer':'hi');
      HZC.mode=null;HZC.role=null;
      hzChips([{t:HT('q_again'),a:'role'},{t:HT('q_teach'),a:'teach'},{t:HT('q_advice'),a:'advice'},{t:HT('q_menu'),a:'menu'}]);return;
    }
    var SC=(window.DATA&&DATA.SCN)||[],pool=[];
    SC.forEach(function(x){if(x===s)return;x.w.forEach(function(w,j){if(w===R.me&&x.z[j]!==s.z[R.i]&&pool.indexOf(j)<0)pool.push({z:x.z[j],m:x.m[j]})})});
    var d=hzShuf(pool).slice(0,2),opts=hzShuf([{z:s.z[R.i],m:s.m[R.i],ok:1}].concat(d));
    R.opts=opts;
    hzBot(HT('roleYou'),'think');
    hzChips(opts.map(function(o,i){return {t:o.z+(R.lv<=2&&o.m?' — '+o.m:''),a:'ra',d:i}}).concat([{t:HT('q_stop'),a:'stop'}]));
  }
  function hzRoleAnswer(ok,said){
    var R=HZC.role;if(!R)return;var s=R.sc;
    hzUser('<span lang="zh">'+esc(said)+'</span>');
    R.n++;
    if(ok){R.ok++;hzBot(HT('roleOk'),'cheer')}
    else hzBot(HT('roleHint',{z:esc(s.z[R.i]),m:esc(s.m[R.i]||'')}),'oops',s.z[R.i]);
    R.i++;hzRoleStep();
  }

  /* ── зөвлөгөө ── */
  function hzAdvice(){
    var out=[],act=[];
    if(!hasProfile()){
      hzBot(HT('advGuest'),'hi');
      hzBot(T('hzTip'+Math.floor(Math.random()*4))+'<br>'+HT('advListen'),'think');
      hzChips([{t:HT('q_hsk'),a:'go',d:'hsk'},{t:HT('q_teach'),a:'teach'},{t:HT('q_menu'),a:'menu'}]);return;
    }
    var p=S.profile||{},due=0,tasks=0,st=0;
    try{due=wordsArr().filter(function(w){return w.due&&w.due<=TODAY}).length+srsDue().length}catch(e){}
    try{var ck=checksToday();tasks=tasksFor().filter(function(t){return !ck[t.id]}).length}catch(e){}
    try{st=streakNow()}catch(e){}
    var n=wordsArr().length;
    if(due){out.push(HT('advDue',{n:due}));act.push({t:HT('q_cards'),a:'go',d:'cards'})}
    if(!n){out.push(HT('advNoDeck'));act.push({t:HT('q_teach'),a:'teach'})}
    else{
      var lv=lvOf(),total=NW(lv),got=wordsArr().filter(function(w){return w.l===lv}).length,left=p.exam?Math.round((parseIso(p.exam)-today)/864e5):-1;
      if(left>0&&total>got)out.push(HT('advPace',{l:lv,t:total-got,d:left,n:Math.max(1,Math.ceil((total-got)/left))}));
    }
    if(st>=2)out.push(HT('advStreak',{n:st}));
    if(tasks)out.push(HT('advTasks',{n:tasks}));
    if(out.length<3)out.push(HT('advListen'));
    hzBot(HT('advHead')+'<br>'+out.slice(0,4).join('<br>'),'think');
    act.push({t:HT('q_teach'),a:'teach'},{t:HT('q_quiz'),a:'quiz'},{t:HT('q_menu'),a:'menu'});
    hzChips(act.filter(function(c,i){return act.findIndex(function(d){return d.a===c.a&&d.d===c.d})===i}));
  }

  /* ── хятад өгүүлбэр задлах / үг хайх ── */
  function hzLookup(txt){
    var seen={},rows=[];
    segZh(txt).forEach(function(x){if(!x.h||seen[x.h])return;seen[x.h]=1;rows.push(x.h)});
    if(!rows.length){hzBot(HT('lookupNone'),'think');hzChips(hzMain());return}
    hzBot(HT('lookupHead',{q:esc(txt)})+rows.slice(0,10).map(function(h){var hit=hskLookup(h)||{};return '<div class="hzrow"><button type="button" class="hzlnk" data-hza="word" data-hzd="'+esc(h)+'"><span lang="zh" class="h">'+esc(h)+'</span> <span class="p">'+esc(hP(h,hit.p))+'</span> <span class="m">'+esc(hM(h)||'')+'</span></button></div>'}).join('')+'<div class="hint">'+HT('lookupNote')+'</div>','think',txt);
    hzChips(hzMain());
  }
  function hzSearch(q){
    var res=[];
    LEVELS.forEach(function(lv){(HR()[lv]||'').split(',').forEach(function(it){var a=it.split('|'),h=a[0];if(!h)return;var p=hP(h,a[1]),m=hM(h);if(mq(h+' '+p+' '+m+' '+hMn(h),q))res.push(h)})});
    BKW.forEach(function(w){if(mq(w[0]+' '+w[1]+' '+w[3]+' '+w[4],q)&&res.indexOf(w[0])<0)res.push(w[0])});
    if(!res.length){hzBot(HT('searchNone',{q:esc(q)}),'oops');hzChips(hzMain());return}
    res.sort(function(a,b){return a.length-b.length});
    if(res.length===1||nz(hP(res[0],(hskLookup(res[0])||{}).p)).replace(/\s+/g,'')===nz(q).replace(/\s+/g,'')){hzTeach(res[0],true);return}
    hzBot(HT('searchHead',{q:esc(q)})+res.slice(0,6).map(function(h){var hit=hskLookup(h)||{};return '<div class="hzrow"><button type="button" class="hzlnk" data-hza="word" data-hzd="'+esc(h)+'"><span lang="zh" class="h">'+esc(h)+'</span> <span class="p">'+esc(hP(h,hit.p))+'</span> <span class="m">'+esc(hM(h)||'')+'</span></button></div>'}).join(''),'think');
    hzChips(hzMain());
  }

  /* ── чөлөөт бичвэр ── */
  var HZR={
    teach:/шинэ үг|үг заа|үг зааж|teach|new word|learn.*word|слово|новое слово|単語|sine ug|ug zaa/,
    role:/яриа|ярилц|ярья|chat|conversation|dialog|role|разговор|диалог|会話|yaria|yarilts/,
    quiz:/шалга|тест|quiz|test|проверь|викторин|クイズ|テスト|shalga/,
    advice:/зөвлөг|advice|\btips?\b|совет|アドバイス|zovlog|яаж сур|how to study|как учить|勉強/,
    gram:/дүрэм|grammar|грамматик|文法|durem/,
    ex:/жишээ|example|пример|例文|jishee/,
    again:/дахин сон|дахиад сон|repeat|again|повтор|もう一度|dahin son/,
    add:/нэм|\badd\b|save|добав|追加|hadgal/,
    next:/дараагийн|\bnext\b|следующ|次の|daraagiin/,
    stop:/болъё|болих|\bstop\b|хангалттай|стоп|やめ|boliy|bolyo/,
    hi:/^(сайн уу|сайн байна уу|sain uu|sn uu|hello|hi|hey|你好|привет|здравствуй|こんにちは)/,
    thanks:/баярлал|bayarlalaa|bayrlalaa|thank|谢谢|спасибо|ありがとう/,
    how:/чи яаж|та сайн|how are you|你好吗|как дела|元気/,
    who:/чи хэн|хэн бэ|who are you|кто ты|あなたは誰/,
    bye:/баяртай|\bbye\b|再见|пока|さようなら|bayartai/
  };
  function hzText(raw){
    var t=String(raw).trim();if(!t)return;
    var lo=t.toLowerCase(),han=/[\u4e00-\u9fff]/.test(t);
    if(HZC.mode==='role'&&HZC.role&&!HZR.stop.test(lo)){
      var R=HZC.role,want=R.sc.z[R.i];
      if(han){hzRoleAnswer(hzSim(t,want)>=.6,t);return}
      hzUser(esc(t));hzBot(HT('roleYou'),'think');return;
    }
    if(HZC.mode==='tr'&&HZC.tr&&!HZR.stop.test(lo)){hzTrAnswer(t);return}
    if(HZC.mode==='quiz'&&HZC.quiz&&!HZR.stop.test(lo)){
      var q=HZC.quiz.qs[HZC.quiz.i],idx=q.opts.findIndex(function(o){return nz(o)===nz(t)||(nz(t).length>2&&nz(o).indexOf(nz(t))>-1)});
      if(idx>-1){hzQuizAnswer(idx);return}
      hzUser(esc(t));hzBot(HT('inQuiz'),'think');return;
    }
    hzUser(esc(t));
    if(HZR.stop.test(lo)){hzAct('stop');return}
    if(han){hzLookup(t);return}
    if(HZR.teach.test(lo)||HZR.next.test(lo)){hzTeach();return}
    if(HZR.role.test(lo)){hzRoleStart();return}
    if(HZR.quiz.test(lo)){hzQuizStart();return}
    if(/орчуул|translat|перев|訳/.test(lo)){hzTrStart();return}
    if(HZR.advice.test(lo)){hzAdvice();return}
    if(HZR.gram.test(lo)){hzBot(HT('gramGo'),'hi');hzChips([{t:HT('q_gram'),a:'go',d:'gram'},{t:HT('q_menu'),a:'menu'}]);return}
    if(HZC.last&&HZR.ex.test(lo)){hzExamples();return}
    if(HZC.last&&HZR.again.test(lo)){hzAct('listen');return}
    if(HZC.last&&HZR.add.test(lo)){hzAdd();return}
    var nick=(hasProfile()&&S.profile.nick)||'';
    if(HZR.hi.test(lo)){hzBot(HT('st_hi',{n:esc(nick)}),'cheer');hzChips(hzMain());return}
    if(HZR.thanks.test(lo)){hzBot(HT('st_thanks',{n:esc(nick)}),'cheer');hzChips(hzMain());return}
    if(HZR.how.test(lo)){hzBot(HT('st_how'),'cheer');hzChips(hzMain());return}
    if(HZR.who.test(lo)){hzBot(HT('st_who'),'hi');hzChips(hzMain());return}
    if(HZR.bye.test(lo)){hzBot(HT('st_bye'),'hi');hzChips(hzMain());return}
    if(t.length>=2){hzSearch(t);return}
    hzBot(HT('unknown'),'think');hzChips(hzMain());
  }
  function hzAct(a,d,label){
    switch(a){
      case 'menu':HZC.mode=null;hzBot(HT('hello2'),'hi');hzChips(hzMain());break;
      case 'teach':HZC.mode=null;hzTeach();break;
      case 'word':hzTeach(d,true);break;
      case 'listen':if(HZC.last){try{speak(HZC.last)}catch(e){}hzChips([{t:HT('q_ex'),a:'ex'},{t:HT('q_add'),a:'add'},{t:HT('q_more'),a:'teach'},{t:HT('q_quiz'),a:'quiz'}])}else{hzBot(HT('noLast'),'think');hzChips(hzMain())}break;
      case 'ex':hzExamples();break;
      case 'add':hzAdd();break;
      case 'quiz':hzQuizStart();break;
      case 'qa':hzQuizAnswer(+d);break;
      case 'role':hzRoleStart();break;
      case 'tr':hzTrStart();break;
      case 'trh':if(HZC.tr){var qh=HZC.tr.q[HZC.tr.i],cz=Array.from(qh.z.replace(/[^\u4e00-\u9fff]/g,''));hzBot('💡 '+esc(cz.slice(0,Math.ceil(cz.length/3)).join(''))+'…  <small>('+esc(qh.h)+')</small>','think');hzChips([{t:HT('trSkip'),a:'trs'},{t:HT('q_stop'),a:'stop'}])}break;
      case 'trs':if(HZC.tr){var qs=HZC.tr.q[HZC.tr.i];hzBot(HT('trNo')+'<div class="exz"><span lang="zh">'+esc(qs.z)+'</span></div>','hi',qs.z);hzTrNext()}break;
      case 'ra':var R=HZC.role;if(R&&R.opts&&R.opts[+d])hzRoleAnswer(!!R.opts[+d].ok,R.opts[+d].z);break;
      case 'advice':hzAdvice();break;
      case 'go':hzGo(d);break;
      case 'stop':HZC.mode=null;HZC.quiz=null;HZC.role=null;HZC.tr=null;hzBot(HT('stopped'),'hi');hzChips(hzMain());break;
    }
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.hzav2');
    if(b){var host=b.parentNode;if(host.dataset.hz==='today'||host.dataset.hz==='auth'||host.dataset.hz==='onb'){hzOpen();Hanzi.mood(b,'cheer',true)}else Hanzi.mood(b,'cheer',true);return}
    if(e.target.closest('[data-hzopen]')){hzOpen();return}
    if(e.target.closest('[data-hzcclose]')){hzClose();return}
    if(e.target.closest('#hzcVoice')){HZC.voice=!HZC.voice;try{localStorage.setItem('hsk-hzvoice',HZC.voice?'1':'0')}catch(x){}$('hzcVoice').textContent=HZC.voice?'🔊':'🔇';if(!HZC.voice)try{speechSynthesis.cancel()}catch(x){}return}
    if(e.target.closest('#hzcSend')){var i=$('hzcIn');var v=i.value;i.value='';hzText(v);return}
    var c=e.target.closest('[data-hza]');
    if(c&&c.closest('#hzChat')){
      var a=c.dataset.hza,d=c.dataset.hzd;
      if(a!=='qa'&&a!=='ra'&&a!=='listen'&&a!=='go'&&a!=='trh')hzUser(esc(c.textContent.trim().replace(/^[^\w\u0400-\u04ff\u3000-\u9fff]+\s*/,'')||c.textContent));
      $('hzcQ').innerHTML='';
      hzAct(a,d,c.textContent);
    }
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')hzClose();
    if(e.key==='Enter'&&e.target&&e.target.id==='hzcIn'){e.preventDefault();var v=e.target.value;e.target.value='';hzText(v)}
  });
  function checksToday(){return S.chk[TODAY]||{}}
  function renderTasks(){
    var Tk=tasksFor(),d=checksToday();
    $('tasks').innerHTML=Tk.map(function(t){
      return '<li><label class="task" for="c-'+t.id+'"><input type="checkbox" id="c-'+t.id+'"'+(d[t.id]?' checked':'')+'><span class="t"><b>'+esc(t.t)+'</b><small>'+esc(t.s)+'</small></span><span class="m">'+t.m+' '+T('minUnit')+'</span></label></li>';
    }).join('');
    Tk.forEach(function(t){$('c-'+t.id).addEventListener('change',function(e){
      var day=Object.assign({},checksToday());day[t.id]=e.target.checked;
      nPatch('chk',TODAY,day);
      var mins=0;tasksFor().forEach(function(x){if(day[x.id])mins+=x.m});
      nPatch('act',TODAY,{w:(S.act[TODAY]||{}).w||0,m:mins});pPatch({last:TODAY});
      renderProgress();renderToday();
      if(tasksFor().every(function(x){return day[x.id]})&&e.target.checked){var s=$('seal');s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop')}
    })});
    renderProgress();
  }
  function renderProgress(){
    var Tk=tasksFor(),d=checksToday(),sum=0,tot=0;Tk.forEach(function(t){tot+=t.m;if(d[t.id])sum+=t.m});
    var p=tot?Math.round(sum/tot*100):0;
    $('ringFg').style.strokeDashoffset=163.4*(1-p/100);$('ringTx').textContent=p+'%';
    $('doneTxt').textContent=T('minDone',{a:sum,b:tot});
    $('doneMsg').textContent=T(p===100?'doneAll':(p>0?'doneSome':'doneNone'));
  }
  $('reset').addEventListener('click',function(){nPatch('chk',TODAY,{});nPatch('act',TODAY,{w:(S.act[TODAY]||{}).w||0,m:0});renderTasks();renderToday()});

