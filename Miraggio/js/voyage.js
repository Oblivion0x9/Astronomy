/* Laboratorio · viaggio tra le stelle: distanze, tempo-luce e tempo con un mezzo umano */
(function () {
  const AU = 149597870.7, LY = 9.46073047258e12, C = 299792.458; // km, km, km/s

  // distanza media dal Sole (km). Luna: trattata a parte rispetto alla Terra.
  const OBJ = [
    { n: 'Sole',                   d: 0,            c: '#ffcf6a', r: 17, k: 'sun' },
    { n: 'Mercurio',               d: 0.3871 * AU,  c: '#b9a07e', r: 5,  k: 'p' },
    { n: 'Venere',                 d: 0.7233 * AU,  c: '#e8c87a', r: 7,  k: 'p' },
    { n: 'Terra',                  d: 1.0000 * AU,  c: '#6cc0ff', r: 7,  k: 'p' },
    { n: 'Luna',                   d: 1.0000 * AU,  c: '#cfd4de', r: 4,  k: 'moon' },
    { n: 'Marte',                  d: 1.5237 * AU,  c: '#ff7a55', r: 6,  k: 'p' },
    { n: 'Giove',                  d: 5.2026 * AU,  c: '#d8a877', r: 14, k: 'p' },
    { n: 'Saturno',                d: 9.5549 * AU,  c: '#e3cf9b', r: 12, k: 'p' },
    { n: 'Urano',                  d: 19.218 * AU,  c: '#9fe6e6', r: 9,  k: 'p' },
    { n: 'Nettuno',                d: 30.110 * AU,  c: '#5a7bff', r: 9,  k: 'p' },
    { n: 'Plutone',                d: 39.48 * AU,   c: '#c9b7a3', r: 4,  k: 'p' },
    { n: 'Proxima Centauri',       d: 4.2465 * LY,  c: '#ff6a6a', r: 5,  k: 'star' },
    { n: 'Alpha Centauri',         d: 4.3650 * LY,  c: '#ffd27a', r: 9,  k: 'star' },
    { n: 'Stella di Barnard',      d: 5.963 * LY,   c: '#ff8a5a', r: 5,  k: 'star' },
    { n: 'Sirio',                  d: 8.611 * LY,   c: '#cfe4ff', r: 11, k: 'star' },
    { n: 'Vega',                   d: 25.04 * LY,   c: '#dce8ff', r: 10, k: 'star' },
    { n: 'TRAPPIST-1',             d: 40.66 * LY,   c: '#ff7050', r: 5,  k: 'star' },
    { n: 'Stella Polare',          d: 433 * LY,     c: '#fff0c8', r: 12, k: 'star' },
    { n: 'Betelgeuse',             d: 548 * LY,     c: '#ff5a3c', r: 16, k: 'star' },
    { n: 'Centro della galassia',  d: 26700 * LY,   c: '#ffd9a0', r: 17, k: 'core' },
    { n: 'Galassia di Andromeda',  d: 2.537e6 * LY, c: '#c9b6ff', r: 19, k: 'gal' }
  ];

  const SHIPS = [
    { n: 'Voyager 1',           v: 61500,  note: 'la sonda umana più lontana' },
    { n: 'razzo Apollo',        v: 39000,  note: 'la velocità verso la Luna' },
    { n: 'New Horizons',        v: 58000,  note: 'la sonda verso Plutone' },
    { n: 'Parker Solar Probe',  v: 692000, note: "l'oggetto umano più veloce" },
    { n: 'aereo di linea',      v: 900,    note: null },
    { n: 'auto in autostrada',  v: 130,    note: null }
  ];

  const fromSel = V.$('#voyFrom'), toSel = V.$('#voyTo'), shipSel = V.$('#voyShip'),
    oKm = V.$('#voyKm'), oAu = V.$('#voyAu'), oLy = V.$('#voyLy'),
    oLight = V.$('#voyLight'), oShipT = V.$('#voyShipT'), oShipCap = V.$('#voyShipCap'),
    oShipSub = V.$('#voyShipSub'), oNote = V.$('#voyNote'), tag = V.$('#voyTag');

  // ── formattatori ──────────────────────────────────────────────
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = e => String(e).split('').map(c => SUP[c]).join('');
  const trim = (x, d) => { let s = x.toFixed(d); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s.replace('.', ','); };
  const grp = x => Math.round(x).toLocaleString('it-IT');
  function sci(n) { const e = Math.floor(Math.log10(n)); return trim(n / Math.pow(10, e), 2) + ' × 10' + sup(e); }

  const fmtKm = x => (x < 1e12 ? grp(x) : sci(x)) + ' km';
  function fmtAu(x) { if (x === 0) return '0'; if (x < 0.001) return sci(x); if (x < 1) return trim(x, 5); if (x < 1000) return trim(x, 3); if (x < 1e6) return grp(x); return sci(x); }
  function fmtLy(x) { if (x === 0) return '0'; if (x < 0.01) return sci(x); if (x < 1000) return trim(x, 3); if (x < 1e6) return grp(x); return sci(x); }

  const pl = (vs, sing, plur) => vs === '1' ? sing : plur;
  function dur(s) {
    if (s < 60) { const vs = trim(s, s < 10 ? 1 : 0); return vs + ' ' + pl(vs, 'secondo', 'secondi'); }
    const m = s / 60; if (m < 60) { const mi = Math.floor(m), se = Math.round(s - mi * 60); return mi + ' minut' + (mi === 1 ? 'o' : 'i') + (se ? ' e ' + se + ' second' + (se === 1 ? 'o' : 'i') : ''); }
    const h = s / 3600; if (h < 24) { const ho = Math.floor(h), mi = Math.round((h - ho) * 60); return ho + ' or' + (ho === 1 ? 'a' : 'e') + (mi ? ' e ' + mi + ' minut' + (mi === 1 ? 'o' : 'i') : ''); }
    const d = s / 86400; if (d < 365.25) { const dd = Math.floor(d), ho = Math.round((d - dd) * 24); return dd + ' giorn' + (dd === 1 ? 'o' : 'i') + (ho && dd < 60 ? ' e ' + ho + ' or' + (ho === 1 ? 'a' : 'e') : ''); }
    const y = s / 31557600;
    if (y < 100) { const vs = trim(y, y < 10 ? 1 : 0); return vs + ' ' + pl(vs, 'anno', 'anni'); }
    if (y < 1e4) return grp(y) + ' anni';
    if (y < 1e6) return trim(y / 1e3, 1) + ' mila anni';
    if (y < 1e9) return trim(y / 1e6, 1) + ' milioni di anni';
    if (y < 1e12) return trim(y / 1e9, 1) + ' miliardi di anni';
    return trim(y / 1e12, 1) + ' mila miliardi di anni';
  }

  // ── distanza tra due corpi ────────────────────────────────────
  function sep(ia, ib) {
    const A = OBJ[ia], B = OBJ[ib];
    if ((A.n === 'Luna' && B.n === 'Terra') || (A.n === 'Terra' && B.n === 'Luna')) return 384400;
    return Math.abs(A.d - B.d);
  }
  const solar = k => k === 'sun' || k === 'p' || k === 'moon';
  const far = k => k === 'star' || k === 'core' || k === 'gal';

  // ── opzioni dei menu ──────────────────────────────────────────
  OBJ.forEach((o, i) => {
    fromSel.insertAdjacentHTML('beforeend', `<option value="${i}">${o.n}</option>`);
    toSel.insertAdjacentHTML('beforeend', `<option value="${i}">${o.n}</option>`);
  });
  SHIPS.forEach((s, i) => shipSel.insertAdjacentHTML('beforeend', `<option value="${i}">${s.n} — ${grp(s.v)} km/h</option>`));
  fromSel.value = 3;  // Terra
  toSel.value = 5;    // Marte
  shipSel.value = 0;  // Voyager 1

  let A = OBJ[3], B = OBJ[5];
  function calc() {
    const ia = +fromSel.value, ib = +toSel.value;
    A = OBJ[ia]; B = OBJ[ib];
    const km = sep(ia, ib);
    if (km <= 0) { oKm.textContent = oAu.textContent = oLy.textContent = oLight.textContent = oShipT.textContent = '—'; oNote.textContent = ''; tag.textContent = 'scegli due luoghi diversi'; return; }
    oKm.textContent = fmtKm(km);
    oAu.textContent = fmtAu(km / AU) + ' UA';
    oLy.textContent = fmtLy(km / LY) + ' al';
    oLight.textContent = dur(km / C);
    const sh = SHIPS[+shipSel.value];
    oShipT.textContent = dur(km / sh.v * 3600);
    oShipCap.textContent = 'con ' + sh.n + ' impiega';
    oShipSub.textContent = (sh.note ? sh.note + ' · ' : '') + grp(sh.v) + ' km/h';
    oNote.textContent = solar(A.k) && solar(B.k)
      ? 'Distanza minima, con i corpi allineati dalla stessa parte del Sole: di solito sono molto più lontani.'
      : far(A.k) && far(B.k)
        ? 'Distanza stimata lungo la linea di vista dalla Terra.'
        : '';
    tag.textContent = A.n + ' → ' + B.n;
  }
  [fromSel, toSel, shipSel].forEach(s => s.addEventListener('change', calc));

  // ── scena ─────────────────────────────────────────────────────
  let t = 0, stars = null;
  function body(ctx, x, y, o, rad) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 3.4);
    g.addColorStop(0, o.c); g.addColorStop(0.5, o.c + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad * 3.4, 0, 7); ctx.fill();
    if (o.k === 'gal') { ctx.save(); ctx.globalAlpha = .5; ctx.strokeStyle = o.c; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, y, rad * 2.1, rad * 0.8, 0.5, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  }
  function draw(dt) {
    t += dt;
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    if (!stars) { stars = []; let s = 9301; const rnd = () => (s = (s * 233280 + 49297) % 233281) / 233281; for (let i = 0; i < 90; i++) stars.push([rnd() * w, rnd() * h, rnd() * 1.3 + 0.2, rnd() * 0.5 + 0.2]); }
    ctx.fillStyle = '#fff'; stars.forEach(st => { ctx.globalAlpha = st[3] * (0.6 + 0.4 * Math.sin(t * 1.5 + st[0])); ctx.fillRect(st[0], st[1], st[2], st[2]); }); ctx.globalAlpha = 1;

    const ax = w * 0.15, bx = w * 0.85, my = h * 0.5, sc = Math.min(w, h) / 430;
    // linea
    ctx.strokeStyle = 'rgba(150,160,200,.22)'; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(ax, my); ctx.lineTo(bx, my); ctx.stroke(); ctx.setLineDash([]);
    // impulso di luce
    const p = (t * 0.45) % 1, px = ax + (bx - ax) * p;
    for (let i = 0; i < 10; i++) { const q = p - i * 0.018; if (q < 0) break; const qx = ax + (bx - ax) * q; ctx.globalAlpha = (1 - i / 10) * 0.6; ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(qx, my, 2.2 * (1 - i / 14), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    const pg = ctx.createRadialGradient(px, my, 0, px, my, 10); pg.addColorStop(0, '#fff2cc'); pg.addColorStop(1, 'rgba(255,210,122,0)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, my, 10, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,.8)'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('la luce', px, my - 14);
    // corpi + etichette
    body(ctx, ax, my, A, Math.max(4, A.r * sc));
    body(ctx, bx, my, B, Math.max(4, B.r * sc));
    ctx.fillStyle = 'var(--dim)'; ctx.font = '9px "JetBrains Mono",monospace';
    ctx.fillStyle = 'rgba(150,160,200,.7)'; ctx.fillText('PARTENZA', ax, my + Math.max(4, A.r * sc) + 26); ctx.fillText('ARRIVO', bx, my + Math.max(4, B.r * sc) + 26);
    ctx.fillStyle = '#e4e8f2'; ctx.font = '13px "JetBrains Mono",monospace';
    ctx.fillText(A.n, ax, my + Math.max(4, A.r * sc) + 42); ctx.fillText(B.n, bx, my + Math.max(4, B.r * sc) + 42);
    ctx.textAlign = 'left';
  }
  const cv = V.$('#voyCanvas');
  V.register({ el: V.$('#voyage'), init: calc, update: draw });
})();
