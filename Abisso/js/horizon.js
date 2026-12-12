/* VII · Coni di luce che si inclinano: coordinate di Eddington-Finkelstein (t* = v − r), unità rₛ = 1 */
(function () {
  const cv = V.$('#hzCanvas'), rS = V.$('#hzR'), rO = V.$('#hzROut'), oRs = V.$('#hzRs'), oTau = V.$('#hzTau'), oOut = V.$('#hzOut'), msg = V.$('#hzMsg'), tag = V.$('#hzTag');
  let M = 4.3e6, drag = false, t = 0, fall = null;
  V.$$('#hzMass button').forEach((b) => b.addEventListener('click', () => { V.$$('#hzMass button').forEach((x) => x.classList.toggle('on', x === b)); M = +b.dataset.m; ui(); }));
  const len = (km) => (km >= 1e6 ? (km / 1.496e8).toFixed(2).replace('.', ',') + ' UA' : km >= 1 ? Math.round(km).toLocaleString('it-IT') + ' km' : (km * 1000).toFixed(0) + ' m');
  const dur = (s) => (s < 1e-3 ? (s * 1e6).toFixed(1).replace('.', ',') + ' µs' : s < 120 ? s.toFixed(1).replace('.', ',') + ' s' : s < 7200 ? (s / 60).toFixed(0) + ' min' : (s / 3600).toFixed(1).replace('.', ',') + ' ore');
  function ui() {
    const r = +rS.value, rsKm = 2.953 * M;
    rO.textContent = `r = ${r.toFixed(2).replace('.', ',')} rₛ · ${len(r * rsKm)} dal centro`;
    oRs.textContent = len(rsKm);
    oTau.textContent = dur(Math.PI * 4.925e-6 * M);
    const out = 0.5 * (1 - 1 / r);
    oOut.textContent = out > 0.005 ? 'si allontana' : out > -0.005 ? 'resta ferma' : 'cade anche lei';
    oOut.className = out > 0.005 ? 'good' : out > -0.005 ? 'amb' : 'bad';
    msg.innerHTML = r > 1.5 ? 'Fuori dall’orizzonte: con abbastanza spinta puoi ancora tornare indietro. Il cono è inclinato, ma una parte punta lontano dal buco nero.'
      : r > 1.005 ? 'Vicino all’orizzonte: il bordo esterno del cono è quasi verticale. Per restare fermo serve una spinta enorme.'
      : r > 0.995 ? 'Sull’orizzonte: la luce che punta fuori resta inchiodata qui per sempre.'
      : '<b>Dentro.</b> Entrambi i bordi del cono puntano verso r = 0. Ogni futuro possibile finisce nella singolarità, in un tempo proprio limitato.';
  }
  rS.addEventListener('input', () => { fall = null; ui(); });
  const W = () => cv.clientWidth, H = () => cv.clientHeight;
  cv.addEventListener('pointerdown', (e) => { drag = true; fall = null; cv.setPointerCapture(e.pointerId); setFrom(e); });
  cv.addEventListener('pointermove', (e) => drag && setFrom(e));
  cv.addEventListener('pointerup', () => (drag = false));
  function setFrom(e) { const p = V.local(e, cv), x0 = 40, x1 = W() - 16; rS.value = V.clamp((p.x - x0) / (x1 - x0) * 3, 0.05, 3); V.paint(rS); ui(); }
  // direzione del raggio uscente nel piano (r, t*): dr/dt* = (r−1)/(r+1)
  const outDir = (r) => { const a = r - 1, b = r + 1, l = Math.hypot(a, b); return [a / l, b / l]; };

  function draw(dt) {
    t += dt;
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const x0 = 40, x1 = w - 16, yB = h - 44, yT = 30, sx = (x1 - x0) / 3;
    const X = (r) => x0 + r * sx;
    // regione interna
    const g = ctx.createLinearGradient(X(0), 0, X(1), 0); g.addColorStop(0, 'rgba(255,74,61,.10)'); g.addColorStop(1, 'rgba(255,74,61,.02)');
    ctx.fillStyle = g; ctx.fillRect(X(0), yT, X(1) - X(0), yB - yT);
    // singolarità
    ctx.strokeStyle = '#ff4a3d'; ctx.lineWidth = 2; ctx.beginPath(); for (let y = yT; y <= yB; y += 8) { ctx.lineTo(X(0) + (((y - yT) / 8) % 2 ? 4 : -4), y); } ctx.stroke();
    // orizzonte
    ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(255,166,61,.9)'; ctx.beginPath(); ctx.moveTo(X(1), yT); ctx.lineTo(X(1), yB); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.font = '10px "JetBrains Mono",monospace';
    ctx.fillText('r = 0', X(0) + 6, yB + 16); ctx.fillText('rₛ', X(1) - 6, yB + 16); ctx.fillText('2 rₛ', X(2) - 10, yB + 16); ctx.fillText('3 rₛ', X(3) - 24, yB + 16);
    ctx.fillStyle = '#ff4a3d'; ctx.save(); ctx.translate(X(0) + 16, yT + 90); ctx.rotate(-Math.PI / 2); ctx.fillText('SINGOLARITÀ', 0, 0); ctx.restore();
    ctx.fillStyle = '#ffa63d'; ctx.save(); ctx.translate(X(1) + 14, yT + 110); ctx.rotate(-Math.PI / 2); ctx.fillText('ORIZZONTE', 0, 0); ctx.restore();
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.fillText('tempo ↑', 6, yT - 10);
    const cone = (r, y, L, strong) => {
      const px = X(r), [ox, oy] = outDir(r);
      const inn = [-Math.SQRT1_2, Math.SQRT1_2];
      const a = [px + inn[0] * L, y - inn[1] * L], b = [px + ox * L, y - oy * L];
      ctx.fillStyle = strong ? 'rgba(255,166,61,.22)' : 'rgba(127,184,255,.09)';
      ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = strong ? '#ffa63d' : 'rgba(127,184,255,.55)'; ctx.lineWidth = strong ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(px, y); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.lineWidth = 1;
    };
    // griglia di coni
    const rows = 4;
    for (let j = 0; j < rows; j++) for (let i = 1; i <= 12; i++) { const r = i * 0.25, y = yB - (j + 0.5) * (yB - yT) / rows; if (Math.abs(r - +rS.value) < 0.12 && j === 1) continue; cone(r, y, Math.min(sx * 0.18, 26), false); }
    // raggi di luce uscenti da varie posizioni: curve r(t*)
    ctx.globalCompositeOperation = 'lighter';
    [0.4, 0.7, 0.95, 1.05, 1.3, 1.8].forEach((r0) => {
      ctx.strokeStyle = r0 < 1 ? 'rgba(255,74,61,.35)' : 'rgba(127,184,255,.3)'; ctx.beginPath();
      let r = r0, y = yB; ctx.moveTo(X(r), y);
      for (let k = 0; k < 400 && y > yT && r > 0.01 && r < 3; k++) { const [ox, oy] = outDir(r); const st = 2 / sx; r += ox / oy * st; y -= st * sx; ctx.lineTo(X(r), y); }
      ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';
    // osservatore
    if (fall) { fall.r -= dt * 0.25 * Math.max(0.3, 1 / Math.sqrt(Math.max(fall.r, 0.05))); rS.value = Math.max(0.05, fall.r); V.paint(rS); ui(); if (fall.r <= 0.05) fall = null; }
    const r = +rS.value, y = yB - 1.5 * (yB - yT) / rows;
    cone(r, y, Math.min(sx * 0.5, 80), true);
    const pulse = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255,220,170,${pulse})`; ctx.beginPath(); ctx.arc(X(r), y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf8a'; ctx.font = '700 11px Montserrat,sans-serif'; ctx.fillText('TU', X(r) + 10, y + 18);
    tag.textContent = r < 0.995 ? 'dentro l’orizzonte · il futuro punta al centro' : 'trascina l’osservatore';
  }
  V.register({ el: cv, init() { ui(); }, update: draw });
})();
