/* Antimateria · creazione e annichilazione di coppie + asimmetria materia-antimateria */
(function () {
  const cv = V.$('#amCanvas'), tag = V.$('#amTag'), cM = V.$('#amM'), cA = V.$('#amA'), cG = V.$('#amG'), out = V.$('#amOut');
  let parts = [], flashes = [], nM = 0, nA = 0, nG = 0, t = 0, W = 1, H = 1;
  const R = 6;
  function add(kind, x, y, vx, vy) { parts.push({ kind, x: x ?? Math.random() * W, y: y ?? Math.random() * H, vx: vx ?? (Math.random() - 0.5) * 70, vy: vy ?? (Math.random() - 0.5) * 70 }); }
  function pair(x, y) { const a = Math.random() * 6.28; add('e', x, y, Math.cos(a) * 60, Math.sin(a) * 60); add('p', x, y, -Math.cos(a) * 60, -Math.sin(a) * 60); }
  function annihilate(x, y) { flashes.push({ x, y, t: 0 }); const a = Math.random() * 6.28; parts.push({ kind: 'g', x, y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, ph: 1 }); parts.push({ kind: 'g', x, y, vx: -Math.cos(a) * 150, vy: -Math.sin(a) * 150, ph: 1 }); nG += 2; }
  V.$('#amPair').addEventListener('click', () => { pair(W / 2, H / 2); recount(); out.innerHTML = 'Un fotone abbastanza energetico può <b>creare</b> una coppia elettrone–positrone dal nulla: <b>E = 2mc²</b>. È la materia che nasce dall’energia.'; });
  V.$('#amBang').addEventListener('click', bigbang);
  V.$('#amReset').addEventListener('click', () => { parts = []; flashes = []; recount(); out.textContent = ''; });
  cv.addEventListener('click', (e) => { const p = V.local(e, cv), s = cv.clientWidth / W; pair(p.x / s, p.y / s); recount(); });
  function recount() { nM = parts.filter((p) => p.kind === 'e').length; nA = parts.filter((p) => p.kind === 'p').length; cM.textContent = nM; cA.textContent = nA; cG.textContent = nG; }
  function bigbang() {
    parts = []; flashes = []; nG = 0;
    for (let i = 0; i < 24; i++) add('e'); for (let i = 0; i < 22; i++) add('p');  // un piccolo eccesso di materia
    recount();
    out.innerHTML = 'Nel primo universo materia e antimateria erano <b>quasi</b> in pari numero. Si sono annichilate a vicenda in un lampo di luce. È rimasto solo il minuscolo <b>eccesso di materia</b>: per ogni miliardo di antiparticelle c’erano un miliardo <b>e una</b> di materia. Quell’una è tutto ciò che vedi — stelle, pianeti, te.';
  }
  function draw(dt) {
    t += dt; const r = V.fit2D(cv, 2); const ctx = r.ctx; W = r.w; H = r.h;
    ctx.fillStyle = 'rgba(3,4,9,0.3)'; ctx.fillRect(0, 0, W, H);
    // movimento + collisioni e±
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < R || p.x > W - R) { p.vx *= -1; p.x = V.clamp(p.x, R, W - R); } if (p.y < R || p.y > H - R) { p.vy *= -1; p.y = V.clamp(p.y, R, H - R); } if (p.kind === 'g') p.ph -= dt * 0.6; }
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i], b = parts[j]; if ((a.kind === 'e' && b.kind === 'p') || (a.kind === 'p' && b.kind === 'e')) { if (Math.hypot(a.x - b.x, a.y - b.y) < R * 2.2) { annihilate((a.x + b.x) / 2, (a.y + b.y) / 2); a._d = b._d = 1; } }
    }
    parts = parts.filter((p) => !p._d && !(p.kind === 'g' && (p.ph <= 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20)));
    // disegno
    for (const p of parts) {
      if (p.kind === 'g') { ctx.strokeStyle = `rgba(255,228,120,${Math.max(0, p.ph)})`; ctx.lineWidth = 2; ctx.beginPath(); const a = Math.atan2(p.vy, p.vx); for (let k = 0; k < 3; k++) { const d = k * 7; ctx.moveTo(p.x - Math.cos(a) * d, p.y - Math.sin(a) * d + Math.sin(k) * 2); ctx.lineTo(p.x - Math.cos(a) * (d + 4), p.y - Math.sin(a) * (d + 4)); } ctx.stroke(); ctx.lineWidth = 1; continue; }
      const col = p.kind === 'e' ? [108, 192, 255] : [255, 90, 110];
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 2.2); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${col},.95)`; ctx.font = '9px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(p.kind === 'e' ? 'e⁻' : 'e⁺', p.x, p.y - 8);
    }
    for (const f of flashes) { f.t += dt; const a = 1 - f.t / 0.4; if (a <= 0) continue; const rr = f.t / 0.4 * 26; ctx.strokeStyle = `rgba(255,240,180,${a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(255,240,180,${a})`; ctx.font = '9px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; if (f.t < 0.3) ctx.fillText('511 keV', f.x, f.y - rr - 4); ctx.lineWidth = 1; }
    flashes = flashes.filter((f) => f.t < 0.4);
    recount();
    ctx.textAlign = 'left';
    tag.textContent = nM && nA ? 'blu = materia · rosso = antimateria' : nM && !nA ? 'è rimasta solo materia' : 'tocca per creare una coppia';
  }
  V.register({ el: V.$('#antimatter'), init() {}, update: draw });
})();
