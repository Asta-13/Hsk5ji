/* Шинэ хуудсуудын нийтлэг үгийн сан: түвшин, алхам, жишээ, карт хадгалалт */
window.HSK = (function () {
  var SIZE = 15, CARDS = 'hsk5ji_cards', DAYS = [0, 1, 3, 7, 14, 30], cache;
  var FIRST = '我 你 他 她 我们 好 是 不 吗 的 叫 什么 名字 人 很 谢谢 不客气 再见 请 对不起 没关系 这 那 哪 谁 几 一 二 三 四 五 六 七 八 九 十 个 有 没有 爸爸 妈妈 家 老师 学生 朋友 吃 喝 水 茶 饭 去 来 看 听 说 学习 喜欢 今天 明天 现在'.split(' ');
  function get(f) { return fetch('data/' + f).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }
  /* Хуучин (пиньинь) дарааллаар алхам дуусгасан түвшний дарааллыг өөрчлөхгүй — дууссан алхам зөөгдөхгүй */
  function legacy() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem('hsk5ji_path') || '{}') || {}; } catch (e) {}
    if (s.v === 2) return s.legacy || [];
    return Object.keys(s.done || {}).map(function (k) { return Number(k.charAt(1)); }).filter(function (l, i, a) { return l > 1 && a.indexOf(l) === i; }).sort();
  }
  /* Амархнаас нь: жишээ өгүүлбэрүүдэд олон таардаг, богино үг түрүүлнэ */
  function byUse(list, ex) {
    var text = Object.keys(ex).map(function (k) { return ex[k][0]; }).join(' '), n = {};
    list.forEach(function (w) { n[w[0]] = text.split(w[0]).length - 1; });
    return list.sort(function (a, b) { return n[b[0]] - n[a[0]] || a[0].length - b[0].length; });
  }
  function load() {
    return cache || (cache = Promise.all([get('hsk-words.json'), get('hsk-mongolian.json'), get('examples.json')]).then(function (d) {
      var mn = {}, units = {}, all = [], map = {}, keep = legacy();
      d[1].split('|').forEach(function (p) { var i = p.indexOf('='); if (i > 0) mn[p.slice(0, i)] = p.slice(i + 1); });
      for (var l = 1; l <= 6; l++) {
        var list = d[0][l].split(',').map(function (r) { var a = r.split('|'); return [a[0], a[1] || '', mn[a[0]], l]; }).filter(function (w) { return w[2]; });
        /* HSK жагсаалт пиньинь эрэмбэтэй тул HSK1-ийг хамгийн хэрэгтэй үгээс эхлүүлнэ */
        if (l === 1) { var rank = function (w) { var i = FIRST.indexOf(w[0]); return i < 0 ? FIRST.length : i; }; list.sort(function (a, b) { return rank(a) - rank(b); }); }
        else if (keep.indexOf(l) < 0) byUse(list, d[2]);
        units[l] = [];
        for (var i = 0; i < list.length; i += SIZE) units[l].push(list.slice(i, i + SIZE));
        list.forEach(function (w, i) { w[4] = Math.floor(i / SIZE); if (!map[w[0]]) { map[w[0]] = w; all.push(w); } });
      }
      return { units: units, all: all, map: map, ex: d[2] };
    }).catch(function (e) { cache = null; throw e; }));
  }
  function slow() { try { return localStorage.getItem('hsk-rate') === 'slow'; } catch (e) { return false; } }
  function say(t) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = slow() ? 0.55 : 0.85; speechSynthesis.speak(u); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function btn(text, fn, cls) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function cards() { try { return JSON.parse(localStorage.getItem(CARDS) || '{}') || {}; } catch (e) { return {}; } }
  /* Лейтнерийн хайрцаг: мэдвэл дараагийн давталт холдоно, алдвал өнөөдөр дахина */
  function grade(word, known, now) {
    var c = cards(), box = known ? Math.min((c[word] ? c[word].box : 0) + 1, DAYS.length - 1) : 0;
    c[word] = { box: box, due: (now || Date.now()) + DAYS[box] * 864e5, at: now || Date.now() };
    try {
      localStorage.setItem(CARDS, JSON.stringify(c));
      var q = JSON.parse(localStorage.getItem('hsk5ji_widget_q') || '[]'); q.push([word, known ? 2 : 0]);
      localStorage.setItem('hsk5ji_widget_q', JSON.stringify(q.slice(-200)));
      if (window.HSKSync) window.HSKSync.queue();
    } catch (e) {}
  }
  /* Үндсэн апп-ын өгөгдөл (зөвхөн уншина): нэвтэрсэн бол серверийн хуулбар, үгүй бол энэ төхөөрөмжийнх */
  function account() {
    function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    var t = read('sb-nyrhcrsylkhdkzahtgnl-auth-token'), u = t && (t.user || (t.currentSession && t.currentSession.user));
    if (u && u.id) { var snap = read('hsk-snap-' + u.id); return { signedIn: true, id: u.id, snap: snap || null, data: (snap && snap.S) || null }; }
    return { signedIn: false, data: read('hsk-v3') };
  }
  function myWords() {
    var d = account().data, w = (d && d.words) || {};
    return Object.keys(w).map(function (k) { return w[k]; }).filter(function (x) { return x && x.h; })
      .sort(function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); });
  }
  return { legacy: legacy, account: account, myWords: myWords, load: load, say: say, el: el, btn: btn, cards: cards, grade: grade };
})();
