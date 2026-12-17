// Made by networth/tools/writers.py from networth/writers.json: change the list and run it, never this file.
// A writer's link (WRITERS_LINK_PLAN.md): dorobek.app/?od=code. On the home page the links to the download page keep
// ?od=; on the download page a known code points the buttons at the installers named with it (the same files, which
// carry the code into the app) and says who recommended Dorobek, and the "send me the download link" form (a phone's
// visitor) carries the code, so the emailed link keeps it. The script itself sends and keeps nothing; an unknown code,
// or no JavaScript: the usual files.
(function () {
  var WRITERS = {};
  var m = /[?&]od=([^&#]*)/.exec(location.search), code = '';
  try { code = m ? decodeURIComponent(m[1]).trim().toLowerCase() : ''; } catch (e) { code = ''; }
  if (!code || !Object.prototype.hasOwnProperty.call(WRITERS, code)) return;
  var links = document.querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i], h = a.getAttribute('href');
    if (/\/releases\/latest\/download\/Dorobek-Setup\.exe$/.test(h)) a.setAttribute('href', h.replace(/Dorobek-Setup\.exe$/, 'Dorobek-Setup-' + code + '.exe'));
    else if (/\/releases\/latest\/download\/Dorobek-(apple-silicon|intel)\.dmg$/.test(h)) a.setAttribute('href', h.replace(/Dorobek-(apple-silicon|intel)\.dmg$/, 'Dorobek-' + code + '-$1.dmg'));
    else if (/^(\.\.\/|en\/)?(download|index)\.html(#\w+)?$/.test(h)) a.setAttribute('href', h.replace(/\.html/, '.html?od=' + code));
  }
  var fields = document.querySelectorAll('form.signup input[name="od"]');
  for (var j = 0; j < fields.length; j++) fields[j].value = code;
  var note = document.getElementById('od');
  if (!note) return;
  var pl = document.documentElement.lang === 'pl';
  note.textContent = pl
    ? 'Poleca: ' + WRITERS[code] + '. Instalator przekaże aplikacji kod polecający „' + code + '”, a my podziękujemy za polecenie; cena jest ta sama. Jeśli na Macu aplikacja go nie wpisze, wpisz go w Ustawieniach → Subskrypcja.'
    : 'Recommended by ' + WRITERS[code] + '. The installer passes the referral code “' + code + '” to the app, and we thank them for it; the price is the same. If on a Mac the app doesn’t fill it in, type it under Settings → Subscription.';
  note.hidden = false;
})();
