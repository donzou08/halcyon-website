/* The top bar's line once the page moves, and the phone menu. Nothing here
   loads anything or sends anything. */
(function () {
  var bar = document.getElementById('bar');
  if (bar) {
    var mark = function () { bar.classList.toggle('is-scrolled', window.scrollY > 4); };
    mark();
    window.addEventListener('scroll', mark, { passive: true });
  }
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.textContent = open ? 'Menu' : 'Close';
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; menu.hidden = true; }
    });
  }
})();
