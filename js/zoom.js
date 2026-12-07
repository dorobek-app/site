// A picture of the app, enlarged: a click (or Enter on it) fills the window with the picture, the next click or
// Escape puts it back. Nothing is sent or kept; without JavaScript the pictures stay as they are on the page.
(function () {
  var open = null;
  function set(img, on) {
    img.classList.toggle('zoomed', on);
    open = on ? img : null;
  }
  function toggle(img) {
    if (open && open !== img) set(open, false);
    set(img, open !== img);
  }
  var shots = document.querySelectorAll('.shot img');
  for (var i = 0; i < shots.length; i++) {
    shots[i].tabIndex = 0;
    shots[i].addEventListener('click', function () { toggle(this); });
    shots[i].addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(this); }
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) set(open, false); });
})();
