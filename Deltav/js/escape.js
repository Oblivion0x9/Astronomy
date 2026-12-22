/* Velocità di fuga · quanto devi andare veloce per non tornare più */
(function () {
  const C = 299792; // km/s
  const BODIES = [
    { n: 'Luna', v: 2.38 },
    { n: 'Marte', v: 5.03 },
    { n: 'Terra', v: 11.19 },
    { n: 'Giove', v: 59.5 },
    { n: 'Sole', v: 617.5 },
    { n: 'Nana bianca (Sirio B)', v: 6800 },
    { n: 'Stella di neutroni', v: 176000 },
    { n: 'Buco nero (orizzonte)', v: 299792 }
  ];
  const sel = V.$('#escSel'), big = V.$('#escBig'), sub = V.$('#escSub'), wrap = V.$('#escBars');
  if (!sel) return;
  const vmin = Math.log10(2), vmax = Math.log10(C);
  BODIES.forEach((b, i) => sel.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + b.n + '</option>'));
  BODIES.forEach((b, i) => {
    const pct = (Math.log10(b.v) - vmin) / (vmax - vmin) * 100;
    wrap.insertAdjacentHTML('beforeend', '<div class="bar" data-i="' + i + '"><span>' + b.n + '</span><div class="track"><i style="width:' + pct.toFixed(1) + '%"></i></div><em>' + fmt(b.v) + '</em></div>');
  });
  function fmt(v) { return v >= 1000 ? Math.round(v).toLocaleString('it-IT') + ' km/s' : v.toFixed(2).replace('.', ',') + ' km/s'; }
  function pick(i) {
    const b = BODIES[i];
    big.textContent = fmt(b.v);
    const frac = b.v / C;
    sub.textContent = frac >= 0.01 ? 'cioè il ' + (frac * 100).toFixed(frac >= 0.1 ? 0 : 1).replace('.', ',') + '% della velocità della luce' : 'circa ' + Math.round(C / b.v).toLocaleString('it-IT') + ' volte più lenta della luce';
    V.$$('#escBars .bar').forEach(el => el.classList.toggle('on', +el.dataset.i === i));
  }
  sel.addEventListener('change', () => pick(+sel.value));
  sel.value = 2; pick(2); // Terra
})();
