/* Sandbox orbitale · trascina un vettore velocità e guarda nascere l'orbita */
(function () {
  const cv = V.$('#sbCv'); if (!cv) return;
  cv.classList.add('grab');
  const MU = 8.0e6; // px³/s² (unità di scena)
  let probes = [], drag = null, planetR = 26, stars = null;
  const clrBtn = V.$('#sbClear'), tag = V.$('#sbTag');

  function center() { return { cx: cv.clientWidth / 2, cy: cv.clientHeight / 2 }; }
  function toSim(e) { const r = cv.getBoundingClientRect(), c = center(); return { x: e.clientX - r.left - c.cx, y: -(e.clientY - r.top - c.cy) }; }

  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const p = toSim(e); drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }; });
  cv.addEventListener('pointermove', e => { if (!drag) return; const p = toSim(e); drag.x = p.x; drag.y = p.y; });
  cv.addEventListener('pointerup', e => {
    if (!drag) return; const k = 2.3;
    const vx = (drag.x - drag.x0) * k, vy = (drag.y - drag.y0) * k;
    if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 4)
      probes.push({ x: drag.x0, y: drag.y0, vx, vy, trail: [], dead: false });
    if (probes.length > 6) probes.shift();
    drag = null;
  });
  clrBtn && clrBtn.addEventListener('click', () => probes = []);

  function step(p, dt) {
    const sub = 4, h = dt / sub;
    for (let i = 0; i < sub; i++) {
      const r = Math.hypot(p.x, p.y) || 1, k = -MU / (r * r * r);
      p.vx += k * p.x * h; p.vy += k * p.y * h;   // semi-implicito (simplettico)
      p.x += p.vx * h; p.y += p.vy * h;
      if (Math.hypot(p.x, p.y) <= planetR) { p.dead = true; p.crash = true; break; }
    }
    p.trail.push([p.x, p.y]); if (p.trail.length > 240) p.trail.shift();
  }

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    if (!stars) { stars = []; let s = 11; const rnd = () => (s = (s * 233280 + 49297) % 233281) / 233281; for (let i = 0; i < 70; i++)stars.push([rnd() * w, rnd() * h, rnd() * 1.1 + 0.2, rnd() * 0.4 + 0.15]); }
    ctx.fillStyle = '#fff'; stars.forEach(st => { ctx.globalAlpha = st[3]; ctx.fillRect(st[0], st[1], st[2], st[2]); }); ctx.globalAlpha = 1;
    const cx = w / 2, cy = h / 2;
    planetR = Math.max(20, Math.min(w, h) * 0.055);
    const PX = p => [cx + p[0], cy - p[1]];

    // integra + disegna sonde
    probes.forEach(p => { if (!p.dead) step(p, Math.min(dt, 0.03)); });
    probes = probes.filter(p => !(p.dead && !p.crash && Math.hypot(p.x, p.y) > Math.max(w, h)));
    probes.forEach(p => {
      if (p.trail.length > 1) {
        ctx.strokeStyle = p.crash ? 'rgba(255,106,106,.55)' : 'rgba(108,192,255,.85)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); p.trail.forEach((q, i) => { const a = PX(q); i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); }); ctx.stroke();
      }
      if (!p.crash) { const a = PX([p.x, p.y]); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a[0], a[1], 3, 0, 7); ctx.fill(); }
    });

    // pianeta
    const glow = ctx.createRadialGradient(cx, cy, planetR * .9, cx, cy, planetR * 1.6); glow.addColorStop(0, 'rgba(120,150,255,.3)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, planetR * 1.6, 0, 7); ctx.fill();
    const pg = ctx.createRadialGradient(cx - planetR * .35, cy - planetR * .35, planetR * .2, cx, cy, planetR); pg.addColorStop(0, '#39508f'); pg.addColorStop(1, '#08102a');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, planetR, 0, 7); ctx.fill();

    // freccia di mira durante il trascinamento
    if (drag) {
      const a = PX([drag.x0, drag.y0]), b = PX([drag.x, drag.y]);
      ctx.strokeStyle = '#c0a6ff'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#c0a6ff'; ctx.beginPath(); ctx.arc(a[0], a[1], 4, 0, 7); ctx.fill();
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 9 * Math.cos(ang - .4), b[1] - 9 * Math.sin(ang - .4)); ctx.lineTo(b[0] - 9 * Math.cos(ang + .4), b[1] - 9 * Math.sin(ang + .4)); ctx.closePath(); ctx.fill();
    }
    const nf = probes.filter(p => !p.crash && !p.dead).length;
    tag.textContent = nf ? (nf === 1 ? '1 sonda in volo' : nf + ' sonde in volo') : 'trascina dal punto di partenza per lanciare';
  }
  V.register({ el: V.$('#sandbox'), init: () => { }, update: draw });
})();
