/* =========================================================
   05 · FRECCIA DEL TEMPO — gas, entropia, reversibilità
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const cv = OZ.$('#entCanvas'), gv = OZ.$('#entGraph');
  const bOpen = OZ.$('#entOpen'), bRev = OZ.$('#entReverse'), bReset = OZ.$('#entReset');
  const N = OZ.isTouch ? 320 : 520;
  const BW = 1.6, BH = 1;
  const DT = 1 / 120;
  const GX = 8, GY = 5;

  let x, y, vx, vy, x0, y0, vx0, vy0;
  let open = false, reversed = false, steps = 0, paused = false;
  let hist = [];
  let msg = '';

  function seed() {
    x = new Float64Array(N); y = new Float64Array(N); vx = new Float64Array(N); vy = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      x[i] = 0.02 + Math.random() * (BW / 2 - 0.04);
      y[i] = 0.02 + Math.random() * (BH - 0.04);
      const a = Math.random() * Math.PI * 2, s = 0.18 + Math.random() * 0.32;
      vx[i] = Math.cos(a) * s; vy[i] = Math.sin(a) * s;
    }
    open = false; reversed = false; steps = 0; paused = false; hist = []; msg = '';
    bOpen.disabled = false; bRev.disabled = true; bRev.textContent = '⏪ Inverti il tempo';
  }

  function step() {
    const wall = open ? BW : BW / 2;
    for (let i = 0; i < N; i++) {
      let px = x[i] + vx[i] * DT, py = y[i] + vy[i] * DT;
      if (px < 0) { px = -px; vx[i] = -vx[i]; }
      if (px > wall) { px = 2 * wall - px; vx[i] = -vx[i]; }
      if (py < 0) { py = -py; vy[i] = -vy[i]; }
      if (py > BH) { py = 2 * BH - py; vy[i] = -vy[i]; }
      x[i] = px; y[i] = py;
    }
    steps += reversed ? -1 : 1;
  }

  function entropy() {
    const cells = new Uint16Array(GX * GY);
    for (let i = 0; i < N; i++) {
      const cx = Math.min(GX - 1, (x[i] / BW * GX) | 0), cy = Math.min(GY - 1, (y[i] / BH * GY) | 0);
      cells[cy * GX + cx]++;
    }
    let S = 0;
    for (let k = 0; k < cells.length; k++) if (cells[k]) { const p = cells[k] / N; S -= p * Math.log(p); }
    return S / Math.log(GX * GY);
  }

  bOpen.addEventListener('click', () => {
    open = true; bOpen.disabled = true; bRev.disabled = false; msg = '';
    x0 = Float64Array.from(x); y0 = Float64Array.from(y);
  });
  bRev.addEventListener('click', () => {
    if (paused) return;
    for (let i = 0; i < N; i++) { vx[i] = -vx[i]; vy[i] = -vy[i]; }
    reversed = !reversed;
    bRev.textContent = reversed ? '⏩ Tempo in avanti' : '⏪ Inverti il tempo';
    msg = reversed ? 'Velocità invertite: il film va al contrario…' : '';
  });
  bReset.addEventListener('click', seed);

  function draw(t) {
    const { ctx, w, h } = OZ.fit2D(cv, 2);
    ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, w, h);
    const pad = 14;
    const sx = (w - pad * 2) / BW, sy = (h - pad * 2) / BH;
    ctx.strokeStyle = 'rgba(243,237,228,.25)'; ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    if (!open) {
      ctx.strokeStyle = 'rgba(255,138,42,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(pad + sx * BW / 2, pad); ctx.lineTo(pad + sx * BW / 2, h - pad); ctx.stroke();
    }
    const col = reversed ? [127, 200, 255] : [255, 170, 90];
    for (let i = 0; i < N; i++) {
      const sp = Math.hypot(vx[i], vy[i]);
      const a = 0.45 + sp * 1.3;
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(2)})`;
      ctx.fillRect(pad + x[i] * sx - 1.4, pad + y[i] * sy - 1.4, 2.8, 2.8);
    }
    if (msg) {
      ctx.fillStyle = 'rgba(243,237,228,.9)'; ctx.font = '13px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(msg, w / 2, h - pad - 12);
    }
    // grafico
    const g = OZ.fit2D(gv, 2), c2 = g.ctx;
    c2.fillStyle = '#050403'; c2.fillRect(0, 0, g.w, g.h);
    c2.fillStyle = 'rgba(155,149,140,.8)'; c2.font = '10px "JetBrains Mono", monospace'; c2.textAlign = 'left';
    c2.fillText('ENTROPIA S', 10, 16);
    c2.strokeStyle = 'rgba(243,237,228,.08)';
    for (let k = 1; k < 4; k++) { c2.beginPath(); c2.moveTo(0, g.h * k / 4); c2.lineTo(g.w, g.h * k / 4); c2.stroke(); }
    if (hist.length > 1) {
      const n = hist.length, M = 600;
      for (let k = 1; k < n; k++) {
        const a = hist[k - 1], b = hist[k];
        c2.strokeStyle = b[1] ? '#7fc8ff' : '#ff8a2a'; c2.lineWidth = 2;
        c2.beginPath();
        c2.moveTo(((k - 1) / M) * g.w, g.h - 10 - a[0] * (g.h - 28));
        c2.lineTo((k / M) * g.w, g.h - 10 - b[0] * (g.h - 28));
        c2.stroke();
      }
    }
  }

  OZ.register({
    el: OZ.$('#freccia'),
    init() { seed(); },
    update(dt, t) {
      if (!paused) {
        step(); step();
        if (reversed && steps <= 0) {
          paused = true; open = false; reversed = false;
          msg = 'Tornate tutte a sinistra! Ma solo perché ho invertito OGNI velocità alla perfezione.';
          bRev.disabled = true; bOpen.disabled = false; bRev.textContent = '⏪ Inverti il tempo';
          for (let i = 0; i < N; i++) { vx[i] = -vx[i]; vy[i] = -vy[i]; }
          setTimeout(() => { paused = false; }, 600);
        }
      }
      if (open || reversed) {
        hist.push([entropy(), reversed]);
        if (hist.length > 600) hist.shift();
      } else if (!hist.length || (OZ.time * 60 | 0) % 6 === 0) {
        hist.push([entropy(), false]); if (hist.length > 600) hist.shift();
      }
      draw(t);
    },
  });

  /* probabilità che tutte tornino a sinistra da sole */
  const pN = OZ.$('#probN'), pO = OZ.$('#probNOut'), pR = OZ.$('#probRes');
  function prob() {
    const n = parseInt(pN.value, 10);
    pO.textContent = n;
    if (n <= 40) pR.textContent = '1 su ' + Math.pow(2, n).toLocaleString('it-IT');
    else {
      const e = n * Math.log10(2), k = Math.floor(e), m = Math.pow(10, e - k);
      pR.innerHTML = `1 su ${m.toFixed(2).replace('.', ',')} · 10<sup>${k}</sup>`;
    }
    if (n === 100) pR.innerHTML += ' <br><small style="color:#9b958c">In una stanza ci sono ~10²⁷ molecole. Aspetteresti molto più dell’età dell’universo.</small>';
  }
  pN.addEventListener('input', prob); prob();
})();
