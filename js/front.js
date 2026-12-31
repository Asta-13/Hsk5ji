/* Апп-ыг шууд нээхэд (хаяг, shortcut, виджет) шинэ хуудас руу чиглүүлнэ;
   нэвтрэлтийн холбоос болон виджетийн дүн дамжуулах хаяг хэвээр үлдэнэ */
(function () {
  var q = location.search, h = location.hash;
  if (q === '?widget=search') return location.replace('search.html');
  if (q) return;
  var to = !h || h === '#today' ? 'start.html' : h === '#cards' ? 'review.html' : '';
  if (to) location.replace(to);
})();
