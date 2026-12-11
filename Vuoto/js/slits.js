/* 04 · Doppia fenditura: particelle una alla volta, interferenza, misura */
(function () {
  const cv = V.$('#dsCanvas'), tag = V.$('#dsTag');
  const obs = V.$('#dsObs'), dS = V.$('#dsD'), lS = V.$('#dsL'), dO = V.$('#dsDOut'), lO = V.$('#dsLOut');
  let hits = [], flying = [], waves = [], burst = false, acc = 0, eyes = [0, 0];
  const BINS = 90;

  const sinc2 = (x) => (Math.abs(x) < 1e-6 ? 1 : (Math.sin(x) / x) ** 2);
  function I(x) {
    const d = +dS.value, l = +lS.value, env = 4 / l;
    if (!obs.checked) return Math.cos(2.2 * d / l * x) ** 2 * sinc2(env * x);
    const s = 0.065 * d;
    return 0.5 * (sinc2(env * (x - s)) + sinc2(env * (x + s)));
  }
  function sample() { for (let k = 0; k < 400; k++) { const x = Math.random() * 2 - 1; if (Math.random() < I(x)) return x; } return 0; }
  function color(a = 1) {
    const l = +lS.value, t = (l - 0.6) / 1.0;            // blu → rosso
    const r = Math.round(120 + 135 * t), g = Math.round(200 - 60 * Math.abs(t - 0.5) * 2), b = Math.round(255 - 200 * t);
    return `rgba(${r},${g},${b},${a})`;
  }
  function fire() {
    const slit = Math.random() < 0.5 ? 0 : 1;
    flying.push({ t: 0, x: sample(), slit, jit: Math.random() });
    if (obs.checked) eyes[slit] = 1;
  }
  function ui() {
    dO.textContent = V.fmt(+dS.value, 1); lO.textContent = Math.round(380 + (+lS.value - 0.6) * 330) + ' nm (scala)';
  }
  const clear = () => { hits = []; flying = []; tag.textContent = '0 particelle'; };
  V.$('#dsOne').addEventListener('click', fire);
  V.$('#dsBurst').addEventListener('click', (e) => { burst = !burst; e.currentTarget.textContent = burst ? 'Pausa ❚❚' : 'Raffica ▶'; });
  V.$('#dsClear').addEventListener('click', clear);
  [dS, lS].forEach((s) => s.addEventListener('input', () => { ui(); clear(); }));
  obs.addEventListener('change', () => { clear(); if (!burst) V.$('#dsBurst').click(); });

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.fillStyle = '#03040a'; ctx.fillRect(0, 0, w, h);
    const sx = w / 2, sy = h * 0.07, by = h * 0.33, scrY = h * 0.66, scrH = h * 0.3;
    const d = +dS.value, gap = w * 0.028 * d, sw = w * 0.018;
    const s1 = sx - gap / 2, s2 = sx + gap / 2;
    // sorgente
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26); g.addColorStop(0, color(1)); g.addColorStop(1, color(0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(147,160,180,.8)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillText('SORGENTE', sx + 30, sy + 4);
    // onde (solo se non osservato): cerchi dalle due fessure
    if (!obs.checked) {
      const lam = 10 + 14 * +lS.value;
      const ph = (V.time * 40) % lam;
      ctx.lineWidth = 1;
      for (const s of [s1, s2]) for (let r = ph; r < scrY - by; r += lam) {
        ctx.strokeStyle = color(0.16 * (1 - r / (scrY - by)));
        ctx.beginPath(); ctx.arc(s, by, r, 0.1, Math.PI - 0.1); ctx.stroke();
      }
    }
    // barriera
    ctx.fillStyle = '#2b3850';
    ctx.fillRect(0, by - 4, s1 - sw / 2, 8); ctx.fillRect(s1 + sw / 2, by - 4, s2 - s1 - sw, 8); ctx.fillRect(s2 + sw / 2, by - 4, w - s2 - sw / 2, 8);
    // occhi/rivelatori
    if (obs.checked) {
      [s1, s2].forEach((s, i) => {
        eyes[i] = Math.max(0, eyes[i] - dt * 4);
        ctx.fillStyle = `rgba(255,95,158,${0.35 + eyes[i] * 0.65})`;
        ctx.beginPath(); ctx.ellipse(s, by - 22, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(s, by - 22, 3.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    // schermo
    ctx.fillStyle = '#070a12'; ctx.fillRect(10, scrY, w - 20, scrH);
    ctx.strokeStyle = 'rgba(170,200,255,.18)'; ctx.strokeRect(10, scrY, w - 20, scrH);
    const toX = (x) => w / 2 + x * (w / 2 - 14);
    // emissione
    if (burst) { acc += dt * 45; while (acc > 1) { fire(); acc--; } }
    for (const p of flying) {
      p.t += dt * 1.6;
      let x, y;
      const sl = p.slit ? s2 : s1;
      if (p.t < 0.45) { const k = p.t / 0.45; x = sx + (sl - sx) * k; y = sy + (by - sy) * k; }
      else { const k = Math.min(1, (p.t - 0.45) / 0.55); x = sl + (toX(p.x) - sl) * k; y = by + (scrY + p.jit * scrH - by) * k; }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
      if (p.t >= 1) { hits.push([p.x, p.jit]); p.done = true; }
    }
    flying = flying.filter((p) => !p.done);
    // impatti
    ctx.fillStyle = color(0.9);
    for (const [x, j] of hits) ctx.fillRect(toX(x) - 1, scrY + 3 + j * (scrH - 6) - 1, 2.2, 2.2);
    // istogramma + curva teorica
    if (hits.length > 30) {
      const hb = new Array(BINS).fill(0);
      hits.forEach(([x]) => { hb[Math.min(BINS - 1, Math.floor((x + 1) / 2 * BINS))]++; });
      const mx = Math.max(...hb);
      ctx.strokeStyle = 'rgba(255,196,107,.9)'; ctx.lineWidth = 2; ctx.beginPath();
      hb.forEach((v, i) => { const x = toX((i + 0.5) / BINS * 2 - 1), y = scrY - 6 - v / mx * h * 0.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(143,220,255,.25)'; ctx.setLineDash([3, 4]); ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const x = i / 60 - 1, y = scrY - 6 - I(x) * h * 0.2; i ? ctx.lineTo(toX(x), y) : ctx.moveTo(toX(x), y); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(147,160,180,.8)'; ctx.fillText('SCHERMO', 14, scrY + scrH + 14 > h - 4 ? scrY - 10 : scrY + scrH + 14);
    tag.textContent = `${hits.length} particelle${obs.checked ? ' · osservate' : ''}`;
    if (hits.length > 6000) hits.splice(0, 1000);
  }
  V.register({ el: cv, init: ui, update: (dt) => draw(dt) });
})();
