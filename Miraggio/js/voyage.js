/* Laboratorio · viaggio tra le stelle: distanze, tempo-luce e tempo con un mezzo umano */
(function () {
  const AU = 149597870.7, LY = 9.46073047258e12, C = 299792.458, YR = 31557600; // km, km, km/s, s

  // d = distanza (km). Per gli oggetti cosmologici d è la distanza ATTUALE (comovente):
  // lookGyr = quanti miliardi di anni ha viaggiato davvero la loro luce (lo spazio nel frattempo si è dilatato).
  const OBJ = [
    // ── sistema solare ──
    { n: 'Sole',                        d: 0,            c: '#ffcf6a', r: 17, k: 'sun',  g: 'Sistema solare' },
    { n: 'Mercurio',                    d: 0.3871 * AU,  c: '#b9a07e', r: 5,  k: 'p',    g: 'Sistema solare' },
    { n: 'Venere',                      d: 0.7233 * AU,  c: '#e8c87a', r: 7,  k: 'p',    g: 'Sistema solare' },
    { n: 'Terra',                       d: 1.0000 * AU,  c: '#6cc0ff', r: 7,  k: 'p',    g: 'Sistema solare' },
    { n: 'Luna',                        d: 1.0000 * AU,  c: '#cfd4de', r: 4,  k: 'moon', g: 'Sistema solare' },
    { n: 'Marte',                       d: 1.5237 * AU,  c: '#ff7a55', r: 6,  k: 'p',    g: 'Sistema solare' },
    { n: 'Giove',                       d: 5.2026 * AU,  c: '#d8a877', r: 14, k: 'p',    g: 'Sistema solare' },
    { n: 'Saturno',                     d: 9.5549 * AU,  c: '#e3cf9b', r: 12, k: 'p',    g: 'Sistema solare' },
    { n: 'Urano',                       d: 19.218 * AU,  c: '#9fe6e6', r: 9,  k: 'p',    g: 'Sistema solare' },
    { n: 'Nettuno',                     d: 30.110 * AU,  c: '#5a7bff', r: 9,  k: 'p',    g: 'Sistema solare' },
    { n: 'Plutone',                     d: 39.48 * AU,   c: '#c9b7a3', r: 4,  k: 'p',    g: 'Sistema solare' },
    // ── stelle vicine ──
    { n: 'Proxima Centauri',            d: 4.2465 * LY,  c: '#ff6a6a', r: 5,  k: 'star', g: 'Stelle' },
    { n: 'Alpha Centauri',              d: 4.3650 * LY,  c: '#ffd27a', r: 9,  k: 'star', g: 'Stelle' },
    { n: 'Stella di Barnard',           d: 5.963 * LY,   c: '#ff8a5a', r: 5,  k: 'star', g: 'Stelle' },
    { n: 'Sirio',                       d: 8.611 * LY,   c: '#cfe4ff', r: 11, k: 'star', g: 'Stelle' },
    { n: 'Vega',                        d: 25.04 * LY,   c: '#dce8ff', r: 10, k: 'star', g: 'Stelle' },
    { n: 'TRAPPIST-1',                  d: 40.66 * LY,   c: '#ff7050', r: 5,  k: 'star', g: 'Stelle' },
    { n: 'Stella Polare',               d: 433 * LY,     c: '#fff0c8', r: 12, k: 'star', g: 'Stelle' },
    { n: 'Betelgeuse',                  d: 548 * LY,     c: '#ff5a3c', r: 16, k: 'star', g: 'Stelle' },
    // ── buchi neri ──
    { n: 'Gaia BH1 (il più vicino)',    d: 1560 * LY,    c: '#ffb86a', r: 7,  k: 'bh',   g: 'Buchi neri',  s: 'Gaia BH1' },
    { n: 'Cygnus X-1 (stellare)',       d: 7200 * LY,    c: '#ff9a4a', r: 8,  k: 'bh',   g: 'Buchi neri',  s: 'Cygnus X-1' },
    { n: 'Sagittarius A* (supermassiccio)', d: 26700 * LY, c: '#ffcf6a', r: 15, k: 'bh', g: 'Buchi neri',  s: 'Sagittarius A*' },
    { n: 'M87* (il primo fotografato)', d: 53.5e6 * LY,  c: '#ffb347', r: 14, k: 'bh',   g: 'Buchi neri',  s: 'M87*' },
    { n: 'TON 618 (ultramassiccio)',    d: 18.2e9 * LY,  c: '#ff7a2a', r: 20, k: 'bh',   g: 'Buchi neri',  s: 'TON 618', lookGyr: 10.8 },
    // ── galassie e oltre ──
    { n: 'Galassia di Andromeda',       d: 2.537e6 * LY, c: '#c9b6ff', r: 18, k: 'gal',  g: 'Galassie e oltre', s: 'Andromeda' },
    { n: 'Galassia del Triangolo (M33)', d: 2.73e6 * LY, c: '#bcd0ff', r: 15, k: 'gal',  g: 'Galassie e oltre', s: 'Triangolo' },
    { n: 'Galassia Vortice (M51)',      d: 23e6 * LY,    c: '#cbb8ff', r: 14, k: 'gal',  g: 'Galassie e oltre', s: 'Vortice' },
    { n: 'Galassia Sombrero (M104)',    d: 29.3e6 * LY,  c: '#e6d2b0', r: 13, k: 'gal',  g: 'Galassie e oltre', s: 'Sombrero' },
    { n: 'Ammasso della Vergine',       d: 53.8e6 * LY,  c: '#c0d0ff', r: 17, k: 'gal',  g: 'Galassie e oltre', s: 'Ammasso Vergine' },
    { n: 'GN-z11 (tra le più lontane)', d: 32e9 * LY,    c: '#ffd0b0', r: 9,  k: 'gal',  g: 'Galassie e oltre', s: 'GN-z11', lookGyr: 13.4 },
    { n: 'Bordo dell’universo osservabile', d: 46.5e9 * LY, c: '#8aa0ff', r: 22, k: 'edge', g: 'Galassie e oltre', s: 'Bordo osservabile', lookGyr: 13.8 }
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
  function fmtLy(x) { if (x === 0) return '0'; if (x < 0.01) return sci(x); if (x < 1000) return trim(x, 3); if (x < 1e6) return grp(x); if (x < 1e9) return trim(x / 1e6, 2) + ' milioni'; if (x < 1e12) return trim(x / 1e9, 2) + ' miliardi'; return sci(x); }

  const pl = (vs, sing, plur) => vs === '1' ? sing : plur;
  function dur(s) {
    if (s < 60) { const vs = trim(s, s < 10 ? 1 : 0); return vs + ' ' + pl(vs, 'secondo', 'secondi'); }
    const m = s / 60; if (m < 60) { const mi = Math.floor(m), se = Math.round(s - mi * 60); return mi + ' minut' + (mi === 1 ? 'o' : 'i') + (se ? ' e ' + se + ' second' + (se === 1 ? 'o' : 'i') : ''); }
    const h = s / 3600; if (h < 24) { const ho = Math.floor(h), mi = Math.round((h - ho) * 60); return ho + ' or' + (ho === 1 ? 'a' : 'e') + (mi ? ' e ' + mi + ' minut' + (mi === 1 ? 'o' : 'i') : ''); }
    const d = s / 86400; if (d < 365.25) { const dd = Math.floor(d), ho = Math.round((d - dd) * 24); return dd + ' giorn' + (dd === 1 ? 'o' : 'i') + (ho && dd < 60 ? ' e ' + ho + ' or' + (ho === 1 ? 'a' : 'e') : ''); }
    const y = s / YR;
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
  const far = k => k !== 'sun' && k !== 'p' && k !== 'moon';

  // ── menu ──────────────────────────────────────────────────────
  function fill(sel) {
    let g = null, html = '';
    OBJ.forEach((o, i) => { if (o.g !== g) { if (g) html += '</optgroup>'; html += '<optgroup label="' + o.g + '">'; g = o.g; } html += '<option value="' + i + '">' + o.n + '</option>'; });
    sel.innerHTML = html + '</optgroup>';
  }
  fill(fromSel); fill(toSel);
  SHIPS.forEach((s, i) => shipSel.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + s.n + ' — ' + grp(s.v) + ' km/h</option>'));
  const idx = n => OBJ.findIndex(o => o.n === n);
  fromSel.value = idx('Terra');
  toSel.value = idx('Marte');
  shipSel.value = 0;

  let A = OBJ[+fromSel.value], B = OBJ[+toSel.value];
  function calc() {
    const ia = +fromSel.value, ib = +toSel.value;
    A = OBJ[ia]; B = OBJ[ib];
    const km = sep(ia, ib);
    if (km <= 0) { oKm.textContent = oAu.textContent = oLy.textContent = oLight.textContent = oShipT.textContent = '—'; oNote.textContent = ''; tag.textContent = 'scegli due luoghi diversi'; return; }
    oKm.textContent = fmtKm(km);
    oAu.textContent = fmtAu(km / AU);
    oLy.textContent = fmtLy(km / LY);

    // l'oggetto più lontano "detta" il tempo-luce; se è cosmologico uso il vero tempo di viaggio (lookback)
    const big = A.d >= B.d ? A : B, small = A.d >= B.d ? B : A;
    const useLook = big.lookGyr && small.d < 5e6 * LY;
    const lightSec = useLook ? big.lookGyr * 1e9 * YR : km / C;
    oLight.textContent = dur(lightSec);

    const sh = SHIPS[+shipSel.value];
    oShipT.textContent = dur(km / sh.v * 3600);
    oShipCap.textContent = 'con ' + sh.n + ' impiega';
    oShipSub.textContent = (sh.note ? sh.note + ' · ' : '') + grp(sh.v) + ' km/h';

    oNote.textContent = useLook
      ? 'La sua luce ha viaggiato ' + dur(lightSec) + ', ma intanto lo spazio si è dilatato: adesso dista ' + fmtLy(km / LY) + ' di anni luce. È il “teorema dell’elastico”.'
      : solar(A.k) && solar(B.k)
        ? 'Distanza minima, con i corpi allineati dalla stessa parte del Sole: di solito sono molto più lontani.'
        : far(A.k) && far(B.k)
          ? 'Distanza stimata lungo la linea di vista dalla Terra.'
          : '';
    tag.textContent = A.n.replace(/ \(.*\)/, '') + ' → ' + B.n.replace(/ \(.*\)/, '');
  }
  [fromSel, toSel, shipSel].forEach(s => s.addEventListener('change', calc));

  // ── scena ─────────────────────────────────────────────────────
  let t = 0, stars = null;
  function body(ctx, x, y, o, rad) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 3.4);
    g.addColorStop(0, o.c); g.addColorStop(0.5, o.c + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad * 3.4, 0, 7); ctx.fill();
    if (o.k === 'gal') { ctx.save(); ctx.globalAlpha = .5; ctx.strokeStyle = o.c; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, y, rad * 2.1, rad * 0.8, 0.5, 0, 7); ctx.stroke(); ctx.restore(); }
    if (o.k === 'edge') { ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = o.c; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); return; }
    if (o.k === 'bh') { // anello luminoso + nucleo nero
      ctx.strokeStyle = o.c; ctx.lineWidth = Math.max(2, rad * 0.26); ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, rad * 0.72, 0, 7); ctx.fill(); return;
    }
    ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  }
  function label(ctx, x, y, o, w) {
    const name = o.s || o.n;
    ctx.font = '12px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    const tw = ctx.measureText(name).width, tx = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, x));
    ctx.fillStyle = 'rgba(150,160,200,.7)'; ctx.font = '9px "JetBrains Mono",monospace'; ctx.fillText(y < 0 ? 'PARTENZA' : 'ARRIVO', Math.max(34, Math.min(w - 34, x)), Math.abs(y) + 26);
    ctx.fillStyle = '#e4e8f2'; ctx.font = '12px "JetBrains Mono",monospace'; ctx.fillText(name, tx, Math.abs(y) + 42);
  }
  function draw(dt) {
    t += dt;
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
    if (!stars) { stars = []; let s = 9301; const rnd = () => (s = (s * 233280 + 49297) % 233281) / 233281; for (let i = 0; i < 90; i++) stars.push([rnd() * w, rnd() * h, rnd() * 1.3 + 0.2, rnd() * 0.5 + 0.2]); }
    ctx.fillStyle = '#fff'; stars.forEach(st => { ctx.globalAlpha = st[3] * (0.6 + 0.4 * Math.sin(t * 1.5 + st[0])); ctx.fillRect(st[0], st[1], st[2], st[2]); }); ctx.globalAlpha = 1;

    const ax = w * 0.15, bx = w * 0.85, my = h * 0.5, sc = Math.min(w, h) / 430;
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
    label(ctx, ax, -(my + Math.max(4, A.r * sc)), A, w);
    label(ctx, bx, my + Math.max(4, B.r * sc), B, w);
    ctx.textAlign = 'left';
  }
  const cv = V.$('#voyCanvas');
  V.register({ el: V.$('#voyage'), init: calc, update: draw });
})();
