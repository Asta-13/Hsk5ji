(function () {
  if (document.querySelector('.sitenav')) return;
  const icons = {
    home: 'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    game: 'M7 6h10q3 0 4 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 4-5Z M6 11h4 M8 9v4 M16 12h.2 M18 10h.2',
    cards: 'M7 7h14v13H7z M3 16V3h14 M11 12h6 M11 15h4',
    find: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
    menu: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
    next: 'M5 12h14 M13 6l6 6-6 6',
    pen: 'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4 M13 21h8',
    voice: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M8 22h8',
    chat: 'M20 4H4Q2 4 2 6v10q0 2 2 2h3v4l5-4h8q2 0 2-2V6q0-2-2-2Z M7 10h10 M7 14h5',
    calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4'
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('class','ji-icon');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  }
  const nav = document.createElement('nav');
  nav.className = 'sitenav';
  nav.setAttribute('aria-label', 'Үндсэн цэс');
  const page = location.pathname.split('/').pop();
  const items = [
    ['start.html','home','Нүүр'],['path.html','book','Хятад'],['korean.html','한','Солонгос'],
    ['games.html','game','Тоглоом'],['search.html','find','Хайх'],['menu.html','menu','Цэс']
  ];
  for (const [href,key,name] of items) {
    const link = document.createElement('a');
    link.href = href;
    if (icons[key]) link.append(icon(key));
    else {
      const glyph = document.createElement('span');
      glyph.lang = 'ko';
      glyph.setAttribute('aria-hidden','true');
      glyph.textContent = key;
      link.append(glyph);
    }
    link.append(name);
    if (page === href) link.setAttribute('aria-current','page');
    nav.append(link);
  }
  if (document.body.classList.contains('u')) {
    const head = document.createElement('header'), brand = document.createElement('a');
    head.className = 'ji-head';
    brand.className = 'ji-brand';
    brand.href = 'start.html';
    brand.append(icon('book'), 'HSK5ji');
    head.append(brand, nav);
    const cards = document.createElement('a');
    cards.href = 'review.html';
    cards.className = 'ji-cards';
    cards.append(icon('cards'), 'Карт');
    if (page === 'review.html') cards.setAttribute('aria-current','page');
    head.append(cards);
    document.body.prepend(head);
    document.querySelectorAll('[data-icon]').forEach(i => {if (icons[i.dataset.icon]) i.append(icon(i.dataset.icon));});
    const draw = document.querySelector('.topsearch .searchbar button');
    if (draw) draw.replaceChildren(icon('pen'));
  } else document.body.append(nav);
})();
