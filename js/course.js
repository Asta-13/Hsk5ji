/* Shared beginner course. Lesson IDs are 1-based and independent of HSK/TOPIK units. */
(function (root) {
  'use strict';
  const groups = {
    zh: [[1, 'Авиа, тон ба анхны үгс'], [11, 'Өдөр тутмын яриа'], [21, 'Үйлдэл ба өгүүлбэрийн бүтэц'],
      [31, 'Санаагаа холбож хэлэх'], [41, 'Бодит нөхцөлд ярилцах'], [51]],
    ko: [[1, 'Хангыль ба дуудлага'], [9, 'Анхны өгүүлбэрүүд'], [13, 'Өдөр тутмын яриа'], [19]]
  };
  const intervals = [1, 3, 7, 14, 30];
  const total = lang => groups[lang].at(-1)[0] - 1;
  const url = (lang, id) => (lang === 'ko' ? 'korean' : 'path') + '.html#' + (id ? 'lesson-' + id : 'course');
  const title = (lang, id) => id === 1 ? (lang === 'ko' ? 'Хангыль · 10 эгшиг' : 'Пиньинь · Дөрвөн тон') : 'Суурь хичээл ' + id;
  function summary(lang, state, now = Date.now()) {
    const course = state.course || {}, due = [], count = total(lang);
    let done = 0, next = 0, resume = 0;
    for (let id = 1; id <= count; id++) {
      const r = course[id] || {};
      if (r.done || (lang === 'ko' && id <= 8 && state.done?.[id - 1])) done++;
      else if (!next) next = id;
      if (r.pending?.length && (!resume || r.at > course[resume].at)) resume = id;
      else if (r.done && r.due <= now) due.push(id);
    }
    due.sort((a, b) => course[a].due - course[b].due);
    return { count, done, next, due, resume, target: resume || due[0] || next };
  }
  // One ticket per prompt. Wrong answers reappear at the end, even after a reload.
  function begin(record, length) {
    const ids = record?.pending;
    if (ids?.length && record.length === length && ids.every(i => Number.isInteger(i) && i >= 0 && i < length)) return record;
    return { ...record, length, pending: Array.from({ length }, (_, i) => i), missed: [] };
  }
  function grade(current, correct, now) {
    const [index, ...pending] = current.pending;
    const missed = current.missed.slice();
    if (!correct) {
      pending.push(index);
      if (!missed.includes(index)) missed.push(index);
    }
    const r = { ...current, at: now, pending, missed };
    if (!pending.length) {
      r.done = true;
      r.score = Math.round(100 * (r.length - missed.length) / r.length);
      r.best = Math.max(r.best || 0, r.score);
      r.box = missed.length || !current.done ? 0 :
        Math.min(intervals.length - 1, (current.box || 0) + (now >= current.due ? 1 : 0));
      r.due = now + intervals[r.box] * 86400000;
    }
    return r;
  }
  function normalize(s, lang) {
    const text = s.normalize('NFC').replace(/[。，！？,.!?]/g, '').trim();
    return text.replace(/\s+/g, lang === 'ko' ? ' ' : '');
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Present [script, Mongolian gloss/reading, optional reading or hint] in both languages.
  function lessons(lang, data, practice) {
    let list;
    if (lang === 'zh') {
      const flip = ([word, py, mn]) => [word, mn, py];
      list = data.map(l => ({ t: l.t, n: l.n, i: l.i.map(flip), e: l.e.map(flip) }));
    } else {
      list = data.basics.map(l => ({ ...l, t: l.t.replace(/^\d+\.\s*/, '') }));
      for (const g of data.grammar.slice(0, 4)) {
        list.push({ t: g.p + ' · ' + g.m.split('.')[0], n: [g.m, g.f, g.x].join(' '), i: g.e, e: [] });
      }
      for (const dialog of data.dialogs) {
        list.push({ t: dialog.t, n: 'А, Б хоёрын яриаг ээлжлэн сонсоорой. Дараа нь нэг хүний үгийг өөрөө хэлээд бичлэгтэй тулгаарай.',
          dialog: true, i: dialog.l.map(line => line.slice(1)), e: [] });
      }
    }
    if (list.length !== total(lang) || practice[lang].length !== list.length) throw Error('Course data mismatch');
    return list.map((l, i) => ({ ...l, id: i + 1, model: practice[lang][i] }));
  }
  function questions(l, lang) {
    const make = (row, i, rows) => {
      const [script, gloss, hint] = row;
      const unique = rows.filter(x => x[1] === gloss).length === 1;
      const reverse = i % 3 === 2 && unique;
      const listen = i % 3 === 1 && !(lang === 'ko' && l.id === 4) && !script.includes('…');
      const answer = reverse ? script : gloss;
      const pool = [...new Set(rows.filter(x => x[0] !== script && x[1] !== gloss &&
        !(listen && lang === 'zh' && x[2] === hint)).map(x => x[reverse ? 0 : 1]))];
      return { script, gloss, hint, answer, pool, reverse, listen };
    };
    const q = l.i.map(make);
    if (l.e.length > 1) q.push(make(l.e[(l.id - 1) % l.e.length], 1, l.e));
    q.push({ build: true, script: l.model.sentence, gloss: l.model.mn });
    return q;
  }
  function node(tag, cls, value) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  }
  function button(text, fn, cls) {
    const b = node('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function link(text, href, cls) {
    const a = node('a', cls, text);
    a.href = href;
    return a;
  }
  function meter(value, max) {
    const p = node('progress');
    p.setAttribute('aria-label', 'Ахиц');
    p.max = max;
    p.value = value;
    return p;
  }
  function catalog(host, lang, list, state) {
    const s = summary(lang, state), box = node('section', 'course');
    const hero = node('div', 'cr-panel cr-banner');
    hero.append(node('small', '', 'СУУРЬ ХИЧЭЭЛ  ·  ' + s.done + ' / ' + s.count),
      node('h2', '', s.target ? list[s.target - 1].t : 'Суурь хичээлүүд дууслаа'), meter(s.done, s.count));
    if (s.target) hero.append(link(s.resume ? 'Дасгалаа үргэлжлүүлэх' : s.due.length ?
      'Давтах хичээл · ' + s.due.length : (s.done ? 'Дараагийн хичээл' : 'Эхний хичээлээ үзэх'), url(lang, s.target), 'cr-primary'));
    box.append(hero);
    groups[lang].slice(0, -1).forEach(([start, label], i) => {
      const details = node('details', 'cr-panel');
      const rows = list.slice(start - 1, groups[lang][i + 1][0] - 1);
      const done = l => state.course?.[l.id]?.done || (lang === 'ko' && l.id <= 8 && state.done?.[l.id - 1]);
      details.open = rows.some(l => l.id === (s.target || 1));
      details.append(node('summary', '', label + ' · ' + rows.filter(done).length + '/' + rows.length));
      rows.forEach(l => {
        const a = link('', url(lang, l.id), 'cr-row');
        const label = state.course?.[l.id]?.pending?.length ? 'Үргэлжлүүлэх' : s.due.includes(l.id) ? 'Давтах' : done(l) ? '✓' : '›';
        a.append(node('span', 'cr-num', l.id), node('span', '', l.t), node('small', '', label));
        details.append(a);
      });
      box.append(details);
    });
    host.append(box);
  }
  function play(script, lang, slow, error) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(script);
      u.lang = lang === 'zh' ? 'zh-CN' : 'ko-KR';
      u.rate = slow ? 0.56 : 0.85;
      u.onerror = error;
      speechSynthesis.speak(u);
    } catch { error(); }
  }
  // Only the current take is held in memory. Leave the lesson or start the quiz to discard it.
  function recorder() {
    const wrap = node('div', 'cr-recorder'), player = node('audio'), message = node('small');
    player.controls = true;
    player.hidden = true;
    message.setAttribute('role', 'status');
    const record = button('Дуудлагаа бичих', toggle, 'cr-audio');
    wrap.append(record, message, player);
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      record.hidden = true;
      message.textContent = 'Дуу бичих боломжгүй байна. Загварыг сонсоод чангаар давтаарай.';
    } else message.textContent = '15 секунд хүртэл бичээд загвартай харьцуулаарай. Бичлэгийг серверт илгээхгүй.';
    let stream, rec, timer, disposed = false;
    function release() {
      clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
    }
    function stop() {
      if (rec?.state === 'recording') rec.stop();
      release();
    }
    function discard() {
      player.pause();
      if (player.src) URL.revokeObjectURL(player.src);
      player.removeAttribute('src');
      player.hidden = true;
    }
    function close() {
      disposed = true;
      stop();
      discard();
      window.removeEventListener('hashchange', close);
      window.removeEventListener('pagehide', close);
    }
    async function toggle() {
      if (rec?.state === 'recording') return stop();
      record.disabled = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (disposed || !wrap.isConnected || document.hidden) return release();
        window.speechSynthesis?.cancel();
        discard();
        const chunks = [];
        rec = new MediaRecorder(stream);
        rec.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        rec.onstop = () => {
          release();
          if (disposed) return;
          record.textContent = 'Дахин бичих';
          message.textContent = chunks.length ? 'Өөрийн дуудлагыг сонсоод загвартай харьцуулаарай.' : 'Бичлэг хоосон байна.';
          if (chunks.length) {
            player.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
            player.hidden = false;
          }
        };
        rec.start();
        record.textContent = '■ Зогсоох';
        message.textContent = 'Бичиж байна…';
        timer = setTimeout(stop, 15000);
      } catch {
        release();
        message.textContent = 'Дуу бичиж чадсангүй. Микрофоны зөвшөөрлөө шалгаарай.';
      } finally { record.disabled = false; }
    }
    window.addEventListener('hashchange', close);
    window.addEventListener('pagehide', close);
    // A page restored from browser history may keep the same connected buttons.
    record.addEventListener('click', () => {
      if (disposed && wrap.isConnected) {
        disposed = false;
        window.addEventListener('hashchange', close);
        window.addEventListener('pagehide', close);
      }
    }, {capture:true});
    return { wrap, close };
  }
  function lesson(host, { lang, list, id, state, save, sound = x => x, supplement, graduate, write }) {
    const l = list[id - 1], qs = questions(l, lang), model = l.model;
    const box = node('section', 'course'), body = node('div');
    box.append(link('‹ Бүх хичээл', url(lang), 'cr-back'), node('small', 'cr-meta',
      (lang === 'zh' ? 'ХЯТАД' : 'СОЛОНГОС') + '  ·  ' + id + ' / ' + list.length), node('h2', 'cr-title', l.t), body);
    host.append(box);
    const text = (s, cls) => {
      const n = node('span', cls, s);
      n.lang = lang;
      return n;
    };
    function top() {
      body.tabIndex = -1;
      body.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    function audio(script, slow, onFail) {
      const b = button(slow ? 'Удаан' : '▶ Сонсох', () => play(sound(script), lang, slow, () => {
        b.textContent = 'Дуу алга';
        if (onFail) onFail();
      }), 'cr-audio');
      b.setAttribute('aria-label', slow ? 'Удаан сонсох' : 'Сонсох');
      return b;
    }
    let take, current = begin(state.course?.[id], qs.length);
    function study() {
      current = begin(current, qs.length);
      const resume = current.pending.length < qs.length || current.missed.length;
      body.replaceChildren();
      if (resume) body.append(button('Үргэлжлүүлэх · ' + current.pending.length + ' даалгавар үлдсэн', ask, 'cr-primary'));
      const panel = node('div', 'cr-panel');
      if (lang === 'zh' && id === 1) panel.append(node('p', 'cr-guide',
        'Ханз бол утга илэрхийлэх бичгийн тэмдэг. Ханзны дуудлагыг латин үсгээр тэмдэглэснийг пиньинь гэнэ. Жишээ нь 妈-г mā гэж уншина. Эгшиг дээрх зураас дууны өнгө буюу тоныг заана.'));
      panel.append(node('p', '', l.n.replaceAll('🔊', '«Сонсох»')));
      if (lang === 'zh' && id === 1) {
        const tones = node('div', 'cr-tones');
        ['mā →', 'má ↗', 'mǎ ↘↗', 'mà ↘'].forEach((t, i) =>
          tones.append(button(t, () => play(l.i[i][0], lang, true, () => { tones.nextSibling.textContent = 'Дуу тоглуулах боломжгүй. Сумыг дагаж өнгөө өөрчлөөрэй.'; }))));
        panel.append(tones, node('small', '', 'Сумыг дагаж өнгөө өөрчлөн хэлээрэй.'));
      }
      body.append(panel);
      function cards(rows, label) {
        if (!rows.length) return;
        body.append(node('h3', '', label));
        const grid = node('div', rows === l.i && !l.dialog && rows.length > 3 ? 'cr-grid' : '');
        rows.forEach(([s, mn, hint], i) => {
          const item = node('div', 'cr-panel cr-word');
          if (l.dialog) item.append(node('small', 'cr-meta', i % 2 ? 'Б' : 'А'));
          item.append(text(s, 'cr-script'));
          if (hint && lang === 'zh') item.append(node('span', 'cr-reading', hint));
          item.append(node('span', '', mn));
          if (hint && lang === 'ko') item.append(node('small', '', hint));
          const bar = node('div', 'cr-actions');
          bar.append(audio(s), audio(s, true));
          item.append(bar);
          grid.append(item);
        });
        body.append(grid);
      }
      cards(l.i, l.dialog ? 'Харилцан яриа' : 'Сонсоод дагаж хэлээрэй');
      if (write) {
        const pad = node('details', 'cr-panel');
        pad.open = id === 8;
        pad.append(node('summary', '', 'Ханзны зураас · Бичиж шалгах'),
          node('small', '', 'Ханзаа сонгоод зураас бүрийг ажиглаарай. Анх нээхэд интернэт хэрэгтэй.'));
        const chars = new Set(l.i.flatMap(r => Array.from(r[0]).filter(c => /[一-鿿]/.test(c))));
        const tiles = node('div', 'cr-tiles');
        for (const ch of chars) {
          const b = button(ch, () => write(ch));
          b.lang = 'zh';
          tiles.append(b);
        }
        pad.append(tiles);
        body.append(pad);
      }
      if (supplement) supplement(body, id, l);
      cards(l.e, 'Жишээн дээр уншъя');
      const example = node('div', 'cr-panel cr-model'), last = qs.at(-1);
      example.append(node('small', 'cr-meta', 'ӨӨРӨӨ ХЭЛЭЭД ҮЗЭЭРЭЙ'), text(last.script, 'cr-script'));
      if (model.py) example.append(node('span', 'cr-reading', model.py));
      example.append(node('p', '', model.mn), audio(last.script), audio(last.script, true), node('p', '', model.why));
      take = recorder();
      example.append(take.wrap);
      body.append(example, button((resume ? 'Үргэлжлүүлэх' : 'Өөрийгөө шалгах') + ' · ' + current.pending.length + ' даалгавар', ask, 'cr-primary'));
    }
    function ask() {
      take?.close();
      take = null;
      window.speechSynthesis?.cancel();
      const q = qs[current.pending[0]], remaining = current.pending.length;
      const card = node('div', 'cr-panel'), controls = node('div'), answers = node('div', 'cr-options');
      const feedback = node('div', 'cr-feedback');
      let locked = false;
      body.replaceChildren(node('p', 'cr-meta', 'Үлдсэн · ' + remaining + ' / ' + qs.length),
        meter(qs.length - remaining, qs.length), card, answers, feedback);
      const repeat = current.missed.includes(current.pending[0]);
      if (repeat) card.append(node('small', 'cr-meta', 'АЛДААГАА ЗАСЪЯ'));
      function submit(value, selected) {
        if (locked) return;
        locked = true;
        const ok = q.build ? normalize(value, lang) === normalize(q.script, lang) : value === q.answer;
        current = grade(current, ok, Date.now());
        save(id, current);
        answers.querySelectorAll('button,input').forEach(b => {
          b.disabled = true;
          if (!q.build && b.textContent === q.answer) b.classList.add('cr-correct');
        });
        if (!ok && selected) selected.classList.add('cr-wrong');
        const note = node('div', 'cr-panel ' + (ok ? 'cr-correct' : 'cr-wrong'));
        note.setAttribute('role', 'status');
        note.append(node('b', '', ok ? 'Зөв!' : 'Дахин оролдоно. Загварыг ажиглаарай.'),
          text(q.script, 'cr-script'), node('p', '', [q.build ? model.py : q.hint, q.gloss].filter(Boolean).join(' · ')));
        if (q.build) note.append(node('p', '', model.why));
        else if (!ok && selected?.dataset.explain) note.append(node('p', '', 'Таны сонголт · ' + selected.dataset.explain));
        note.append(audio(q.script, true));
        const next = button(current.pending.length ? 'Дараах →' : 'Дүнгээ харах', current.pending.length ? ask : finish, 'cr-primary');
        feedback.append(note, next);
        next.focus({ preventScroll: true });
        feedback.scrollIntoView({ block: 'nearest' });
      }
      if (q.build) {
        card.append(node('h3', '', 'Загварыг сонсоод яг адилхан бүтээгээрэй'), node('p', '', q.gloss));
        const help = node('details', 'cr-help');
        help.append(node('summary', '', 'Загвар харах'), text(q.script, 'cr-script'));
        card.append(audio(q.script), audio(q.script, true), help);
        const input = node('input', 'cr-input');
        input.type = 'text';
        input.lang = lang;
        input.placeholder = 'Бичих эсвэл доороос сонгох';
        input.autocomplete = 'off';
        input.setAttribute('aria-label', 'Таны хариулт');
        const tiles = node('div', 'cr-tiles'), chosen = [], undo = button('Буцаах', () => {
          if (chosen.length) chosen.pop().disabled = false;
          refresh();
        });
        const check = button('Шалгах', () => { if (input.value.trim()) submit(input.value); }, 'cr-primary');
        function refresh() {
          input.value = chosen.map(b => b.textContent).join(model.join);
          input.readOnly = chosen.length > 0;
          undo.disabled = !chosen.length;
          check.disabled = !input.value.trim();
        }
        input.addEventListener('input', () => {
          check.disabled = !input.value.trim();
          tiles.querySelectorAll('button').forEach(b => { b.disabled = !!input.value; });
        });
        input.addEventListener('keydown', e => {
          if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
          // Focus moves to Next on submit. Suppress the same Enter activating it too.
          e.preventDefault();
          if (!e.repeat) check.click();
        });
        const parts = shuffle(model.parts);
        if (parts.join(model.join) === model.parts.join(model.join)) parts.reverse();
        for (const part of parts) {
          const tile = button(part, () => { chosen.push(tile); tile.disabled = true; refresh(); });
          tile.lang = lang;
          tiles.append(tile);
        }
        refresh();
        answers.append(input, tiles, undo, check);
      } else {
        card.append(node('h3', '', q.listen ? 'Сонсоод тохирох хариуг сонго' : 'Тохирох хариуг сонго'));
        const prompt = q.reverse ? node('p', 'cr-script', q.gloss) : text(q.script, 'cr-script');
        if (q.listen) {
          prompt.hidden = true;
          const reveal = () => { prompt.hidden = false; };
          controls.append(audio(q.script, false, reveal), audio(q.script, true, reveal),
            button('Бичгээр харах', reveal, 'cr-audio'));
          card.append(controls);
        }
        card.append(prompt);
        if (!q.reverse && !q.listen) card.append(audio(q.script));
        for (const option of shuffle([q.answer, ...shuffle(q.pool).slice(0, 3)])) {
          const b = button(option, () => submit(option, b));
          if (q.reverse) b.lang = lang;
          const pair = [...l.i, ...l.e].find(row => row[q.reverse ? 0 : 1] === option);
          if (pair) b.dataset.explain = pair[0] + ' · ' + pair[1];
          answers.append(b);
        }
      }
      body.append(button('Хичээлээ дахин харах', () => { study(); top(); }, 'cr-back'));
      top();
    }
    function finish() {
      const panel = node('div', 'cr-panel'), count = qs.length - current.missed.length;
      panel.append(node('h2', '', 'Хичээл дууслаа'), node('p', '', 'Эхний оролдлогоор ' + count + ' / ' + qs.length + ' зөв.'),
        node('p', '', 'Дараагийн давталт ' + intervals[current.box] + ' хоногийн дараа.'));
      if (current.missed.length) {
        panel.append(node('h3', '', 'Засаж чадсан хариултууд'));
        for (const i of current.missed) {
          const q = qs[i], line = node('div', 'cr-row');
          line.append(text(q.script), node('span', '', q.gloss), audio(q.script));
          panel.append(line);
        }
      }
      const s = summary(lang, state);
      const next = s.target;
      if (next) panel.append(link((s.due.includes(next) ? 'Давтах · ' : 'Цааш · ') + list[next - 1].t, url(lang, next), 'cr-primary'));
      else panel.append(graduate());
      panel.append(link('Бүх хичээл', url(lang), 'cr-back'));
      body.replaceChildren(panel);
      top();
    }
    study();
    window.scrollTo(0, 0);
  }
  function data(file) {
    return fetch('data/' + file + '.json').then(r => {
      if (!r.ok) throw Error(file);
      return r.json();
    });
  }
  const api = { summary, title, url, begin, grade, normalize, questions, lessons, lesson, catalog, data, total };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Course = api;
})(globalThis);
