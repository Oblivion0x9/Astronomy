/* =========================================================
   HERO — buco nero WebGL generato in tempo reale, guidato dallo scroll
   (sostituisce la vecchia sequenza di frame video). Stesso ray tracer
   di Schwarzschild della sezione 3D: disco arancione, lente, anello
   fotonico. Scorrendo ci si cade dentro fino al nero.
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const HORIZON = 0.80;         // punto in cui si attraversa l'orizzonte
  const VIDEO_S = 55.33;        // durata di riferimento (per gli orologi dell'HUD)

  const canvas = OZ.$('#heroCanvas');
  const touch = OZ.isTouch;
  const STEPS = touch ? 96 : 150;
  let renderer, scene, cam, mat, quality, ready = false;
  let prog = 0, tt = 0, appear = 0;

  const frag = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uRes; uniform float uT;
    uniform vec3 uCam, uFwd, uRight, uUp;
    uniform float uFov, uShift, uDoppler, uStepK, uDark, uWarp;
    #define MAXSTEPS ${STEPS}

    float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
    float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash12(i), hash12(i+vec2(1,0)), f.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), f.x), f.y);
    }
    float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }

    vec3 stars(vec3 d, float scale, float thr){
      vec3 q = d*scale; vec3 id = floor(q); vec3 f = fract(q)-0.5;
      float hsh = hash13(id);
      if(hsh < thr) return vec3(0.0);
      vec3 off = vec3(hash13(id+1.3), hash13(id+7.1), hash13(id+3.7))-0.5;
      float dd = length(f - off*0.6);
      float b = smoothstep(0.12, 0.0, dd) * (hsh-thr)/(1.0-thr);
      vec3 tint = mix(vec3(1.0,0.8,0.6), vec3(0.7,0.85,1.0), hash13(id+5.0));
      return tint*b*3.0;
    }
    vec3 sky(vec3 d){
      vec3 col = stars(d, 90.0, 0.965) + stars(d, 220.0, 0.985)*0.6;
      vec3 n = normalize(vec3(0.35, 0.85, 0.4));
      float y = dot(d, n);
      float band = exp(-y*y*14.0);
      vec2 bp = vec2(d.x*4.0 + d.y*1.5, d.z*4.0) + vec2(y*6.0, -y*3.0);
      float neb = fbm(bp*1.6);
      float dust = smoothstep(0.45, 0.75, fbm(bp*3.0+4.0));
      col += band * mix(vec3(0.55,0.48,0.42), vec3(0.95,0.8,0.65), neb) * (0.10 + 0.32*neb) * (1.0 - 0.75*dust);
      return col;
    }

    vec3 heat(float t){
      t = clamp(t, 0.0, 2.2);
      vec3 c = mix(vec3(0.35,0.03,0.0), vec3(1.0,0.32,0.04), smoothstep(0.0,0.45,t));
      c = mix(c, vec3(1.0,0.72,0.35), smoothstep(0.45,0.9,t));
      c = mix(c, vec3(1.0,0.96,0.88), smoothstep(0.9,1.4,t));
      c = mix(c, vec3(0.75,0.85,1.0), smoothstep(1.4,2.2,t));
      return c;
    }

    vec4 disk(vec3 q, vec3 rd){
      float r = length(q.xz);
      if(r < 2.6 || r > 13.0) return vec4(0.0);
      float om = 1.4 / pow(r, 1.5);
      float a = -uT*om*2.2;
      float ca = cos(a), sa = sin(a);
      vec2 p = mat2(ca, -sa, sa, ca) * q.xz;
      float n = fbm(p*1.25) * 0.65 + fbm(vec2(r*3.2, 0.0) + p*0.35)*0.55;
      float streak = 0.55 + 0.45*sin(r*9.0 + n*6.0);
      float inner = smoothstep(2.6, 3.4, r);
      float outer = 1.0 - smoothstep(8.0, 13.0, r);
      float I = pow(3.0/r, 1.6) * inner * outer;
      float g = 1.0;
      if(uDoppler > 0.5){
        float beta = clamp(sqrt(0.5/(r-1.0)), 0.0, 0.7);
        vec3 vdir = normalize(vec3(-q.z, 0.0, q.x));
        float cosT = dot(vdir, -rd);
        float gam = 1.0/sqrt(1.0-beta*beta);
        float D = 1.0/(gam*(1.0 - beta*cosT));
        g = D * sqrt(1.0 - 1.0/r);
      }
      float temp = (0.55 + 0.9*pow(3.0/r, 0.9)) * g;
      vec3 c = heat(temp) * I * pow(g, 3.0) * (0.5 + 0.9*n*streak) * 2.4;
      float al = clamp(I * (0.55 + 0.6*n) * 1.4, 0.0, 0.97);
      return vec4(c, al);
    }

    void main(){
      vec2 uv = (vUv*2.0 - 1.0); uv.x *= uRes.x/uRes.y; uv.x -= uShift;
      // avvicinandosi: tutto il campo si piega in un vortice e viene risucchiato verso il centro
      if(uWarp > 0.001){
        float rr = length(uv) + 1e-4;
        float sw = uWarp * 1.1 / (rr*rr + 0.22) + uT*0.05*uWarp;   // rotazione più forte verso il centro
        float cs = cos(sw), sn = sin(sw);
        uv = mat2(cs, -sn, sn, cs) * uv;
        uv *= 1.0 - uWarp * 0.45 * exp(-rr*rr*1.4);                 // risucchio
      }
      vec3 rd = normalize(uFwd*uFov + uRight*uv.x + uUp*uv.y);
      vec3 p = uCam, v = rd;
      vec3 hv = cross(p, v); float h2 = dot(hv, hv);
      vec3 col = vec3(0.0); float tr = 1.0; bool hole = false; float minR = 100.0;
      for(int i=0;i<MAXSTEPS;i++){
        float r2 = dot(p,p);
        if(r2 < 1.0){ hole = true; break; }
        float r = sqrt(r2);
        minR = min(minR, r);
        float dt = clamp(uStepK*r, 0.02, 2.5);
        vec3 acc = -1.5*h2*p/(r2*r2*r);
        v += acc*dt;
        vec3 pn = p + v*dt;
        if(p.y*pn.y < 0.0){
          vec3 q = mix(p, pn, p.y/(p.y-pn.y));
          vec4 d = disk(q, normalize(v));
          col += tr*d.rgb*d.a; tr *= 1.0 - d.a;
          if(tr < 0.02) break;
        }
        p = pn;
        if(r2 > 2500.0 && dot(p, v) > 0.0) break;
      }
      if(!hole) col += tr*sky(normalize(v));
      col += vec3(1.0,0.75,0.45)*smoothstep(0.06,0.0,abs(minR-1.52))*0.35*tr;
      col = col/(1.0+col*0.55);
      col = pow(col, vec3(0.92));
      float vig = 1.0 - 0.4*dot(vUv-0.5, vUv-0.5)*2.0;
      col *= vig;
      col *= (1.0 - uDark);                 // cadendo dentro l'orizzonte → tutto nero
      gl_FragColor = vec4(max(col,0.0), 1.0);
    }`;

  function initGL() {
    if (!OZ.hasGL) return false;
    renderer = OZ.makeRenderer(canvas, { antialias: false });
    quality = OZ.adaptive(touch ? 0.4 : 0.6, touch ? 0.75 : 1.1, touch ? 0.6 : 0.9);
    scene = new THREE.Scene();
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    mat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: frag,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
        uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() },
        uRight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() },
        uFov: { value: 1.7 }, uShift: { value: 0 }, uDoppler: { value: 1 },
        uStepK: { value: touch ? 0.075 : 0.055 }, uDark: { value: 0 }, uWarp: { value: 0 },
      },
      depthTest: false, depthWrite: false,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    sizeGL();
    ready = true;
    return true;
  }
  function sizeGL() {
    if (!renderer) return;
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(quality.scale);
    renderer.setSize(w, h, false);
    mat.uniforms.uRes.value.set(w, h);
    mat.uniforms.uFov.value = w < h ? 2.3 : 1.7;
  }

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), pos = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  function render(dt) {
    if (!ready) return;
    tt += dt; appear = Math.min(1, appear + dt * 0.8);
    const p = prog;
    // lontano (buco piccolo) → ci si tuffa dentro: resta lontano, poi precipita sull'orizzonte
    // 1) prima ci si avvicina (0 → ~0.55), 2) poi si piega (0.45 → 0.78),
    // 3) poi il buio (0.80 → 0.96), 4) poi scorre giù nel contenuto
    const ep = Math.pow(OZ.smooth(0, 0.82, p), 1.4);
    const dist = Math.exp(Math.log(22) + (Math.log(5.2) - Math.log(22)) * ep);
    const inc = (9 + OZ.tilt.y * 12) * Math.PI / 180;
    const az = tt * 0.05 + OZ.tilt.x * 0.45;         // rotazione lenta + parallasse mouse/giroscopio
    pos.set(Math.cos(inc) * Math.sin(az), Math.sin(inc), Math.cos(inc) * Math.cos(az)).multiplyScalar(dist);
    fwd.copy(pos).negate().normalize();
    right.crossVectors(fwd, Y).normalize();
    up.crossVectors(right, fwd).normalize();
    const u = mat.uniforms;
    u.uCam.value.copy(pos); u.uFwd.value.copy(fwd); u.uRight.value.copy(right); u.uUp.value.copy(up);
    u.uT.value = tt + 8;
    u.uWarp.value = OZ.smooth(0.45, 0.78, p) * 1.7;   // la piega parte dopo essere entrati un po'
    u.uDark.value = OZ.smooth(0.80, 0.96, p);          // poi un po' di buio prima del contenuto
    if (quality.sample(dt)) { renderer.setPixelRatio(quality.scale); renderer.setSize(innerWidth, innerHeight, false); }
    renderer.render(scene, cam);
    canvas.style.opacity = appear.toFixed(3);
  }

  /* --------- tempo dell'osservatore lontano (tabella precalcolata) --------- */
  const N = 2000;
  const tObs = new Float64Array(N + 1);
  const rAt = (p) => (p < HORIZON ? 1 + 59 * Math.pow(1 - p / HORIZON, 2) : Math.max(0, 1 - (p - HORIZON) / (1 - HORIZON)));
  (function () {
    let acc = 0;
    for (let k = 1; k <= N; k++) {
      const p = k / N;
      const r = rAt(p - 0.5 / N);
      const f = r > 1 ? Math.sqrt(1 - 1 / r) : 0;
      acc = f > 0 ? acc + (VIDEO_S / N) / f : Infinity;
      tObs[k] = acc;
    }
  })();

  const hud = { r: OZ.$('#hudR'), f: OZ.$('#hudF'), t: OZ.$('#hudT'), o: OZ.$('#hudO'), bar: OZ.$('#hudBar') };
  const clock = (s) => {
    if (!isFinite(s)) return '∞';
    if (s > 3600) return OZ.fmtDur(s);
    const m = Math.floor(s / 60), sec = s - m * 60;
    return String(m).padStart(2, '0') + ':' + sec.toFixed(1).padStart(4, '0');
  };
  function updateHUD(p) {
    const r = rAt(p);
    hud.r.innerHTML = (r >= 1 ? r.toFixed(2) : r.toFixed(3)) + ' r<sub>s</sub>';
    if (r > 1) { hud.f.textContent = Math.sqrt(1 - 1 / r).toFixed(4); hud.f.classList.toggle('alert', r < 1.5); }
    else { hud.f.textContent = 'oltre l’orizzonte'; hud.f.classList.add('alert'); }
    hud.t.textContent = clock(p * VIDEO_S);
    const o = tObs[Math.min(N, Math.round(p * N))];
    hud.o.textContent = clock(o);
    hud.o.classList.toggle('alert', !isFinite(o) || o > 300);
    hud.bar.style.width = (p * 100).toFixed(2) + '%';
  }

  /* --------- testi in sovrimpressione (invariati) --------- */
  const lines = OZ.$$('.hero-copy, .hero-line').map((el) => {
    const [a, b] = el.getAttribute('data-range').split(',').map(Number);
    return { el, a, b, first: el.classList.contains('hero-copy') };
  });
  function updateLines(p) {
    const F = 0.03;
    for (const L of lines) {
      let o;
      if (L.first) o = 1 - OZ.smooth(L.b - F, L.b, p);
      else o = OZ.smooth(L.a, L.a + F, p) * (1 - OZ.smooth(L.b - F, L.b, p));
      L.el.style.opacity = o.toFixed(3);
      const y = (1 - o) * 30 * (p > (L.a + L.b) / 2 ? -1 : 1);
      if (L.el.classList.contains('center')) L.el.style.transform = `translate(-50%, ${y}px)`;
      else L.el.style.transform = `translateY(${y}px)`;
      L.el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    }
  }

  function onScroll(p) { prog = p; updateHUD(p); updateLines(p); }

  OZ.register({ el: OZ.$('#hero'), init() {}, update: render, resize: sizeGL });

  OZ.hero = {
    start(onReady, onProgress) {
      initGL();
      if (onProgress) onProgress(1);
      requestAnimationFrame(() => requestAnimationFrame(() => { if (onReady) onReady(); }));
    },
    initScroll() {
      ScrollTrigger.create({
        trigger: '#hero', start: 'top top', end: 'bottom bottom',
        onUpdate: (st) => onScroll(st.progress),
        onRefresh: (st) => onScroll(st.progress),
      });
      onScroll(0);
    },
    resize() { sizeGL(); },
  };
  window.addEventListener('resize', () => OZ.hero.resize());
})();
