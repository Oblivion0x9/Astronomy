/* Leggi di Keplero · aree uguali in tempi uguali */
(function () {
  const cv = V.$('#kpCv'); if (!cv) return;
  const inp = V.$('#kpE'), eEl = V.$('#kpEv'), oRatio = V.$('#kpRatio'), oPeri = V.$('#kpPeri'), tag = V.$('#kpTag');
  const COLS = ['rgba(154,108,255,.30)', 'rgba(108,192,255,.30)'];
  let pts = [], bounds = [], idxF = 0, e = 0.5;

  function compute() {
    e = +inp.value; eEl.textContent = e.toFixed(2).replace('.', ',');
    const rp = 1 - e, vp = Math.sqrt(2 / rp - 1); // μ=1, a=1
    const N = 720, dt = 2 * Math.PI / N;
    let x = rp, y = 0, vx = 0, vy = vp; pts = []; bounds = [];
    for (let i = 0; i < N; i++) {
      pts.push([x, y]);
      if (i % (N / 6) === 0) bounds.push(i);
      const sub = 4, hh = dt / sub;
      for (let k = 0; k < sub; k++) { const r = Math.hypot(x, y), g = -1 / (r * r * r); vx += g * x * hh; vy += g * y * hh; x += vx * hh; y += vy * hh; }
    }
    bounds.push(N);
    const ratio = (1 + e) / (1 - e);
    oRatio.textContent = '×' + ratio.toFixed(1).replace('.', ',');
    oPeri.textContent = (1 - e).toFixed(2).replace('.', ',') + ' : ' + (1 + e).toFixed(2).replace('.', ',');
    tag.textContent = 'ogni spicchio colorato ha la stessa area — e lo percorre nello stesso tempo';
  }

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    const aPx = Math.min(w, h) * 0.30, cx = w / 2 + aPx * e, cy = h / 2; // fuoco (sole) spostato così l'ellisse è centrata
    const P = i => [cx + pts[i][0] * aPx, cy - pts[i][1] * aPx];

    // spicchi a tempi uguali
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = COLS[b % 2]; ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let i = bounds[b]; i <= bounds[b + 1] && i < pts.length; i++) { const p = P(i); ctx.lineTo(p[0], p[1]); }
      ctx.closePath(); ctx.fill();
    }
    // contorno orbita
    ctx.strokeStyle = 'rgba(150,160,200,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    pts.forEach((q, i) => { const p = P(i); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke();

    // sole al fuoco
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 16); g.addColorStop(0, '#fff2cc'); g.addColorStop(.5, '#ffcf6a'); g.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill();

    // pianeta (velocità corretta: indice avanza a passo costante su campioni equi-tempo)
    idxF = (idxF + dt / 7 * pts.length) % pts.length;
    const p = P(Math.floor(idxF));
    ctx.strokeStyle = 'rgba(192,166,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.fillStyle = '#c0a6ff'; ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fill();
  }

  inp.addEventListener('input', compute);
  V.register({ el: V.$('#kepler'), init: compute, update: draw });
})();
