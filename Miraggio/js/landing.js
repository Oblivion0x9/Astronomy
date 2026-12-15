/* 0 · Landing: buco nero con lente gravitazionale che segue il mouse; scorrendo ci cadi dentro fino al nero */
(function () {
  const sec = V.$('#hero'), cv = V.$('#wormCanvas'), copy = V.$('#heroCopy'), say = V.$('#heroSay'), cue = V.$('#cue');
  const TOUCH = V.isTouch;
  let gl, U = {}, scale = TOUCH ? 0.5 : 0.75, t = 0, slowAcc = 0, slowN = 0, prog = 0, sayIdx = -1;
  let mx = 0, my = 0, tmx = 0, tmy = 0;                      // mouse/tilt smussati
  const SAY = [];                                 // niente frasi: landing pulita e immersiva
  function initGL() {
    gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, window.BH_FRAG.replace('__STEPS__', TOUCH ? '110' : '170'))); gl.linkProgram(p); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['uView', 'uRes', 'uT', 'uCam', 'uFwd', 'uRight', 'uUp', 'uFov', 'uStepK', 'uDark', 'uSky', 'uRing'].forEach((n) => (U[n] = gl.getUniformLocation(p, n)));
    gl.uniform1f(U.uStepK, TOUCH ? 0.06 : 0.045);
    size(); return true;
  }
  function size() { if (!gl) return; const w = innerWidth, h = innerHeight; cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uView, cv.width, cv.height); gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uFov, w < h ? 2.0 : 1.5); }
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => { tmx = (e.clientX / innerWidth - 0.5) * 2; tmy = (e.clientY / innerHeight - 0.5) * 2; });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tmx = V.clamp(e.gamma / 28, -1.2, 1.2); tmy = V.clamp((e.beta - 40) / 28, -1.2, 1.2); });

  function speak(txt) {
    say.innerHTML = '';
    txt.split(' ').forEach((w, wi, arr) => { const sp = document.createElement('span'); sp.textContent = w; sp.style.opacity = 0; sp.style.transition = `opacity .6s ease ${wi * 0.05}s`; say.appendChild(sp); requestAnimationFrame(() => requestAnimationFrame(() => (sp.style.opacity = 1))); if (wi < arr.length - 1) say.appendChild(document.createTextNode(' ')); });
  }
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  function update(dt) {
    if (!gl) return;
    t += dt; slowAcc += dt; slowN++;
    if (slowN >= 40) { const avg = slowAcc / slowN; slowAcc = 0; slowN = 0; if (avg > 1 / 40 && scale > 0.3) { scale *= 0.85; size(); } else if (avg < 1 / 57 && scale < (TOUCH ? 0.65 : 1)) { scale *= 1.06; size(); } }
    const r = sec.getBoundingClientRect(); prog = V.clamp(-r.top / (r.height - innerHeight), 0, 1);
    mx += (tmx - mx) * Math.min(1, dt * 4); my += (tmy - my) * Math.min(1, dt * 4);
    // distanza: lontano (buco piccolo) -> vicino all'orizzonte (buco enorme)
    const dist = Math.exp(Math.log(20) + (Math.log(1.25) - Math.log(20)) * V.smooth(0, 0.9, prog));
    // camera orbita col mouse + deriva lenta
    const az = 0.5 + t * 0.02 + mx * 0.6, inc = 0.18 + my * 0.45;
    const P = [Math.cos(inc) * Math.sin(az) * dist, Math.sin(inc) * dist, Math.cos(inc) * Math.cos(az) * dist];
    let f = norm([-P[0], -P[1], -P[2]]);
    let R = norm(cross(f, [0, 1, 0])), Up = cross(R, f);
    gl.uniform3f(U.uCam, P[0], P[1], P[2]); gl.uniform3fv(U.uFwd, f); gl.uniform3fv(U.uRight, R); gl.uniform3fv(U.uUp, Up);
    gl.uniform1f(U.uT, t + 8);
    gl.uniform1f(U.uSky, 0.95 + 0.5 * V.smooth(2, 20, t));
    gl.uniform1f(U.uRing, 0.4 + 0.6 * V.smooth(0.1, 0.6, prog));
    gl.uniform1f(U.uDark, V.smooth(0.8, 1.0, prog));            // cadendo dentro → tutto nero
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.style.opacity = Math.min(1, t / 2).toFixed(3);
    copy.style.opacity = (1 - V.smooth(0.02, 0.14, prog)).toFixed(3);
    cue.style.opacity = (1 - V.smooth(0.01, 0.06, prog)).toFixed(3);
    let idx = -1; SAY.forEach((q, i) => { if (prog >= q[0] && prog < q[1]) idx = i; });
    if (idx !== sayIdx) { sayIdx = idx; if (idx >= 0) speak(SAY[idx][2]); else say.innerHTML = ''; }
    if (idx >= 0) { const q = SAY[idx], k = (prog - q[0]) / (q[1] - q[0]); say.style.opacity = Math.min(1, k * 5, (1 - k) * 5).toFixed(3); }
  }
  V.register({ el: sec, init: initGL, update, resize: size });
})();
