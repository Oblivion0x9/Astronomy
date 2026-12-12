/* VI · Dilatazione gravitazionale: un orologio fermo vicino a un buco nero (Schwarzschild) */
(function () {
  const cv = V.$('#mlCanvas'), rS = V.$('#mlR'), rO = V.$('#mlROut'), fO = V.$('#mlF'), hO = V.$('#mlH'), eO = V.$('#mlE'), tag = V.$('#mlTag');
  const cA = V.$('#clkA'), cB = V.$('#clkB');
  const RS_KM = 2.953 * 1e8;                       // Gargantua: 10⁸ masse solari
  let earth = 0, mine = 0, drag = false;
  const xOf = (s) => Math.pow(10, 1 - 12 * s);      // (r − rs)/rs: da 10 a 10⁻¹¹
  const F = (x) => Math.sqrt((1 + x) / x);
  const big = (v) => (v >= 1e6 ? v.toExponential(2).replace('.', ',').replace('e+', ' × 10^') : Math.round(v).toLocaleString('it-IT'));
  const dur = (s) => {
    if (s < 60) return s.toFixed(1).replace('.', ',') + ' s';
    if (s < 3600) return (s / 60).toFixed(1).replace('.', ',') + ' min';
    if (s < 86400) return (s / 3600).toFixed(1).replace('.', ',') + ' ore';
    if (s < 86400 * 365.25) return (s / 86400).toFixed(1).replace('.', ',') + ' giorni';
    return (s / (86400 * 365.25)).toFixed(2).replace('.', ',') + ' anni';
  };
  const dist = (x) => { const m = x * RS_KM * 1000; return m >= 1e9 ? (m / 1.496e11).toFixed(2).replace('.', ',') + ' UA' : m >= 1000 ? big(m / 1000) + ' km' : m >= 1 ? m.toFixed(0) + ' m' : (m * 100).toFixed(1).replace('.', ',') + ' cm'; };
  function ui() {
    const x = xOf(+rS.value), f = F(x);
    rO.textContent = `${dist(x)} · r = ${x > 0.01 ? (1 + x).toFixed(2).replace('.', ',') : '1 + ' + x.toExponential(1).replace('.', ',')} rₛ`;
    fO.textContent = '× ' + (f < 10 ? f.toFixed(3).replace('.', ',') : big(f));
    hO.textContent = dur(3600 * f);
  }
  rS.addEventListener('input', ui);
  V.$('#mlMiller').addEventListener('click', () => { const target = (1 - Math.log10(2.66e-10)) / 12; animTo = target; });
  let animTo = null;
  cv.addEventListener('pointerdown', (e) => { drag = true; cv.setPointerCapture(e.pointerId); setFrom(e); });
  cv.addEventListener('pointermove', (e) => drag && setFrom(e));
  cv.addEventListener('pointerup', () => (drag = false));
  function setFrom(e) { const p = V.local(e, cv), w = cv.clientWidth; const d = Math.abs(p.x - w / 2) / (w * 0.42); rS.value = V.clamp(1 - Math.pow(V.clamp((d - 0.06) / 0.94, 0, 1), 1 / 1.4), 0, 1); V.paint(rS); ui(); animTo = null; }

  function face(c, sec, sub, col) {
    const ctx = c.getContext('2d'), w = c.width, h = c.height, R = w * 0.42, cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 0.92 : 0.82; ctx.lineWidth = i % 5 ? 1 : 2; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * R * l, cy - Math.cos(a) * R * l); ctx.lineTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); ctx.stroke(); }
    const hand = (frac, len, lw) => { const a = frac * Math.PI * 2; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * R * len, cy - Math.cos(a) * R * len); ctx.stroke(); };
    ctx.strokeStyle = '#e9edf3'; hand((sec / 3600) % 1, 0.75, 3);
    ctx.strokeStyle = col; hand((sec / 60) % 1, 0.9, 1.5);
    ctx.fillStyle = col; ctx.font = '12px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(sub, cx, cy + R * 0.45); ctx.textAlign = 'left';
  }
  function draw(dt) {
    if (animTo !== null) { const v = +rS.value; rS.value = v + (animTo - v) * Math.min(1, dt * 2.2); V.paint(rS); ui(); if (Math.abs(animTo - v) < 0.0005) animTo = null; }
    const s = +rS.value, x = xOf(s), f = F(x);
    mine += dt; earth += dt * f;
    eO.textContent = dur(earth);
    face(cA, mine, dur(mine), '#ffa63d'); face(cB, earth, dur(earth), '#7fb8ff');
    tag.textContent = f > 50000 ? 'livello di Miller: 1 ora = 7 anni' : 'trascina l’orologio verso il buco nero';
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    // diagramma di immersione (paraboloide di Flamm), visto di sbieco
    const cx = w / 2, top = h * 0.22, Rv = w * 0.42, tilt = 0.28, depth = h * 0.62;
    const zOf = (r) => 2 * Math.sqrt(r - 1);              // r in rₛ, r da 1 a 10
    const RMAX = 10, zMax = zOf(RMAX);
    const P = (r, a) => { const rr = (r / RMAX) * Rv; return [cx + Math.cos(a) * rr, top + Math.sin(a) * rr * tilt + (1 - zOf(r) / zMax) * depth]; };
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k <= 22; k++) {
      const r = 1 + (RMAX - 1) * Math.pow(k / 22, 2);
      ctx.strokeStyle = `rgba(127,184,255,${0.08 + 0.3 * (1 - k / 22)})`; ctx.beginPath();
      for (let i = 0; i <= 72; i++) { const p = P(r, i / 72 * Math.PI * 2); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    }
    for (let m = 0; m < 24; m++) {
      const a = m / 24 * Math.PI * 2; ctx.strokeStyle = 'rgba(127,184,255,.16)'; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const r = 1 + (RMAX - 1) * Math.pow(i / 40, 2), p = P(r, a); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    }
    // orizzonte
    ctx.strokeStyle = 'rgba(255,74,61,.9)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 72; i++) { const p = P(1.0001, i / 72 * Math.PI * 2); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.globalCompositeOperation = 'source-over';
    // orologio sul pendio (scala non lineare vicino all'orizzonte)
    const rv = 1 + (RMAX - 1) * Math.pow(1 - s, 1.4) * 0.94 + 0.0005;
    const pm = P(rv, 0.35);
    const pulse = 0.5 + 0.5 * Math.sin(mine * Math.PI * 2 / Math.max(1, Math.min(f, 6)));
    const gr = ctx.createRadialGradient(pm[0], pm[1], 0, pm[0], pm[1], 26); gr.addColorStop(0, `rgba(255,200,130,${0.7 + 0.3 * pulse})`); gr.addColorStop(1, 'rgba(255,166,61,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(pm[0], pm[1], 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffa63d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pm[0], pm[1], 8, 0, Math.PI * 2); ctx.stroke();
    const ha = mine * 0.6; ctx.beginPath(); ctx.moveTo(pm[0], pm[1]); ctx.lineTo(pm[0] + Math.sin(ha) * 6, pm[1] - Math.cos(ha) * 6); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(232,236,242,.85)'; ctx.font = '10.5px "JetBrains Mono",monospace';
    ctx.fillText('spaziotempo curvo (diagramma di immersione)', 12, h - 30);
    ctx.fillStyle = 'rgba(255,74,61,.9)'; ctx.fillText('orizzonte · rₛ ≈ 3 × 10⁸ km', 12, h - 14);
    ctx.fillStyle = '#ffcf8a'; ctx.fillText(`× ${f < 10 ? f.toFixed(2).replace('.', ',') : big(f)}`, pm[0] + 14, pm[1] - 12);
  }
  V.register({ el: cv, init() { ui(); }, update: draw });
})();
