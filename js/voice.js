/* Нэг дуу хоолой: бэлэн MP3 байвал түүнийг, үгүй бол утасны дуу хоолойг ашиглана.
   speechSynthesis-ийг орлуулдаг тул бүх хуудасны 🔊 товч өөрчлөлтгүй ажиллана. */
(function () {
  if (window.HSKVoice) return;
  var base = 'data/audio/tts/', have = null, player = null, queue = [], busy = false, warned = 0;
  var synth = window.speechSynthesis || null;
  var nativeSpeak = synth && synth.speak ? synth.speak.bind(synth) : null;
  var nativeCancel = synth && synth.cancel ? synth.cancel.bind(synth) : null;

  function hash(s) {
    var a = 0x811c9dc5, b = 0x01000193, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193) >>> 0;
      b = Math.imul(b ^ c, 0x85ebca6b) >>> 0;
    }
    return ('0000000' + a.toString(16)).slice(-8) + ('0000000' + b.toString(16)).slice(-8);
  }
  function file(u) {
    var lang = String(u.lang || 'zh').slice(0, 2).toLowerCase(), id = hash(String(u.text || '').trim());
    return have && have[lang] && have[lang][id] ? base + lang + '/' + id.slice(0, 2) + '/' + id + '.mp3' : '';
  }
  function fire(u, name) { if (typeof u['on' + name] === 'function') { try { u['on' + name]({ type: name, utterance: u }); } catch (e) {} } }
  /* Дуу гарах боломжгүй үед нэг удаа тайлбарлана */
  function warn(u) {
    var voices = synth && synth.getVoices ? synth.getVoices() : [], lang = String(u.lang || 'zh').slice(0, 2);
    var ok = nativeSpeak && (!voices.length || voices.some(function (v) { return String(v.lang).slice(0, 2).toLowerCase() === lang; }));
    if (ok || Date.now() - warned < 20000 || !document.body) return;
    warned = Date.now();
    var n = document.createElement('div');
    n.className = 'voice-note'; n.setAttribute('role', 'status');
    n.textContent = 'Энэ утсанд энэ өгүүлбэрийн дуу алга. Chrome-оор нээх эсвэл Тохиргоо → Text-to-speech хэсэгт Google-ийн дуу хоолой суулгана уу.';
    document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 6000);
  }
  function next() {
    var u = queue.shift();
    if (!u) { busy = false; return; }
    busy = true;
    var src = file(u), mine = queue;
    function done(name) { if (mine !== queue) return; fire(u, name); next(); }
    function viaPhone() {
      if (mine !== queue) return;
      warn(u);
      if (!nativeSpeak) return done('error');
      var end = u.onend, error = u.onerror;
      u.onend = function (e) { u.onend = end; u.onerror = error; if (mine !== queue) return; fire(u, 'end'); next(); };
      u.onerror = function (e) { u.onend = end; u.onerror = error; if (mine !== queue) return; fire(u, 'error'); next(); };
      nativeSpeak(u);
    }
    if (!src) return viaPhone();
    if (!player) player = new Audio();
    var failed = false;
    function fail() { if (failed) return; failed = true; viaPhone(); }
    player.onended = function () { done('end'); };
    player.onerror = fail;
    player.src = src;
    player.playbackRate = Math.min(1.25, Math.max(0.6, (u.rate || 0.85) / 0.85));
    fire(u, 'start');
    var p = player.play();
    if (p && p.catch) p.catch(fail);
  }
  function speak(u) { queue.push(u); if (!busy) next(); }
  function cancel() {
    queue = []; busy = false;
    if (player) { player.onended = player.onerror = null; player.pause(); }
    if (nativeCancel) nativeCancel();
  }

  if (!window.SpeechSynthesisUtterance) window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; };
  if (synth) {
    try { synth.speak = speak; synth.cancel = cancel; } catch (e) {}
  } else {
    try { window.speechSynthesis = { speak: speak, cancel: cancel, getVoices: function () { return []; }, speaking: false }; } catch (e) {}
  }
  // Keep dialogue pacing identical in practice and timed exams.
  function speakChinese(text, opts) {
    const speech = window.speechSynthesis;
    if (!speech || !window.SpeechSynthesisUtterance) return false;
    speech.cancel();
    const voices = (speech.getVoices?.() || []).filter(v => /^zh([-_]|$)/i.test(v.lang));
    const voice = voices.find(v => /^zh[-_](CN|Hans)/i.test(v.lang))
      || voices.find(v => /mandarin|普通话/i.test(v.name)) || voices[0];
    for (let line of String(text || '').split(/\r?\n/)) {
      line = line.trim();
      const speaker = line.match(/^([男女])：/)?.[1];
      if (speaker) line = line.slice(2);
      for (let part of line.match(/[^。！？!?；;，,]+[。！？!?；;，,]?/g) || []) {
        part = part.trim();
        if (!part) continue;
        const question = /[？?]$/.test(part), excited = /[！!]$/.test(part), soft = /[吗呢吧][。！？!?]?$/.test(part);
        const u = new window.SpeechSynthesisUtterance(part);
        u.lang = 'zh-CN';
        if (voice) u.voice = voice;
        u.rate = (opts?.rate || 0.91) * (excited ? 1.035 : question ? 0.97 : soft ? 0.94 : 1);
        u.pitch = speaker === '男' ? 0.91 : speaker === '女' ? 1.12 : question ? 1.08 : excited ? 1.13 : soft ? 0.96 : 1.02;
        u.volume = 1;
        speech.speak(u);
      }
    }
    return true;
  }
  window.HSKVoice = { hash, speakChinese };
  fetch(base + 'index.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    have = {};
    Object.keys(d).forEach(function (lang) {
      var set = {}, s = d[lang];
      for (var i = 0; i < s.length; i += 16) set[s.slice(i, i + 16)] = 1;
      have[lang] = set;
    });
  }).catch(function () {});
})();
