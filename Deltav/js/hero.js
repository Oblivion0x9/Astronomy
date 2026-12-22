/* Hero · un'orbita reale (velocità kepleriana) attorno a un pianeta, sobria */
(function () {
  const cv = V.$('#heroCv'); if (!cv) return;
  let stars = null, th = 0.0, th2 = Math.PI;
  const a1 = 0.40, e1 = 0.45;   // orbita principale (frazioni del min lato)
  const a2 = 0.27, e2 = 0.15;   // orbita interna

  function ellipse(ctx, cx, cy, a, e, col, al) {
    const b = a * Math.sqrt(1 - e * e), c = a * e;
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx - c, cy, a, b, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    if (!stars) { stars = []; let s = 7; const rnd = () => (s = (s * 233280 + 49297) % 233281) / 233281; for (let i = 0; i < 130; i++)stars.push([rnd() * w, rnd() * h, rnd() * 1.2 + 0.2, rnd() * 0.5 + 0.2]); }
    ctx.fillStyle = '#fff'; stars.forEach(st => { ctx.globalAlpha = st[3] * (0.55 + 0.45 * Math.sin(V.time * 1.3 + st[0])); ctx.fillRect(st[0], st[1], st[2], st[2]); }); ctx.globalAlpha = 1;

    const cx = w * 0.5, cy = h * 0.5, m = Math.min(w, h);
    const A1 = a1 * m, A2 = a2 * m;
    // orbite
    ellipse(ctx, cx, cy, A1, e1, '#9a6cff', 0.22);
    ellipse(ctx, cx, cy, A2, e2, '#6cc0ff', 0.16);
    // pianeta
    const R = m * 0.055;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 3.2); g.addColorStop(0, 'rgba(120,150,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 3.2, 0, 7); ctx.fill();
    const pg = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .2, cx, cy, R); pg.addColorStop(0, '#3b4f8a'); pg.addColorStop(1, '#0a1230');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    // satelliti (velocità kepleriana: dθ/dt ∝ 1/r²)
    [{ A: A1, e: e1, col: '#c0a6ff', th: th }, { A: A2, e: e2, col: '#a8dcff', th: th2 }].forEach((o, i) => {
      const b = o.A * Math.sqrt(1 - o.e * o.e), c = o.A * o.e;
      const x = cx - c + o.A * Math.cos(o.th), y = cy + b * Math.sin(o.th);
      const gl = ctx.createRadialGradient(x, y, 0, x, y, 9); gl.addColorStop(0, '#fff'); gl.addColorStop(1, 'rgba(192,166,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
      ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      // distanza dal fuoco per modulare la velocità
      const dx = x - (cx - c * 2), dy = y - cy, r = Math.hypot(dx, dy) || 1;
      const rate = (i ? 1.1 : 0.8) * (o.A * o.A) / (r * r);
      if (i) th2 += dt * rate * 0.5; else th += dt * rate * 0.5;
    });
  }
  V.register({ el: V.$('#hero'), init: () => { }, update: draw });
})();
