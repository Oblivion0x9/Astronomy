/* 04 · La materia inquieta: zoom dal telecomando agli elettroni, temperatura, moto browniano */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
(function () {
  const cv = V.$('#mtCanvas'), tag = V.$('#mtTag'), zS = V.$('#mtZ'), zO = V.$('#mtZOut'), tS = V.$('#mtT'), tO = V.$('#mtTOut'), vO = V.$('#mtV');
  const kB = 1.380649e-23, mN2 = 28.0134 * 1.66054e-27;
  const NAMES = ['telecomando', 'aria attorno · moto browniano', 'molecole della plastica', 'atomi del reticolo', 'un atomo: la nuvola degli elettroni'];
  const SCALE = ['10 cm', '10 µm', '10 nm', '1 nm', '0,1 nm'];
  let gas = [], grain = null, chains = [], lattice = [], cloud = [], w = 1, h = 1, rnd = Math.random;

  function seed() {
    gas = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), a: rnd() * 6.28 }));
    grain = { x: 0.5, y: 0.5, tr: [] };
    chains = Array.from({ length: 7 }, (_, c) => Array.from({ length: 14 }, (_, i) => ({ x: 0.06 + i * 0.065, y: 0.12 + c * 0.13, p: rnd() * 6.28 })));
    lattice = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) lattice.push({ x: (i + 0.5 + (j % 2) * 0.5) / 9.5, y: (j + 0.5) / 12, p: rnd() * 6.28, q: rnd() * 6.28 });
    cloud = Array.from({ length: 1400 }, () => ({}));
  }
  const T = () => +tS.value;
  function ui() {
    const z = +zS.value; zO.textContent = `${NAMES[Math.round(z)]} · scala ${SCALE[Math.round(z)]}`;
    tO.textContent = `${T()} K (${T() - 273} °C)`;
    vO.textContent = T() > 0 ? Math.round(Math.sqrt(3 * kB * T() / mN2)).toLocaleString('it-IT') : '0';
  }
  zS.addEventListener('input', ui); tS.addEventListener('input', ui);
  // ampiezza delle vibrazioni: termica (∝ √T) + punto zero quantistico (minimo)
  const amp = () => Math.sqrt(T() / 293) * 0.9 + 0.12;

  function stage(ctx, s, t, dt, alpha) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const A = amp();
    if (s === 0) {          // telecomando sul divano
      ctx.fillStyle = '#3b2a22'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.moveTo(0, i * h / 40); ctx.lineTo(w, i * h / 40 + 6); ctx.stroke(); }
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.25);
      const rw = w * 0.22, rh = h * 0.62;
      ctx.fillStyle = '#16161a'; ctx.beginPath(); ctx.roundRect(-rw / 2, -rh / 2, rw, rh, 22); ctx.fill();
      ctx.fillStyle = '#c8102e'; ctx.beginPath(); ctx.arc(0, -rh * 0.38, rw * 0.12, 0, Math.PI * 2); ctx.fill();
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = '#2e2e36'; ctx.beginPath(); ctx.arc((c - 1) * rw * 0.27, -rh * 0.12 + r * rh * 0.13, rw * 0.09, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(232,226,214,.85)'; ctx.font = '600 15px Inter,sans-serif'; ctx.fillText('Sembra fermo.', 16, h - 20);
    } else if (s === 1) {   // aria + granello browniano
      ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, w, h);
      const sp = Math.sqrt(T() / 293) * 0.5 + 0.0001;
      ctx.fillStyle = 'rgba(143,212,255,.75)';
      for (const g of gas) {
        g.a += (rnd() - 0.5) * 0.4; g.x += Math.cos(g.a) * sp * dt; g.y += Math.sin(g.a) * sp * dt;
        if (g.x < 0 || g.x > 1) g.a = Math.PI - g.a; if (g.y < 0 || g.y > 1) g.a = -g.a; g.x = V.clamp(g.x, 0, 1); g.y = V.clamp(g.y, 0, 1);
        ctx.fillRect(g.x * w, g.y * h, 2, 2);
      }
      const kick = 0.06 * Math.sqrt(T() / 293);
      grain.x = V.clamp(grain.x + (rnd() - 0.5) * kick * dt * 6, 0.2, 0.8); grain.y = V.clamp(grain.y + (rnd() - 0.5) * kick * dt * 6, 0.2, 0.8);
      grain.tr.push([grain.x, grain.y]); if (grain.tr.length > 600) grain.tr.shift();
      ctx.strokeStyle = 'rgba(255,179,92,.6)'; ctx.beginPath(); grain.tr.forEach((p, i) => (i ? ctx.lineTo(p[0] * w, p[1] * h) : ctx.moveTo(p[0] * w, p[1] * h))); ctx.stroke();
      ctx.fillStyle = '#c88a4a'; ctx.beginPath(); ctx.arc(grain.x * w, grain.y * h, Math.min(w, h) * 0.035, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(232,226,214,.85)'; ctx.font = '12px "IBM Plex Mono",monospace'; ctx.fillText('granello di polvere spinto dalle molecole (Einstein, 1905)', 12, h - 14);
    } else if (s === 2) {   // catene polimeriche che vibrano
      ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, w, h);
      for (const ch of chains) {
        ctx.strokeStyle = 'rgba(232,226,214,.35)'; ctx.lineWidth = 2; ctx.beginPath();
        const pts = ch.map((a) => [a.x * w + Math.sin(t * 9 + a.p) * A * 3, a.y * h + Math.sin(a.x * 9 + (a === ch[0] ? 0 : 1)) * 10 + Math.cos(t * 11 + a.p) * A * 3]);
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
        pts.forEach((p, i) => { ctx.fillStyle = i % 2 ? '#e8e2d6' : '#5f574d'; ctx.beginPath(); ctx.arc(p[0], p[1], i % 2 ? 5 : 6.5, 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.lineWidth = 1;
    } else if (s === 3) {   // reticolo di atomi
      ctx.fillStyle = '#060507'; ctx.fillRect(0, 0, w, h);
      const pos = lattice.map((a) => [a.x * w + Math.sin(t * 13 + a.p) * A * 6, a.y * h + Math.cos(t * 12 + a.q) * A * 6]);
      ctx.strokeStyle = 'rgba(232,226,214,.12)';
      pos.forEach((p, i) => pos.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.min(w, h) * 0.13) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } }));
      pos.forEach((p) => { const g = ctx.createRadialGradient(p[0] - 3, p[1] - 3, 1, p[0], p[1], 11); g.addColorStop(0, '#ffe0b8'); g.addColorStop(1, '#ff7a2e'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, Math.PI * 2); ctx.fill(); });
    } else {                // nuvola elettronica (probabilità 1s + 2p)
      ctx.fillStyle = '#020203'; ctx.fillRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.22;
      for (let i = 0; i < cloud.length; i++) {
        let r, ang = rnd() * 6.28, px, py;
        if (i % 3) { r = -Math.log(rnd() * rnd() + 1e-6) * R * 0.28; px = Math.cos(ang) * r; py = Math.sin(ang) * r; }
        else { r = -Math.log(rnd() + 1e-6) * R * 0.6; const lobe = rnd() < 0.5 ? 1 : -1; px = (rnd() - 0.5) * R * 0.7; py = lobe * r * 0.9 + (rnd() - 0.5) * R * 0.3; }
        ctx.fillStyle = i % 3 ? 'rgba(143,212,255,.35)' : 'rgba(255,122,46,.3)';
        ctx.fillRect(w / 2 + px, h / 2 + py, 1.6, 1.6);
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w / 2 + (rnd() - 0.5) * 1.5, h / 2 + (rnd() - 0.5) * 1.5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(232,226,214,.85)'; ctx.font = '12px "IBM Plex Mono",monospace';
      ctx.fillText('l’elettrone non ha una posizione precisa: è una nuvola di probabilità', 12, h - 14);
    }
    ctx.restore();
  }
  function draw(dt, t) {
    const r = V.fit2D(cv, 2); w = r.w; h = r.h; const ctx = r.ctx;
    const z = +zS.value, a = Math.floor(z), f = z - a;
    // effetto zoom: la scena corrente si ingrandisce mentre sfuma nella successiva
    ctx.save(); const s1 = 1 + f * 2.2; ctx.translate(w / 2, h / 2); ctx.scale(s1, s1); ctx.translate(-w / 2, -h / 2);
    stage(ctx, a, t, dt, 1); ctx.restore();
    if (a < 4 && f > 0) { ctx.save(); const s2 = 0.4 + f * 0.6; ctx.translate(w / 2, h / 2); ctx.scale(s2, s2); ctx.translate(-w / 2, -h / 2); stage(ctx, a + 1, t, dt, V.smooth(0.15, 0.85, f)); ctx.restore(); }
    tag.textContent = NAMES[Math.round(z)] + (T() < 5 ? ' · solo energia di punto zero' : '');
  }
  V.register({ el: cv, init() { seed(); ui(); }, update: draw });
})();
