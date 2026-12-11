/* 02 · Orbite: fionda gravitazionale, leggi di Keplero (unità: R_terra = 1, GM = 1) */
(function () {
  const cv = V.$('#obCanvas'), tag = V.$('#obTag');
  const oV = V.$('#obV'), oE = V.$('#obE'), oT = V.$('#obT'), areaC = V.$('#obArea');
  const R0 = 1.06, KMS = 7.91, TU = 6371 / 7.91;      // 1 unità di tempo = 805 s
  const COLS = ['#8fdcff', '#ffc46b', '#ff5f9e', '#7dffb0', '#c9a7ff', '#ffffff'];
  let bodies = [], drag = null, w = 1, h = 1, S = 1, last = null, ci = 0, stars = [];
  const SIM = 0.9;                                    // unità di tempo simulate al secondo

  const toPx = (x, y) => [w / 2 + x * S, h / 2 + y * S];
  function acc(x, y) { const r2 = x * x + y * y, r = Math.sqrt(r2); const k = -1 / (r2 * r); return [x * k, y * k]; }
  function step(b, dt) {
    const [ax, ay] = acc(b.x, b.y);
    b.vx += ax * dt / 2; b.vy += ay * dt / 2; b.x += b.vx * dt; b.y += b.vy * dt;
    const [bx, by] = acc(b.x, b.y); b.vx += bx * dt / 2; b.vy += by * dt / 2;
  }
  function elements(b) {
    const r = Math.hypot(b.x, b.y), v2 = b.vx * b.vx + b.vy * b.vy;
    const E = v2 / 2 - 1 / r, hh = b.x * b.vy - b.y * b.vx;
    const e = Math.sqrt(Math.max(0, 1 + 2 * E * hh * hh));
    const a = E < 0 ? -1 / (2 * E) : Infinity;
    return { e, a, T: a < Infinity ? 2 * Math.PI * Math.pow(a, 1.5) : Infinity, v: Math.sqrt(v2) };
  }
  function launch(vx, vy) {
    const b = { x: 0, y: -R0, vx, vy, col: COLS[ci++ % COLS.length], trail: [], marks: [], t: 0, state: 'fly' };
    const el = elements(b); b.el = el; b.dtMark = el.T < Infinity ? el.T / 12 : 0;
    bodies.push(b); if (bodies.length > 6) bodies.shift();
    last = b; read(b);
  }
  function read(b) {
    const el = b.el;
    oV.textContent = V.fmt(el.v * KMS, 1) + ' km/s';
    oE.textContent = el.e < 1 ? V.fmt(el.e, 2) : V.fmt(el.e, 2) + ' (fuga)';
    oT.textContent = el.T < Infinity ? (el.T * TU / 60 < 600 ? Math.round(el.T * TU / 60) + ' min' : V.fmt(el.T * TU / 3600, 1) + ' h') : '∞';
  }
  function predict(vx, vy) {
    const b = { x: 0, y: -R0, vx, vy }, pts = [];
    pts.crash = false;
    for (let i = 0; i < 1400; i++) {
      step(b, 0.012); const r = Math.hypot(b.x, b.y);
      if (i % 4 === 0) pts.push([b.x, b.y]);
      if (r < 1) { pts.crash = true; break; }
      if (r > 9) break;
    }
    return pts;
  }
  const velFromDrag = (d) => { const dx = d.sx - d.x, dy = d.sy - d.y; const k = 1 / (S * 1.15); return [dx * k, dy * k]; };

  cv.addEventListener('pointerdown', (e) => {
    const p = V.local(e, cv); const [sx, sy] = toPx(0, -R0);
    drag = { sx, sy, x: p.x, y: p.y }; cv.setPointerCapture(e.pointerId); tag.textContent = 'tira e lascia';
  });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const p = V.local(e, cv); drag.x = p.x; drag.y = p.y; });
  const end = () => {
    if (!drag) return;
    const [vx, vy] = velFromDrag(drag);
    if (Math.hypot(vx, vy) > 0.05) launch(vx, vy);
    drag = null; tag.textContent = 'trascina dal satellite';
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { drag = null; });

  V.$$('#orbita .chip[data-v]').forEach((c) => {
    const k = +c.dataset.v, vc = Math.sqrt(1 / R0);
    const names = { 0.75: 'Cade', 1: 'Circolare', 1.2: 'Ellittica', 1.414: 'Fuga' };
    c.textContent = `${names[c.dataset.v]} · ${V.fmt(k * vc * KMS, 1)} km/s`;
    c.addEventListener('click', () => launch(k * vc, 0));
  });
  V.$('#obClear').addEventListener('click', () => { bodies = []; });

  function draw(dt) {
    const r = V.fit2D(cv, 2), ctx = r.ctx; w = r.w; h = r.h; S = Math.min(w, h) * 0.15;
    ctx.fillStyle = '#03050b'; ctx.fillRect(0, 0, w, h);
    if (!stars.length) stars = Array.from({ length: 160 }, () => [Math.random(), Math.random(), Math.random()]);
    for (const s of stars) { ctx.fillStyle = `rgba(255,255,255,${0.15 + s[2] * 0.5})`; ctx.fillRect(s[0] * w, s[1] * h, 1.2, 1.2); }
    // anelli di distanza
    ctx.strokeStyle = 'rgba(143,220,255,.07)';
    for (let k = 2; k <= 4; k++) { ctx.beginPath(); ctx.arc(w / 2, h / 2, k * S, 0, Math.PI * 2); ctx.stroke(); }
    // Terra
    const [ex, ey] = toPx(0, 0);
    const g = ctx.createRadialGradient(ex - S * 0.3, ey - S * 0.3, S * 0.1, ex, ey, S);
    g.addColorStop(0, '#5fb0ff'); g.addColorStop(0.7, '#1d5a9a'); g.addColorStop(1, '#0b2346');
    ctx.fillStyle = 'rgba(143,220,255,.15)'; ctx.beginPath(); ctx.arc(ex, ey, S * 1.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, S, 0, Math.PI * 2); ctx.fill();
    // montagna di Newton
    const [mx, my] = toPx(0, -R0);
    ctx.fillStyle = '#2d3d57'; ctx.beginPath(); ctx.moveTo(mx - S * 0.25, ey - S * 0.97); ctx.lineTo(mx, my + 4); ctx.lineTo(mx + S * 0.25, ey - S * 0.97); ctx.fill();

    // simulazione
    const sub = 16, hdt = Math.min(dt, 0.05) * SIM / sub;
    for (const b of bodies) {
      if (b.state !== 'fly') continue;
      for (let i = 0; i < sub; i++) {
        step(b, hdt); b.t += hdt;
        if (b.dtMark && (b.marks.length === 0 || b.t - b.marks[b.marks.length - 1].t >= b.dtMark)) b.marks.push({ t: b.t, i: b.trail.length });
        const rr = Math.hypot(b.x, b.y);
        if (rr < 1) { b.state = 'crash'; b.boom = 0; if (b === last) tag.textContent = '💥 schiantato'; break; }
        if (rr > 9) { b.state = 'gone'; if (b === last) tag.textContent = '🚀 è sfuggito alla Terra'; break; }
      }
      b.trail.push([b.x, b.y]);
      const maxT = b.dtMark ? Math.ceil(b.el.T / (hdt * sub)) + 10 : 600;
      if (b.trail.length > Math.min(maxT, 1800)) { b.trail.shift(); b.marks.forEach((m) => m.i--); b.marks = b.marks.filter((m) => m.i >= 0); }
    }
    // aree di Keplero sul satellite più recente in orbita chiusa
    const kb = [...bodies].reverse().find((b) => b.state === 'fly' && b.dtMark);
    if (areaC.checked && kb && kb.marks.length > 1) {
      for (let m = Math.max(0, kb.marks.length - 7); m < kb.marks.length - 1; m++) {
        const a = kb.marks[m].i, bb = kb.marks[m + 1].i;
        ctx.fillStyle = m % 2 ? 'rgba(255,196,107,.20)' : 'rgba(143,220,255,.20)';
        ctx.beginPath(); ctx.moveTo(ex, ey);
        for (let i = a; i <= bb && i < kb.trail.length; i++) { const [px, py] = toPx(kb.trail[i][0], kb.trail[i][1]); ctx.lineTo(px, py); }
        ctx.closePath(); ctx.fill();
      }
    }
    for (const b of bodies) {
      ctx.strokeStyle = b.col; ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.beginPath();
      b.trail.forEach((p, i) => { const [px, py] = toPx(p[0], p[1]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke(); ctx.globalAlpha = 1;
      const [px, py] = toPx(b.x, b.y);
      if (b.state === 'fly') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill(); }
      if (b.state === 'crash' && b.boom < 1) { b.boom += dt; ctx.strokeStyle = `rgba(255,95,158,${1 - b.boom})`; ctx.beginPath(); ctx.arc(px, py, 4 + b.boom * 30, 0, Math.PI * 2); ctx.stroke(); }
    }
    // satellite pronto + fionda
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
    if (drag) {
      const [vx, vy] = velFromDrag(drag);
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(drag.x, drag.y); ctx.stroke(); ctx.setLineDash([]);
      const pts = predict(vx, vy);
      ctx.fillStyle = '#8fdcff';
      pts.forEach((p, i) => { if (i % 2) return; const [px, py] = toPx(p[0], p[1]); ctx.globalAlpha = 1 - i / pts.length * 0.8; ctx.fillRect(px - 1, py - 1, 2.4, 2.4); });
      ctx.globalAlpha = 1;
      const el = elements({ x: 0, y: -R0, vx, vy });
      tag.textContent = `${V.fmt(el.v * KMS, 1)} km/s · ${pts.crash ? 'cade' : el.e < 1 ? 'orbita' : 'fuga'}`;
    }
  }
  V.register({ el: cv, init() { launch(Math.sqrt(1 / R0), 0); }, update: (dt) => draw(dt) });
})();
