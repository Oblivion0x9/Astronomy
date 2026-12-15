/* Laboratorio · scala logaritmica dell'universo (potenze di dieci) */
(function () {
  const cv = V.$('#scCanvas'), S = V.$('#scExp'), tag = V.$('#scTag'), mOut = V.$('#scMeters'), nameOut = V.$('#scName');
  const OBJ = [
    [-35, 'Lunghezza di Planck', 'La scala più piccola che abbia senso in fisica.'],
    [-18, 'Quark', 'Nessuno ne ha mai misurato una dimensione: puntiforme.'],
    [-15, 'Protone', 'Il nucleo dell’idrogeno. Un femtometro.'],
    [-10, 'Atomo', 'Nuvola di elettroni attorno a un nucleo minuscolo.'],
    [-9, 'DNA', 'La doppia elica: due nanometri di larghezza.'],
    [-5, 'Globulo rosso', 'Cellula che trasporta l’ossigeno.'],
    [-3, 'Formica', 'Qualche millimetro.'],
    [0, 'Essere umano', 'Circa 1,7 metri. Tu sei qui.'],
    [4, 'Monte Everest', 'Quasi 9 km di roccia.'],
    [6, 'Terra', 'Raggio 6 371 km.'],
    [9, 'Sole', 'Un milione di Terre entrerebbero dentro.'],
    [11, 'Terra – Sole', '150 milioni di km: un’unità astronomica.'],
    [13, 'Sistema Solare', 'Fino all’orbita di Nettuno.'],
    [16, 'Anno luce', 'La distanza che la luce fa in un anno.'],
    [21, 'Via Lattea', 'La nostra galassia: 100 000 anni luce.'],
    [24, 'Ammasso di galassie', 'Migliaia di galassie legate dalla gravità.'],
    [27, 'Universo osservabile', 'Tutto ciò che possiamo vedere: 93 miliardi di anni luce.'],
  ];
  const sup = (n) => ('' + n).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  function nearest(x) { let best = OBJ[0]; for (const o of OBJ) if (Math.abs(o[0] - x) < Math.abs(best[0] - x)) best = o; return best; }
  function ui() { const x = +S.value, o = nearest(x); mOut.textContent = '10' + sup(Math.round(x)) + ' m'; nameOut.textContent = o[1]; tag.textContent = o[2]; }
  S.addEventListener('input', ui);
  function draw() {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const x = +S.value, EXMIN = -35, EXMAX = 27;
    // cerchio rappresentativo: raggio in log mappato su una fascia visibile e ciclica
    const cx = w / 2, cy = h * 0.42, frac = (x - EXMIN) / (EXMAX - EXMIN);
    const Rr = Math.min(w, h) * (0.08 + 0.26 * (0.5 + 0.5 * Math.sin(frac * Math.PI * 8)));
    const hue = frac;
    const col = [Math.round(120 + 135 * hue), Math.round(130 + 60 * Math.sin(hue * 6)), Math.round(255 - 120 * hue)];
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rr * 1.6); g.addColorStop(0, `rgba(${col},.9)`); g.addColorStop(0.5, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rr * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(${col},.8)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
    // punti di contesto dentro (per dare scala): piccoli puntini
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, rr = Rr * (0.3 + 0.6 * ((i * 7) % 10) / 10); ctx.fillStyle = `rgba(255,255,255,${0.1 + 0.1 * Math.sin(i)})`; ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.5, 1.5); }
    // scala a potenze di dieci in basso
    const by = h - 36, bx0 = 30, bx1 = w - 30;
    ctx.strokeStyle = 'rgba(120,140,170,.3)'; ctx.beginPath(); ctx.moveTo(bx0, by); ctx.lineTo(bx1, by); ctx.stroke();
    ctx.font = '9px "JetBrains Mono",monospace';
    for (let e = EXMIN; e <= EXMAX; e += 2) { const px = bx0 + (e - EXMIN) / (EXMAX - EXMIN) * (bx1 - bx0); ctx.strokeStyle = 'rgba(120,140,170,.25)'; ctx.beginPath(); ctx.moveTo(px, by - 3); ctx.lineTo(px, by + 3); ctx.stroke(); if (e % 6 === 0) { ctx.fillStyle = 'rgba(154,160,180,.7)'; ctx.textAlign = 'center'; ctx.fillText('10' + sup(e), px, by + 16); } }
    OBJ.forEach((o) => { const px = bx0 + (o[0] - EXMIN) / (EXMAX - EXMIN) * (bx1 - bx0); ctx.fillStyle = 'rgba(154,110,255,.6)'; ctx.beginPath(); ctx.arc(px, by, 2, 0, Math.PI * 2); ctx.fill(); });
    const pxc = bx0 + frac * (bx1 - bx0); ctx.strokeStyle = '#9a6cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pxc, by - 10); ctx.lineTo(pxc, by + 10); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = `rgb(${col})`; ctx.textAlign = 'center'; ctx.font = '600 15px "Space Grotesk",sans-serif';
    ctx.fillText(nearest(x)[1], cx, cy + Rr + 26 > by - 20 ? cy - Rr - 14 : cy + Rr + 26);
    ctx.textAlign = 'left';
  }
  V.register({ el: V.$('#scale'), init: ui, update: draw });
})();
