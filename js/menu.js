(function () {
  const box = document.getElementById('mn'), el = HSK.el;
  const jumps = el('nav','directory-jumps');
  jumps.setAttribute('aria-label','Хэсэг рүү очих');
  box.append(jumps);
  PAGES.forEach(([name, entries], i) => {
    const section = el('section'), title = el('h2','',name), tiles = el('div','tiles');
    const jump = el('a','',name);
    title.id = 'section-' + i;
    title.tabIndex = -1;
    jump.href = '#' + title.id;
    jumps.append(jump);
    for (const [href,glyph,label] of entries) {
      const a = el('a','card'), mark = el('i','',glyph);
      mark.setAttribute('aria-hidden','true');
      a.href = href;
      a.append(mark, el('b','',label));
      tiles.append(a);
    }
    section.append(title,tiles);
    box.append(section);
  });
})();
