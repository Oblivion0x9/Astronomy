if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
/* III · L'esperimento di Bertozzi (MIT, 1964): tempo di volo di elettroni su 8,4 m e calorimetro finale */
(function () {
  const cv = V.$('#tubeCanvas'), plot = V.$('#bzPlot');
  const ME = 0.51099895, C = 299792458, LEN = 8.4;
  const beta = (K) => { const g = 1 + K / ME; return Math.sqrt(1 - 1 / (g * g)); };
  const tof = (b) => LEN / (b * C) * 1e9;                       // ns
  const SLOW = 1e8;                                             // 28 ns → 2,8 s sullo schermo
  let shot = null, heat = 0, heatT = 0, flash = 0;
  const btns = V.$$('#shots button');
  btns.forEach((b, i) => {
    if (i === btns.length - 1) b.classList.add('last');
    b.addEventListener('click', () => {
      const K = +b.dataset.v, bb = beta(K);
      btns.forEach((x) => x.classList.remove('run')); b.classList.add('run');
      shot = { K, b: bb, t: 0, T: tof(bb), btn: b, i };
    });
  });
  function finishShot(s) {
    const pct = s.b * 100, it = (x, d) => x.toFixed(d).replace('.', ',');
    const txt = pct > 99.9 ? it(pct, 2) : pct > 99 ? it(pct, 1) : Math.round(pct), ns = it(s.T, 1);
    const msg = s.i === 0 ? `velocità misurata: ${txt}% della luce · ${ns} ns`
      : s.i === 1 ? `sale solo al ${txt}% · ${ns} ns`
      : s.i === 2 ? `arriva a fatica al ${txt}% · ${ns} ns`
      : `${txt}% · volo fisso a ${ns} ns · inchiodati!`;
    s.btn.querySelector('span').textContent = msg;
    s.btn.classList.remove('run'); s.btn.classList.add('done');
    heatT = Math.min(1, s.K / 15 * 0.9 + 0.06); flash = 1;
  }
  function drawTube(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const x0 = w * 0.08, x1 = w * 0.86, ty = h * 0.5, th = Math.max(20, Math.min(h * 0.13, 46));
    heat += (heatT - heat) * Math.min(1, dt * 1.5); flash = Math.max(0, flash - dt * 0.8);
    // acceleratore
    ctx.strokeStyle = '#ffa63d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x0 - w * 0.065, ty - th * 0.45, w * 0.055, th * 0.9, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 - w * 0.05, ty); ctx.lineTo(x0 - w * 0.025, ty); ctx.stroke();
    // tubo a vuoto
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, a] of [[10, 0.08], [2, 0.9]]) { ctx.strokeStyle = `rgba(127,184,255,${a})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.roundRect(x0, ty - th / 2, x1 - x0, th, th / 2); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1.5;
    // bobine di focalizzazione / sensori
    for (let k = 1; k <= 6; k++) { const x = x0 + (x1 - x0) * k / 7; ctx.strokeStyle = 'rgba(127,184,255,.7)'; ctx.beginPath(); ctx.ellipse(x, ty, th * 0.22, th * 0.95, 0, 0, Math.PI * 2); ctx.stroke(); }
    // bersaglio di alluminio che si scalda
    const hot = heat;
    const g = ctx.createRadialGradient(x1 + 6, ty, 2, x1 + 6, ty, th * 1.6); g.addColorStop(0, `rgba(255,${Math.round(120 + 60 * hot)},60,${0.25 + 0.6 * hot + flash * 0.3})`); g.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x1 + 6, ty, th * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffa63d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x1 + 6, ty, th * 0.18, th * 0.85, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1.5;
    // termometro
    const tx = w * 0.94, tt = ty - th * 1.6, tb = ty + th * 1.0, tr = Math.max(9, th * 0.32);
    ctx.strokeStyle = 'rgba(232,236,242,.85)'; ctx.beginPath(); ctx.roundRect(tx - tr * 0.45, tt, tr * 0.9, tb - tt, tr * 0.45); ctx.stroke(); ctx.beginPath(); ctx.arc(tx, tb + tr * 0.6, tr, 0, Math.PI * 2); ctx.stroke();
    for (let k = 1; k < 6; k++) { const yy = tt + (tb - tt) * k / 6; ctx.beginPath(); ctx.moveTo(tx + tr * 0.45, yy); ctx.lineTo(tx + tr * 0.9, yy); ctx.stroke(); }
    ctx.fillStyle = '#ffa63d'; const fh = (tb - tt - 6) * Math.min(1, heat); ctx.fillRect(tx - tr * 0.25, tb - fh, tr * 0.5, fh + 4); ctx.beginPath(); ctx.arc(tx, tb + tr * 0.6, tr * 0.7, 0, Math.PI * 2); ctx.fill();
    // righello reale
    const ry = ty + th * 1.25 + 12;
    ctx.strokeStyle = 'rgba(152,162,179,.5)'; ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(x1, ry); ctx.stroke();
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.font = `${Math.max(9, Math.min(11, w / 70))}px "JetBrains Mono",monospace`;
    for (let m = 0; m <= 8; m++) { const x = x0 + (x1 - x0) * m / 8.4; ctx.beginPath(); ctx.moveTo(x, ry - 4); ctx.lineTo(x, ry + 4); ctx.stroke(); if ((w > 500 || m % 2 === 0) && m < 8) ctx.fillText(m + ' m', x - 8, ry + 17); }
    ctx.fillText('8,4 m', x1 - 14, ry + 17);
    // tiro in corso: elettroni (arancio) e un lampo di luce di riferimento (azzurro)
    if (shot) {
      shot.t += dt;
      const tl = shot.t / (28.02e-9 * SLOW), te = shot.t / (shot.T * 1e-9 * SLOW);
      const lx = x0 + (x1 - x0) * Math.min(1, tl), ex = x0 + (x1 - x0) * Math.min(1, te);
      ctx.globalCompositeOperation = 'lighter';
      if (tl < 1.15) { const gl = ctx.createRadialGradient(lx, ty, 0, lx, ty, th * 0.6); gl.addColorStop(0, 'rgba(188,220,255,.9)'); gl.addColorStop(1, 'rgba(127,184,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx, ty, th * 0.6, 0, Math.PI * 2); ctx.fill(); }
      for (let k = 0; k < 5; k++) { const xx = ex - k * 7; if (xx < x0) break; ctx.fillStyle = `rgba(255,190,110,${1 - k * 0.18})`; ctx.beginPath(); ctx.arc(xx, ty + (k % 2 ? 2 : -2), 3.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ffcf8a'; ctx.font = `600 ${Math.max(11, Math.min(14, w / 55))}px "JetBrains Mono",monospace`;
      const shown = Math.min(shot.T, shot.t / SLOW * 1e9);
      ctx.fillText(`tempo di volo: ${shown.toFixed(1).replace('.', ',')} ns`, x0, 20);
      ctx.fillStyle = 'rgba(188,220,255,.85)'; ctx.font = `${Math.max(9, Math.min(11, w / 70))}px "JetBrains Mono",monospace`;
      ctx.fillText('azzurro: un lampo di luce partito insieme · 28,0 ns', x0, 38);
      if (te >= 1 && !shot.done) { shot.done = true; finishShot(shot); }
      if (te > 1.6 && tl > 1.6) shot = null;
    } else {
      ctx.fillStyle = 'rgba(152,162,179,.8)'; ctx.font = `${Math.max(10, Math.min(12, w / 60))}px "JetBrains Mono",monospace`;
      ctx.fillText(w < 520 ? 'scegli un tiro · tempo rallentato 10⁸ volte' : 'scegli un tiro qui sotto · tempo rallentato 100 milioni di volte', x0, 20);
    }
  }

  /* grafico velocità–energia */
  const kS = V.$('#bzK'), kO = V.$('#bzKOut'), oN = V.$('#bzN'), oE = V.$('#bzE'), oG = V.$('#bzG'), oT = V.$('#bzT'), oD = V.$('#bzD');
  const Kof = (s) => 0.01 * Math.pow(2000, s), sOf = (K) => Math.log(K / 0.01) / Math.log(2000);
  const pct = (b) => (b >= 1 ? Math.round(b * 100) + '' : b * 100 >= 99.99 ? (b * 100).toFixed(4) : b * 100 >= 99 ? (b * 100).toFixed(2) : (b * 100).toFixed(1)).replace('.', ',') + '%';
  function ui() {
    const K = Kof(+kS.value), bN = Math.sqrt(2 * K / ME), bE = beta(K), g = 1 + K / ME;
    kO.textContent = (K < 1 ? K.toFixed(3) : K.toFixed(2)).replace('.', ',') + ' MeV';
    oN.textContent = pct(bN) + ' c'; oN.className = bN > 1 ? 'bad' : '';
    oE.textContent = pct(bE) + ' c'; oE.className = 'amb';
    oG.textContent = g.toFixed(g < 10 ? 3 : 1).replace('.', ',');
    oT.textContent = tof(bE).toFixed(2).replace('.', ',') + ' ns';
    const miss = (1 - bE) * C;
    oD.textContent = miss > 1000 ? Math.round(miss / 1000).toLocaleString('it-IT') + ' km/s' : Math.round(miss).toLocaleString('it-IT') + ' m/s';
  }
  kS.addEventListener('input', ui);
  let pd = false;
  const setFrom = (e) => { const p = V.local(e, plot), x0 = 46, x1 = plot.clientWidth - 14; kS.value = V.clamp((p.x - x0) / (x1 - x0), 0, 1); V.paint(kS); ui(); };
  plot.addEventListener('pointerdown', (e) => { pd = true; setFrom(e); plot.setPointerCapture(e.pointerId); });
  plot.addEventListener('pointermove', (e) => pd && setFrom(e));
  plot.addEventListener('pointerup', () => (pd = false));
  function drawPlot() {
    const { ctx, w, h } = V.fit2D(plot, 2);
    ctx.clearRect(0, 0, w, h);
    const x0 = 46, x1 = w - 14, y0 = h - 40, y1 = 28, bmax = 1.5;
    const X = (s) => x0 + (x1 - x0) * s, Y = (b) => y0 - (y0 - y1) * b / bmax;
    ctx.font = '10px "JetBrains Mono",monospace'; ctx.fillStyle = 'rgba(152,162,179,.8)'; ctx.strokeStyle = 'rgba(127,184,255,.1)';
    [0.01, 0.1, 1, 10].forEach((K) => { const x = X(sOf(K)); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0); ctx.stroke(); ctx.fillText((K + ' MeV').replace('.', ','), x - 14, y0 + 16); });
    [0, 0.5, 1, 1.5].forEach((b) => { const y = Y(b); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.fillText(b === 1 ? 'c' : (b + '').replace('.', ',') + 'c', 8, y + 3); });
    // la barriera c
    ctx.strokeStyle = 'rgba(255,74,61,.8)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x0, Y(1)); ctx.lineTo(x1, Y(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,74,61,.9)'; ctx.fillText('VELOCITÀ DELLA LUCE', x0 + 6, Y(1) - 6);
    // Newton
    ctx.strokeStyle = 'rgba(232,236,242,.6)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const s = i / 200, b = Math.sqrt(2 * Kof(s) / ME); if (b > bmax) { ctx.lineTo(X(s), Y(bmax)); break; } i ? ctx.lineTo(X(s), Y(b)) : ctx.moveTo(X(s), Y(b)); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(232,236,242,.75)'; ctx.fillText('NEWTON', X(sOf(0.6)) - 10, Y(1.42));
    // Einstein
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, a] of [[7, 0.15], [2.2, 1]]) { ctx.strokeStyle = `rgba(127,184,255,${a})`; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const s = i / 200, b = beta(Kof(s)); i ? ctx.lineTo(X(s), Y(b)) : ctx.moveTo(X(s), Y(b)); } ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1;
    ctx.fillStyle = '#7fb8ff'; ctx.fillText('EINSTEIN', X(0.86), Y(0.88));
    // tiri di Bertozzi
    [0.5, 1, 1.5, 4.5, 15].forEach((K) => { const x = X(sOf(K)), y = Y(beta(K)); ctx.fillStyle = '#ffa63d'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,166,61,.4)'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); });
    // cursore
    const s = +kS.value, K = Kof(s), xe = X(s);
    ctx.strokeStyle = 'rgba(255,207,138,.5)'; ctx.beginPath(); ctx.moveTo(xe, y1); ctx.lineTo(xe, y0); ctx.stroke();
    const bn = Math.sqrt(2 * K / ME); if (bn < bmax) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xe, Y(bn), 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#bcdcff'; ctx.beginPath(); ctx.arc(xe, Y(beta(K)), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(152,162,179,.8)'; ctx.fillText('energia cinetica (scala logaritmica) →', x0, h - 8);
  }
  V.register({ el: cv, init() {}, update: drawTube });
  V.register({ el: plot, init() { kS.value = sOf(1); V.paint(kS); ui(); }, update: drawPlot });
})();
