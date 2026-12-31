/* Шинэ хуудаснаас апп-ын нэг хэсгийг (#me, #hsk, #book …) нээхэд хуучин толгой, цэсийг нууж,
   шинэ загварын толгойтой ганц хуудас шиг харуулна. Апп-ын ажиллагаа өөрчлөгдөхгүй. */
(function () {
  var TITLES = { me: '⚙️ Бүртгэл', hsk: '📖 HSK үг, зураас', book: '📚 PDF ном', media: '🎬 Өгүүллэг, видео', group: '👥 Бүлэг', words: '⭐ Миний үг', gram: '📐 Дүрэм', play: '🎮 Дасгал', admin: '🛠 Админ', today: '📅 Төлөвлөгөө' };
  var want = location.hash.slice(1);
  if (!TITLES[want] || want === 'today') return;
  var root = document.documentElement;
  root.classList.add('embed');
  document.addEventListener('DOMContentLoaded', function () {
    var head = document.createElement('div'), back = document.createElement('button'), title = document.createElement('h1');
    head.id = 'embedHead'; back.type = 'button'; back.textContent = '←'; back.setAttribute('aria-label', 'Буцах');
    back.addEventListener('click', function () {
      if (document.referrer.indexOf(location.origin) === 0 && history.length > 1) history.back(); else location.href = 'start.html';
    });
    head.append(back, title);
    var gate = document.createElement('div'), text = document.createElement('p'), login = document.createElement('button');
    gate.id = 'embedGate'; gate.className = 'card'; gate.hidden = true;
    text.textContent = 'Энэ хэсгийг ашиглахын тулд нэвтэрнэ үү.';
    login.type = 'button'; login.className = 'btn'; login.textContent = 'Нэвтрэх / Бүртгүүлэх';
    function openLogin() { var b = document.getElementById('guestLogin'); if (b) b.click(); }
    login.addEventListener('click', openLogin);
    gate.append(text, login);
    var first = document.getElementById('p-today');
    if (!first) return;
    first.parentNode.insertBefore(head, first);
    first.parentNode.insertBefore(gate, first);
    var asked = false, retried = 0;
    function update() {
      var open = [].filter.call(document.querySelectorAll('.pane'), function (p) { return !p.hidden; })[0];
      var now = open ? open.id.slice(2) : want;
      var signed = false;
      try { signed = !!localStorage.getItem('sb-nyrhcrsylkhdkzahtgnl-auth-token'); } catch (e) {}
      var guest = !signed && !!document.getElementById('guestLogin') && now === 'today';
      /* Зочинд нээлттэй хэсэг: апп эхэлмэгцээ «Өнөөдөр» рүү шилжсэн бол буцааж нээнэ */
      var free = guest && (want === 'hsk' || want === 'gram') && document.querySelector('[data-gopen="' + want + '"]');
      if (free && retried < 3) { retried++; setTimeout(function () { free.click(); }, 0); return; }
      root.setAttribute('data-pane', guest ? want : now);
      root.classList.toggle('gated', guest);
      if (gate.hidden === guest) gate.hidden = !guest; /* ижил утга бичвэл ажиглагч эцэс төгсгөлгүй давтана */
      var label = TITLES[guest ? want : now] || TITLES[want];
      if (title.textContent !== label) title.textContent = label;
      /* Профайл руу зочноор орвол нэвтрэх цонхыг шууд нээнэ */
      if (guest && want === 'me' && !asked) { asked = true; setTimeout(openLogin, 300); }
    }
    new MutationObserver(update).observe(first.parentNode, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    update();
  });
})();
