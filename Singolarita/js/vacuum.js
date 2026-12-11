/* 06 · Il vuoto quantistico: schiuma di coppie virtuali, effetto Casimir, radiazione di Hawking */
(function () {
  const cv = V.$('#vacCanvas'), tag = V.$('#vacTag'), eq = V.$('#vacEq'), cas = V.$('#vacCas'), dS = V.$('#vacD'), dO = V.$('#vacDOut'), pO = V.$('#vacP');
  const HBAR = 1.054571817e-34, C = 2.99792458e8;
  let mode = 'foam', pairs = [], escaped = [], acc = 0, w = 1, h = 1, nEsc = 0;
  const EQ = {
    foam: String.raw`\Delta E\,\Delta t \gtrsim \frac{\hbar}{2}`,
    casimir: String.raw`\frac{F}{A} = -\frac{\pi^2 \hbar c}{240\, d^4}`,
    hawking: String.raw`T_H = \frac{\hbar c^3}{8\pi G M k_B} \approx 6\times10^{-8}\,\mathrm{K}\;\frac{M_\odot}{M}`,
  };
  V.$$('#vacMode button').forEach((b) => b.addEventListener('click', () => {
    V.$$('#vacMode button').forEach((x) => x.classList.toggle('on', x === b)); mode = b.dataset.m;
    cas.hidden = mode !== 'casimir'; if (window.katex) V.tex(eq, EQ[mode]); pairs = []; escaped = []; nEsc = 0; ui();
  }));
  const dist = () => Math.pow(10, -8.3 + +dS.value * 2.3);           // 5 nm … 1 µm
  function ui() {
    const d = dist(); const P = Math.PI ** 2 * HBAR * C / (240 * d ** 4);
    dO.textContent = d < 1e-6 ? V.fmt(d * 1e9, 0) + ' nm' : V.fmt(d * 1e6, 2) + ' µm';
    pO.textContent = P >= 1000 ? V.fmt(P / 101325, 2) + ' atm' : P >= 1 ? V.fmt(P, 1) + ' Pa' : V.fmt(P * 1000, 2) + ' mPa';
  }
  dS.addEventListener('input', ui);

  function spawn(x, y, near) {
    const a = Math.random() * 6.28, life = 0.5 + Math.random() * 0.8;
    pairs.push({ x, y, a, t: 0, life, sep: 6 + Math.random() * 14, near });
  }
  function draw(dt, t) {
    const r = V.fit2D(cv, 2), ctx = r.ctx; w = r.w; h = r.h;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, w, h);
    if (mode === 'foam') {
      acc += dt * 60; while (acc > 1) { spawn(Math.random() * w, Math.random() * h); acc--; }
      tag.textContent = 'vuoto quantistico · coppie che nascono e muoiono';
    }
    if (mode === 'casimir') {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
      const k = +dS.value, gap = w * (0.08 + k * 0.32), x1 = w / 2 - gap / 2, x2 = w / 2 + gap / 2;
      // onde del vuoto: fuori tutte, dentro solo quelle che "ci stanno"
      for (let i = 0; i < 26; i++) {
        const y = h * (0.06 + i * 0.034), lam = 8 + (i * 37) % 60;
        const inside = Math.abs((gap / lam) - Math.round(gap / lam)) < 0.12;
        ctx.strokeStyle = 'rgba(143,212,255,.25)'; ctx.beginPath();
        for (let x = 0; x < w; x += 3) {
          const between = x > x1 && x < x2;
          if (between && !inside) { ctx.moveTo(x + 3, y); continue; }
          const yy = y + Math.sin((x / lam) * 6.28 + t * 3 + i) * 4;
          x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#b9b2a6'; ctx.fillRect(x1 - 8, h * 0.04, 8, h * 0.92); ctx.fillRect(x2, h * 0.04, 8, h * 0.92);
      const f = Math.min(1, 0.02 / Math.pow(0.08 + k * 0.32, 4) * 0.02);
      const L = 20 + 80 * Math.min(1, Math.pow(1 - k, 3) * 1.4);
      ctx.strokeStyle = '#ff7a2e'; ctx.fillStyle = '#ff7a2e'; ctx.lineWidth = 3;
      [[x1 - 12 - L, x1 - 14], [x2 + 12 + L, x2 + 14]].forEach(([a, b]) => { for (const yy of [0.3, 0.5, 0.7]) { ctx.beginPath(); ctx.moveTo(a, h * yy); ctx.lineTo(b, h * yy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(b, h * yy); ctx.lineTo(b + (b > a ? -9 : 9), h * yy - 6); ctx.lineTo(b + (b > a ? -9 : 9), h * yy + 6); ctx.fill(); } });
      ctx.lineWidth = 1; void f;
      tag.textContent = 'effetto Casimir · il vuoto spinge le lastre';
      return;
    }
    let hx = 0, hy = 0, hr = 0;
    if (mode === 'hawking') {
      hr = Math.min(w, h) * 0.42; hx = w * 0.5; hy = h + hr * 0.45;
      const g = ctx.createRadialGradient(hx, hy, hr * 0.98, hx, hy, hr * 1.12); g.addColorStop(0, 'rgba(255,122,46,.35)'); g.addColorStop(1, 'rgba(255,122,46,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, hr * 1.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,179,92,.6)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(hx, hy, hr, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(163,154,140,.8)'; ctx.font = '11px "IBM Plex Mono",monospace'; ctx.fillText('ORIZZONTE DEGLI EVENTI', 12, hy - hr - 10 > 20 ? hy - hr - 10 : 20);
      acc += dt * 26; while (acc > 1) { const a = Math.PI + Math.random() * Math.PI; const rr = hr + (Math.random() - 0.3) * 40; spawn(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr, true); acc--; }
      for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(232,226,214,.35)'; ctx.fillRect((i * 97) % w, (i * 41) % (h * 0.5), 1.2, 1.2); }
      tag.textContent = `radiazione di Hawking · particelle sfuggite: ${nEsc}`;
    }
    for (const p of pairs) {
      p.t += dt; const k = p.t / p.life, s = Math.sin(Math.PI * Math.min(1, k)) * p.sep;
      const ax = p.x + Math.cos(p.a) * s, ay = p.y + Math.sin(p.a) * s, bx = p.x - Math.cos(p.a) * s, by = p.y - Math.sin(p.a) * s;
      if (p.near && !p.split) {
        const ina = Math.hypot(ax - hx, ay - hy) < hr, inb = Math.hypot(bx - hx, by - hy) < hr;
        if (ina !== inb && k > 0.25) { p.split = true; const out = ina ? [bx, by] : [ax, ay]; const d = Math.atan2(out[1] - hy, out[0] - hx); escaped.push({ x: out[0], y: out[1], vx: Math.cos(d) * 70, vy: Math.sin(d) * 70, t: 0 }); nEsc++; p.dead = true; continue; }
      }
      const al = Math.sin(Math.PI * Math.min(1, k));
      ctx.fillStyle = `rgba(255,122,46,${al})`; ctx.beginPath(); ctx.arc(ax, ay, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(143,212,255,${al})`; ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(232,226,214,${al * 0.18})`; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      if (k >= 1) { p.dead = true; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
    }
    pairs = pairs.filter((p) => !p.dead);
    for (const e of escaped) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; ctx.fillStyle = '#ffb35c'; ctx.beginPath(); ctx.arc(e.x, e.y, 3, 0, Math.PI * 2); ctx.fill(); }
    escaped = escaped.filter((e) => e.t < 5);
  }
  V.register({ el: cv, init() { ui(); }, update: draw });
})();
