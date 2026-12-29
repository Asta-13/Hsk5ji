/* Android home-screen widget deep links. This source part is appended after the main app IIFE. */
(function(){
  try {
    var action = new URLSearchParams(location.search).get('widget');
    /* TWA share target: өөр аппаас «Хуваалцах» хийсэн текстийг толинд хайна */
    var shared = (new URLSearchParams(location.search).get('share_text') || '').trim();
    var query = shared ? ((shared.match(/[\u3400-\u9fff]{1,12}/) || [])[0] || shared.slice(0, 30)) : '';
    if (query) {
      action = 'search';
      history.replaceState(history.state, '', location.pathname + location.hash);
    }
    if (action !== 'search' && action !== 'draw') return;
    setTimeout(function(){
      var tab = document.querySelector('.tab[data-t="hsk"]');
      if (tab) tab.click();
      setTimeout(function(){
        if (action === 'draw') {
          var draw = document.getElementById('hwOpen');
          if (draw) draw.click();
        } else {
          var input = document.getElementById('hskQ');
          if (input && query) { input.value = query; input.dispatchEvent(new Event('input', {bubbles:true})); }
          else if (input) input.focus({preventScroll:true});
        }
      }, 350);
    }, 250);
  } catch (e) {}
})();
