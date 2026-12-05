// Kalkulator ZUS i składki zdrowotnej 2027 (zmiany-2027/kalkulator-zus-2027.html). It runs in the browser and sends
// nothing anywhere: no requests, no storage. policz() is plain arithmetic, checked by tests/test_site_calculator.py with
// node; the rest only reads the form and writes the result. Sources of every constant: zmiany-2027/zus-2027.html.
(function (root) {
  'use strict';
  var R = {
    placaMinimalna: 4950,            // Dz.U. 2026 poz. 1213
    placaMinimalna2026: 4806,        // the minimum in January 2027: the health contribution year starts on 1 February
    prognozowane: 10033,             // M.P. 2026 poz. 1098; duży ZUS = 60%
    emerytalna: 0.1952, rentowa: 0.08, chorobowa: 0.0245, wypadkowa: 0.0167, fp: 0.0245,
    zdrowotnaSkala: 0.09, zdrowotnaLiniowy: 0.049, zdrowotnaRyczalt: 0.09,
    // Ryczałt: 60% / 100% / 180% of the GUS Q4 average wage. The 2027 one comes about 20 January 2027; until then the
    // 2026 one (Q4 2025: 9228,64 zł, ZUS's notice), shown as such.
    przecietneQ4: 9228.64, przecietneQ4Rok: 2026,
    limitLiniowy: 15100              // M.P. 2026 poz. 1163
  };

  function grosze(x) { return Math.round((x + 1e-9) * 100) / 100; }

  // in: {zus: 'duzy'|'maly'|'start', chorobowa: bool, forma: 'skala'|'liniowy'|'ryczalt', dochod, przychodRoczny}
  // out: every contribution a month, rounded to the grosz as on a declaration.
  function policz(inp) {
    var out = { pozycje: [], uwagi: [] };
    var podstawa = inp.zus === 'duzy' ? grosze(R.prognozowane * 0.6) : inp.zus === 'maly' ? grosze(R.placaMinimalna * 0.3) : 0;
    out.podstawa = podstawa;
    var spoleczne = 0;
    if (podstawa) {
      var lista = [['Emerytalna (19,52%)', R.emerytalna], ['Rentowa (8%)', R.rentowa]];
      if (inp.chorobowa) lista.push(['Chorobowa (2,45%)', R.chorobowa]);
      lista.push(['Wypadkowa (1,67%)', R.wypadkowa]);
      lista.forEach(function (p) { var k = grosze(podstawa * p[1]); out.pozycje.push([p[0], k]); spoleczne += k; });
      if (podstawa >= R.placaMinimalna) {
        var fp = grosze(podstawa * R.fp);
        out.pozycje.push(['Fundusz Pracy i Solidarnościowy (2,45%)', fp]);
        out.fp = fp;
      }
    }
    out.spoleczne = grosze(spoleczne);
    out.fp = out.fp || 0;
    var minimum = grosze(R.placaMinimalna * 0.09);
    if (inp.forma === 'ryczalt') {
      var p = Number(inp.przychodRoczny) || 0;
      var proc = p <= 60000 ? 0.6 : p <= 300000 ? 1 : 1.8;
      out.zdrowotna = grosze(grosze(R.przecietneQ4 * proc) * R.zdrowotnaRyczalt);
      out.zdrowotnaTymczasowa = true;
      out.uwagi.push('Próg liczy się od rocznego przychodu pomniejszonego o zapłacone składki społeczne, jeśli nie odliczasz ich w podatku.');
      out.uwagi.push('Składka zdrowotna na ryczałcie: kwoty z ' + R.przecietneQ4Rok + ' r. Kwoty na 2027 r. będą po danych GUS za IV kwartał 2026 r. (około 20 stycznia 2027 r.).');
    } else {
      var stawka = inp.forma === 'liniowy' ? R.zdrowotnaLiniowy : R.zdrowotnaSkala;
      var podstawaZdr = Math.max(0, (Number(inp.dochod) || 0) - spoleczne);   // the base: income less the social contributions (not FP)
      var zdr = grosze(podstawaZdr * stawka);
      out.zdrowotnaMinimum = zdr < minimum;
      out.zdrowotna = Math.max(zdr, minimum);
      out.zdrowotnaStyczen = Math.max(zdr, grosze(R.placaMinimalna2026 * 0.09));
      out.uwagi.push('Składka zdrowotna od lutego 2027 r. Za styczeń minimum to jeszcze ' + zl(grosze(R.placaMinimalna2026 * 0.09)) + '.');
      if (inp.forma === 'liniowy') out.uwagi.push('Zapłaconą składkę zdrowotną odliczysz w 2027 r. najwyżej do ' + zl(R.limitLiniowy) + '.');
    }
    if (inp.zus === 'start') out.uwagi.push('Ulga na start: przez pierwsze 6 miesięcy płacisz tylko składkę zdrowotną.');
    out.razem = grosze(out.spoleczne + out.fp + out.zdrowotna);
    return out;
  }

  function zl(x) {
    var s = x.toFixed(2).replace('.', ',');
    var parts = s.split(',');
    if (parts[0].length > 4) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parts.join(',') + ' zł';
  }

  function polaczFormularz(doc) {
    var form = doc.getElementById('kalkulator');
    if (!form) return;
    var out = doc.getElementById('wynik');
    function pokaz() {
      var f = form.elements;
      var forma = f.forma.value;
      doc.getElementById('pole-dochod').hidden = forma === 'ryczalt';
      doc.getElementById('pole-przychod').hidden = forma !== 'ryczalt';
      f.chorobowa.disabled = f.zus.value === 'start';
      var w = policz({ zus: f.zus.value, chorobowa: f.chorobowa.checked && f.zus.value !== 'start', forma: forma,
                       dochod: parseKwota(f.dochod.value), przychodRoczny: parseKwota(f.przychod.value) });
      var rows = w.pozycje.map(function (p) { return '<tr><td>' + p[0] + '</td><td class="n">' + zl(p[1]) + '</td></tr>'; });
      if (w.podstawa) rows.push('<tr><td><b>Składki społeczne razem</b></td><td class="n"><b>' + zl(grosze(w.spoleczne + w.fp)) + '</b></td></tr>');
      rows.push('<tr><td>Składka zdrowotna' + (w.zdrowotnaMinimum ? ' (minimum)' : '') + (w.zdrowotnaTymczasowa ? ' <span class="draft">kwoty 2026</span>' : '') +
                '</td><td class="n">' + zl(w.zdrowotna) + '</td></tr>');
      rows.push('<tr><td><b>Razem miesięcznie</b></td><td class="n"><b>' + zl(w.razem) + '</b></td></tr>');
      out.innerHTML = '<p class="total">' + zl(w.razem) + ' miesięcznie</p>' +
        (w.podstawa ? '<p class="small">Podstawa składek społecznych: ' + zl(w.podstawa) + '.</p>' : '') +
        '<table><tbody>' + rows.join('') + '</tbody></table>' +
        '<ul class="small">' + w.uwagi.map(function (u) { return '<li>' + u + '</li>'; }).join('') + '</ul>';
    }
    form.addEventListener('input', pokaz);
    form.addEventListener('change', pokaz);
    form.addEventListener('submit', function (e) { e.preventDefault(); pokaz(); });
    pokaz();
  }

  function parseKwota(s) {
    var n = parseFloat(String(s || '').replace(/[\s ]/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  var api = { R: R, policz: policz, zl: zl, parseKwota: parseKwota };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', function () { polaczFormularz(root.document); });
    else polaczFormularz(root.document);
  }
})(typeof window !== 'undefined' ? window : null);
