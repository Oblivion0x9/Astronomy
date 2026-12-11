/* Ingresso: caduta automatica nel buco nero (stesso ray tracer di ORIZZONTE), equazioni giganti, audio cupo */
(function () {
  const intro = V.$('#intro'), cv = V.$('#bhCanvas'), red = V.$('.intro-red');
  const eqBox = V.$('#introEqs'), say = V.$('#introSay'), hud = V.$('#introHud');
  const ihR = V.$('#ihR'), ihT = V.$('#ihT'), ihO = V.$('#ihO');
  const gate = V.$('#gate'), skip = V.$('#skipBtn'), stopB = V.$('#stopBtn'), mute = V.$('#muteBtn');
  const endBox = V.$('#cursorEnd'), endTxt = V.$('#endTxt');
  const TOUCH = V.isTouch;
  const T_CROSS = 42, T_END = 49;

  /* ---------------- WebGL ---------------- */
  let gl, prog, U = {}, scale = TOUCH ? 0.45 : 0.7, running = false, t = 0, last = 0, tOut = 0, raf = 0, slowAcc = 0, slowN = 0;
  function initGL() {
    gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    const vs = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
    const fs = window.BH_FRAG.replace('__STEPS__', TOUCH ? '96' : '150');
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uView', 'uRes', 'uT', 'uCam', 'uFwd', 'uRight', 'uUp', 'uFov', 'uShift', 'uDoppler', 'uHL', 'uStepK', 'uRed', 'uDark'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    gl.uniform1f(U.uDoppler, 1); gl.uniform1f(U.uHL, 0); gl.uniform1f(U.uShift, 0); gl.uniform1f(U.uStepK, TOUCH ? 0.07 : 0.05);
    size(); return true;
  }
  function size() {
    if (!gl) return;
    const w = innerWidth, h = innerHeight;
    cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale));
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.uView, cv.width, cv.height); gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uFov, w < h ? 2.3 : 1.65);
  }
  addEventListener('resize', size);

  const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * V.clamp(x, 0, 1));
  function camera(t) {
    let dist;
    if (t < 38) dist = Math.exp(Math.log(60) + (Math.log(2.1) - Math.log(60)) * ease(t / 38));
    else dist = 2.1 + (0.55 - 2.1) * ease((t - 38) / 7);
    const inc = (3 + 11 * ease(t / 34) + 10 * ease((t - 34) / 10)) * Math.PI / 180;
    const az = 0.5 + t * 0.022 + V.tilt.x * 0.1;
    return { dist, inc: inc + V.tilt.y * 0.05, az };
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    t += dt;
    // qualità adattiva
    slowAcc += dt; slowN++;
    if (slowN >= 40) { const avg = slowAcc / slowN; slowAcc = 0; slowN = 0; if (avg > 1 / 40 && scale > 0.28) { scale *= 0.85; size(); } else if (avg < 1 / 57 && scale < (TOUCH ? 0.6 : 0.95)) { scale *= 1.06; size(); } }
    const c = camera(t);
    const px = Math.cos(c.inc) * Math.sin(c.az) * c.dist, py = Math.sin(c.inc) * c.dist, pz = Math.cos(c.inc) * Math.cos(c.az) * c.dist;
    const l = Math.hypot(px, py, pz), fx = -px / l, fy = -py / l, fz = -pz / l;
    let rx = fy * 0 - fz * 1, ry = fz * 0 - fx * 0, rz = fx * 1 - fy * 0; const rl = Math.hypot(rx, ry, rz); rx /= rl; ry /= rl; rz /= rl;
    const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    gl.uniform3f(U.uCam, px, py, pz); gl.uniform3f(U.uFwd, fx, fy, fz); gl.uniform3f(U.uRight, rx, ry, rz); gl.uniform3f(U.uUp, ux, uy, uz);
    gl.uniform1f(U.uT, t + 3);
    const rd = V.smooth(28, T_CROSS, t) * 0.85, dk = V.smooth(T_CROSS - 0.6, T_CROSS + 2.2, t);
    gl.uniform1f(U.uRed, rd); gl.uniform1f(U.uDark, dk);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.style.opacity = Math.min(1, t / 4).toFixed(3);
    red.style.opacity = (rd * 0.9).toFixed(3);
    // HUD: distanza, tempo proprio, tempo di un osservatore lontano
    const r = c.dist, f = r > 1 ? Math.sqrt(1 - 1 / r) : 0;
    tOut = f > 0 && isFinite(tOut) ? tOut + dt / f : Infinity;
    ihR.textContent = (r > 1 ? r.toFixed(2) : r.toFixed(3)) + ' rₛ';
    ihT.textContent = t.toFixed(1) + ' s';
    ihO.textContent = isFinite(tOut) ? (tOut < 1000 ? tOut.toFixed(1) + ' s' : '≫') : '∞';
    ihR.classList.toggle('warn', r < 1.5); ihO.classList.toggle('warn', !isFinite(tOut) || tOut > 200);
    timeline(t);
    audioUpdate(t, r);
    if (t >= T_END) return finish();
    raf = requestAnimationFrame(frame);
  }

  /* ---------------- equazioni giganti e frasi ---------------- */
  const EQS = [
    [5, String.raw`R_{\mu\nu}-\tfrac{1}{2}R\,g_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}`],
    [11, String.raw`ds^2=-\left(1-\frac{r_sr}{\Sigma}\right)c^2dt^2+\frac{\Sigma}{\Delta}dr^2+\Sigma\,d\theta^2+\left(r^2+a^2+\frac{r_s r a^2}{\Sigma}\sin^2\theta\right)\sin^2\theta\,d\phi^2-\frac{2r_s r a\sin^2\theta}{\Sigma}c\,dt\,d\phi`],
    [17, String.raw`\frac{d^2x^\mu}{d\tau^2}+\Gamma^\mu_{\alpha\beta}\frac{dx^\alpha}{d\tau}\frac{dx^\beta}{d\tau}=0`],
    [23, String.raw`T_H=\frac{\hbar c^3}{8\pi G M k_B}\qquad S_{BH}=\frac{k_B c^3 A}{4G\hbar}`],
    [29, String.raw`\frac{d\theta}{d\tau}=-\frac{1}{3}\theta^2-\sigma_{\mu\nu}\sigma^{\mu\nu}+\omega_{\mu\nu}\omega^{\mu\nu}-R_{\mu\nu}u^\mu u^\nu`],
    [35, String.raw`R_{\mu\nu\rho\sigma}R^{\mu\nu\rho\sigma}=\frac{12\,r_s^2}{r^6}\;\xrightarrow{\;r\to 0\;}\;\infty`],
  ];
  const SAY = [
    [2.5, 'Respira.'], [7.5, 'Questo è un buco nero.'], [13.5, 'Più ti avvicini, più il tuo tempo rallenta.'],
    [19.5, 'Anche la luce, qui, sta cadendo.'], [25.5, 'Nessuno è mai tornato indietro.'], [31.5, 'Sei ancora in tempo per fermarti.'],
    [37.5, 'L’orizzonte.'],
  ];
  let eqEls = [], sayIdx = -1, stopped = false;
  function buildEqs() {
    eqBox.innerHTML = '';
    eqEls = EQS.map(([t0, tex], i) => {
      const d = document.createElement('div'); d.className = 'ie';
      if (window.katex) katex.render(tex, d, { displayMode: false, throwOnError: false }); else d.textContent = tex;
      eqBox.appendChild(d);
      return { d, t0, i, w: 0 };
    });
    requestAnimationFrame(() => eqEls.forEach((e) => {
      const w = e.d.getBoundingClientRect().width || 400;
      const target = innerWidth * (innerWidth < innerHeight ? 1.7 : 1.15);
      e.fs = V.clamp(target / w * 16, 18, 160);
      e.d.style.fontSize = e.fs + 'px';
      e.y = (e.i % 2 ? -1 : 1) * (0.12 + 0.1 * (e.i % 3)) * innerHeight;
    }));
  }
  function timeline(t) {
    for (const e of eqEls) {
      const k = (t - e.t0) / 9;           // ogni equazione vive ~9 s
      if (k < 0 || k > 1) { e.d.style.opacity = 0; continue; }
      const o = Math.sin(Math.PI * k) * 0.32;
      const sc = 0.92 + k * 0.25, x = (0.5 - k) * innerWidth * 0.35 * (e.i % 2 ? -1 : 1);
      e.d.style.opacity = o.toFixed(3);
      e.d.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${(e.y || 0).toFixed(1)}px) scale(${sc.toFixed(3)})`;
      e.d.style.filter = `blur(${((1 - Math.sin(Math.PI * k)) * 6).toFixed(1)}px)`;
    }
    let idx = -1; for (let i = 0; i < SAY.length; i++) if (t >= SAY[i][0]) idx = i;
    if (idx !== sayIdx) { sayIdx = idx; if (idx >= 0) speak(SAY[idx][1]); if (SAY[idx] && SAY[idx][1].startsWith('Sei ancora')) { stopB.hidden = stopped; } else stopB.hidden = true; }
    const cur = SAY[idx]; if (cur && t - cur[0] > 4.6) say.style.opacity = Math.max(0, 1 - (t - cur[0] - 4.6) / 0.8); else say.style.opacity = 1;
    hud.hidden = t < 6;
  }
  function speak(txt) {
    say.innerHTML = '';
    [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; say.appendChild(s); s.style.transition = `opacity .9s ease ${i * 0.035}s`; requestAnimationFrame(() => (s.style.opacity = 1)); });
  }
  stopB.addEventListener('click', () => { stopped = true; stopB.hidden = true; speak('Troppo tardi.'); heart(true); });

  /* ---------------- audio cupo (WebAudio, generato dal vivo) ---------------- */
  let A = null, muted = false;
  function startAudio() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 140; lp.Q.value = 5; lp.connect(master);
      const dg = ac.createGain(); dg.gain.value = 0.32; dg.connect(lp);
      const oscs = [36.7, 36.95, 55.0].map((f, i) => { const o = ac.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; o.connect(dg); o.start(); return o; });
      const lfo = ac.createOscillator(); lfo.frequency.value = 0.07; const lg = ac.createGain(); lg.gain.value = 40; lfo.connect(lg).connect(lp.frequency); lfo.start();
      const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 0.8;
      const ng = ac.createGain(); ng.gain.value = 0.05; ns.connect(bp).connect(ng).connect(master); ns.start();
      const hg = ac.createGain(); hg.gain.value = 0.9; hg.connect(master);
      A = { ac, master, lp, oscs, bp, ng, hg, nextBeat: ac.currentTime + 1.5, beatGap: 1.25, phase: 'in' };
      master.gain.linearRampToValueAtTime(0.85, ac.currentTime + 5);
      mute.hidden = false;
    } catch (e) { A = null; }
  }
  function thump(when, amp) {
    const ac = A.ac, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(70, when); o.frequency.exponentialRampToValueAtTime(38, when + 0.18);
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(amp, when + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.35);
    o.connect(g).connect(A.hg); o.start(when); o.stop(when + 0.4);
  }
  function heart(strong) {
    if (!A) return;
    const n = A.ac.currentTime + 0.05; thump(n, strong ? 1 : 0.7); thump(n + 0.22, strong ? 0.7 : 0.45);
  }
  function audioUpdate(t, r) {
    if (!A || A.phase === 'end') return;
    const ac = A.ac, now = ac.currentTime;
    const k = V.smooth(4, T_CROSS, t);                       // vicinanza
    A.beatGap = 1.3 - 0.62 * k;
    while (A.nextBeat < now + 0.1 && t < T_CROSS - 0.3) { thump(A.nextBeat, 0.55 + 0.35 * k); thump(A.nextBeat + 0.22, 0.35 + 0.25 * k); A.nextBeat += A.beatGap; }
    A.oscs[0].frequency.setTargetAtTime(36.7 * (1 - 0.25 * k), now, 0.5);
    A.oscs[1].frequency.setTargetAtTime(36.95 * (1 - 0.27 * k), now, 0.5);
    A.bp.frequency.setTargetAtTime(300 + 2600 * k * k, now, 0.4);
    A.ng.gain.setTargetAtTime(0.04 + 0.12 * k * k, now, 0.4);
    if (t >= T_CROSS - 0.2 && A.phase === 'in') { A.phase = 'silence'; A.master.gain.cancelScheduledValues(now); A.master.gain.setTargetAtTime(0, now, 0.08); }
  }
  function ambient() {      // dopo la caduta: un fondo lontano e quieto
    if (!A) return;
    A.phase = 'end';
    const now = A.ac.currentTime;
    A.oscs[0].frequency.setTargetAtTime(32.7, now, 1); A.oscs[1].frequency.setTargetAtTime(32.9, now, 1);
    A.ng.gain.setTargetAtTime(0.02, now, 1); A.bp.frequency.setTargetAtTime(220, now, 1);
    A.master.gain.cancelScheduledValues(now); A.master.gain.setTargetAtTime(muted ? 0 : 0.22, now + 1.5, 2);
  }
  mute.addEventListener('click', () => {
    if (!A) return; muted = !muted; mute.classList.toggle('off', muted);
    const target = muted ? 0 : (A.phase === 'end' ? 0.22 : A.phase === 'silence' ? 0 : 0.85);
    A.master.gain.cancelScheduledValues(A.ac.currentTime); A.master.gain.setTargetAtTime(target, A.ac.currentTime, 0.2);
  });

  /* ---------------- flusso ---------------- */
  let onDone = () => {};
  function begin(withAudio) {
    if (withAudio && !A) startAudio();
    else if (A) { A.phase = 'in'; A.nextBeat = A.ac.currentTime + 1.2; A.master.gain.cancelScheduledValues(A.ac.currentTime); A.master.gain.setTargetAtTime(muted ? 0 : 0.85, A.ac.currentTime, 1.5); }
    gate.classList.add('off');
    if (!gl && !initGL()) { finish(); return; }
    buildEqs(); t = 0; tOut = 0; stopped = false; sayIdx = -1; running = true; last = performance.now();
    skip.hidden = false; endBox.style.opacity = 0;
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    running = false; cancelAnimationFrame(raf); skip.hidden = true; stopB.hidden = true; hud.hidden = true; say.innerHTML = '';
    eqEls.forEach((e) => (e.d.style.opacity = 0));
    cv.style.opacity = 0; red.style.opacity = 0;
    endBox.style.transition = 'opacity .6s'; endBox.style.opacity = 1; endTxt.textContent = '';
    const msg = 'sei dentro.'; let i = 0;
    const typer = setInterval(() => { endTxt.textContent = msg.slice(0, ++i); if (i >= msg.length) clearInterval(typer); }, 120);
    setTimeout(() => { ambient(); intro.classList.add('gone'); onDone(); }, 2600);
  }
  skip.addEventListener('click', () => { if (A && A.phase === 'in') { A.phase = 'silence'; A.master.gain.setTargetAtTime(0, A.ac.currentTime, 0.1); } finish(); });
  V.$('#enterBtn').addEventListener('click', () => begin(true));
  V.$('#enterSilent').addEventListener('click', () => begin(false));

  V.intro = {
    onDone(fn) { onDone = fn; },
    again() { intro.classList.remove('gone'); begin(!!A); },
  };
})();
