/* IV · Orologio a luce e muoni cosmici */
(function () {
  /* ---------- orologio a luce ---------- */
  const cv = V.$('#lcCanvas'), bS = V.$('#lcB'), bO = V.$('#lcBOut'), gO = V.$('#lcG'), t0O = V.$('#lcT0'), t1O = V.$('#lcT1'), tag = V.$('#lcTag');
  let tA = 0, tB = 0, nA = 0, nB = 0, xB = 0, trail = [];
  const g = () => 1 / Math.sqrt(1 - (+bS.value) ** 2);
  bS.addEventListener('input', () => { bO.textContent = (+bS.value).toFixed(3).replace('.', ',') + ' c'; gO.textContent = g().toFixed(g() < 10 ? 2 : 1).replace('.', ','); trail = []; });
  function clock(ctx, x, yTop, yBot, py, col) {
    const wM = 46;
    ctx.strokeStyle = '#bcdcff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - wM / 2, yTop); ctx.lineTo(x + wM / 2, yTop); ctx.moveTo(x - wM / 2, yBot); ctx.lineTo(x + wM / 2, yBot); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(127,184,255,.25)'; ctx.beginPath(); ctx.moveTo(x - wM / 2, yTop); ctx.lineTo(x - wM / 2, yBot); ctx.moveTo(x + wM / 2, yTop); ctx.lineTo(x + wM / 2, yBot); ctx.stroke();
    const gr = ctx.createRadialGradient(x, py, 0, x, py, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, py, 16, 0, Math.PI * 2); ctx.fill();
  }
  function drawClock(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const b = +bS.value, G = g(), T0 = 1.2;                  // un tic dell'orologio fermo: 1,2 s sullo schermo
    const half = h / 2, H = half * 0.62;
    // fermo
    tA += dt; const pA = (tA % T0) / T0; if (tA >= T0 * (nA + 1)) nA++;
    const yA0 = half * 0.2, yA1 = yA0 + H; const ph = pA < 0.5 ? pA * 2 : 2 - pA * 2;
    clock(ctx, w * 0.5, yA0, yA1, yA1 - ph * H, 'rgba(255,166,61,.9)');
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.font = '10.5px "JetBrains Mono",monospace'; ctx.fillText('OROLOGIO FERMO', 12, yA0 + 10); ctx.fillText(`tic: ${nA}`, 12, yA0 + 26);
    // in moto: il tic dura γ volte di più; l'orologio scorre a velocità β
    tB += dt; const T1 = T0 * G; const pB = (tB % T1) / T1; if (tB >= T1 * (nB + 1)) nB++;
    const yB0 = half + half * 0.16, yB1 = yB0 + H, phB = pB < 0.5 ? pB * 2 : 2 - pB * 2;
    // velocità orizzontale coerente: il fotone fa H in mezzo tic verticale proprio → c sullo schermo = (2H/T0)
    const cScr = 2 * H / T0; xB += b * cScr * dt; const span = w + 120; const xx = (xB % span) - 60;
    if (trail.length && xx < trail[trail.length - 1][0]) trail = [];
    trail.push([xx, yB1 - phB * H]); if (trail.length > 600) trail.shift();
    ctx.strokeStyle = 'rgba(255,166,61,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.lineWidth = 1;
    clock(ctx, xx, yB0, yB1, yB1 - phB * H, 'rgba(255,166,61,.9)');
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.fillText(`OROLOGIO IN MOTO · ${b.toFixed(2).replace('.', ',')} c`, 12, yB0 + 10); ctx.fillText(`tic: ${nB}`, 12, yB0 + 26);
    ctx.strokeStyle = 'rgba(127,184,255,.12)'; ctx.beginPath(); ctx.moveTo(0, half); ctx.lineTo(w, half); ctx.stroke();
    t0O.textContent = nA; t1O.textContent = nB;
    tag.textContent = `ogni tic in moto dura ${G.toFixed(2).replace('.', ',')} volte di più`;
  }
  V.register({ el: cv, init() { bS.dispatchEvent(new Event('input')); }, update: drawClock });

  /* ---------- muoni ---------- */
  const mc = V.$('#muCanvas'), mS = V.$('#muB'), mO = V.$('#muBOut'), oN = V.$('#muN'), oE = V.$('#muE'), oT = V.$('#muT'), mtag = V.$('#muTag');
  const TAU = 2.197e-6, H0 = 15000, C = 299792458, FALL = 3.2;   // la caduta dura 3,2 s sullo schermo
  const B = () => Math.min(0.99999, 1 - Math.pow(10, -(+mS.value) * 3.3));
  let mu = [], spawn = 0, arrN = 0, arrE = 0, sent = 0;
  const pct = (x) => (x < 1e-4 ? x.toExponential(1).replace('.', ',') : (x * 100).toFixed(x < 0.01 ? 3 : 1).replace('.', ',') + '%');
  function mui() {
    const b = B(), G = 1 / Math.sqrt(1 - b * b), T = H0 / (b * C);
    mO.textContent = b.toFixed(b > 0.99 ? 4 : 3).replace('.', ',') + ' c';
    oN.textContent = pct(Math.exp(-T / TAU)); oE.textContent = pct(Math.exp(-T / (G * TAU))); oE.className = 'amb';
    oT.textContent = (T / G * 1e6).toFixed(2).replace('.', ',') + ' µs';
    mu = []; arrN = arrE = sent = 0;
  }
  mS.addEventListener('input', mui);
  function drawMu(dt) {
    const { ctx, w, h } = V.fit2D(mc, 2);
    ctx.clearRect(0, 0, w, h);
    const b = B(), G = 1 / Math.sqrt(1 - b * b), T = H0 / (b * C);
    const fallScr = FALL / Math.max(b, 0.05);                    // a velocità più bassa scendono più lentamente
    const top = 40, ground = h - 46, col = [w * 0.27, w * 0.73];
    // atmosfera
    const sky = ctx.createLinearGradient(0, top, 0, ground); sky.addColorStop(0, 'rgba(127,184,255,.0)'); sky.addColorStop(1, 'rgba(127,184,255,.07)'); ctx.fillStyle = sky; ctx.fillRect(0, top, w, ground - top);
    ctx.strokeStyle = 'rgba(127,184,255,.5)'; ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(w, ground); ctx.stroke();
    ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,166,61,.35)'; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(w, top); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.font = '10px "JetBrains Mono",monospace';
    ctx.fillText('15 km · i raggi cosmici creano i muoni', 10, top - 8); ctx.fillText('SUOLO', 10, ground + 16);
    ctx.textAlign = 'center'; ctx.font = '700 11px Montserrat,sans-serif';
    ctx.fillStyle = '#e9edf3'; ctx.fillText('SE IL TEMPO FOSSE ASSOLUTO', col[0], ground + 32); ctx.fillStyle = '#ffa63d'; ctx.fillText('RELATIVITÀ', col[1], ground + 32); ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(127,184,255,.12)'; ctx.beginPath(); ctx.moveTo(w / 2, top); ctx.lineTo(w / 2, ground); ctx.stroke();
    // generazione: coppie identiche nelle due colonne
    spawn += dt * 9; while (spawn > 1) { spawn--; const dx = (Math.random() - 0.5) * w * 0.36; sent++; mu.push({ c: 0, dx, y: 0, alive: true, tDead: 0 }, { c: 1, dx, y: 0, alive: true, tDead: 0 }); }
    const labPerScr = T / fallScr;                               // secondi di laboratorio per secondo sullo schermo
    for (const m of mu) {
      if (m.alive) {
        m.y += dt / fallScr;
        const rate = labPerScr / (m.c ? G * TAU : TAU);       // decadimenti per secondo sullo schermo
        if (Math.random() < 1 - Math.exp(-rate * dt)) { m.alive = false; m.tDead = 0.001; }
        if (m.y >= 1) { m.alive = false; m.arr = true; if (m.c) arrE++; else arrN++; }
      } else m.tDead += dt;
      const x = col[m.c] + m.dx, y = top + (ground - top) * Math.min(1, m.y);
      if (m.alive) { ctx.fillStyle = m.c ? '#ffcf8a' : '#e9edf3'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = m.c ? 'rgba(255,166,61,.35)' : 'rgba(232,236,242,.25)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 14); ctx.stroke(); }
      else if (!m.arr && m.tDead < 0.6) { const a = 1 - m.tDead / 0.6; ctx.strokeStyle = `rgba(127,184,255,${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + m.tDead * 18, 0, Math.PI * 2); ctx.stroke(); }
      else if (m.arr && m.tDead < 1) { ctx.fillStyle = `rgba(255,166,61,${1 - m.tDead})`; ctx.fillRect(x - 3, ground - 2, 6, 3); }
    }
    mu = mu.filter((m) => m.alive || m.tDead < 1);
    ctx.font = '10.5px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#e9edf3'; ctx.fillText(`arrivati ${arrN} su ${sent}`, col[0], ground - 10); ctx.fillStyle = '#ffcf8a'; ctx.fillText(`arrivati ${arrE} su ${sent}`, col[1], ground - 10); ctx.textAlign = 'left';
    mtag.textContent = `γ = ${G.toFixed(1).replace('.', ',')} · per il muone la discesa dura ${(T / G * 1e6).toFixed(1).replace('.', ',')} µs`;
  }
  V.register({ el: mc, init() { mui(); }, update: drawMu });
})();
