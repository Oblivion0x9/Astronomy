/* 07 · Fourier: disegni col dito, gli epicicli ridisegnano */
(function () {
  const cv = V.$('#frCanvas'), tag = V.$('#frTag'), nS = V.$('#frN'), nO = V.$('#frNOut');
  const N = 256;
  let raw = [], drawing = false, coef = null, t = 0, trace = [], shape = null, w = 1, h = 1;

  function resample(pts) {
    const P = pts.concat([pts[0]]); const seg = [0];
    for (let i = 1; i < P.length; i++) seg.push(seg[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = seg[seg.length - 1], out = []; let j = 0;
    for (let k = 0; k < N; k++) {
      const s = k / N * L; while (j < seg.length - 2 && seg[j + 1] < s) j++;
      const u = (s - seg[j]) / Math.max(1e-9, seg[j + 1] - seg[j]);
      out.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]);
    }
    return out;
  }
  function dft(pts) {   // pts normalizzati (unità del riquadro), restituisce coefficienti ordinati per ampiezza
    const cs = [];
    for (let k = -N / 2; k < N / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const a = -2 * Math.PI * k * n / N; re += pts[n][0] * Math.cos(a) - pts[n][1] * Math.sin(a); im += pts[n][0] * Math.sin(a) + pts[n][1] * Math.cos(a); }
      cs.push({ k, re: re / N, im: im / N, amp: Math.hypot(re, im) / N, ph: Math.atan2(im, re) });
    }
    return cs.sort((a, b) => (a.k === 0 ? -1 : b.k === 0 ? 1 : b.amp - a.amp));
  }
  function setShape(pts) { shape = resample(pts); coef = dft(shape); t = 0; trace = []; tag.textContent = `${Math.min(+nS.value, N)} cerchi`; }
  const norm = (p) => [(p.x - w / 2) / Math.min(w, h), (p.y - h / 2) / Math.min(w, h)];

  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drawing = true; raw = [norm(V.local(e, cv))]; coef = null; trace = []; tag.textContent = 'disegna…'; });
  cv.addEventListener('pointermove', (e) => { if (!drawing) return; const p = norm(V.local(e, cv)); const l = raw[raw.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.004) raw.push(p); });
  const end = () => { if (!drawing) return; drawing = false; if (raw.length > 8) setShape(raw); else tag.textContent = 'disegna qui'; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  nS.addEventListener('input', () => { nO.textContent = nS.value; trace = []; if (coef) tag.textContent = `${nS.value} cerchi`; });

  const SHAPES = {
    heart: () => Array.from({ length: 200 }, (_, i) => { const a = i / 200 * 2 * Math.PI; return [16 * Math.sin(a) ** 3 / 40, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 40]; }),
    star: () => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.16 : 0.38; return [Math.cos(a) * r, Math.sin(a) * r]; }),
    pi: () => [[-0.32, -0.22], [0.34, -0.24], [0.34, -0.17], [0.16, -0.17], [0.15, 0.2], [0.22, 0.27], [0.12, 0.3], [0.06, 0.2], [0.07, -0.17], [-0.1, -0.17], [-0.15, 0.18], [-0.24, 0.3], [-0.3, 0.26], [-0.22, 0.16], [-0.19, -0.17], [-0.34, -0.15]],
    sat: () => [[-0.42, -0.06], [-0.12, -0.06], [-0.12, -0.12], [0.12, -0.12], [0.12, -0.06], [0.42, -0.06], [0.42, 0.06], [0.12, 0.06], [0.12, 0.12], [0.03, 0.12], [0.03, 0.3], [0.12, 0.38], [-0.12, 0.38], [-0.03, 0.3], [-0.03, 0.12], [-0.12, 0.12], [-0.12, 0.06], [-0.42, 0.06]],
  };
  V.$$('#fourier .chip[data-shape]').forEach((c) => c.addEventListener('click', () => setShape(SHAPES[c.dataset.shape]())));

  function draw(dt) {
    const r = V.fit2D(cv, 2), ctx = r.ctx; w = r.w; h = r.h; const m = Math.min(w, h);
    ctx.fillStyle = '#03050b'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(143,220,255,.06)';
    for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const P = (p) => [w / 2 + p[0] * m, h / 2 + p[1] * m];
    if (drawing && raw.length) {
      ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
      raw.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); return;
    }
    if (!coef) {
      ctx.fillStyle = 'rgba(147,160,180,.7)'; ctx.font = '15px Inter,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('✍️ disegna una forma chiusa', w / 2, h / 2); ctx.textAlign = 'left'; return;
    }
    // originale tenue
    ctx.strokeStyle = 'rgba(255,196,107,.18)'; ctx.lineWidth = 2; ctx.beginPath();
    shape.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke();
    // epicicli
    const M = Math.min(+nS.value, N);
    let x = 0, y = 0;
    for (let i = 0; i < M; i++) {
      const c = coef[i], a = 2 * Math.PI * c.k * t + c.ph;
      const nx = x + c.amp * Math.cos(a), ny = y + c.amp * Math.sin(a);
      if (c.k !== 0 && c.amp * m > 0.6) {
        const [cx, cy] = P([x, y]);
        ctx.strokeStyle = `rgba(143,220,255,${Math.max(0.06, 0.35 - i * 0.004)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, c.amp * m, 0, Math.PI * 2); ctx.stroke();
        const [ex, ey] = P([nx, ny]);
        ctx.strokeStyle = 'rgba(233,238,245,.55)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      }
      x = nx; y = ny;
    }
    trace.push([x, y]); if (trace.length > 520) trace.shift();
    ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2.6; ctx.beginPath();
    trace.forEach((p, i) => { const [px, py] = P(p); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
    const [px, py] = P([x, y]); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
    t = (t + dt / 7) % 1;
  }
  V.register({ el: cv, init() { nO.textContent = nS.value; setShape(SHAPES.heart()); }, update: (dt) => draw(dt) });
})();
