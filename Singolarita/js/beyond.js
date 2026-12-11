/* 07 · Oltre il confine: orizzonte delle particelle e orizzonte degli eventi cosmico (ΛCDM, piatto, senza radiazione) */
(function () {
  const cv = V.$('#cosCanvas'), tag = V.$('#cosTag'), tS = V.$('#cosT'), tO = V.$('#cosTOut');
  const oR = V.$('#cosR'), oE = V.$('#cosE'), oA = V.$('#cosA');
  const H0 = 67.7 / 977.79, OR = 9.1e-5, OM = 0.31, OL = 0.69 - 9.1e-5, TMAX = 100;   // H0 in 1/Gyr; c = 1 Gly/Gyr
  // integrazione numerica: t → a, orizzonti comoventi
  const N = 6000, T = new Float64Array(N + 1), A = new Float64Array(N + 1), CP = new Float64Array(N + 1), CE = new Float64Array(N + 1);
  (function () {
    const dt = TMAX / N; const t1 = 1e-4; let a = Math.sqrt(2 * H0 * Math.sqrt(OR) * t1), t = t1, chi = 2 * t1 / a;
    T[0] = 0; A[0] = 0; CP[0] = 0;
    for (let i = 1; i <= N; i++) {
      const tt = i * dt;
      while (t < tt) { const h = Math.min(t < 0.01 ? t * 0.05 : 0.001, tt - t); const f = (x) => H0 * x * Math.sqrt(OR / x ** 4 + OM / x ** 3 + OL);
        const k1 = f(a), k2 = f(a + h / 2 * k1), k3 = f(a + h / 2 * k2), k4 = f(a + h * k3);
        const a2 = a + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); chi += h * (1 / a + 1 / a2) / 2; a = a2; t += h; }
      T[i] = tt; A[i] = a; CP[i] = chi;
    }
    const HL = H0 * Math.sqrt(OL); let tail = 1 / (A[N] * HL); CE[N] = tail;
    for (let i = N - 1; i >= 0; i--) { CE[i] = CE[i + 1] + (dt / 2) * (1 / Math.max(A[i], 1e-9) + 1 / A[i + 1]); if (i === 0) CE[0] = CE[1]; }
  })();
  const at = (arr, t) => { const x = V.clamp(t / TMAX * N, 0, N); const i = Math.floor(x), f = x - i; return i >= N ? arr[N] : arr[i] * (1 - f) + arr[i + 1] * f; };
  let T0 = 13.8; for (let i = 0; i < N; i++) if (A[i] <= 1 && A[i + 1] > 1) { T0 = T[i] + (1 - A[i]) / (A[i + 1] - A[i]) * (TMAX / N); break; }
  const tFromS = (s) => 0.00038 + (TMAX - 0.00038) * Math.pow(s, 2.6);
  const sToday = Math.pow((T0 - 0.00038) / (TMAX - 0.00038), 1 / 2.6);
  tS.value = sToday; V.paint(tS);

  // galassie in coordinate comoventi (Gly)
  const GAL = Array.from({ length: 420 }, (_, i) => { const r = 75 * Math.sqrt(Math.random()), a = Math.random() * 6.28; return { x: Math.cos(a) * r, y: Math.sin(a) * r, r, s: 0.6 + Math.random() * 1.6, c: Math.random() }; });
  let photon = null;
  const fmtT = (t) => (t < 0.001 ? Math.round(t * 1e6).toLocaleString('it-IT') + ' mila anni' : t < 1 ? V.fmt(t * 1000, 0) + ' milioni di anni' : V.fmt(t, 1) + ' miliardi di anni');

  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(), m = Math.min(r.width, r.height), S = m / 2 / 80;
    const gx = (e.clientX - r.left - r.width / 2) / S, gy = (e.clientY - r.top - r.height / 2) / S;
    let best = null, bd = 6; GAL.forEach((g) => { const d = Math.hypot(g.x - gx, g.y - gy); if (d < bd) { bd = d; best = g; } });
    if (!best) return;
    const t = tFromS(+tS.value), ce = at(CE, t);
    // il fotone parte adesso: arriva se la distanza comovente è minore dell'orizzonte degli eventi
    let tArr = null; if (best.r < ce) { for (let i = Math.floor(t / TMAX * N); i < N; i++) if (CP[i] - at(CP, t) >= best.r) { tArr = T[i]; break; } }
    photon = { g: best, t0: t, tArr, k: 0 };
    tag.textContent = tArr ? `luce partita ora: arriverà tra ${fmtT(tArr - t)}` : 'luce partita ora: NON arriverà mai. È oltre l’orizzonte degli eventi.';
  });

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    const t = tFromS(+tS.value), a = at(A, t), cp = at(CP, t), ce = at(CE, t);
    tO.textContent = fmtT(t) + (Math.abs(t - T0) < 0.15 ? ' (oggi)' : t > T0 ? ' (futuro)' : '');
    oR.textContent = V.fmt(a * cp, 1) + ' mld al';
    oE.textContent = V.fmt(a * ce, 1) + ' mld al';
    oA.textContent = '×' + (a < 0.01 ? V.fmt(1 / a, 0) + ' più piccolo' : V.fmt(a, 2));
    ctx.fillStyle = '#010102'; ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h), S = m / 2 / 80, cx = w / 2, cy = h / 2;
    // bolla del visibile (orizzonte delle particelle) e orizzonte degli eventi, in coordinate comoventi
    const rp = Math.min(cp, 200) * S, re = ce * S;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rp); g.addColorStop(0, 'rgba(255,179,92,.05)'); g.addColorStop(0.97, 'rgba(255,122,46,.10)'); g.addColorStop(1, 'rgba(255,122,46,.0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.fill();
    // guscio della radiazione cosmica di fondo
    ctx.strokeStyle = 'rgba(255,122,46,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(143,212,255,.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(cx, cy, re, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
    for (const gl of GAL) {
      const x = cx + gl.x * S, y = cy + gl.y * S;
      if (x < -5 || y < -5 || x > w + 5 || y > h + 5) continue;
      const visible = gl.r < cp, reach = gl.r < ce;
      if (visible) { ctx.fillStyle = reach ? `rgba(232,226,214,${0.55 + gl.c * 0.4})` : `rgba(255,140,90,${0.35 + gl.c * 0.25})`; ctx.beginPath(); ctx.ellipse(x, y, gl.s * 1.6, gl.s, gl.c * 3, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(95,87,77,.35)'; ctx.font = '9px "IBM Plex Mono",monospace'; ctx.fillText('?', x - 2, y + 3); }
    }
    // noi
    ctx.fillStyle = '#8fd4ff'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,226,214,.85)'; ctx.font = '11px "IBM Plex Mono",monospace'; ctx.fillText('noi', cx + 7, cy - 6);
    ctx.fillStyle = 'rgba(255,122,46,.9)'; ctx.fillText('limite del visibile', cx - 56, cy - rp - 8 > 14 ? cy - rp - 8 : 14);
    ctx.fillStyle = 'rgba(143,212,255,.9)'; ctx.fillText('orizzonte degli eventi', cx - 70, cy + re + 16);
    // fotone in viaggio
    if (photon) {
      photon.k = Math.min(1, photon.k + dt / 4);
      const tt = photon.t0 + (photon.tArr ? (photon.tArr - photon.t0) : 80) * photon.k;
      const travelled = at(CP, tt) - at(CP, photon.t0), left = Math.max(0, photon.g.r - travelled);
      const ang = Math.atan2(photon.g.y, photon.g.x);
      const px = cx + Math.cos(ang) * left * S, py = cy + Math.sin(ang) * left * S;
      ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.beginPath(); ctx.moveTo(cx + photon.g.x * S, cy + photon.g.y * S); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffb35c'; ctx.beginPath(); ctx.arc(cx + photon.g.x * S, cy + photon.g.y * S, 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(163,154,140,.8)'; ctx.font = '10px "IBM Plex Mono",monospace'; ctx.fillText('mappa comovente (si espande insieme allo spazio) · tocca una galassia', 10, h - 10);
    if (!photon) tag.textContent = '? = galassie la cui luce non è ancora arrivata';
  }
  V.register({ el: cv, init() {}, update: (dt) => draw(dt) });
  V.cosmo = { T0, today: () => ({ visible: at(A, T0) * at(CP, T0), event: at(A, T0) * at(CE, T0) }) };
})();
