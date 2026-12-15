// Kalkulator IKE i IKZE (zmiany-2027/kalkulator-ike-ikze-2027.html). It runs in the browser and sends nothing
// anywhere: no requests, no storage. policz() is plain arithmetic, checked by tests/test_site_ike_calculator.py with
// node, which also checks that LIMITY are the app's TAX_LIMITS (networth/static/js/46-investments.js).
(function (root) {
  'use strict';
  // Payment limits a year: IKE 3×, IKZE 1,2× and IKZE for someone running a business 1,8× the forecast average wage.
  var LIMITY = {
    2026: { IKE: 28260, IKZE: 11304, IKZEself: 16956 },             // M.P. 2025 poz. 1202, M.P. 2025 poz. 1156
    2027: { IKE: 30099, IKZE: 12039.6, IKZEself: 18059.4 }          // M.P. 2026 poz. 1081, M.P. 2026 poz. 1062
  };
  var WYPLATA = 0.10;   // tax on an IKZE payout after 65 (art. 30 ust. 1 pkt 14 of the PIT act)

  function grosze(x) { return Math.round((x + 1e-9) * 100) / 100; }

  // in: {konto: 'IKE'|'IKZE'|'IKZEself', rok, wplacono, forma: 'skala12'|'skala32'|'liniowy'|'ryczalt', ryczalt (%)}
  // out: the year's limit and what's left of it; for an IKZE also the tax a payment takes off at the form's rate, and
  // the 10% taken from the same amount at payout (without any gain on it).
  function policz(inp) {
    var L = LIMITY[inp.rok] || LIMITY[2027], limit = L[inp.konto] || L.IKE, wplacono = Math.max(0, Number(inp.wplacono) || 0);
    var out = { limit: limit, zostalo: grosze(Math.max(0, limit - wplacono)), nadwyzka: grosze(Math.max(0, wplacono - limit)) };
    if (inp.konto === 'IKE') return out;
    var stawka = inp.forma === 'skala12' ? 12 : inp.forma === 'skala32' ? 32 : inp.forma === 'liniowy' ? 19 : Number(inp.ryczalt) || 0;
    out.stawka = stawka;
    out.ulgaZostalo = grosze(out.zostalo * stawka / 100);
    out.ulgaLimit = grosze(limit * stawka / 100);
    out.wyplataZostalo = grosze(out.zostalo * WYPLATA);
    out.wyplataLimit = grosze(limit * WYPLATA);
    return out;
  }

  function zl(x) {
    var s = x.toFixed(2).replace('.', ',');
    var parts = s.split(',');
    if (parts[0].length > 4) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parts.join(',') + ' zł';
  }

  function parseKwota(s) {
    var n = parseFloat(String(s || '').replace(/[\s ]/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  // Until 31 December the payments count for this year; from January, for the new one.
  function rokDomyslny(today) { return Math.min(2027, Math.max(2026, today.getFullYear())); }

  function polaczFormularz(doc) {
    var form = doc.getElementById('kalkulator');
    if (!form) return;
    var out = doc.getElementById('wynik');
    form.elements.rok.value = String(rokDomyslny(new Date()));
    function pokaz() {
      var f = form.elements, konto = f.konto.value, ikze = konto !== 'IKE';
      doc.getElementById('pole-forma').hidden = !ikze;
      doc.getElementById('pole-ryczalt').hidden = !ikze || f.forma.value !== 'ryczalt';
      var w = policz({ konto: konto, rok: Number(f.rok.value), wplacono: parseKwota(f.wplacono.value), forma: f.forma.value, ryczalt: parseKwota(f.ryczalt.value) });
      function kw(x) { return zl(x).replace(/ /g, '&nbsp;'); }   // an amount never breaks across lines
      var html = '<p class="total">' + kw(w.zostalo) + ' do limitu</p>' +
        '<p class="small">Limit na ' + f.rok.value + ' r.: ' + kw(w.limit) + '.' +
        (w.nadwyzka ? ' Wpłaty przekraczają limit o ' + kw(w.nadwyzka) + ': instytucja zwróci nadwyżkę.' : '') + '</p>';
      if (ikze) {
        html += '<table><tbody>' +
          '<tr><td>Wpłata tego, co zostało: odliczysz od podatku (' + String(w.stawka).replace('.', ',') + '%)</td><td class="n">' + kw(w.ulgaZostalo) + '</td></tr>' +
          '<tr><td>Od tej kwoty przy wypłacie po 65. roku życia zapłacisz 10%</td><td class="n">' + kw(w.wyplataZostalo) + '</td></tr>' +
          '<tr><td><b>Cały limit: odliczenie od podatku</b></td><td class="n"><b>' + kw(w.ulgaLimit) + '</b></td></tr>' +
          '<tr><td>Cały limit: 10% przy wypłacie</td><td class="n">' + kw(w.wyplataLimit) + '</td></tr>' +
          '</tbody></table>' +
          '<p class="small">10% liczy się od wszystkiego, co wypłacasz, razem z zyskiem; tu pokazujemy je od samej wpłaty.</p>';
      }
      out.innerHTML = html;
    }
    form.addEventListener('input', pokaz);
    form.addEventListener('change', pokaz);
    form.addEventListener('submit', function (e) { e.preventDefault(); pokaz(); });
    pokaz();
  }

  var api = { LIMITY: LIMITY, policz: policz, zl: zl, parseKwota: parseKwota, rokDomyslny: rokDomyslny };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', function () { polaczFormularz(root.document); });
    else polaczFormularz(root.document);
  }
})(typeof window !== 'undefined' ? window : null);
