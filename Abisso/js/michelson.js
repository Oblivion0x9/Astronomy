/* II · Interferometro di Michelson-Morley: con l'etere le frange si sposterebbero ruotando. Non si spostano. */
(function () {
  const cv = V.$('#mmCanvas'), fr = V.$('#mmFringe'), tag = V.$('#mmTag'), aS = V.$('#mmA'), aO = V.$('#mmAOut'), vS = V.$('#mmV'), vO = V.$('#mmVOut');
  const pred = V.$('#mmPred'), now = V.$('#mmNow');
  const L = 11, LAM = 500e-9, C = 299792458;
  let mode = 'real', ang = 0, drag = null, t = 0, shownN = 0, auto = true;
  V.$$('#mmMode button').forEach((b) => b.addEventListener('click', () => { V.$$('#mmMode button').forEach((x) => x.classList.toggle('on', x === b)); mode = b.dataset.m; }));
  aS.addEventListener('input', () => { ang = +aS.value * Math.PI / 180; auto = false; });
  vS.addEventListener('input', () => (vO.textContent = vS.value + ' km/s'));
  cv.addEventListener('pointerdown', (e) => { const p = V.local(e, cv); drag = { a0: Math.atan2(p.y - cv.clientHeight / 2, p.x - cv.clientWidth / 2), ang }; auto = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const p = V.local(e, cv); ang = drag.ang + Math.atan2(p.y - cv.clientHeight / 2, p.x - cv.clientWidth / 2) - drag.a0; });
  cv.addEventListener('pointerup', () => (drag = null));
  const beta2 = () => ((+vS.value * 1000) / C) ** 2;
  // spostamento delle frange rispetto a 0°: ΔN(θ) = (L/λ) β² (cos 2θ − 1) → tra 0° e 90° vale 2Lβ²/λ
  const shift = (a) => (mode === 'ether' ? (L / LAM) * beta2() * (Math.cos(2 * a) - 1) : 0);

  function draw(dt) {
    t += dt; if (auto) ang += dt * 0.25;
    const deg = ((ang * 180 / Math.PI) % 360 + 360) % 360;
    aS.value = deg; V.paint(aS); aO.textContent = Math.round(deg) + '°';
    const N = shift(ang); shownN += (N - shownN) * Math.min(1, dt * 6);
    pred.textContent = (2 * L / LAM * beta2()).toFixed(2).replace('.', ',');
    now.textContent = Math.abs(shownN).toFixed(2).replace('.', ','); now.className = mode === 'ether' && Math.abs(shownN) > 0.05 ? 'amb' : 'good';
    tag.textContent = mode === 'ether' ? 'ipotesi: vento d’etere' : 'misura reale: nessuno spostamento';
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
    // vento d'etere
    if (mode === 'ether') {
      ctx.strokeStyle = 'rgba(127,184,255,.18)';
      for (let i = 0; i < 18; i++) { const yy = (i + 0.5) / 18 * h, xx = ((i * 97 - t * 160 * (+vS.value / 30)) % (w + 120) + w + 120) % (w + 120) - 60; ctx.beginPath(); ctx.moveTo(xx + 60, yy); ctx.lineTo(xx, yy); ctx.lineTo(xx + 8, yy - 4); ctx.moveTo(xx, yy); ctx.lineTo(xx + 8, yy + 4); ctx.stroke(); }
      ctx.fillStyle = 'rgba(127,184,255,.7)'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.fillText('← VENTO D’ETERE (IPOTESI)', 12, h - 12);
    }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    // base in pietra galleggiante su mercurio (come l'originale)
    ctx.strokeStyle = 'rgba(127,184,255,.25)'; ctx.lineWidth = 1; ctx.strokeRect(-R * 1.25, -R * 1.25, R * 2.5, R * 2.5);
    ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(0, 0, R * 1.6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const S = [-R * 1.1, 0], M1 = [R, 0], M2 = [0, -R], D = [0, R * 1.05];
    const beam = (a, b, off) => {
      ctx.globalCompositeOperation = 'lighter';
      for (const [lw, al] of [[8, 0.1], [2, 0.9]]) { ctx.strokeStyle = `rgba(255,166,61,${al})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k < 4; k++) { const f = ((t * 0.9 + k / 4 + off) % 1); ctx.fillStyle = 'rgba(255,230,190,.9)'; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.4, 0, Math.PI * 2); ctx.fill(); void L2; }
      ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1;
    };
    beam(S, [0, 0], 0); beam([0, 0], M1, 0.1); beam(M1, [0, 0], 0.6); beam([0, 0], M2, 0.3); beam(M2, [0, 0], 0.8); beam([0, 0], D, 0.5);
    // componenti
    ctx.strokeStyle = '#bcdcff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.stroke();                      // divisore di fascio
    ctx.beginPath(); ctx.moveTo(M1[0] + 4, -18); ctx.lineTo(M1[0] + 4, 18); ctx.stroke();        // specchio 1
    ctx.beginPath(); ctx.moveTo(-18, M2[1] - 4); ctx.lineTo(18, M2[1] - 4); ctx.stroke();        // specchio 2
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffa63d'; ctx.strokeRect(S[0] - 22, -10, 22, 20);  // sorgente
    ctx.strokeStyle = '#7fb8ff'; ctx.beginPath(); ctx.arc(D[0], D[1] + 10, 10, 0, Math.PI * 2); ctx.stroke(); // rivelatore
    ctx.fillStyle = 'rgba(232,236,242,.8)'; ctx.font = '10px "JetBrains Mono",monospace';
    ctx.fillText('sorgente', S[0] - 26, -16); ctx.fillText('specchio', M1[0] - 22, -24); ctx.fillText('specchio', 22, M2[1]); ctx.fillText('rivelatore', 16, D[1] + 14);
    ctx.fillStyle = 'rgba(127,184,255,.8)'; ctx.fillText('11 m', R * 0.45, 14); ctx.fillText('11 m', 6, -R * 0.5);
    ctx.restore();
    // frange
    const f = V.fit2D(fr, 2), c2 = f.ctx; const img = c2.createImageData(Math.max(1, Math.floor(f.w)), 1);
    for (let x = 0; x < img.width; x++) { const I = Math.cos(Math.PI * ((x / img.width - 0.5) * 7 + shownN)) ** 2; img.data[x * 4] = 255 * I; img.data[x * 4 + 1] = 166 * I; img.data[x * 4 + 2] = 61 * I; img.data[x * 4 + 3] = 255; }
    c2.clearRect(0, 0, f.w, f.h);
    const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = 1; tmp.getContext('2d').putImageData(img, 0, 0);
    c2.imageSmoothingEnabled = true; c2.drawImage(tmp, 0, 0, f.w, f.h);
    c2.strokeStyle = '#7fb8ff'; c2.beginPath(); c2.moveTo(f.w / 2, 0); c2.lineTo(f.w / 2, f.h); c2.stroke();
  }
  V.register({ el: cv, init() {}, update: draw });
})();
