/* =========================================================
   04 · CADERE DENTRO — spaghettificazione + coni di luce
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const G = 6.674e-11, C = 2.998e8, MSUN = 1.989e30, L = 1.8, LETHAL = 1000; // m/s² ~ 100 g

  const canvas = OZ.$('#fallCanvas');
  const slider = OZ.$('#fallR'), rOut = OZ.$('#fallROut');
  const out = { rs: OZ.$('#fsRs'), tidal: OZ.$('#fsTidal'), spag: OZ.$('#fsSpag'), tau: OZ.$('#fsTau'), verdict: OZ.$('#fallVerdict') };
  let Msol = 10, view = 'you';
  let stars = [];
  let anim = null;

  const rFromS = (s) => (s < 0.85 ? Math.pow(200, 1 - s / 0.85) : Math.max(0, 1 - (s - 0.85) / 0.15));

  function phys() {
    const M = Msol * MSUN;
    const rs = (2 * G * M) / (C * C);
    const rSpag = Math.cbrt((2 * G * M * L) / LETHAL);
    const tauMax = (Math.PI * G * M) / (C * C * C);
    return { M, rs, rSpag, tauMax };
  }

  function fmtG(a) {
    const g = a / 9.81;
    if (!isFinite(g)) return '∞';
    if (g < 0.01) return g.toExponential(1).replace('.', ',') + ' g';
    if (g < 1000) return OZ.fmt(g, g < 10 ? 2 : 0) + ' g';
    return g.toExponential(1).replace('.', ',') + ' g';
  }

  function updateText() {
    const s = parseFloat(slider.value);
    const r = rFromS(s);
    const P = phys();
    const rm = r * P.rs;
    const tidal = rm > 0 ? (2 * G * P.M * L) / (rm * rm * rm) : Infinity;
    rOut.innerHTML = (r >= 1 ? OZ.fmt(r, 2) : OZ.fmt(r, 3)) + ' r<sub>s</sub> · ' + OZ.fmtLen(rm);
    out.rs.textContent = OZ.fmtLen(P.rs);
    out.tidal.textContent = fmtG(tidal);
    out.spag.textContent = OZ.fmt(P.rSpag / P.rs, P.rSpag / P.rs < 0.1 ? 4 : 2) + ' r_s';
    out.tau.textContent = OZ.fmtDur(P.tauMax);

    let v = '';
    const outside = P.rSpag > P.rs;
    if (tidal > LETHAL) v = `<b>Sei diventato uno spaghetto.</b> La differenza di gravità tra testa e piedi supera i 100 g.`;
    else if (r < 1) {
      const rem = (2 / 3) * (P.rs / C) * Math.pow(r, 1.5);
      v = `Sei <b>dentro l’orizzonte</b> e ancora intero. Qualunque cosa tu faccia, raggiungerai il centro in circa <b>${OZ.fmtDur(rem)}</b>.`;
    } else if (outside) v = `Con un buco nero stellare le forze mareali ti fanno a pezzi a <b>${OZ.fmtLen(P.rSpag)}</b> dal centro, ben <b>prima</b> dell’orizzonte (${OZ.fmtLen(P.rs)}).`;
    else v = `Questo buco nero è così grande che all’orizzonte la differenza testa-piedi è solo di <b>${fmtG((2 * G * P.M * L) / Math.pow(P.rs, 3))}</b>: lo attraversi <b>senza accorgertene</b>.`;
    out.verdict.innerHTML = v;
    return { r, tidal, P };
  }

  /* ----- astronauta stilizzato ----- */
  function astronaut(ctx, x, y, H, sy, sx, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.globalAlpha = alpha;
    const u = H / 10;
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
    // zaino
    ctx.globalAlpha = alpha * 0.55; ctx.fillRect(-u * 1.9, -u * 3.2, u * 3.8, u * 3.8); ctx.globalAlpha = alpha;
    // corpo
    roundRect(ctx, -u * 1.5, -u * 3.0, u * 3, u * 4.2, u * 0.9); ctx.fill();
    // casco
    ctx.beginPath(); ctx.arc(0, -u * 4.3, u * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.ellipse(u * 0.25, -u * 4.35, u * 0.95, u * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(127,200,255,.6)'; ctx.beginPath(); ctx.ellipse(u * 0.55, -u * 4.6, u * 0.28, u * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
    // braccia e gambe
    ctx.lineWidth = u * 0.95;
    ctx.beginPath(); ctx.moveTo(-u * 1.4, -u * 2.4); ctx.lineTo(-u * 2.6, -u * 0.6);
    ctx.moveTo(u * 1.4, -u * 2.4); ctx.lineTo(u * 2.7, -u * 3.6);
    ctx.moveTo(-u * 0.75, u * 1.0); ctx.lineTo(-u * 0.95, u * 4.8);
    ctx.moveTo(u * 0.75, u * 1.0); ctx.lineTo(u * 1.1, u * 4.6); ctx.stroke();
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawFall(t) {
    const { ctx, w, h } = OZ.fit2D(canvas, 2);
    const st = updateText();
    const { r, tidal } = st;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);

    // stelle (con parallasse giroscopio)
    if (!stars.length) stars = Array.from({ length: 220 }, () => [Math.random(), Math.random(), Math.random() * 1.3 + 0.2]);
    const inside = r < 1 && view === 'you';
    for (const s of stars) {
      const x = (s[0] * w + OZ.tilt.x * 10 * s[2]) % w, y = s[1] * h + OZ.tilt.y * 8 * s[2];
      ctx.fillStyle = `rgba(255,255,255,${(inside ? 0.15 : 0.7) * s[2] / 1.5})`;
      ctx.fillRect(x, y, s[2], s[2]);
    }

    const R = Math.min(w, h) * 0.17;
    const cx = w / 2, cy = h * 0.8;

    // disco di accrescimento (di taglio) + alone
    const glow = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 3.2);
    glow.addColorStop(0, 'rgba(255,120,30,.35)'); glow.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255,170,90,.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 2.6, R * 0.22, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,200,140,${0.65 + 0.2 * Math.sin(t * 2)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.02, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,90,.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 2.6, R * 0.22, 0, 0, Math.PI); ctx.stroke();
    // etichetta orizzonte
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(243,237,228,.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle = 'rgba(243,237,228,.45)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
    ctx.fillText('ORIZZONTE  r = rs', cx + R * 1.15, cy - R * 0.25);

    // posizione mostrata
    let rd = r, alpha = 1, red = 0;
    if (view === 'friend') {
      // l'amico ti vede avvicinarti all'orizzonte senza mai attraversarlo
      rd = Math.max(r, 1.02);
      const f = Math.sqrt(Math.max(0, 1 - 1 / Math.max(rd, 1.0001)));
      alpha = OZ.clamp(Math.pow(f, 0.7) * 1.4, 0.02, 1);
      red = 1 - f;
    }
    const dpx = rd >= 1 ? R * (1 + Math.log(rd) * 0.52) : R * rd;
    const ax = cx, ay = cy - dpx;

    // deformazione mareale
    const k = view === 'friend' ? 0 : OZ.clamp(Math.log10(1 + tidal / 9.81) / 2, 0, 3.5);
    const sy = 1 + k * k * 0.9, sx = 1 / Math.sqrt(sy);
    const H = h * 0.07;
    const col = red > 0 ? `rgb(${255},${Math.round(236 - red * 190)},${Math.round(220 - red * 210)})` : '#efe8dd';

    if (view === 'you' && tidal > LETHAL) {
      // spaghetto: flusso di particelle allungato verso il centro
      const len = Math.min(dpx + R * 0.4, H * sy * 1.2);
      const g = ctx.createLinearGradient(ax, ay - len, ax, ay + len * 0.3);
      g.addColorStop(0, 'rgba(239,232,221,0)'); g.addColorStop(0.5, 'rgba(255,200,150,.9)'); g.addColorStop(1, 'rgba(255,120,40,.0)');
      ctx.strokeStyle = g; ctx.lineWidth = Math.max(1.2, 4 * sx);
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const yy = ay - len + (i / 40) * len * 1.3;
        const xx = ax + Math.sin(i * 0.5 + t * 6) * 2;
        i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
      for (let i = 0; i < 30; i++) {
        const q = (i * 37.13 + t * 90) % 100 / 100;
        ctx.fillStyle = `rgba(255,${150 + i * 3},90,${0.6 * (1 - q)})`;
        ctx.fillRect(ax + Math.sin(i * 12.9) * 6 * q, ay + q * (dpx - R * 0.2), 1.6, 1.6);
      }
    } else if (!(view === 'you' && r <= 0.02)) {
      astronaut(ctx, ax, ay, H, sy, sx, col, alpha);
    }

    // freccia della marea
    if (view === 'you' && k > 0.2 && tidal <= LETHAL) {
      ctx.strokeStyle = 'rgba(255,138,42,.7)'; ctx.lineWidth = 1.5;
      const top = ay - H * sy * 0.75, bot = ay + H * sy * 0.6;
      arrow(ctx, ax + H * 0.9, ay - H * 0.2, ax + H * 0.9, top - 8);
      arrow(ctx, ax + H * 0.9, ay, ax + H * 0.9, bot + 8);
    }

    // didascalia vista
    ctx.fillStyle = 'rgba(243,237,228,.55)'; ctx.font = '11.5px "Space Grotesk", sans-serif'; ctx.textAlign = 'right';
    const cap = view === 'friend'
      ? (r <= 1.02 ? 'Per il tuo amico sei congelato sull’orizzonte, sempre più rosso e debole.' : 'Il tuo amico ti vede rallentare e arrossire.')
      : (r < 1 ? 'Dentro: l’universo esterno è una macchia di luce sopra di te.' : 'Per te il tempo scorre normale.');
    wrapText(ctx, cap, w - 14, h - 16, w * 0.6);

    if (inside) { // l'universo esterno si stringe sopra di te
      const sz = OZ.clamp(r, 0.05, 1) * w * 0.35;
      const g2 = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, sz);
      g2.addColorStop(0, 'rgba(255,230,200,.5)'); g2.addColorStop(1, 'rgba(255,200,150,0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, w, sz);
    }
  }
  function arrow(ctx, x1, y1, x2, y2) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 7 * Math.cos(a - 0.45), y2 - 7 * Math.sin(a - 0.45));
    ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7 * Math.cos(a + 0.45), y2 - 7 * Math.sin(a + 0.45)); ctx.stroke();
  }
  function wrapText(ctx, text, x, y, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = wd; } else line = t; }
    lines.push(line);
    lines.reverse().forEach((l, i) => ctx.fillText(l, x, y - i * 16));
  }

  OZ.$$('#bhMassSel .seg').forEach((b) => b.addEventListener('click', () => {
    OZ.$$('#bhMassSel .seg').forEach((x) => x.classList.toggle('on', x === b));
    Msol = parseFloat(b.dataset.m);
  }));
  OZ.$$('.fall-view .seg').forEach((b) => b.addEventListener('click', () => {
    OZ.$$('.fall-view .seg').forEach((x) => x.classList.toggle('on', x === b));
    view = b.dataset.view;
  }));
  OZ.$('#fallPlay').addEventListener('click', () => {
    if (anim) anim.kill();
    slider.value = 0; OZ.paintRange(slider);
    anim = gsap.to(slider, { value: 1, duration: 7, ease: 'power2.in', onUpdate: () => OZ.paintRange(slider) });
  });
  slider.addEventListener('input', () => { if (anim) anim.kill(); });

  OZ.register({ el: canvas, init() {}, update: (dt, t) => drawFall(t) });

  /* ============ CONI DI LUCE (coordinate di Eddington-Finkelstein) ============ */
  const cc = OZ.$('#coneCanvas'), cS = OZ.$('#coneR'), cO = OZ.$('#coneROut');
  function drawCones(t) {
    const { ctx, w, h } = OZ.fit2D(cc, 2);
    ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, w, h);
    const pad = 34, RMAX = 4.2;
    const X = (r) => pad + (r / RMAX) * (w - pad * 1.5);
    const sc = (w - pad * 1.5) / RMAX;
    const Yb = h - 30;

    // singolarità
    ctx.strokeStyle = '#ff4d1a'; ctx.lineWidth = 2; ctx.beginPath();
    for (let y = 10; y < Yb; y += 8) { ctx.lineTo(X(0) + (((y / 8) | 0) % 2 ? 4 : -4), y); }
    ctx.stroke();
    // orizzonte
    ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(243,237,228,.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(X(1), 10); ctx.lineTo(X(1), Yb); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(243,237,228,.55)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('singolarità', X(0) + 32, Yb + 18); ctx.fillText('orizzonte', X(1), Yb + 18); ctx.fillText('r →', X(3.9), Yb + 18);
    ctx.save(); ctx.translate(12, h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('tempo →', 0, 0); ctx.restore();
    ctx.fillStyle = 'rgba(255,77,26,.06)'; ctx.fillRect(X(0), 10, X(1) - X(0), Yb - 10);

    const cone = (r, y0, size, hi) => {
      const dout = (1 - 1 / r) / (1 + 1 / r);     // dr/dt luce uscente
      const din = -1;                              // luce entrante
      const ax = X(r), ay = y0;
      const p1x = ax + din * size, p1y = ay - size;
      const p2x = ax + dout * size, p2y = ay - size;
      const g = ctx.createLinearGradient(ax, ay, ax, ay - size);
      g.addColorStop(0, hi ? 'rgba(255,138,42,.55)' : 'rgba(127,200,255,.25)');
      g.addColorStop(1, hi ? 'rgba(255,138,42,.05)' : 'rgba(127,200,255,.02)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hi ? '#ff8a2a' : 'rgba(127,200,255,.6)'; ctx.lineWidth = hi ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(ax, ay); ctx.lineTo(p2x, p2y); ctx.stroke();
      ctx.fillStyle = hi ? '#ff8a2a' : 'rgba(127,200,255,.8)'; ctx.beginPath(); ctx.arc(ax, ay, hi ? 4 : 2, 0, Math.PI * 2); ctx.fill();
    };
    const sz = Math.min(46, sc * 0.42);
    for (let r = 0.35; r < 4.1; r += 0.55) for (let row = 0; row < 3; row++) {
      const y = Yb - 20 - row * (Yb - 40) / 3 - ((r * 37) % 20);
      cone(r, y, sz, false);
    }
    const ry = parseFloat(cS.value);
    cone(ry, Yb - 26 - ((t * 30) % 20), sz * 1.9, true);
    cO.innerHTML = OZ.fmt(ry, 2) + ' r<sub>s</sub>' + (ry < 1 ? ' · <b style="color:#ff4d1a">dentro</b>' : '');
  }
  OZ.register({ el: cc, init() {}, update: (dt, t) => drawCones(t) });
})();
