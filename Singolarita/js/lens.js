/* 05 · Lente gravitazionale col dito (lente puntiforme: β = θ − θE² θ/|θ|²) */
(function () {
  const cv = V.$('#lensCanvas'), tag = V.$('#lensTag'), mS = V.$('#lensM'), mO = V.$('#lensMOut'), ringC = V.$('#lensRing');
  let gl, U = {}, lens = { x: 0.12, y: -0.08 }, target = { x: 0.12, y: -0.08 }, dirty = true, drag = false, auto = true;
  const FS = `
    precision highp float;
    uniform vec2 uView, uLens; uniform float uE, uRing, uT;
    float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 galaxy(vec2 p, vec2 c, float r, float ang, vec3 col, float arms){
      vec2 d = p - c; float ca = cos(ang), sa = sin(ang); d = vec2(ca*d.x - sa*d.y, sa*d.x + ca*d.y); d.y *= 2.2;
      float rr = length(d) / r; float th = atan(d.y, d.x);
      float spiral = arms > 0. ? 0.55 + 0.45*cos(2.*th - 6.*log(rr+.05)) : 1.;
      return col * exp(-rr*rr*2.5) * (0.35 + 0.9*spiral) + vec3(1.,.9,.75)*exp(-rr*rr*40.)*1.2;
    }
    vec3 sky(vec2 p){
      vec3 c = vec3(0.004,0.003,0.006);
      vec2 g = floor(p*42.); float h = h21(g);
      if (h > .965) { vec2 f = fract(p*42.) - .5; c += vec3(.9,.85,.8) * smoothstep(.12,0.,length(f)) * (h-.965)*28.; }
      vec2 g2 = floor(p*9.); float h2 = h21(g2+7.);
      if (h2 > .78) { vec2 f = fract(p*9.)-.5; float ang = h21(g2+3.)*6.28; vec2 d = vec2(cos(ang)*f.x - sin(ang)*f.y, sin(ang)*f.x + cos(ang)*f.y); d.y *= 2.5;
        c += mix(vec3(.9,.6,.35), vec3(.5,.7,1.), h21(g2+1.)) * exp(-dot(d,d)*60.) * .5; }
      c += galaxy(p, vec2(0.0, 0.0), .16, .5, vec3(.55,.7,1.), 1.);
      c += galaxy(p, vec2(-.42, .3), .09, 2.1, vec3(1.,.7,.45), 0.);
      c += galaxy(p, vec2(.38, -.36), .11, -.7, vec3(.8,.75,1.), 1.);
      c += galaxy(p, vec2(.33, .42), .06, 1.2, vec3(1.,.85,.6), 0.);
      return c;
    }
    void main(){
      vec2 uv = (gl_FragCoord.xy - .5*uView) / min(uView.x, uView.y);
      vec2 th = uv - uLens; float r2 = max(dot(th,th), 1e-6);
      vec2 beta = th - uE*uE*th/r2;
      vec3 col = sky(beta + uLens);
      float r = sqrt(r2);
      float hole = smoothstep(uE*.12, uE*.1, r);
      col = mix(col, vec3(0.), hole);
      col += vec3(1.,.55,.2) * exp(-pow((r-uE*.12)/(uE*.02+.002),2.)) * .5;
      if (uRing > .5) col += vec3(1.,.48,.18) * .45 * smoothstep(.004,0.,abs(r-uE)) * (0.6+0.4*sin(atan(th.y,th.x)*40.+uT*2.));
      col = col/(1.+col*.6);
      gl_FragColor = vec4(pow(col, vec3(.9)), 1.);
    }`;
  function init() {
    gl = cv.getContext('webgl', { antialias: false });
    if (!gl) { tag.textContent = 'WebGL non disponibile'; return; }
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['uView', 'uLens', 'uE', 'uRing', 'uT'].forEach((n) => (U[n] = gl.getUniformLocation(p, n)));
    resize(); ui();
    const toU = (e) => { const r = cv.getBoundingClientRect(), m = Math.min(r.width, r.height); return { x: (e.clientX - r.left - r.width / 2) / m, y: -(e.clientY - r.top - r.height / 2) / m }; };
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = true; auto = false; target = toU(e); });
    cv.addEventListener('pointermove', (e) => { if (drag) target = toU(e); });
    const up = () => { drag = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  function resize() { if (!gl) return; const d = Math.min(devicePixelRatio || 1, V.isTouch ? 1.5 : 1.75); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); gl.viewport(0, 0, cv.width, cv.height); dirty = true; }
  function ui() { const m = +mS.value; mO.textContent = `θE = ${V.fmt(m, 2)} (unità dello schermo)`; dirty = true; }
  mS.addEventListener('input', ui); ringC.addEventListener('change', () => (dirty = true));
  function update(dt, t) {
    if (!gl) return;
    if (auto) { target.x = 0.22 * Math.cos(t * 0.25); target.y = 0.16 * Math.sin(t * 0.33); }
    lens.x += (target.x - lens.x) * Math.min(1, dt * 10); lens.y += (target.y - lens.y) * Math.min(1, dt * 10);
    gl.uniform2f(U.uView, cv.width, cv.height); gl.uniform2f(U.uLens, lens.x, lens.y); gl.uniform1f(U.uE, +mS.value);
    gl.uniform1f(U.uRing, ringC.checked ? 1 : 0); gl.uniform1f(U.uT, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const d = Math.hypot(lens.x, lens.y);
    tag.textContent = d < +mS.value * 0.35 ? '◎ allineamento: anello di Einstein!' : auto ? 'trascina il buco nero' : 'archi gravitazionali';
  }
  V.register({ el: cv, init, update, resize });
})();
