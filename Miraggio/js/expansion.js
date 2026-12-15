/* 04 · L'elastico: espansione dello spazio (legge di Hubble) + un fotone attraverso lo spazio che si dilata */
(function () {
  const cv = V.$('#expCanvas'), aS = V.$('#expA'), aO = V.$('#expAOut'), gapO = V.$('#expGap'), vO = V.$('#expVfar'), tag = V.$('#expTag'), out = V.$('#expOut');
  const N = 8;                                  // galassie oltre "TU"
  let autoA = null, photon = null, t = 0;
  const it = (x, d) => x.toFixed(d).replace('.', ',');
  const curA = () => (autoA ? autoA.a : +aS.value);
  function ui() { const a = curA(); aO.textContent = '×' + it(a, 2); gapO.textContent = it(a, 1) + ' cm'; vO.textContent = N + '× il più vicino'; }
  aS.addEventListener('input', () => { autoA = null; photon = null; ui(); });
  V.$('#expReset').addEventListener('click', () => { autoA = null; photon = null; aS.value = 1; V.paint(aS); ui(); out.textContent = 'Tira l’elastico e guarda le frecce.'; });
  V.$('#expPhoton').addEventListener('click', () => {
    const a0 = +aS.value; autoA = { a: a0, rate: 0.12 }; photon = { chi: N, aEmit: a0, done: false };
    out.innerHTML = 'La luce parte dalla galassia più lontana. Intanto lo spazio continua a dilatarsi…';
    tag.textContent = 'la luce viaggia mentre lo spazio si stira';
  });

  function galaxy(ctx, x, y, r, tu, ghost) {
    if (ghost) { ctx.strokeStyle = 'rgba(150,160,200,.35)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); return; }
    if (tu) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, 'rgba(255,190,110,.9)'); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#05060e'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = tu ? '#ffb347' : 'rgba(230,236,245,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = tu ? 'rgba(255,179,71,.8)' : 'rgba(180,190,210,.7)'; ctx.lineWidth = 1; const q = r * 0.5;
    ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke();
  }
  function draw(dt) {
    t += dt;
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const x0 = Math.min(70, w * 0.1), x1 = w - 20, by = h * 0.66;
    const gp = (x1 - x0) / (N * 2.6);           // px per unità comovente (a=1)
    const a = curA();
    // avanzamento fotone + dilatazione automatica
    if (autoA) {
      autoA.a += autoA.rate * dt;
      if (photon && !photon.done) {
        photon.chi -= (2.1 / autoA.a) * dt;
        if (photon.chi <= 0) { photon.chi = 0; photon.done = true; autoA.rate = 0; const now = autoA.a; out.innerHTML = `La luce è arrivata. Era partita quando la galassia distava <b>${it(N * photon.aEmit, 0)} cm</b>; ora quella stessa galassia dista <b>${it(N * now, 0)} cm</b>. Lo spazio si è dilatato <em>durante</em> il viaggio.`; tag.textContent = 'arrivata · la sorgente è molto più lontana di quando partì'; }
      }
      if (autoA.a > 2.6 && (!photon || photon.done)) autoA.a = 2.6;
      ui();
    }
    const X = (i) => x0 + i * gp * a;            // posizione attuale del puntino i
    const Xg = (i) => x0 + i * gp;               // posizione a riposo (a=1)
    // elastico
    ctx.strokeStyle = 'rgba(120,140,170,.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, by); ctx.lineTo(Math.min(X(N) + 20, x1), by); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,140,170,.15)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, by); ctx.lineTo(Math.min(X(N) + 20, x1), by); ctx.stroke(); ctx.lineWidth = 1;
    // "più lontano = più veloce" linea diagonale tra le punte delle frecce
    if (a > 1.02) { ctx.fillStyle = '#6cc0ff'; ctx.font = '600 12px "Space Grotesk",sans-serif'; ctx.textAlign = 'right'; ctx.fillText('PIÙ LONTANO = PIÙ VELOCE', Math.min(X(N), x1) - 4, by - 150 > 20 ? by - 150 : 20); ctx.textAlign = 'left'; }
    // frecce di spostamento (solo alcune per chiarezza)
    const label = { 1: 1, 2: 1, 3: 1, 5: 1, 8: 1 };
    for (let i = 1; i <= N; i++) {
      const xc = X(i); if (xc > x1 + 4) continue;
      // ghost
      if (a > 1.02) galaxy(ctx, Xg(i), by, 9, false, true);
      // freccia dallo ghost alla posizione attuale, impilata in alto in diagonale
      if (a > 1.02) {
        const ay = by - 22 - i * 14; const ax0 = Xg(i), ax1 = xc;
        ctx.strokeStyle = 'rgba(108,192,255,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1 - 6, ay); ctx.stroke();
        ctx.fillStyle = 'rgba(108,192,255,.85)'; ctx.beginPath(); ctx.moveTo(ax1, ay); ctx.lineTo(ax1 - 8, ay - 4); ctx.lineTo(ax1 - 8, ay + 4); ctx.fill();
        ctx.strokeStyle = 'rgba(120,140,170,.25)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(xc, by - 12); ctx.lineTo(xc, ay); ctx.stroke(); ctx.setLineDash([]);
        if (label[i]) { ctx.fillStyle = 'rgba(168,220,255,.9)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillText('+' + it(i * (a - 1), 0) + ' cm', ax1 + 6, ay + 4); }
        ctx.lineWidth = 1;
      }
    }
    // puntini (galassie)
    for (let i = 0; i <= N; i++) { const xc = X(i); if (xc > x1 + 4) continue; galaxy(ctx, xc, by, i === 0 ? 11 : 9, i === 0); }
    // etichetta TU + misura della distanza fra i primi due
    ctx.fillStyle = '#ffb347'; ctx.font = '700 13px "Space Grotesk",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TU', X(0), by - 26);
    ctx.strokeStyle = 'rgba(150,160,200,.5)'; ctx.beginPath(); ctx.moveTo(X(0), by + 26); ctx.lineTo(X(1), by + 26); ctx.moveTo(X(0), by + 22); ctx.lineTo(X(0), by + 30); ctx.moveTo(X(1), by + 22); ctx.lineTo(X(1), by + 30); ctx.stroke();
    ctx.fillStyle = 'rgba(180,190,210,.8)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillText(it(a, 1) + ' cm', (X(0) + X(1)) / 2, by + 42);
    // fotone
    if (photon) { const xp = X(photon.chi), g = ctx.createRadialGradient(xp, by, 0, xp, by, 12); g.addColorStop(0, '#fff'); g.addColorStop(0.5, 'rgba(255,240,180,.8)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xp, by, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xp, by, 3, 0, Math.PI * 2); ctx.fill(); if (photon.done) { for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,240,180,${0.5 - k * 0.15})`; ctx.beginPath(); ctx.arc(X(0), by, 10 + k * 8 + (t * 20 % 24), 0, Math.PI * 2); ctx.stroke(); } } }
    ctx.textAlign = 'left';
    if (!autoA) tag.textContent = a < 1.02 ? 'tira l’elastico' : 'più lontano = più veloce';
  }
  V.register({ el: V.$('#espansione'), init: ui, update: draw });
})();
