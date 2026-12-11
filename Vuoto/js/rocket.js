/* 01 · Razzo: equazione di Ciolkovskij con più stadi */
(function () {
  const cv = V.$('#rkCanvas'), tag = V.$('#rkTag');
  const fS = V.$('#rkF'), fO = V.$('#rkFOut'), dvO = V.$('#rkDv'), fill = V.$('#rkFill'), go = V.$('#rkGo');
  let ve = 2800, nst = 2, f = 0.88;
  const M0 = 100, PAY = 1.5;
  const GOALS = [[9.4, 'orbit'], [12.5, 'moon'], [13.0, 'mars']];
  let flight = null, stars = [];

  function calc() {
    const s = (M0 - PAY) / nst; let m = M0, dv = 0; const per = [];
    for (let i = 0; i < nst; i++) { const prop = f * s; const d = ve * Math.log(m / (m - prop)); per.push(d); dv += d; m -= s; }
    return { dv: dv / 1000, per };
  }
  function outcome(dv) { let o = 'fall'; for (const [v, k] of GOALS) if (dv >= v) o = k; return o; }
  function ui() {
    f = parseFloat(fS.value); fO.textContent = Math.round(f * 100) + '%';
    const { dv } = calc();
    dvO.textContent = V.fmt(dv, 1);
    fill.style.width = Math.min(100, dv / 16 * 100) + '%';
  }
  V.$$('#rkEngine button').forEach((b) => b.addEventListener('click', () => { V.$$('#rkEngine button').forEach((x) => x.classList.toggle('on', x === b)); ve = +b.dataset.ve; ui(); }));
  V.$$('#rkStages button').forEach((b) => b.addEventListener('click', () => { V.$$('#rkStages button').forEach((x) => x.classList.toggle('on', x === b)); nst = +b.dataset.n; ui(); }));
  fS.addEventListener('input', ui);
  go.addEventListener('click', () => {
    const c = calc(); const o = outcome(c.dv);
    const tot = c.per.reduce((a, b) => a + b, 0);
    let acc = 0; const sep = c.per.slice(0, -1).map((d) => (acc += d) / tot);
    flight = { o, t: 0, dur: o === 'fall' ? 5.2 : 7, sep, sepDone: 0, trail: [], debris: [] };
    tag.textContent = 'stadio 1 acceso';
  });

  function geom(w, h) { const R = w * 1.6; return { R, cx: w / 2, cy: h + R - h * 0.16 }; }
  function path(o, u, w, h) {
    const { R, cx, cy } = geom(w, h);
    const top = cy - R;
    const ease = (x) => 1 - Math.pow(1 - x, 2);
    if (o === 'fall') {
      const H = h * 0.62 * Math.min(1, calc().dv / 9.4);
      const x = cx + u * w * 0.22, y = top - H * 4 * u * (1 - u);
      return [x, Math.min(top, y)];
    }
    // salita e virata in orbita (arco attorno al centro della Terra)
    const alt = h * 0.42;
    const a0 = -Math.PI / 2;
    if (u < 0.35) { const k = ease(u / 0.35); const r = R + alt * k; const a = a0 + k * 0.18; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    if (o === 'orbit') { const k = (u - 0.35) / 0.65; const a = a0 + 0.18 + k * 0.9; const r = R + alt; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    const k = (u - 0.35) / 0.65;
    const p0 = [cx + Math.cos(a0 + 0.18) * (R + alt), cy + Math.sin(a0 + 0.18) * (R + alt)];
    const tgt = o === 'moon' ? [w * 0.8, h * 0.13] : [w * 0.18, h * 0.08];
    const c1 = [p0[0] + w * 0.35, p0[1] - h * 0.05];
    const e = ease(k);
    const x = (1 - e) * (1 - e) * p0[0] + 2 * (1 - e) * e * c1[0] + e * e * tgt[0];
    const y = (1 - e) * (1 - e) * p0[1] + 2 * (1 - e) * e * c1[1] + e * e * tgt[1];
    return [x, y];
  }

  function rocket(ctx, x, y, ang, s, flame) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.scale(s, s);
    if (flame) {
      const fl = 14 + Math.random() * 10;
      const g = ctx.createLinearGradient(0, 10, 0, 10 + fl);
      g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#ffc46b'); g.addColorStop(1, 'rgba(255,95,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-4, 10); ctx.lineTo(0, 10 + fl); ctx.lineTo(4, 10); ctx.fill();
    }
    ctx.fillStyle = '#e9eef5';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(6, -8, 5, 10); ctx.lineTo(-5, 10); ctx.quadraticCurveTo(-6, -8, 0, -16); ctx.fill();
    ctx.fillStyle = '#8fdcff'; ctx.beginPath(); ctx.arc(0, -4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5f9e';
    ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(-9, 12); ctx.lineTo(-5, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(5, 4); ctx.lineTo(9, 12); ctx.lineTo(5, 10); ctx.fill();
    ctx.restore();
  }

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#02030a'); g.addColorStop(0.75, '#08142a'); g.addColorStop(1, '#16345e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (!stars.length) stars = Array.from({ length: 140 }, () => [Math.random(), Math.random() * 0.8, Math.random()]);
    for (const s of stars) { ctx.fillStyle = `rgba(255,255,255,${0.2 + s[2] * 0.6})`; ctx.fillRect(s[0] * w, s[1] * h, 1.3, 1.3); }
    // Luna e Marte
    ctx.fillStyle = '#d8dde6'; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.13, w * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8653d'; ctx.beginPath(); ctx.arc(w * 0.18, h * 0.08, w * 0.022, 0, Math.PI * 2); ctx.fill();
    ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillStyle = 'rgba(233,238,245,.55)';
    ctx.fillText('LUNA', w * 0.8 - 14, h * 0.13 + w * 0.045 + 14); ctx.fillText('MARTE', w * 0.18 - 18, h * 0.08 + 22);
    // Terra
    const { R, cx, cy } = geom(w, h);
    const atm = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.05);
    atm.addColorStop(0, 'rgba(143,220,255,.5)'); atm.addColorStop(1, 'rgba(143,220,255,0)');
    ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2); ctx.fill();
    const eg = ctx.createLinearGradient(0, cy - R, 0, h);
    eg.addColorStop(0, '#2a6fb0'); eg.addColorStop(0.08, '#1d4f84'); eg.addColorStop(1, '#0b2346');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, R + h * 0.42, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(233,238,245,.4)'; ctx.fillText('ORBITA BASSA', cx + w * 0.2, cy - R - h * 0.4);
    // base di lancio
    ctx.fillStyle = '#56627a'; ctx.fillRect(cx - 14, cy - R - 3, 28, 4);

    if (!flight) { rocket(ctx, cx, cy - R - 16, -Math.PI / 2, 1.3, false); return; }
    flight.t += dt; const u = flight.o === 'orbit' ? flight.t / flight.dur : Math.min(1, flight.t / flight.dur);
    const [x, y] = path(flight.o, u, w, h), [x2, y2] = path(flight.o, flight.o === 'orbit' ? u + 0.004 : Math.min(1, u + 0.004), w, h);
    let ang = Math.atan2(y2 - y, x2 - x); if (u === 0) ang = -Math.PI / 2;
    const burning = flight.o === 'fall' ? u < 0.35 : u < 0.5;
    // separazione degli stadi
    while (flight.sepDone < flight.sep.length && u * (flight.o === 'fall' ? 2.9 : 2) > flight.sep[flight.sepDone]) {
      flight.debris.push({ x, y, vx: -Math.cos(ang) * 20, vy: -Math.sin(ang) * 20, t: 0 });
      flight.sepDone++; tag.textContent = 'separazione stadio ' + flight.sepDone;
    }
    flight.trail.push([x, y]); if (flight.trail.length > 220) flight.trail.shift();
    ctx.strokeStyle = 'rgba(255,196,107,.5)'; ctx.lineWidth = 2; ctx.beginPath();
    flight.trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    for (const d of flight.debris) {
      d.t += dt; d.vy += 40 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      ctx.fillStyle = `rgba(200,210,225,${Math.max(0, 1 - d.t / 2)})`; ctx.fillRect(d.x - 2, d.y - 4, 4, 8);
    }
    rocket(ctx, x, y, ang, 1.2, burning);
    if (u >= 1) {
      tag.textContent = { fall: '💥 ricade: Δv insufficiente', orbit: '✓ in orbita!', moon: '🌕 in viaggio verso la Luna', mars: '🔴 in viaggio verso Marte' }[flight.o];
    }
  }
  V.register({ el: cv, init: ui, update: (dt) => draw(dt) });
})();
