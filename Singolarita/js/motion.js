/* 02 · Quanto ti stai muovendo: contatori in tempo reale + eliche dei pianeti */
(function () {
  const box = V.$('#speeds');
  const SP = [   // [etichetta, km/s, nota]
    ['Rotazione della Terra', 0.3517, 'a Napoli · 1 266 km/h'],
    ['Orbita attorno al Sole', 29.78, '107 200 km/h'],
    ['Il Sole nella galassia', 230, '828 000 km/h'],
  ];
  const CMB = 370;
  let tStart = performance.now(), els = [];
  function build() {
    box.innerHTML = SP.map(([l, , n]) => `<div class="spd"><small>${l}</small><b>0 km</b><span>${n}</span></div>`).join('') +
      `<div class="spd total"><small>Rispetto alla radiazione cosmica di fondo</small><b>0 km</b><span>~370 km/s · 1,3 milioni di km/h · percorsi da quando sei qui</span></div>`;
    els = V.$$('.spd b', box);
  }
  const fmtKm = (k) => (k < 1e6 ? Math.round(k).toLocaleString('it-IT') + ' km' : V.fmt(k / 1e6, 2) + ' mln km');
  function counters() {
    const s = (performance.now() - tStart) / 1000;
    SP.forEach((p, i) => (els[i].textContent = fmtKm(p[1] * s)));
    els[3].textContent = fmtKm(CMB * s);
  }

  /* --- eliche --- */
  const cv = V.$('#helixCanvas'), tag = V.$('#helixTag'), spS = V.$('#helixSp'), spO = V.$('#helixSpOut');
  const PL = [['Mercurio', 0.241, 0.39, '#b8a99a', 2.2], ['Venere', 0.615, 0.72, '#e8c37a', 3.2], ['Terra', 1, 1, '#5fa8ff', 3.4], ['Marte', 1.881, 1.52, '#d8643c', 2.8], ['Giove', 11.86, 5.2, '#d9b38c', 6]];
  let mode = 'sun', yaw = 0.6, simT = 0, trails = PL.map(() => []), sunZ = 0, drag = null;
  const TILT = 60 * Math.PI / 180;           // piano dei pianeti inclinato rispetto alla direzione del moto
  V.$$('#helixMode button').forEach((b) => b.addEventListener('click', () => {
    V.$$('#helixMode button').forEach((x) => x.classList.toggle('on', x === b)); mode = b.dataset.m; trails = PL.map(() => []);
    tag.textContent = mode === 'gal' ? 'velocità del Sole ridotta per vedere le eliche' : 'trascina per ruotare';
  }));
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: yaw }; });
  addEventListener('pointermove', (e) => { if (drag) yaw = drag.y + (e.clientX - drag.x) * 0.008; });
  addEventListener('pointerup', () => (drag = null));

  function draw(dt) {
    counters();
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.fillStyle = '#020102'; ctx.fillRect(0, 0, w, h);
    const sp = parseFloat(spS.value), yrs = Math.pow(10, -1 + sp * 2.3);   // anni simulati al secondo
    spO.textContent = (yrs < 1 ? V.fmt(yrs * 12, 1) + ' mesi' : V.fmt(yrs, 1) + ' anni') + ' al secondo';
    simT += dt * yrs; if (!drag) yaw += dt * 0.05;
    const R = (a) => Math.sqrt(a) * 1.0;                       // raggio compresso per farli stare tutti
    const vSun = mode === 'gal' ? 1.6 : 0;
    sunZ += dt * yrs * vSun;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const S = Math.min(w, h) * 0.13;
    const proj = (x, y, z) => {                                 // camera che segue il Sole, ruotata
      const X = x * cy - z * sy, Z = x * sy + z * cy;
      const Y = y * 0.94 - Z * 0.34, Zc = y * 0.34 + Z * 0.94 + 9;
      const f = 7 / Zc; return [w / 2 + X * S * f, h / 2 + Y * S * f, f];
    };
    // stelle di fondo che scorrono (moto nella galassia)
    for (let i = 0; i < 90; i++) {
      const z = ((i * 7.3 - sunZ * 0.8) % 40 + 40) % 40 - 20;
      const p = proj(((i * 13.7) % 16) - 8, ((i * 5.3) % 10) - 5, z);
      if (p[2] > 0 && p[2] < 3) { ctx.fillStyle = `rgba(232,226,214,${0.15 + 0.2 * (i % 3)})`; ctx.fillRect(p[0], p[1], 1.4, 1.4); }
    }
    if (mode === 'gal') {
      ctx.strokeStyle = 'rgba(255,122,46,.25)'; ctx.setLineDash([4, 6]); ctx.beginPath();
      const a = proj(0, 0, -12), b = proj(0, 0, 4); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
    }
    // pianeti
    PL.forEach(([n, T, a, col, rad], i) => {
      const ang = simT / T * 2 * Math.PI, r = R(a);
      const ox = Math.cos(ang) * r, oy0 = Math.sin(ang) * r;
      const oy = oy0 * Math.cos(TILT), oz = oy0 * Math.sin(TILT);
      trails[i].push([ox, oy, oz + sunZ]); if (trails[i].length > 420) trails[i].shift();
      ctx.strokeStyle = col; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4; ctx.beginPath();
      trails[i].forEach((p, k) => { const q = proj(p[0], p[1], p[2] - sunZ); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.stroke(); ctx.globalAlpha = 1;
      const q = proj(ox, oy, oz);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], rad * q[2] * 0.9, 0, Math.PI * 2); ctx.fill();
      if (n === 'Terra') { ctx.fillStyle = 'rgba(232,226,214,.75)'; ctx.font = '11px "IBM Plex Mono",monospace'; ctx.fillText('tu', q[0] + 7, q[1] - 6); }
    });
    // Sole
    const s = proj(0, 0, 0);
    const g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], 30 * s[2]); g.addColorStop(0, '#fff6d8'); g.addColorStop(0.3, '#ffb35c'); g.addColorStop(1, 'rgba(255,122,46,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s[0], s[1], 30 * s[2], 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(163,154,140,.8)'; ctx.font = '11px "IBM Plex Mono",monospace';
    ctx.fillText(mode === 'gal' ? '→ direzione del Sole nella Via Lattea' : 'il Sole fermo al centro (così lo pensiamo)', 12, h - 14);
  }
  build();
  V.register({ el: V.$('#moto'), init() {}, update: (dt) => draw(dt) });
  V.motionStart = () => { tStart = performance.now(); };
})();
