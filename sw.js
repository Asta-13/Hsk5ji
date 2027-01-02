/* Game Center cleanup: force a worker install so CORE assets refresh in the existing cache. */
/* HSK app service worker: stale-while-revalidate.
   Кэшээс шууд нээгдэнэ (хурдан), ард нь шинэчлэлийг татна → шинэ хувилбар дараагийн нээлтээр гарна.
   Supabase API дуудлагыг хэзээ ч кэшлэхгүй. Бүх зүйлийг шууд шинэчлэхийг хүсвэл VER-ийг нэмж өгнө.
   Татахдаа браузерын HTTP кэшийг тойрч (no-cache / reload) шалгана: GitHub Pages 10 мин кэшлэдэг тул index.html шинэ, app.js хуучин гэсэн үл тохирол гарахаас сэргийлнэ. */
var VER='hsk-20e34970',CORE=['./','./kanji.html','./js/cn-jp.js','./data/cn-jp.json','./data/cn-jp-words.json','./js/sentences.js','./js/shell-enhancements.js','./css/start.css','./css/river.svg','./css/seoul.svg','./js/course.js','./css/course.css','./data/course-practice.json','./data/hsk-order-v2.json','./js/topsearch.js','./js/draw.js','./js/detail.js','./js/flash.js','./css/flash.css','./js/embed.js','./js/account.js','./js/sync.js','./group.html','./js/group.js','./profile.html','./js/profile.js','./media.html','./js/media.js','./js/voice.js','./css/voice.css','./today.html','./mywords.html','./js/today.js','./js/mywords.js','./grammar.html','./dict.html','./book.html','./js/ui.js','./js/grammar.js','./js/dict.js','./js/book.js','./data/grammar-pinyin.json','./data/books/library.json','./data/cedict-mn.json','./review.html','./search.html','./menu.html','./js/words.js','./js/review.js','./js/search.js','./js/menu.js','./js/pages.js','./css/app-unified.css','./js/site-nav.js','./css/site-nav.css','./start.html','./path.html','./js/start.js','./js/path.js','./js/front.js','./css/unified.css','./hsk5-writing.html','./js/hsk5-writing.js','./css/hsk5-writing.css','./data/hsk5-writing.json','./korean.html','./js/korean.js','./css/korean.css','./data/korean.json','./data/korean-topik.json','./css/ui-refresh.css','./css/audit-polish.css','./css/experience-system.css','./css/home-experience.css','./games.html','./solitaire.html','./spider.html','./freecell.html','./hearts.html','./css/card-classics.css','./js/games/card-classics.js','./css/game-progression.css','./css/solitaire.css','./js/games/progression.js','./js/games/solitaire.js','./mini-games.html','./chess-online.html','./ludo.html','./mahjong.html','./guandan.html','./word-merge.html','./css/games.css','./css/arcade-pro.css','./css/mini-games.css','./css/ludo.css','./css/chinese-board-games.css','./assets/arcade-motion.css','./js/games/net.js','./js/games/secure-room.js','./js/games/arcade-fx.js','./js/games/mini-games.js','./js/games/idioms-chain-data.js','./js/games/game-center-nav.js','./js/games/guobiao-engine.js','./js/games/guandan-engine.js','./js/games/words.js','./js/games/review.js','./js/games/chess-online.js','./js/games/hanzi-game-hub.js','./js/chess-core.js','./js/vendor/stockfish/stockfish-19-lite-single.js','./js/vendor/stockfish/stockfish-19-lite-single.wasm','./css/chess-online.css','./css/hanzi-mascot.css','./js/games/word-merge.js','./js/games/ludo.js','./js/games/mahjong-guobiao.js','./js/games/guandan-bot.js','./index.html','./hsk5.html','./hsk4.html','./sentences.html','./miku-laoshi.html','./css/miku-laoshi.css','./js/miku-laoshi.js','./css/cn-jp.css','./css/sentences.css','./css/hsk4.css','./js/hsk4.js','./js/hsk4-exam.js','./data/hsk4-3-mock.json','./data/hsk4-3-mock-2.json','./css/hsk5.css','./css/hsk-speaking.css','./js/hsk5.js','./js/hsk5-plan.js','./data/hsk5-mock3.json','./data/hsk5-mock4.json','./js/hsk5-exam.js','./js/hsk-speaking.js','./data/hsk5-reading.json','./data/hsk5-words30.json','./data/hsk5-exam.json','./data/hsk5-3-mock.json','./data/hsk5-exam-2.json','./data/hsk5-3-mock-2.json','./data/hsk5-reading-2.json','./data/hsk4-speaking.json','./data/hsk5-speaking.json','./data/hsk4-official-vocab.json','./data/hsk45-flashcards.json','./data/hsk5-official-vocab-batch1.json','./data/hsk4-5-official-grammar.json','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png',
  './css/style.css','./css/neo-ui.css','./css/navigation-polish.css','./css/media-menu-premium.css','./css/hanzi-collection.css','./js/loader.js','./js/hanzi.js','./js/hw-lite.js','./js/vendor/supabase.min.js','./js/vendor/hanzi-writer.min.js','./js/app.js','./js/game-center.js','./js/hanzi-merge.js','./css/game-center.css','./css/hanzi-merge.css','./js/game-center-online.js','./css/game-center-online.css','./js/learning-tools.js','./js/study-session.js','./js/measure-words.js','./js/confusables.js','./js/exam-goal.js','./js/today-lite.js','./js/hanzi-collection.js','./js/placement.js','./js/learning-lab.js','./js/sw-register.js','./data/hsk-words.json','./data/hanzi.json','./data/book-words.json','./data/hsk-mongolian.json','./data/grammar.json','./data/course-lessons.json','./data/scenarios.json','./data/talk.json','./data/radicals.json','./data/decomp.json','./data/hanzi-merge-meanings.json'];
var OPT=['./data/kobank/1.json','./data/kobank/2.json','./data/kobank/3.json','./data/kobank/4.json','./data/kobank/5.json','./data/kobank/6.json','./data/hsk-translations.json','./data/grammar-translations.json','./data/course-translations.json','./data/measure-words.json','./data/confusables.json'];
/* Орчуулгын том файлуудыг offline-д зориулж ард нь (алдаа гарвал үл тоон) кэшлэнэ */
self.addEventListener('install',function(e){e.waitUntil(caches.open(VER).then(function(c){return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'reload'}))})).then(function(){return Promise.all(OPT.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}))})}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VER&&k!=='hsk-books'&&k!=='hsk-dict'}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.indexOf('supabase.co')>-1||u.hostname.endsWith('.workers.dev')||r.headers.has('Authorization'))return;
  /* local AI (Miku Laoshi): SW дамжуулахгүй, кэшлэхгүй */
  if(u.origin!==self.location.origin&&(u.hostname==='127.0.0.1'||u.hostname==='localhost'))return;
  /* mp3/mp4-ийг SW-ээр дамжуулахгүй: iOS/Safari Range(206) хүсэлтэд кэшийн 200 хариу өгвөл тоглохгүй */
  if(/\.(mp3|mp4|m4a|wav|ogg|webm)$/i.test(u.pathname))return;
  /* ном хуудасны зураг: кэшээс эхлээд (өөрчлөгддөггүй), офлайнд ч уншина */
  if(/\/data\/books\/.*\.webp$/.test(u.pathname)){
    e.respondWith(caches.open('hsk-books').then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&res.status===200)c.put(r,res.clone()).catch(function(){});return res})})}));return}
  /* толь (CC-CEDICT хэсгүүд, иероглифийн өгөгдөл): өөрчлөгддөггүй тул кэшээс эхлээд, нэг л удаа татна */
  if(/\/data\/(cd\/\d+|hanzi(-mn)?|decomp)\.json$/.test(u.pathname)){
    e.respondWith(caches.open('hsk-dict').then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&res.status===200)c.put(r,res.clone()).catch(function(){});return res})})}));return}
  /* Ном/media metadata: кэш байвал шууд харуулж, шинэ хувилбарыг ард нь татна.
     Анхны нээлтэд сүлжээнээс татна; дараагийн нээлтүүд network latency-г хүлээхгүй. */
  if(/\/data\/(media|media-auto|stories|world|world-dict|news)\.json$/.test(u.pathname)||/\/data\/books\/.*\.json$/.test(u.pathname)){
    e.respondWith(caches.open(VER).then(function(c){return c.match(r).then(function(hit){
      var update=fetch(r,{cache:'no-store'}).then(function(res){if(res&&res.status===200)c.put(r,res.clone()).catch(function(){});return res});
      if(hit){e.waitUntil(update.catch(function(){}));return hit}
      return update.catch(function(){return caches.match(r)});
    })}));return}
  e.respondWith(caches.open(VER).then(function(c){
    return c.match(r).then(function(m){
      var net=fetch(r,{cache:'no-cache'}).then(function(res){
        var cc=(res&&res.headers&&res.headers.get('Cache-Control'))||'';
        if(res&&(res.status===200||res.type==='opaque')&&!/\b(private|no-store)\b/i.test(cc)){c.put(r,res.clone()).catch(function(){})}
        return res;
      }).catch(function(){
        return m||(r.mode==='navigate'?c.match('./index.html'):undefined);
      });
      if(m){e.waitUntil(net.catch(function(){}));return m}
      return net;
    });
  }));
});

/* Navigation polish release: refreshed menu and HSK4 guidance. */
/* Өдрийн сануулга (Web Push) */
self.addEventListener('push',function(e){
  var d={};try{d=e.data?e.data.json():{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'汉字 HSK',{body:d.body||'',icon:d.icon||'./icons/hz-hi.png',badge:'./icon-192.png',tag:'hsk-daily',renotify:true,vibrate:[120,60,120],data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var base=new URL(self.registration.scope),target=new URL((e.notification.data&&e.notification.data.url)||'./',base.href);
  var u=target.origin===base.origin&&target.href.indexOf(base.href)===0?target.href:base.href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if(cs[i].url.indexOf(self.registration.scope)===0&&'focus' in cs[i])return cs[i].focus()}
    return self.clients.openWindow(u);
  }));
});
