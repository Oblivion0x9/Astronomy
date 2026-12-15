/* Materia oscura · curva di rotazione galattica (Vera Rubin) + torta di Planck */
(function () {
  const cv = V.$('#dmCanvas'), tag = V.$('#dmTag'), hS = V.$('#dmHalo'), hO = V.$('#dmHaloOut');
  const vis = V.$('#dmVisible'), oN = V.$('#dmObs'), oExp = V.$('#dmExp');
  let showHalo = true, stars = [], t = 0;
  // disco visibile: massa concentrata al centro; alone oscuro: massa che cresce con r
  const Rmax = 10;
  const Mvis = (r) => 1 - Math.exp(-r / 1.6);                 // massa visibile racchiusa (satura)
  const Mdark = (r) => (+hS.value) * r / Rmax;                // alone: cresce ~ lineare → v piatta
  const vExp = (r) => Math.sqrt(Mvis(r) / Math.max(r, 0.05)); // solo materia visibile → cala
  const vObs = (r) => Math.sqrt((Mvis(r) + Mdark(r)) / Math.max(r, 0.05));
  V.$('#dmHaloToggle').addEventListener('click', (e) => { showHalo = !showHalo; e.currentTarget.classList.toggle('on', showHalo); e.currentTarget.textContent = showHalo ? '◉ alone visibile' : '○ mostra l’alone'; });
  hS.addEventListener('input', () => { hO.textContent = (+hS.value) > 1.2 ? 'molta' : (+hS.value) > 0.4 ? 'media' : (+hS.value) > 0.05 ? 'poca' : 'nessuna'; });

  function seed() { stars = []; for (let i = 0; i < 90; i++) { const r = 0.4 + Math.pow(Math.random(), 0.6) * (Rmax - 0.4); stars.push({ r, a: Math.random() * 6.28 }); } }
  function draw(dt) {
    t += dt;
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const split = w < 560 ? 1 : 0;                         // su mobile impila galassia sopra, grafico sotto
    const gw = split ? w : w * 0.52, gh = split ? h * 0.5 : h, gx = gw / 2, gy = split ? gh * 0.5 : h * 0.5;
    const R = Math.min(gw, gh) * 0.42 / Rmax;
    // alone oscuro
    if (showHalo && +hS.value > 0.02) { const hr = Rmax * R * (0.7 + +hS.value * 0.3); const g = ctx.createRadialGradient(gx, gy, R * 2, gx, gy, hr); g.addColorStop(0, `rgba(130,90,220,${0.02 + +hS.value * 0.09})`); g.addColorStop(1, 'rgba(130,90,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, hr, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = `rgba(150,110,230,${0.1 + +hS.value * 0.1})`; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(gx, gy, hr * 0.96, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    // bulge + disco
    const bg = ctx.createRadialGradient(gx, gy, 0, gx, gy, Rmax * R); bg.addColorStop(0, 'rgba(255,230,180,.5)'); bg.addColorStop(0.2, 'rgba(255,200,130,.18)'); bg.addColorStop(1, 'rgba(120,150,255,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(gx, gy, Rmax * R, 0, Math.PI * 2); ctx.fill();
    // stelle in orbita: velocità = vObs(r) → piatta con alone
    for (const s of stars) { const v = vObs(s.r); s.a += dt * v / s.r * 1.1; const x = gx + Math.cos(s.a) * s.r * R, y = gy + Math.sin(s.a) * s.r * R * 0.9; ctx.fillStyle = s.r < 2 ? 'rgba(255,220,170,.9)' : 'rgba(200,215,255,.8)'; ctx.fillRect(x, y, 2, 2); }
    ctx.fillStyle = 'rgba(154,160,180,.8)'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('galassia vista dall’alto', gx, split ? gh - 8 : h - 10);
    // grafico v(r)
    const px0 = split ? 44 : gw + 40, py0 = split ? gh + 30 : 40, pw = (split ? w : w - gw) - (split ? 60 : 56), ph = (split ? h - gh - 50 : h - 80);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(120,140,160,.25)'; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py0 + ph); ctx.lineTo(px0 + pw, py0 + ph); ctx.stroke();
    ctx.fillStyle = 'rgba(154,160,180,.7)'; ctx.fillText('velocità', px0 - 2, py0 - 8); ctx.fillText('distanza dal centro →', px0, py0 + ph + 18);
    const vmax = 1.3, X = (r) => px0 + r / Rmax * pw, Y = (v) => py0 + ph - V.clamp(v / vmax, 0, 1) * ph;
    // attesa (solo visibile)
    ctx.strokeStyle = 'rgba(255,150,120,.9)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const r = 0.2 + i / 60 * (Rmax - 0.2); i ? ctx.lineTo(X(r), Y(vExp(r))) : ctx.moveTo(X(r), Y(vExp(r))); } ctx.stroke(); ctx.setLineDash([]);
    // osservata
    ctx.strokeStyle = '#9a6cff'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const r = 0.2 + i / 60 * (Rmax - 0.2); i ? ctx.lineTo(X(r), Y(vObs(r))) : ctx.moveTo(X(r), Y(vObs(r))); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(255,150,120,.95)'; ctx.fillText('attesa: solo stelle e gas', X(2.4), Y(vExp(2.4)) + 16);
    ctx.fillStyle = '#b79cff'; ctx.fillText('osservata (reale)', X(4.5), Y(vObs(5.5)) - 8);
    const flat = vObs(9) > vExp(9) * 1.4;
    tag.textContent = +hS.value < 0.05 ? 'senza alone: come il Sistema Solare, la velocità cala' : flat ? 'con l’alone invisibile la curva resta piatta — come nella realtà' : 'serve più massa invisibile…';
    oN.textContent = 'piatta'; oExp.textContent = 'in calo';
    vis.textContent = Math.round(100 / (1 + +hS.value * 5)) + '%';
  }
  V.register({ el: V.$('#darkmatter'), init: seed, update: draw });

  // torta Planck (statica)
  const pie = V.$('#dmPie');
  if (pie) { const { ctx, w, h } = V.fit2D(pie, 2); const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.38; const data = [[0.049, '#6cc0ff', 'materia normale 4,9%'], [0.268, '#9a6cff', 'materia oscura 26,8%'], [0.683, '#ff9a5a', 'energia oscura 68,3%']]; let a = -Math.PI / 2; ctx.font = '11px "JetBrains Mono",monospace'; data.forEach(([v, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a, a + v * 6.283); ctx.fill(); a += v * 6.283; }); ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d6dcea'; ctx.textAlign = 'center'; ctx.fillText('di cui è', cx, cy - 4); ctx.fillText('fatto tutto', cx, cy + 10); ctx.textAlign = 'left'; }
})();
