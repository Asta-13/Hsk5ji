/* Хуудас бүрийн дээд талын хайлт: бичиж эсвэл зурж. Хайлтын кодыг анх хэрэглэх үед л ачаална */
(function () {
  var loaded = {};
  function script(src, ready) {
    if (ready) return Promise.resolve();
    return loaded[src] || (loaded[src] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { delete loaded[src]; s.remove(); no(); }; document.head.append(s);
    }));
  }
  function base() {
    return script('js/words.js', window.HSK).then(function () { return script('js/draw.js', window.HSKDraw); });
  }
  var own = document.querySelector('input[type=search]');
  /* Өөрийн хайлттай хуудсанд (дүрэм, ном, миний үг) зөвхөн ✍️ товч нэмнэ */
  if (own) { base().then(function () { if (!own.parentElement.classList.contains('searchbar')) HSKDraw.attach(own); }); return; }

  var wrap = document.createElement('div'), bar = document.createElement('div'), input = document.createElement('input'), draw = document.createElement('button'), box = document.createElement('div');
  wrap.className = 'topsearch'; bar.className = 'searchbar';
  input.type = 'search'; input.placeholder = 'Үг, ханз, 한글, HSK эсвэл TOPIK хайх…'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Хайх');
  draw.type = 'button'; draw.textContent = '✍️'; draw.setAttribute('aria-label', 'Зурж хайх');
  box.setAttribute('aria-live', 'polite');
  bar.append(input, draw); wrap.append(bar, box); document.body.prepend(wrap);

  var ready;
  function start() {
    return ready || (ready = base()
      .then(function () { return script('js/pages.js', window.PAGES); })
      .then(function () { return script('js/detail.js', window.HSKDetail); })
      .then(function () { return script('js/search.js', window.HSKSearch); })
      .then(function () { HSKSearch.mount(input, box, false); input.dispatchEvent(new Event('input')); })
      .catch(function () { ready = null; box.textContent = 'Хайлт ачаалагдсангүй. Интернетээ шалгаарай.'; }));
  }
  /* Хайж байх үед хуудасны бусад хэсгийг нууна */
  input.addEventListener('input', function () { document.body.classList.toggle('searching', !!input.value.trim()); start(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !e.isComposing) { input.value = ''; input.dispatchEvent(new Event('input')); }
  });
  draw.addEventListener('click', function () {
    start().then(function () { if (!window.HSKDraw) return; HSKDraw.open(function (t) { input.value = t; input.dispatchEvent(new Event('input')); }); });
  });
})();
