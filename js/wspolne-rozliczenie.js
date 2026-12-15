// Kalkulator wspólnego rozliczenia z małżonkiem (zmiany-2027/kalkulator-wspolnego-rozliczenia.html). It runs in the
// browser and sends nothing anywhere: no requests, no storage. policz() is plain arithmetic, checked by
// tests/test_site_joint_calculator.py with node, which also checks that SKALA is the app's (networth/tax_figures.py).
(function (root) {
  'use strict';
  // The tax scale (art. 27 ust. 1 of the PIT act, Dz.U. 2026 poz. 592), the same for 2026 and 2027.
  var SKALA = { prog: 120000, nizsza: 0.12, wyzsza: 0.32, kwotaZmniejszajaca: 3600 };

  // Tax on the scale from a year's base, never below zero, in whole złoty (Ordynacja podatkowa art. 63 § 1).
  function podatek(podstawa) {
    var b = Math.max(0, podstawa), t = b <= SKALA.prog
      ? b * SKALA.nizsza - SKALA.kwotaZmniejszajaca
      : SKALA.prog * SKALA.nizsza - SKALA.kwotaZmniejszajaca + (b - SKALA.prog) * SKALA.wyzsza;
    return Math.max(0, Math.round(t + 1e-9));
  }

  // in: {ja, malzonek}: each one's income for the year after what comes off income (the base, in whole złoty)
  // out: each one's tax filed separately and their sum, the tax filed together (twice the tax on half the combined
  // income, art. 6 ust. 2), and how much lower it is together (never negative: together is never higher).
  function policz(inp) {
    var a = Math.round(Math.max(0, Number(inp.ja) || 0)), b = Math.round(Math.max(0, Number(inp.malzonek) || 0));
    var osobnoJa = podatek(a), osobnoMalzonek = podatek(b), osobno = osobnoJa + osobnoMalzonek;
    var razem = 2 * podatek((a + b) / 2);
    return { osobnoJa: osobnoJa, osobnoMalzonek: osobnoMalzonek, osobno: osobno, razem: razem, roznica: osobno - razem };
  }

  function zl(x) {
    var s = String(Math.round(x));
    if (s.length > 4) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s + ' zł';
  }

  function parseKwota(s) {
    var n = parseFloat(String(s || '').replace(/[\s ]/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  function polaczFormularz(doc) {
    var form = doc.getElementById('kalkulator');
    if (!form) return;
    var out = doc.getElementById('wynik');
    function pokaz() {
      var f = form.elements, w = policz({ ja: parseKwota(f.ja.value), malzonek: parseKwota(f.malzonek.value) });
      function kw(x) { return zl(x).replace(/ /g, '&nbsp;'); }   // an amount never breaks across lines
      out.innerHTML = '<p class="total">' + (w.roznica > 0
          ? 'Razem podatek jest niższy o ' + kw(w.roznica)
          : 'Razem i osobno podatek jest taki sam') + '</p>' +
        '<table><tbody>' +
        '<tr><td>Osobno: pierwszy dochód</td><td class="n">' + kw(w.osobnoJa) + '</td></tr>' +
        '<tr><td>Osobno: drugi dochód</td><td class="n">' + kw(w.osobnoMalzonek) + '</td></tr>' +
        '<tr><td><b>Osobno razem</b></td><td class="n"><b>' + kw(w.osobno) + '</b></td></tr>' +
        '<tr><td><b>Wspólnie</b></td><td class="n"><b>' + kw(w.razem) + '</b></td></tr>' +
        '</tbody></table>' +
        '<p class="small">Podatek przed ulgami odliczanymi od podatku, np. ulgą na dzieci; w pełnych złotych.</p>';
    }
    form.addEventListener('input', pokaz);
    form.addEventListener('change', pokaz);
    form.addEventListener('submit', function (e) { e.preventDefault(); pokaz(); });
    pokaz();
  }

  var api = { SKALA: SKALA, podatek: podatek, policz: policz, zl: zl, parseKwota: parseKwota };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', function () { polaczFormularz(root.document); });
    else polaczFormularz(root.document);
  }
})(typeof window !== 'undefined' ? window : null);
