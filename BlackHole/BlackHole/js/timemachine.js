/* =========================================================
   07 · MACCHINA DEL TEMPO DI THORNE — diagramma spaziotempo
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const cv = OZ.$('#tmCanvas');
  const yS = OZ.$('#tmY'), vS = OZ.$('#tmV'), tS = OZ.$('#tmT'), eS = OZ.$('#tmE');
  const yO = OZ.$('#tmYOut'), vO = OZ.$('#tmVOut'), tO = OZ.$('#tmTOut'), eO = OZ.$('#tmEOut');
  const rExit = OZ.$('#tmExit'), rJump = OZ.$('#tmJump'), rMin = OZ.$('#tmMin');
  const EXTRA = 50;

  const fmtY = (y) => (y < 0 ? Math.round(-y) + ' a.C.' : String(Math.round(y)));

  function model() {
    const Y0 = parseFloat(yS.value), v = parseFloat(vS.value), T = parseFloat(tS.value);
    const gam = 1 / Math.sqrt(1 - v * v);
    const tau = T / gam;                 // tempo proprio della bocca B durante il viaggio
    const D = T - tau;                   // sfasamento
    const E = Y0 + T + parseFloat(eS.value) * EXTRA;
    return { Y0, v, T, gam, tau, D, E, exit: E - D, min: Y0 + tau };
  }

  function text(m) {
    yO.textContent = m.Y0; vO.textContent = m.v.toFixed(4).replace('.', ','); tO.textContent = m.T;
    eO.textContent = Math.round(m.E);
    rExit.textContent = fmtY(m.exit);
    rJump.textContent = OZ.fmt(m.D, m.D < 10 ? 1 : 0) + ' anni';
    rMin.textContent = fmtY(m.min);
  }

  function draw(t) {
    const m = model(); text(m);
    const { ctx, w, h } = OZ.fit2D(cv, 2);
    ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, w, h);
    const padL = 58, padR = 20, padT = 26, padB = 40;
    const t0 = m.Y0 - Math.max(12, (m.T + EXTRA) * 0.16), t1 = m.Y0 + m.T + EXTRA + 4;
    const Yp = (yr) => h - padB - ((yr - t0) / (t1 - t0)) * (h - padT - padB);
    const xMaxLy = Math.max(1, m.v * m.T / 2);
    const ax = padL + (w - padL - padR) * 0.12;
    const Xp = (ly) => ax + (ly / xMaxLy) * (w - padL - padR) * 0.78;
    const bOff = 16; // la bocca B, al ritorno, sta accanto ad A

    // passato irraggiungibile
    const yb = Yp(m.Y0);
    ctx.save();
    ctx.beginPath(); ctx.rect(padL - 40, yb, w, h - padB - yb); ctx.clip();
    ctx.strokeStyle = 'rgba(255,77,26,.12)'; ctx.lineWidth = 1;
    for (let k = -h; k < w; k += 10) { ctx.beginPath(); ctx.moveTo(k, h); ctx.lineTo(k + h, 0); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,77,26,.75)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
    ctx.fillText('PASSATO IRRAGGIUNGIBILE', w - padR, Math.min(h - padB - 8, yb + 18));

    // asse dei tempi
    ctx.strokeStyle = 'rgba(243,237,228,.15)'; ctx.fillStyle = 'rgba(155,149,140,.9)'; ctx.textAlign = 'right';
    const span = t1 - t0, stepY = span > 120 ? 20 : span > 60 ? 10 : 5;
    for (let yr = Math.ceil(t0 / stepY) * stepY; yr <= t1; yr += stepY) {
      const y = Yp(yr);
      ctx.beginPath(); ctx.moveTo(padL - 4, y); ctx.lineTo(w - padR, y); ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillText(yr, padL - 8, y + 4);
    }
    // linea costruzione
    ctx.strokeStyle = 'rgba(255,138,42,.6)'; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(padL - 4, yb); ctx.lineTo(w - padR, yb); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ff8a2a'; ctx.textAlign = 'left'; ctx.fillText('macchina accesa · ' + m.Y0, ax + 8, yb - 8);

    // collegamenti attraverso il wormhole (stessa lettura degli orologi)
    const bPos = (tE) => { // posizione della bocca B al tempo terrestre tE
      const s = tE - m.Y0;
      if (s <= 0) return 0;
      if (s >= m.T) return 0;
      return s < m.T / 2 ? m.v * s : m.v * (m.T - s);
    };
    const bClock = (tE) => {      // lettura dell'orologio di B
      const s = tE - m.Y0;
      if (s <= 0) return tE;
      if (s <= m.T) return m.Y0 + s / m.gam;
      return m.Y0 + m.tau + (s - m.T);
    };
    ctx.strokeStyle = 'rgba(127,200,255,.18)'; ctx.lineWidth = 1;
    const n = 26;
    for (let k = 1; k <= n; k++) {
      const tE = m.Y0 + (k / n) * (m.T + EXTRA);
      const xB = Xp(bPos(tE)) + (tE - m.Y0 >= m.T ? bOff : bOff * (1 - Math.min(1, (tE - m.Y0) / (m.T * 0.08))));
      const yA = Yp(bClock(tE));
      ctx.beginPath(); ctx.moveTo(xB, Yp(tE)); ctx.lineTo(ax, yA); ctx.stroke();
    }

    // linea d'universo A
    ctx.strokeStyle = '#f3ede4'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax, Yp(m.Y0)); ctx.lineTo(ax, Yp(t1)); ctx.stroke();
    // linea d'universo B
    ctx.strokeStyle = '#7fc8ff'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let k = 0; k <= 120; k++) {
      const tE = m.Y0 + (k / 120) * (m.T + EXTRA + 4);
      const s = tE - m.Y0;
      const x = Xp(bPos(tE)) + (s >= m.T ? bOff : bOff * Math.min(1, s / (m.T * 0.08)));
      k ? ctx.lineTo(x, Yp(tE)) : ctx.moveTo(x, Yp(tE));
    }
    ctx.stroke();
    // tacche del tempo proprio di B
    ctx.fillStyle = '#7fc8ff';
    const tickEvery = m.tau > 10 ? 5 : 1;
    for (let k = tickEvery; k < m.tau; k += tickEvery) {
      // trova tempo terrestre con lettura Y0+k
      const tE = m.Y0 + k * m.gam;
      const s = tE - m.Y0;
      const x = Xp(bPos(tE)) + bOff * Math.min(1, s / (m.T * 0.08));
      ctx.beginPath(); ctx.arc(x, Yp(tE), 2.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
    ctx.fillStyle = '#f3ede4'; ctx.fillText('A · Terra', ax - 44, Yp(t1) - 8);
    ctx.fillStyle = '#7fc8ff';
    ctx.fillText('B · in viaggio', Xp(m.v * m.T / 2) - 30, Yp(m.Y0 + m.T / 2) - 12);

    // il salto
    const yE = Yp(m.E), yX = Yp(m.exit);
    const xb = ax + bOff;
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(xb, yE);
    ctx.bezierCurveTo(xb + 90, yE, xb + 90, yX, ax + 4, yX); ctx.stroke();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath(); ctx.moveTo(ax + 4, yX); ctx.lineTo(ax + 14, yX - 6); ctx.lineTo(ax + 14, yX + 6); ctx.fill();
    ctx.globalAlpha = pulse;
    ctx.beginPath(); ctx.arc(xb, yE, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ax, yX, 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '12px "Space Grotesk", sans-serif';
    ctx.fillText('entri in B · ' + Math.round(m.E), xb + 96, yE + 4);
    ctx.fillText('esci da A · ' + fmtY(m.exit), xb + 96, yX + 4);
  }

  [yS, vS, tS, eS].forEach((s) => s.addEventListener('input', () => text(model())));
  OZ.register({ el: cv, init() { text(model()); }, update: (dt, t) => draw(t) });
})();
