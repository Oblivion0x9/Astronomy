/* Trasferimento di Hohmann · due accensioni per cambiare orbita */
(function () {
  const MU = 398600.4418, RE = 6371;
  const cv = V.$('#hmCv'); if (!cv) return;
  const inp = V.$('#hmAlt'), aEl = V.$('#hmAltv'), oDv1 = V.$('#hmDv1'), oDv2 = V.$('#hmDv2'),
    oDvT = V.$('#hmDvT'), oT = V.$('#hmT'), btn = V.$('#hmGo'), tag = V.$('#hmTag');
  const r1 = RE + 400; // LEO 400 km
  let r2 = RE + 35786, et = 0, at = 0, dv1 = 0, dv2 = 0, Tt = 0;
  let phase = 'wait', prog = 0, theta = 0, flash = 0;

  function compute() {
    const alt = +inp.value; aEl.textContent = Math.round(alt).toLocaleString('it-IT') + ' km';
    r2 = RE + alt;
    const v1 = Math.sqrt(MU / r1), v2 = Math.sqrt(MU / r2);
    at = (r1 + r2) / 2; et = (r2 - r1) / (r2 + r1);
    const vp = Math.sqrt(MU * (2 / r1 - 1 / at)), va = Math.sqrt(MU * (2 / r2 - 1 / at));
    dv1 = vp - v1; dv2 = v2 - va; Tt = Math.PI * Math.sqrt(at * at * at / MU);
    oDv1.textContent = dv1.toFixed(2).replace('.', ',') + ' km/s';
    oDv2.textContent = dv2.toFixed(2).replace('.', ',') + ' km/s';
    oDvT.textContent = (dv1 + dv2).toFixed(2).replace('.', ',') + ' km/s';
    const h = Tt / 3600; oT.textContent = h < 1 ? Math.round(Tt / 60) + ' min' : h.toFixed(1).replace('.', ',') + ' h';
    tag.textContent = phase === 'wait' ? 'premi "esegui manovra" per partire dall’orbita bassa' : tag.textContent;
  }

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, scale = (Math.min(w, h) * 0.42) / r2;
    const PX = (x, y) => [cx + x * scale, cy - y * scale];

    // orbite di partenza e arrivo
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(108,192,255,.5)'; ctx.beginPath(); ctx.arc(cx, cy, r1 * scale, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(154,108,255,.5)'; ctx.beginPath(); ctx.arc(cx, cy, r2 * scale, 0, 7); ctx.stroke();
    ctx.setLineDash([]);

    // ellisse di trasferimento (perigeo r1 su +x, apogeo r2 su -x)
    const ct = (at - r1) * scale; // centro ellisse spostato verso -x dal pianeta
    ctx.strokeStyle = 'rgba(255,179,71,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx - ct, cy, at * scale, at * Math.sqrt(1 - et * et) * scale, 0, 0, 7); ctx.stroke();

    // pianeta
    const Rpx = RE * scale, pg = ctx.createRadialGradient(cx - Rpx * .35, cy - Rpx * .35, Rpx * .2, cx, cy, Rpx); pg.addColorStop(0, '#39508f'); pg.addColorStop(1, '#08102a');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.fill();

    // sonda
    let px, py;
    if (phase === 'transfer') {
      prog += dt / 3.4; // mezza ellisse in ~3.4s
      const nu = Math.PI * Math.min(prog, 1);
      const r = at * (1 - et * et) / (1 + et * Math.cos(nu));
      px = r * Math.cos(nu); py = r * Math.sin(nu);
      if (prog >= 1) { phase = 'arrived'; flash = 1; theta = Math.PI; tag.textContent = 'arrivata: seconda accensione e orbita alta raggiunta'; }
    } else {
      theta += dt * (phase === 'wait' ? 0.9 : 0.5);
      const r = phase === 'arrived' ? r2 : r1;
      px = r * Math.cos(theta); py = r * Math.sin(theta);
    }
    const sp = PX(px, py);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sp[0], sp[1], 4, 0, 7); ctx.fill();

    // lampi di accensione (perigeo/apogeo)
    if (flash > 0) { flash -= dt * 1.5; const fp = PX(phase === 'arrived' ? -r2 : r1, 0); ctx.globalAlpha = Math.max(0, flash); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(phase === 'arrived' ? PX(-r2, 0)[0] : PX(r1, 0)[0], cy, 10, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }

  btn && btn.addEventListener('click', () => {
    if (phase === 'transfer') return;
    phase = 'transfer'; prog = 0; flash = 1; tag.textContent = 'prima accensione: entra nell’ellisse di trasferimento';
    setTimeout(() => { if (phase === 'arrived') { phase = 'wait'; theta = 0; } }, 9000);
  });
  inp.addEventListener('input', compute);
  V.register({ el: V.$('#hohmann'), init: compute, update: draw });
})();
