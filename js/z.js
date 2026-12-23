// A beta code asked for on the news form (2026-12-23). A link in one of our posts carries a short word saying which
// post it was (dorobek.app/dla-b2b/?z=4p): the same word for everyone who follows that link, nothing about the
// visitor. While "I want to test the beta" is ticked this puts it in the form's hidden field (so it is sent only
// with a request, when the form's button is pressed), and it carries it along the beta line's link to the page with
// the form. It also makes Windows or Mac a must once the box is ticked. The script itself sends and keeps nothing;
// with no JavaScript the form still works, and the server asks for the system.
(function () {
  var m = /[?&]z=([a-z0-9]{1,12})(?:&|$)/.exec(location.search), word = m ? m[1] : '';
  var forms = document.querySelectorAll('form.signup');
  for (var i = 0; i < forms.length; i++) {
    (function (form) {
      var tick = form.querySelector('input[name="beta"]'), z = form.querySelector('input[name="z"]');
      if (!tick) return;
      var radios = form.querySelectorAll('input[name="system"]');
      function need() {
        for (var j = 0; j < radios.length; j++) {
          radios[j].required = tick.checked;
          if (!tick.checked) radios[j].checked = false;   // unticked: no system is sent either
        }
        if (z) z.value = tick.checked ? word : '';
      }
      tick.addEventListener('change', need);
      need();
    })(forms[i]);
  }
  if (!word) return;
  var links = document.querySelectorAll('#beta a[href*="download.html#"]');
  for (var k = 0; k < links.length; k++) {
    links[k].setAttribute('href', links[k].getAttribute('href').replace(/\.html(\?[^#]*)?#/, function (all, q) {
      return '.html' + (q ? q + '&' : '?') + 'z=' + word + '#';
    }));
  }
})();
