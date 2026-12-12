/* V · Diagramma di Minkowski: cono di luce, trasformazioni di Lorentz, ordine temporale */
(function () {
  const cv = V.$('#mkCanvas'), bS = V.$('#mkB'), bO = V.$('#mkBOut'), sO = V.$('#mkS'), tO = V.$('#mkType'), oO = V.$('#mkOrd'), msg = V.$('#mkOut'), tag = V.$('#mkTag');
  let A = { x: -0.6, t: -0.7 }, B = { x: 1.2, t: 0.1 }, drag = null, scale = 1, cx = 0, cy = 0;
  bS.addEventListener('input', () => (bO.textContent = (+bS.value).toFixed(2).replace('.', ',') + ' c'));
  const toW = (p) => ({ x: (p.x - cx) / scale, t: (cy - p.y) / scale });
  cv.addEventListener('pointerdown', (e) => {
    const p = V.local(e, cv), q = toW(p);
    const dA = Math.hypot(q.x - A.x, q.t - A.t), dB = Math.hypot(q.x - B.x, q.t - B.t);
    drag = Math.min(dA, dB) * scale < 34 ? (dA < dB ? A : B) : null;
    if (drag) cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const q = toW(V.local(e, cv)); drag.x = V.clamp(q.x, -2.2, 2.2); drag.t = V.clamp(q.t, -1.6, 1.6); });
  cv.addEventListener('pointerup', () => (drag = null));
  const fmt = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ',');

  function draw() {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    scale = Math.min(w / 5, h / 3.6); cx = w / 2; cy = h / 2;
    const P = (x, t) => [cx + x * scale, cy - t * scale];
    const b = +bS.value, G = 1 / Math.sqrt(1 - b * b);
    // griglia del sistema in moto (linee di simultaneità t' = cost e x' = cost)
    ctx.strokeStyle = 'rgba(127,184,255,.07)';
    for (let k = -6; k <= 6; k++) {
      const s = k * 0.5;
      // t' = s → t = βx + s/γ
      let a = P(-3, b * -3 + s / G), c = P(3, b * 3 + s / G); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      // x' = s → x = βt + s/γ
      a = P(b * -3 + s / G, -3); c = P(b * 3 + s / G, 3); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    }
    // assi del laboratorio
    ctx.strokeStyle = 'rgba(232,236,242,.35)'; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
    ctx.fillStyle = 'rgba(232,236,242,.7)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillText('x', w - 14, cy - 6); ctx.fillText('ct', cx + 6, 14);
    // assi dell'osservatore in moto
    ctx.strokeStyle = '#7fb8ff'; ctx.lineWidth = 1.5;
    let a = P(-3 * b, -3), c = P(3 * b, 3); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    a = P(-3, -3 * b); c = P(3, 3 * b); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#7fb8ff'; const e1 = P(1.5 * b, 1.5); ctx.fillText('ct′', e1[0] + 6, Math.max(14, e1[1])); const e2 = P(2.3, 2.3 * b); ctx.fillText('x′', Math.min(w - 20, e2[0]), e2[1] - 6);
    // cono di luce di A
    const pa = P(A.x, A.t), R = 4 * scale;
    ctx.fillStyle = 'rgba(255,166,61,.08)';
    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pa[0] - R, pa[1] - R); ctx.lineTo(pa[0] + R, pa[1] - R); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(127,184,255,.06)';
    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pa[0] - R, pa[1] + R); ctx.lineTo(pa[0] + R, pa[1] + R); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, al] of [[6, 0.12], [1.6, 0.9]]) { ctx.strokeStyle = `rgba(255,166,61,${al})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(pa[0] - R, pa[1] - R); ctx.lineTo(pa[0] + R, pa[1] + R); ctx.moveTo(pa[0] + R, pa[1] - R); ctx.lineTo(pa[0] - R, pa[1] + R); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(255,207,138,.8)'; ctx.font = '10px "JetBrains Mono",monospace';
    ctx.fillText('FUTURO DI A', pa[0] - 34, Math.max(24, pa[1] - scale * 0.9)); ctx.fillText('PASSATO DI A', pa[0] - 36, Math.min(h - 10, pa[1] + scale * 0.95));
    ctx.fillStyle = 'rgba(152,162,179,.7)'; ctx.fillText('ALTROVE', Math.min(w - 64, pa[0] + scale * 1.1), pa[1] + 4);
    // linea di simultaneità di A per l'osservatore in moto
    ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(127,184,255,.7)'; a = P(A.x - 4, A.t - 4 * b); c = P(A.x + 4, A.t + 4 * b); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); ctx.setLineDash([]);
    // eventi
    const dx = B.x - A.x, dt = B.t - A.t, s2 = dt * dt - dx * dx, dtp = G * (dt - b * dx);
    const pb = P(B.x, B.t);
    ctx.strokeStyle = s2 > 0 ? 'rgba(125,255,176,.6)' : 'rgba(255,74,61,.6)'; ctx.setLineDash(s2 > 0 ? [] : [3, 4]); ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); ctx.setLineDash([]);
    [[pa, 'A', '#ffa63d'], [pb, 'B', '#bcdcff']].forEach(([p, l, col]) => {
      const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 20); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p[0], p[1], 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = col; ctx.font = '700 13px Montserrat,sans-serif'; ctx.fillText(l, p[0] + 10, p[1] - 10);
    });
    // letture
    sO.textContent = fmt(s2);
    const type = Math.abs(s2) < 0.02 ? 'tipo luce' : s2 > 0 ? 'tipo tempo' : 'tipo spazio';
    tO.textContent = type; tO.className = s2 > 0.02 ? 'good' : s2 < -0.02 ? 'bad' : 'amb';
    const ord = Math.abs(dtp) < 0.03 ? 'simultanei' : dtp > 0 ? 'A poi B' : 'B poi A';
    oO.textContent = ord; oO.className = dtp < -0.03 ? 'bad' : '';
    tag.textContent = `Δt′ = ${fmt(dtp)} · per chi va a ${(+bS.value).toFixed(2).replace('.', ',')} c`;
    if (s2 > 0.02) msg.innerHTML = 'B è nel cono di A: <b>tutti</b> gli osservatori vedono A prima di B. A può essere la causa di B.';
    else if (Math.abs(s2) <= 0.02) msg.innerHTML = 'B è sul bordo del cono: solo un raggio di luce collega A e B.';
    else if (dtp < -0.03) msg.innerHTML = 'B è fuori dal cono e, per questo osservatore, <b>avviene prima di A</b>. Se A avesse causato B con un segnale più veloce della luce, qui l’effetto precederebbe la causa.';
    else msg.innerHTML = `B è fuori dal cono: nessun segnale lento come la luce li collega. Muovi l’osservatore oltre ${(Math.max(-0.99, Math.min(0.99, dt / dx))).toFixed(2).replace('.', ',')} c e l’ordine si inverte.`;
  }
  V.register({ el: cv, init() {}, update: draw });
})();
