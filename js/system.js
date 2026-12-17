// The download page: which of the three buttons is for the computer the visitor is on. The other two turn into
// outlines and a line under them says what was recognised. A phone, another system, or no JavaScript: three equal
// buttons, as written. A Mac's processor is known only to some browsers, and only their "arm" is certain (a browser
// running translated on Apple silicon says x86): otherwise both Mac buttons stay filled and the line points at
// "Which Mac?". Nothing is sent or kept.
(function () {
  var buttons = document.querySelectorAll('a.btn[data-os]'), line = document.getElementById('system');
  if (!buttons.length || !line) return;
  var nav = navigator, ua = nav.userAgent || '', pl = document.documentElement.lang === 'pl';
  var phone = /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  var os = phone ? '' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : '';
  var SAYS = {
    'windows': ['This computer runs Windows: the first button is the one for it.', 'Na tym komputerze działa Windows: pierwszy przycisk jest dla niego.'],
    'mac': ['This computer is a Mac. Which of the two buttons? See “Which Mac?” below.', 'Ten komputer to Mac. Który z dwóch przycisków? Zobacz „Który Mac?” niżej.'],
    'mac-apple': ['This computer is a Mac with Apple silicon: the second button is the one for it.', 'Ten komputer to Mac z procesorem Apple: drugi przycisk jest dla niego.']
  };
  function mark(which) {
    for (var i = 0; i < buttons.length; i++) {
      var mine = buttons[i].getAttribute('data-os').indexOf(which) === 0;
      buttons[i].className = mine ? 'btn' : 'btn other';
    }
    line.textContent = SAYS[which][pl ? 1 : 0];
    line.hidden = false;
  }
  if (!os) return;
  mark(os);
  var more = os === 'mac' && nav.userAgentData;
  if (more && more.getHighEntropyValues) {
    more.getHighEntropyValues(['architecture']).then(function (v) {
      if (v && v.architecture === 'arm') mark('mac-apple');
    }, function () {});
  }
})();
