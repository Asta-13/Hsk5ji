/* Android home-screen widget deep links. This source part is appended after the main app IIFE. */
(function(){
  try {
    var action = new URLSearchParams(location.search).get('widget');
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
          if (input) input.focus({preventScroll:true});
        }
      }, 350);
    }, 250);
  } catch (e) {}
})();
