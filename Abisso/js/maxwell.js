/* I · Onda elettromagnetica: la carica si muove, i campi E e B partono a velocità c */
(function () {
  const cv = V.$('#emCanvas'), tag = V.$('#emTag'), fS = V.$('#emF'), fO = V.$('#emFOut');
  let cRatio = 1, mode = 'hand', y = 0, target = 0, held = false, hist = [], t = 0, acc = 0;
  const N = 600;                         // campioni di storia (lungo l'asse di propagazione)
  for (let i = 0; i < N; i++) hist.push(0);
  V.$$('#emMode button').forEach((b) => b.addEventListener('click', () => { V.$$('#emMode button').forEach((x) => x.classList.toggle('on', x === b)); mode = b.dataset.m; tag.textContent = mode === 'hand' ? 'trascina la carica su e giù' : 'oscillatore: un’antenna'; }));
  fS.addEventListener('input', () => { fO.textContent = (+fS.value).toFixed(2).replace('.', ',') + ' Hz'; if (mode !== 'osc') V.$('#emMode button[data-m=osc]').click(); });
  const pos = (e) => { const r = cv.getBoundingClientRect(); return V.clamp(((r.top + r.height * 0.5) - e.clientY) / (r.height * 0.32), -1, 1); };
  cv.addEventListener('pointerdown', (e) => { if (mode !== 'hand') return; held = true; target = pos(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (held) target = pos(e); });
  const up = () => (held = false); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  /* costanti del vuoto */
  const eS = V.$('#eps'), mS = V.$('#mu'), eO = V.$('#epsOut'), mO = V.$('#muOut'), cO = V.$('#cOut');
  const E0 = 8.8541878128e-12, M0 = 1.25663706212e-6;
  const sci = (v) => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(3).replace('.', ',')} × 10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  function calc() {
    const e = E0 * 10 ** +eS.value, m = M0 * 10 ** +mS.value, c = 1 / Math.sqrt(e * m);
    cRatio = c / 299792458;
    eO.textContent = sci(e) + ' F/m'; mO.textContent = sci(m) + ' H/m';
    cO.textContent = Math.round(c).toLocaleString('it-IT') + ' m/s';
    cO.style.color = Math.abs(+eS.value) + Math.abs(+mS.value) < 0.005 ? '' : '#7fb8ff';
  }
  eS.addEventListener('input', calc); mS.addEventListener('input', calc);

  function draw(dt) {
    t += dt;
    if (mode === 'osc') target = 0.85 * Math.sin(2 * Math.PI * +fS.value * t);
    else if (!held) target *= Math.pow(0.25, dt);
    y += (target - y) * (1 - Math.pow(0.0001, dt));
    // la storia avanza a velocità costante: questa è c (molto rallentata)
    acc += dt * 160 * cRatio;
    while (acc >= 1) { hist.pop(); hist.unshift(y); acc -= 1; }
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const x0 = Math.min(90, w * 0.16), x1 = w - 14, cy = h * 0.52, A = h * 0.3;
    const len = x1 - x0, step = len / N;
    // asse di propagazione e prospettiva per B (in profondità)
    const dx = -0.55, dy = 0.42;                 // direzione «verso di te» per l'asse z
    ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(200,214,255,.35)'; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke(); ctx.setLineDash([]);
    // assi E e B all'origine
    ctx.strokeStyle = '#ffa63d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, cy - A * 1.05); ctx.lineTo(x0, cy + A * 1.05); ctx.stroke();
    ctx.strokeStyle = '#7fb8ff'; ctx.beginPath(); ctx.moveTo(x0 - dx * A * 0.6, cy - dy * A * 0.6); ctx.lineTo(x0 + dx * A * 0.6, cy + dy * A * 0.6); ctx.stroke(); ctx.lineWidth = 1;
    ctx.font = '700 13px Montserrat,sans-serif'; ctx.fillStyle = '#ffa63d'; ctx.fillText('E', x0 - 16, cy - A * 1.02); ctx.fillStyle = '#7fb8ff'; ctx.fillText('B', x0 + dx * A * 0.6 + 6, cy + dy * A * 0.6 + 14);
    ctx.globalCompositeOperation = 'lighter';
    // campo magnetico (in profondità)
    const path = (fn, col, hatch) => {
      ctx.strokeStyle = col; ctx.lineWidth = 1;
      for (let i = 0; i < N; i += hatch) { const p = fn(i); ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x0 + i * step, cy); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (const [lw, a] of [[7, 0.12], [2.2, 1]]) {
        ctx.lineWidth = lw; ctx.globalAlpha = a; ctx.beginPath();
        for (let i = 0; i < N; i++) { const p = fn(i); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
    };
    path((i) => [x0 + i * step + dx * hist[i] * A * 0.6, cy + dy * hist[i] * A * 0.6], '#7fb8ff', 8);
    path((i) => [x0 + i * step, cy - hist[i] * A], '#ffa63d', 12);
    ctx.globalCompositeOperation = 'source-over';
    // la carica (antenna)
    const qx = x0 - Math.min(46, w * 0.08), qy = cy - y * A;
    ctx.strokeStyle = 'rgba(255,166,61,.35)'; ctx.beginPath(); ctx.moveTo(qx, cy - A); ctx.lineTo(qx, cy + A); ctx.stroke();
    const g = ctx.createRadialGradient(qx, qy, 0, qx, qy, 26); g.addColorStop(0, 'rgba(255,200,130,1)'); g.addColorStop(0.3, 'rgba(255,166,61,.6)'); g.addColorStop(1, 'rgba(255,166,61,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(qx, qy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.font = '700 12px Montserrat'; ctx.fillText('+', qx - 4, qy + 4);
    ctx.fillStyle = 'rgba(152,162,179,.85)'; ctx.font = '10.5px "JetBrains Mono",monospace';
    ctx.fillText(Math.abs(cRatio - 1) < 0.001 ? 'velocità: c, rallentata di circa un miliardo di volte →' : `velocità: ${cRatio.toFixed(2).replace('.', ',')} volte la c vera →`, x0, h - 14);
  }
  V.register({ el: cv, init() { calc(); }, update: draw });
})();
