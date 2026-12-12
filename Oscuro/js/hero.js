/* 0 · L'abisso: un buco nero enorme calcolato dal vivo. Più resti, più ti avvicini.
   I contatori misurano il tempo terrestre con il rallentamento del pianeta di Miller (1 h = 7 anni). */
(function () {
  const sec = V.$('#hero'), cv = V.$('#bhCanvas'), veil = V.$('.hero-veil'), copy = V.$('.hero-copy'), say = V.$('#heroSay');
  const cue = V.$('#cue'), hE = V.$('#hudEarth'), hY = V.$('#hudYou'), dot = V.$('#tickDot');
  const TOUCH = V.isTouch, SLOW = 7 * 365.25 * 24;          // fattore di rallentamento: 61 362
  let baseFov = 1.5, gl, U = {}, scale = TOUCH ? 0.45 : 0.7, t = 0, slowAcc = 0, slowN = 0, t0 = 0, started = false, sayIdx = -1, prog = 0;
  function initGL() {
    gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, window.BH_FRAG.replace('__STEPS__', TOUCH ? '100' : '160'))); gl.linkProgram(p); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uView', 'uRes', 'uT', 'uCam', 'uFwd', 'uRight', 'uUp', 'uFov', 'uShift', 'uDoppler', 'uHL', 'uStepK', 'uRed', 'uDark'].forEach((n) => (U[n] = gl.getUniformLocation(p, n)));
    gl.uniform1f(U.uDoppler, 1); gl.uniform1f(U.uHL, 0); gl.uniform1f(U.uShift, 0); gl.uniform1f(U.uStepK, TOUCH ? 0.07 : 0.05);
    size();
  }
  function size() {
    if (!gl) return;
    const w = innerWidth, h = innerHeight;
    cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale));
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uView, cv.width, cv.height); gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uFov, w < h ? 1.55 : 1.25); baseFov = w < h ? 1.55 : 1.25;
  }
  // poche frasi, solo con lo scroll: [inizio, fine, testo]
  const SAY = [
    [0.12, 0.34, 'Ogni tic è un giorno sulla Terra.'],
    [0.40, 0.62, 'Da qui, nemmeno la luce torna indietro.'],
    [0.70, 0.86, 'L’orizzonte.'],
    [0.93, 1.01, 'Sei dentro.'],
  ];
  function speak(txt) {
    say.innerHTML = '';
    txt.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span'); w.className = 'w';
      [...word].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch; s.style.transitionDelay = (wi * 5 + i) * 0.03 + 's'; w.appendChild(s); requestAnimationFrame(() => requestAnimationFrame(() => (s.style.opacity = 1))); });
      say.appendChild(w); if (wi < arr.length - 1) say.appendChild(document.createTextNode(' '));
    });
  }
  const fmtEarth = (s) => {
    const d = s / 86400;
    if (d < 365.25) return d.toFixed(d < 10 ? 1 : 0).replace('.', ',') + ' giorni';
    const y = Math.floor(d / 365.25), rd = Math.floor(d - y * 365.25);
    return `${y} ${y === 1 ? 'anno' : 'anni'} e ${rd} giorni`;
  };
  V.heroEarth = () => (started ? (performance.now() - t0) / 1000 * SLOW : 0);
  V.fmtEarth = fmtEarth;

  // raggio angolare dell'ombra visto dalla camera: stessa integrazione dello shader, ricerca binaria
  const shadowCache = new Map();
  function hits(r, a) {
    let px = 0, pz = r, vx = Math.sin(a), vz = -Math.cos(a);
    const h2 = (r * Math.sin(a)) ** 2, K = TOUCH ? 0.07 : 0.05;
    for (let i = 0; i < 500; i++) {
      const r2 = px * px + pz * pz; if (r2 < 1) return true;
      const rr = Math.sqrt(r2), dt = Math.min(2.5, Math.max(0.015, K * rr)), k = -1.5 * h2 / (r2 * r2 * rr) * dt;
      vx += px * k; vz += pz * k; px += vx * dt; pz += vz * dt;
      if (r2 > 2500 && px * vx + pz * vz > 0) return false;
    }
    return false;
  }
  function shadowAngle(r) {
    const key = Math.round(r * 40); if (shadowCache.has(key)) return shadowCache.get(key);
    let lo = 0, hi = Math.PI * 0.98;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (hits(r, m)) lo = m; else hi = m; }
    shadowCache.set(key, lo); return lo;
  }
  function update(dt) {
    if (!gl) return;
    t += dt;
    slowAcc += dt; slowN++;
    if (slowN >= 40) { const avg = slowAcc / slowN; slowAcc = 0; slowN = 0; if (avg > 1 / 40 && scale > 0.28) { scale *= 0.85; size(); } else if (avg < 1 / 57 && scale < (TOUCH ? 0.6 : 0.95)) { scale *= 1.06; size(); } }
    const r = sec.getBoundingClientRect(); prog = V.clamp(-r.top / (r.height - innerHeight), 0, 1);
    // ti avvicini col tempo che passi qui e con lo scroll
    const tt = started ? (performance.now() - t0) / 1000 : 0;
    // caduta guidata dallo scroll: da 13 rₛ fin dentro l'orizzonte (r = 1 a circa l'88%)
    const dist = 13 * Math.pow(0.55 / 13, Math.pow(prog, 1.25)) - 0.6 * (1 - Math.exp(-tt / 120)) * (1 - prog);
    const inc = (4.2 + 2 * Math.sin(t * 0.03)) * Math.PI / 180 + V.tilt.y * 0.08;
    const az = 0.4 + t * 0.006 + V.tilt.x * 0.12;
    const px = Math.cos(inc) * Math.sin(az) * dist, py = Math.sin(inc) * dist, pz = Math.cos(inc) * Math.cos(az) * dist;
    const l = Math.hypot(px, py, pz); let fx = -px / l, fy = -py / l, fz = -pz / l;
    // sguardo libero con giroscopio o mouse
    const look = TOUCH ? 0.35 : 0.12;
    fx += Math.cos(az) * V.tilt.x * look; fz -= Math.sin(az) * V.tilt.x * look; fy -= V.tilt.y * look * 0.6;
    const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; let rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
    let ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
    // vicino al buco nero lo sguardo sale verso il bordo dell'ombra, dove la luce si piega
    const off = dist > 1.02 ? Math.max(0, shadowAngle(dist) - (TOUCH ? 0.5 : 0.42)) : Math.PI * 0.75;
    if (off > 0) {
      const c = Math.cos(off), sn = Math.sin(off);
      fx = fx * c + ux * sn; fy = fy * c + uy * sn; fz = fz * c + uz * sn;
      rx = -fz; rz = fx; rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
      ux = -rz * fy; uy = rz * fx - rx * fz; uz = rx * fy;
    }
    gl.uniform3f(U.uCam, px, py, pz); gl.uniform3f(U.uFwd, fx, fy, fz); gl.uniform3f(U.uRight, rx, 0, rz); gl.uniform3f(U.uUp, ux, uy, uz);
    gl.uniform1f(U.uT, t + 10);
    gl.uniform1f(U.uFov, baseFov * (1 - 0.35 * V.smooth(0.35, 0.85, prog)));
    const inside = V.smooth(1.25, 0.98, dist);
    gl.uniform1f(U.uRed, 0.42 + 0.35 * V.smooth(0.3, 0.85, prog)); gl.uniform1f(U.uDark, 0.18 + 0.82 * inside);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // contatori
    if (started) {
      hY.textContent = tt < 60 ? tt.toFixed(1).replace('.', ',') + ' s' : `${Math.floor(tt / 60)} min ${Math.floor(tt % 60)} s`;
      hE.textContent = fmtEarth(tt * SLOW);
      if (!V.audio.on) { const n = Math.floor(tt / V.audio.TICK); if (n !== update.n) { update.n = n; pulse(); } }
    }
    let idx = -1; SAY.forEach((q, i) => { if (prog >= q[0] && prog < q[1]) idx = i; });
    if (idx !== sayIdx) { sayIdx = idx; if (idx >= 0) speak(SAY[idx][2]); else say.innerHTML = ''; }
    if (idx >= 0) { const q = SAY[idx], k = (prog - q[0]) / (q[1] - q[0]); say.style.opacity = Math.min(1, k * 6, (1 - k) * 6).toFixed(3); }
    cue.style.opacity = (1 - V.smooth(0.01, 0.06, prog)).toFixed(3);
    copy.style.opacity = (1 - V.smooth(0.02, 0.1, prog)).toFixed(3);
    veil.style.background = `radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,${(0.85 - 0.35 * V.smooth(0.2, 0.8, prog)).toFixed(3)}) 100%)`;
  }
  function pulse() { dot.classList.add('on'); setTimeout(() => dot.classList.remove('on'), 90); }
  V.audio.onTick(pulse);
  V.hero = { start() { if (!started) { started = true; t0 = performance.now(); } } };
  V.register({ el: sec, init: initGL, update, resize: size });
})();
