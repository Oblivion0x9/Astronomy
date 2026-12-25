/* =========================================================
   09 · IL TEMPO NON ESISTE — relatività della simultaneità
   Diagramma di Minkowski (unità con c = 1)
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const cv = OZ.$('#mkCanvas');
  const vS = OZ.$('#mkV'), vO = OZ.$('#mkVOut'), orderEl = OZ.$('#mkOrder');
  const EV = [
    { id: 'A', x: -0.62, t: 0.10, c: '#ff8a2a' },
    { id: 'B', x: 0.55, t: 0.28, c: '#7fc8ff' },
    { id: 'C', x: 0.08, t: -0.30, c: '#b8f08c' },
  ];
  let v = 0, touched = 0;
  let lastOrder = '';

  vS.addEventListener('input', () => { touched = 4; });

  function order() {
    const g = 1 / Math.sqrt(1 - v * v);
    const tp = EV.map((e) => ({ e, tp: g * (e.t - v * e.x) })).sort((a, b) => a.tp - b.tp);
    const key = tp.map((o) => o.e.id).join('');
    let html = '';
    tp.forEach((o, i) => {
      html += `<span class="ev" style="background:${o.e.c}">${o.e.id}</span>`;
      if (i < tp.length - 1) html += Math.abs(tp[i + 1].tp - o.tp) < 0.012 ? '<span class="eqs">=</span>' : '<span class="eqs">→</span>';
    });
    if (html !== lastOrder) {
      orderEl.innerHTML = html; lastOrder = html;
      if (key) gsap.fromTo(orderEl.querySelectorAll('.ev'), { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', stagger: 0.05 });
    }
  }

  function draw(t) {
    const { ctx, w, h } = OZ.fit2D(cv, 2);
    ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, w, h);
    const S = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
    const P = (x, tt) => [cx + x * S, cy - tt * S];

    // griglia
    ctx.strokeStyle = 'rgba(243,237,228,.05)'; ctx.lineWidth = 1;
    for (let k = -1; k <= 1.001; k += 0.2) {
      let a = P(k, -1.1), b = P(k, 1.1); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      a = P(-1.1, k); b = P(1.1, k); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    }
    // cono di luce
    ctx.fillStyle = 'rgba(255,200,120,.05)';
    ctx.beginPath(); ctx.moveTo(...P(0, 0)); ctx.lineTo(...P(-1.1, 1.1)); ctx.lineTo(...P(1.1, 1.1)); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(...P(0, 0)); ctx.lineTo(...P(-1.1, -1.1)); ctx.lineTo(...P(1.1, -1.1)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,.35)'; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(...P(-1.1, -1.1)); ctx.lineTo(...P(1.1, 1.1)); ctx.moveTo(...P(-1.1, 1.1)); ctx.lineTo(...P(1.1, -1.1)); ctx.stroke();
    ctx.setLineDash([]);
    // assi di riposo
    ctx.strokeStyle = 'rgba(243,237,228,.3)';
    ctx.beginPath(); ctx.moveTo(...P(-1.1, 0)); ctx.lineTo(...P(1.1, 0)); ctx.moveTo(...P(0, -1.1)); ctx.lineTo(...P(0, 1.1)); ctx.stroke();
    ctx.fillStyle = 'rgba(155,149,140,.9)'; ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right'; ctx.fillText('spazio x', ...P(1.08, -0.04));
    ctx.textAlign = 'left'; ctx.fillText('tempo ct', ...P(0.02, 1.06));

    // assi dell'osservatore in moto
    ctx.strokeStyle = '#f3ede4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(...P(-1.1 * v, -1.1)); ctx.lineTo(...P(1.1 * v, 1.1)); ctx.stroke();       // t'
    ctx.beginPath(); ctx.moveTo(...P(-1.1, -1.1 * v)); ctx.lineTo(...P(1.1, 1.1 * v)); ctx.stroke();       // x'
    ctx.fillStyle = '#f3ede4'; ctx.textAlign = 'left';
    ctx.fillText("t'", ...P(1.1 * v + 0.03, 1.02)); ctx.fillText("x'", ...P(1.02, 1.1 * v + 0.04));

    // linee di simultaneità (t' = cost.) per ogni evento
    EV.forEach((e) => {
      const k = e.t - v * e.x;
      ctx.strokeStyle = e.c; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(...P(-1.2, k + v * -1.2)); ctx.lineTo(...P(1.2, k + v * 1.2)); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
    // C → B relazione causale
    ctx.strokeStyle = 'rgba(184,240,140,.6)'; ctx.lineWidth = 1.5;
    const [c1, c2] = [P(EV[2].x, EV[2].t), P(EV[1].x, EV[1].t)];
    ctx.beginPath(); ctx.moveTo(...c1); ctx.lineTo(...c2); ctx.stroke();
    const mid = [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2];
    ctx.fillStyle = 'rgba(184,240,140,.8)'; ctx.font = '10.5px "Space Grotesk", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('C può influenzare B', mid[0] + 8, mid[1] + 14);

    // eventi
    EV.forEach((e) => {
      const [x, y] = P(e.x, e.t);
      const pulse = 1 + 0.15 * Math.sin(t * 3 + e.x * 5);
      ctx.fillStyle = e.c; ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(x, y, 16 * pulse, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.font = 'bold 11px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(e.id, x, y + 0.5); ctx.textBaseline = 'alphabetic';
    });
  }

  OZ.register({
    el: cv,
    init() { order(); },
    update(dt, t) {
      touched = Math.max(0, touched - dt);
      if (OZ.gyroOn && touched === 0) {
        const tv = OZ.clamp(OZ.tilt.x * 0.85, -0.85, 0.85);
        vS.value = tv; OZ.paintRange(vS);
      }
      v = parseFloat(vS.value);
      vO.textContent = (v >= 0 ? '+' : '') + v.toFixed(2).replace('.', ',');
      order();
      draw(t);
    },
  });
})();
