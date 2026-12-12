// The film on the home page starts by itself once it is scrolled to, and stops when it is scrolled away. It plays
// once; a pause the visitor made is left alone; and it stays still for a visitor whose system asks for less motion
// or to save data. Nothing is sent or kept, and the file isn't fetched before the film is in view. Without
// JavaScript the play button works as it always did.
(function () {
  var film = document.querySelector('.film video');
  if (!film || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var ours = false;        // the pause in progress is this script's, not the visitor's
  var theirs = false;      // the visitor paused it: don't start it again
  film.addEventListener('pause', function () { if (!ours && !film.ended) theirs = true; ours = false; });
  film.addEventListener('play', function () { theirs = false; });
  var watch = new IntersectionObserver(function (seen) {
    var inView = seen[seen.length - 1].intersectionRatio >= 0.6;
    if (inView && film.paused && !theirs) {
      film.muted = true;   // a browser lets only a silent film start by itself
      var started = film.play();
      if (started && started.catch) started.catch(function () {});
    } else if (!inView && !film.paused) {
      ours = true;
      film.pause();
    }
  }, { threshold: [0, 0.6] });
  watch.observe(film);
  film.addEventListener('ended', function () { watch.disconnect(); });
})();
