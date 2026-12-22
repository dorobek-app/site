// The site's page count (networth/licence_server/seen.py; what it does is on privacy.html, "Ta strona"). It tells
// Dorobek's own server that this page was opened, and when a download button is pressed: the page's path (never what
// follows a ?, so no writer's code), where the visitor came from (another site's name alone, never its address, or
// the page of ours before this one) and what happened. The server adds one to a number for the day. Nothing is kept
// in the browser and nothing identifies it: no cookie, no storage, no identifier. A browser that says "Do Not Track"
// or sends Global Privacy Control sends nothing, as does a copy of the site anywhere but dorobek.app.
(function () {
  if (location.hostname !== 'dorobek.app' || !navigator.sendBeacon) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  var from = '';
  try {
    var before = new URL(document.referrer);
    from = before.hostname === 'dorobek.app' ? before.pathname : before.hostname;
  } catch (e) { from = ''; }
  function count(what) {
    try {
      navigator.sendBeacon('https://licence.dorobek.app/v1/seen', JSON.stringify({ page: location.pathname, from: from, what: what }));
    } catch (e) { /* a count that can't be sent is not counted */ }
  }
  count('view');
  document.addEventListener('click', function (e) {
    var button = e.target && e.target.closest ? e.target.closest('a[data-os]') : null;
    if (button) count(button.getAttribute('data-os'));
  });
})();
