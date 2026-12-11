/* 06 · Mandelbrot in WebGL: trascina, pizzica, doppio tocco, tuffo automatico */
(function () {
  const cv = V.$('#mbCanvas'), tag = V.$('#mbTag');
  let gl, prog, uRes, uC, uS, uIt, dirty = true, w = 1, h = 1;
  const view = { x: -0.6, y: 0, s: 3.2 };          // s = ampiezza del lato corto in unità complesse
  let dive = null, anim = null;

  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
  const FS = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 uRes, uC; uniform float uS; uniform int uIt;
    vec3 pal(float t){ return vec3(.5,.5,.5)+vec3(.5,.5,.5)*cos(6.28318*(vec3(1.,1.,1.)*t+vec3(.0,.1,.2))); }
    void main(){
      vec2 uv = (gl_FragCoord.xy - .5*uRes) / min(uRes.x, uRes.y);
      vec2 c = uC + uv * uS;
      vec2 z = vec2(0.); float n = 0.; float m = 0.;
      for (int i = 0; i < 1200; i++) {
        if (i >= uIt) break;
        z = vec2(z.x*z.x - z.y*z.y, 2.*z.x*z.y) + c;
        m = dot(z,z);
        if (m > 256.) break;
        n += 1.;
      }
      vec3 col = vec3(0.);
      if (n < float(uIt)) {
        float sn = n - log2(log2(m)) + 4.;
        float t = sqrt(sn) * .22;
        col = mix(vec3(.02,.04,.09), vec3(.56,.86,1.), .5+.5*cos(t*6.28318));
        col = mix(col, vec3(1.,.77,.42), smoothstep(.6,1.,.5+.5*cos(t*6.28318*.5+1.3)));
        col *= .35 + .65*smoothstep(0., 18., sn);
      }
      gl_FragColor = vec4(col, 1.);
    }`;

  function init() {
    gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
    if (!gl) { tag.textContent = 'WebGL non disponibile'; return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uRes = gl.getUniformLocation(prog, 'uRes'); uC = gl.getUniformLocation(prog, 'uC'); uS = gl.getUniformLocation(prog, 'uS'); uIt = gl.getUniformLocation(prog, 'uIt');
    bind(); resize();
  }
  function resize() {
    if (!gl) return;
    const dpr = Math.min(devicePixelRatio || 1, V.isTouch ? 1.25 : 1.5);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); gl.viewport(0, 0, cv.width, cv.height); dirty = true;
  }
  function render() {
    const zoom = 3.2 / view.s;
    const it = Math.min(1200, Math.round(120 + 70 * Math.log10(Math.max(1, zoom)) ** 1.6));
    gl.uniform2f(uRes, cv.width, cv.height); gl.uniform2f(uC, view.x, view.y); gl.uniform1f(uS, view.s); gl.uniform1i(uIt, it);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    tag.textContent = '×' + (zoom < 1000 ? V.fmt(zoom, zoom < 10 ? 1 : 0) : zoom.toExponential(1).replace('.', ',')) + (zoom > 1e5 ? ' · limite di precisione' : '');
  }
  const toC = (px, py) => { const m = Math.min(w, h); return [view.x + (px - w / 2) / m * view.s, view.y - (py - h / 2) / m * view.s]; };
  function zoomAt(px, py, f) {
    const [cx, cy] = toC(px, py);
    view.s = Math.max(2e-6, Math.min(4, view.s * f));
    const [nx, ny] = toC(px, py); view.x += cx - nx; view.y += cy - ny; dirty = true;
  }
  function bind() {
    const ptr = new Map(); let lastTap = 0, pinch = null;
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, V.local(e, cv)); dive = null; anim = null;
      const now = performance.now();
      if (ptr.size === 1 && now - lastTap < 300) { const p = V.local(e, cv); smoothZoom(p.x, p.y, 0.35); }
      lastTap = now;
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!ptr.has(e.pointerId)) return;
      const p = V.local(e, cv), o = ptr.get(e.pointerId);
      if (ptr.size === 1) { const m = Math.min(w, h); view.x -= (p.x - o.x) / m * view.s; view.y += (p.y - o.y) / m * view.s; dirty = true; }
      ptr.set(e.pointerId, p);
      if (ptr.size === 2 && pinch) {
        const [a, b] = [...ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.d / d); pinch.d = d;
      }
    });
    const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const p = V.local(e, cv); zoomAt(p.x, p.y, Math.exp(e.deltaY * 0.0015)); }, { passive: false });
    V.$$('#frattale .chip[data-mb]').forEach((c) => c.addEventListener('click', () => {
      const [x, y] = c.dataset.mb.split(',').map(Number); anim = { x0: view.x, y0: view.y, s0: view.s, x, y, s: 0.02, t: 0 }; dive = null;
    }));
    V.$('#mbReset').addEventListener('click', () => { anim = { x0: view.x, y0: view.y, s0: view.s, x: -0.6, y: 0, s: 3.2, t: 0 }; dive = null; });
    V.$('#mbDive').addEventListener('click', () => { if (view.s > 0.05) anim = { x0: view.x, y0: view.y, s0: view.s, x: -0.7436447860, y: 0.1318252536, s: 0.05, t: 0 }; dive = { t: 0 }; });
  }
  function smoothZoom(px, py, f) { const [x, y] = toC(px, py); anim = { x0: view.x, y0: view.y, s0: view.s, x, y, s: view.s * f, t: 0 }; }
  function update(dt) {
    if (!gl) return;
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 1.2); const k = anim.t < .5 ? 2 * anim.t * anim.t : 1 - Math.pow(-2 * anim.t + 2, 2) / 2;
      const ls = Math.log(anim.s0) + (Math.log(anim.s) - Math.log(anim.s0)) * k;
      view.s = Math.exp(ls); view.x = anim.x0 + (anim.x - anim.x0) * k; view.y = anim.y0 + (anim.y - anim.y0) * k; dirty = true;
      if (anim.t >= 1) anim = null;
    }
    if (dive && !anim) { view.s = Math.max(2e-6, view.s * Math.pow(0.55, dt)); dirty = true; if (view.s <= 2e-6) dive = null; }
    if (dirty) { render(); dirty = false; }
  }
  V.register({ el: cv, init, update, resize });
})();
