/* 03 · Fusione di buchi neri e chirp gravitazionale */
(function () {
  const cv = V.$('#gwCanvas'), tag = V.$('#gwTag'), mS = V.$('#gwM'), mO = V.$('#gwMOut');
  let M = 65, st = null, wave = [], ripples = [], stars = [];
  const DUR = 6.5, F0 = 0.45, FCAP = 7;

  function reset() { st = { t: 0, phi: 0, merged: false, mt: 0, lastCrest: 0 }; wave = []; ripples = []; }
  function fvis(t) { const tau = Math.max(1e-3, DUR - t); return Math.min(FCAP, F0 * Math.pow(tau / DUR, -3 / 8)); }
  mS.addEventListener('input', () => { M = +mS.value; mO.textContent = M + ' M☉'; });
  V.$('#gwGo').addEventListener('click', () => { reset(); st.run = true; });

  // ---- audio: chirp sintetico (frequenze ×4, tempo dilatato per renderlo udibile)
  let actx = null;
  V.$('#gwSound').addEventListener('click', () => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const sr = actx.sampleRate, D = 1.6, ring = 0.25, n = Math.floor((D + ring) * sr);
      const buf = actx.createBuffer(1, n, sr), d = buf.getChannelData(0);
      const k = 4 * 65 / M, f1 = 35 * k, fmax = 250 * k;
      let ph = 0, fEnd = f1;
      for (let i = 0; i < n; i++) {
        const t = i / sr; let f, a;
        if (t < D) { const tau = Math.max(1e-3, D - t); f = Math.min(fmax, f1 * Math.pow(tau / D, -3 / 8)); a = Math.pow(f / fmax, 2 / 3); fEnd = f; }
        else { f = fEnd * 1.05; a = Math.exp(-(t - D) * 28); }
        ph += 2 * Math.PI * f / sr;
        const env = Math.min(1, t * 20);
        d[i] = Math.sin(ph) * a * env * 0.8;
      }
      const s = actx.createBufferSource(); s.buffer = buf;
      const g = actx.createGain(); g.gain.value = 0.9; s.connect(g).connect(actx.destination); s.start();
      reset(); st.run = true; st.speed = DUR / D;          // la visualizzazione segue il suono
    } catch (e) { tag.textContent = 'audio non disponibile'; }
  });

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.fillStyle = '#03040a'; ctx.fillRect(0, 0, w, h);
    if (!stars.length) stars = Array.from({ length: 150 }, () => [Math.random(), Math.random(), Math.random()]);
    for (const s of stars) { ctx.fillStyle = `rgba(255,255,255,${0.12 + s[2] * 0.45})`; ctx.fillRect(s[0] * w, s[1] * h * 0.66, 1.2, 1.2); }
    const cx = w / 2, cy = h * 0.34, top = Math.min(w, h * 0.66);
    if (!st) reset();
    let f = F0, a = 1, amp = 0;
    if (st.run && !st.merged) {
      st.t += dt * (st.speed || 1);
      f = fvis(st.t);
      st.phi += 2 * Math.PI * (f / 2) * dt * (st.speed || 1);
      if (f >= FCAP || st.t >= DUR) { st.merged = true; st.mt = 0; tag.textContent = 'FUSIONE'; }
    } else if (!st.run) { st.phi += 2 * Math.PI * (F0 / 2) * dt; }
    if (st.merged) st.mt += dt;
    f = st.merged ? FCAP : (st.run ? fvis(st.t) : F0);
    a = Math.pow(F0 / f, 2 / 3);                       // separazione ∝ f^(-2/3)
    amp = st.merged ? Math.exp(-st.mt * 3.5) : Math.pow(f / FCAP, 2 / 3);

    // onde: spirale a due bracci (pattern di quadrupolo)
    const R = top * 0.46, sep = top * 0.21 * a;
    if (!st.merged || st.mt < 1.2) {
      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        for (let r = sep * 0.6; r < R * 1.6; r += 3) {
          const ang = st.phi - r / (top * 0.16) + arm * Math.PI;
          const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 0.62;
          r === sep * 0.6 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(143,220,255,${0.12 + 0.5 * amp})`; ctx.lineWidth = 1 + 3 * amp; ctx.stroke();
      }
    }
    // anelli che si propagano
    if (st.run && !st.merged && Math.sin(2 * st.phi) > 0.98 && V.time - st.lastCrest > 0.08) { ripples.push({ r: sep, a: 0.2 + 0.6 * amp }); st.lastCrest = V.time; }
    if (st.merged && st.mt < dt * 1.5) for (let k = 0; k < 3; k++) ripples.push({ r: 4 + k * 14, a: 1 });
    ripples.forEach((p) => { p.r += dt * top * 0.45; p.a *= Math.pow(0.35, dt); });
    ripples = ripples.filter((p) => p.a > 0.02 && p.r < top);
    for (const p of ripples) { ctx.strokeStyle = `rgba(255,196,107,${p.a * 0.5})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy, p.r, p.r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); }

    // buchi neri
    const bh = (x, y, r) => {
      const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.4);
      g.addColorStop(0, 'rgba(255,196,107,.55)'); g.addColorStop(0.4, 'rgba(143,220,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, Math.PI * 2); ctx.stroke();
    };
    const r1 = top * 0.045, r2 = top * 0.04;
    if (!st.merged) {
      const q1 = 29 / 65, q2 = 36 / 65;            // distanze dal baricentro
      bh(cx + Math.cos(st.phi) * sep * q1, cy + Math.sin(st.phi) * sep * q1 * 0.62, r1);
      bh(cx - Math.cos(st.phi) * sep * q2, cy - Math.sin(st.phi) * sep * q2 * 0.62, r2);
    } else {
      const wob = Math.exp(-st.mt * 4) * Math.sin(st.mt * 40) * 0.12;
      bh(cx, cy, top * 0.058 * (1 + wob));
      if (st.mt < 0.4) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - st.mt / 0.4)})`; ctx.fillRect(0, 0, w, h * 0.66); }
      if (st.mt > 1.2) tag.textContent = `nuovo buco nero · ~${Math.round(M * 62 / 65)} M☉ · ${V.fmt(M * 3 / 65, 1)} M☉ diventati onde`;
    }

    // forma d'onda
    const hv = st.merged ? amp * Math.sin(st.mt * 2 * Math.PI * FCAP * 1.1) : amp * Math.cos(2 * st.phi);
    if (st.run) wave.push(hv); if (wave.length > 260) wave.shift();
    const wy = h * 0.83, wh = h * 0.12;
    ctx.strokeStyle = 'rgba(170,200,255,.15)'; ctx.beginPath(); ctx.moveTo(14, wy); ctx.lineTo(w - 14, wy); ctx.stroke();
    ctx.fillStyle = 'rgba(147,160,180,.8)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillText('DEFORMAZIONE h(t) · come la "sente" LIGO', 14, h * 0.68);
    ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2; ctx.beginPath();
    wave.forEach((v, i) => { const x = w - 14 - (wave.length - 1 - i) * ((w - 28) / 260); const y = wy - v * wh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
    if (st.run && !st.merged) tag.textContent = `f ≈ ${Math.round(35 * (65 / M) * f / F0)} Hz · separazione ${V.fmt(a * 100, 0)}%`;
  }
  V.register({ el: cv, init() { mO.textContent = M + ' M☉'; reset(); }, update: (dt) => draw(dt) });
})();
