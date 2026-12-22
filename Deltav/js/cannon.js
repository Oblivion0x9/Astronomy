/* Il cannone di Newton · orbita a due corpi, fisica reale (RK4) */
(function () {
  const MU = 398600.4418, RE = 6371; // km³/s² , km  (Terra)
  const V_CIRC = Math.sqrt(MU / RE), V_ESC = Math.sqrt(2 * MU / RE);
  const cv = V.$('#cannonCv'); if (!cv) return;
  const inp = V.$('#cnSpeed'), vEl = V.$('#cnV'), oReg = V.$('#cnReg'), oApo = V.$('#cnApo'),
    oPer = V.$('#cnPer'), oTp = V.$('#cnT'), tag = V.$('#cnTag');

  let traj = [], impact = null, extentKm = 2 * RE, scale = 0, idxF = 0, regime = '', loopT = 6;

  const grp = x => Math.round(x).toLocaleString('it-IT');
  function fmtT(s) {
    if (s < 3600) { const m = Math.floor(s / 60), se = Math.round(s % 60); return m + ' min' + (se ? ' ' + se + ' s' : ''); }
    const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h + ' h' + (m ? ' ' + m + ' min' : '');
  }
  function accel(x, y) { const r = Math.hypot(x, y), k = -MU / (r * r * r); return [k * x, k * y]; }
  function rk4(s, dt) {
    const [x, y, vx, vy] = s;
    const a1 = accel(x, y);
    const a2 = accel(x + vx * dt / 2, y + vy * dt / 2);
    const k2v = [vx + a1[0] * dt / 2, vy + a1[1] * dt / 2];
    const a3 = accel(x + k2v[0] * dt / 2, y + k2v[1] * dt / 2);
    const k3v = [vx + a2[0] * dt / 2, vy + a2[1] * dt / 2];
    const a4 = accel(x + k3v[0] * dt, y + k3v[1] * dt);
    const k4v = [vx + a3[0] * dt, vy + a3[1] * dt];
    return [
      x + dt / 6 * (vx + 2 * k2v[0] + 2 * k3v[0] + k4v[0]),
      y + dt / 6 * (vy + 2 * k2v[1] + 2 * k3v[1] + k4v[1]),
      vx + dt / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]),
      vy + dt / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1])
    ];
  }

  function compute() {
    const v = +inp.value; vEl.textContent = v.toFixed(1).replace('.', ',') + ' km/s';
    const eps = v * v / 2 - MU / RE;
    const clears = v >= V_CIRC - 0.005; // lancio tangenziale: RE è perigeo (orbita) o apogeo (ricaduta)
    let a = null, e = 0, ra = null, rp = null, T = null;
    if (eps < -1e-6) {
      a = -MU / (2 * eps); T = 2 * Math.PI * Math.sqrt(a * a * a / MU);
      if (clears) { rp = RE; ra = 2 * a - RE; } else { ra = RE; rp = 2 * a - RE; }
      e = (ra - rp) / (ra + rp);
    }
    if (eps >= -1e-6) regime = 'fuga';
    else if (clears) regime = (e < 0.015 ? 'orbita circolare' : 'orbita ellittica');
    else regime = 'ricade a terra';

    // integrazione: lancio dal polo nord (0,RE), velocità orizzontale (v,0), y verso l'alto
    const Tc = 2 * Math.PI * Math.sqrt(RE * RE * RE / MU);
    const dt = T ? T / 720 : Tc / 260;
    const maxSteps = 4200;
    let steps = T ? Math.min(maxSteps, Math.ceil(T / dt) + 4) : maxSteps;
    let s = [0, RE, v, 0]; traj = []; impact = null;
    for (let i = 0; i < steps; i++) {
      traj.push([s[0], s[1]]);
      const n = rk4(s, dt), r = Math.hypot(n[0], n[1]);
      if (r <= RE) { const rr = Math.hypot(n[0], n[1]) || 1; impact = [n[0] / rr * RE, n[1] / rr * RE]; traj.push(impact); break; }
      if (!T && r > 7.5 * RE) { traj.push([n[0], n[1]]); break; }
      s = n;
    }
    extentKm = impact ? RE * 1.3 : (T ? Math.min(ra, 7 * RE) * 1.08 : 7 * RE);
    idxF = 0; loopT = T ? 7 : 5;

    oReg.textContent = regime;
    oReg.className = regime === 'fuga' ? 'warn' : (regime === 'ricade a terra' ? '' : 'good');
    if (regime === 'fuga') { oApo.textContent = '∞'; oPer.textContent = '—'; oTp.textContent = 'non torna più'; }
    else if (regime === 'ricade a terra') { oApo.textContent = '—'; oPer.textContent = 'sotto la superficie'; oTp.textContent = '—'; }
    else { oApo.textContent = grp(ra - RE) + ' km'; oPer.textContent = grp(rp - RE) + ' km'; oTp.textContent = fmtT(T); }
    tag.textContent = regime === 'fuga'
      ? 'ha superato gli 11,2 km/s: sfugge alla Terra'
      : regime === 'ricade a terra'
        ? 'troppo lenta per restare in orbita: ricade'
        : 'in orbita stabile attorno alla Terra';
  }

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5, m = Math.min(w, h);
    const target = (m * 0.42) / extentKm;
    scale = scale ? scale + (target - scale) * Math.min(1, dt * 4) : target;
    const PX = (p) => [cx + p[0] * scale, cy - p[1] * scale];
    const Rpx = RE * scale;

    // griglia di quota (anelli) sottile
    ctx.strokeStyle = 'rgba(150,160,200,.09)'; ctx.lineWidth = 1;
    for (let k = 2; k <= 7; k++) { ctx.beginPath(); ctx.arc(cx, cy, Rpx * k * 0.5, 0, 7); ctx.stroke(); }

    // traiettoria
    if (traj.length > 1) {
      ctx.strokeStyle = regime === 'fuga' ? 'rgba(255,179,71,.9)' : 'rgba(108,192,255,.9)';
      ctx.lineWidth = 1.6; ctx.beginPath();
      traj.forEach((p, i) => { const q = PX(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.stroke();
    }

    // pianeta
    const glow = ctx.createRadialGradient(cx, cy, Rpx * 0.9, cx, cy, Rpx * 1.5); glow.addColorStop(0, 'rgba(120,150,255,.3)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, Rpx * 1.5, 0, 7); ctx.fill();
    const pg = ctx.createRadialGradient(cx - Rpx * .35, cy - Rpx * .35, Rpx * .2, cx, cy, Rpx); pg.addColorStop(0, '#39508f'); pg.addColorStop(1, '#08102a');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(120,160,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.stroke();

    // punto di lancio (polo nord)
    const L = PX([0, RE]);
    ctx.fillStyle = '#c0a6ff'; ctx.beginPath(); ctx.arc(L[0], L[1], 3, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(192,166,255,.75)'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('lancio', L[0], L[1] - 9);

    // impatto
    if (impact) { const q = PX(impact); ctx.strokeStyle = '#ff6a6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0] - 5, q[1] - 5); ctx.lineTo(q[0] + 5, q[1] + 5); ctx.moveTo(q[0] + 5, q[1] - 5); ctx.lineTo(q[0] - 5, q[1] + 5); ctx.stroke(); }

    // proiettile
    if (traj.length > 1) {
      idxF = (idxF + dt / loopT * traj.length);
      if (idxF >= traj.length) idxF = 0;
      const p = PX(traj[Math.floor(idxF)]);
      for (let i = 1; i <= 8; i++) { const j = Math.floor(idxF) - i * 2; if (j < 0) break; const t = PX(traj[j]); ctx.globalAlpha = (1 - i / 8) * 0.5; ctx.fillStyle = '#fff2cc'; ctx.beginPath(); ctx.arc(t[0], t[1], 2 * (1 - i / 10), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      const gl = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 9); gl.addColorStop(0, '#fff'); gl.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe6a0'; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill();
    }
    ctx.textAlign = 'left';
  }

  inp.addEventListener('input', compute);
  V.register({ el: V.$('#cannon'), init: compute, update: draw });
})();
