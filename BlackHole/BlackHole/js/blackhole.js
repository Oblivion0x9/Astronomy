/* =========================================================
   03 · BUCO NERO — ray tracing di geodetiche di Schwarzschild
   Unità: r_s = 1. Accelerazione del fotone: a = -3/2 h² r̂ / r⁴
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const wrap = OZ.$('[data-scene="blackhole"]');
  let renderer, scene, cam, mat, quality;
  let w = 1, h = 1;

  const state = { dist: 18, inc: 8, az: 0.6, tDist: 18, tInc: 8, hl: 0, autoRot: true, idle: 0 };
  const touch = OZ.isTouch;
  const STEPS = touch ? 96 : 150;

  const frag = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uRes; uniform float uT;
    uniform vec3 uCam, uFwd, uRight, uUp;
    uniform float uFov, uShift, uDoppler, uHL, uStepK;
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
      if(uHL > 5.5){ // griglia sul cielo per vedere la lente gravitazionale
        float lon = atan(d.z, d.x)/3.14159*12.0, lat = asin(clamp(d.y,-1.0,1.0))/3.14159*12.0;
        vec2 g = abs(fract(vec2(lon,lat))-0.5);
        float l = smoothstep(0.05, 0.0, min(g.x,g.y));
        col += l*vec3(0.35,0.75,1.0)*0.7;
      }
      return col;
    }

    vec3 heat(float t){ // rampa "corpo nero" artistica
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
      if(uHL > 3.5 && uHL < 4.5) c *= 1.6;
      if(uHL > 2.5 && uHL < 3.5){ c += vec3(0.3,0.8,1.0) * smoothstep(0.35,0.0,abs(r-3.0)) * 2.0; }
      float al = clamp(I * (0.55 + 0.6*n) * 1.4, 0.0, 0.97);
      return vec4(c, al);
    }

    void main(){
      vec2 uv = (vUv*2.0 - 1.0); uv.x *= uRes.x/uRes.y; uv.x -= uShift;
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
      else if(uHL > 0.5 && uHL < 1.5){ col += tr*vec3(0.9,0.15,0.05)*(0.10+0.06*sin(uT*3.0)); }
      if(uHL > 1.5 && uHL < 2.5){ col += vec3(0.3,0.8,1.0)*smoothstep(0.25,0.0,abs(minR-1.5))*tr*1.6; }
      // anello fotonico naturale
      col += vec3(1.0,0.75,0.45)*smoothstep(0.06,0.0,abs(minR-1.52))*0.35*tr;
      col = col/(1.0+col*0.55);       // tonemapping morbido
      col = pow(col, vec3(0.92));
      float vig = 1.0 - 0.35*dot(vUv-0.5, vUv-0.5)*2.0;
      gl_FragColor = vec4(col*vig, 1.0);
    }`;

  const PARTS = {
    horizon: { hl: 1, d: 9, i: 22, t: '<b>Orizzonte degli eventi · r = r<sub>s</sub> = 2GM/c²</b><br>Il punto di non ritorno. Se il Sole diventasse un buco nero, il suo orizzonte avrebbe un raggio di appena 3 km; quello della Terra, 9 mm. Non è una superficie: attraversandolo non sentiresti nulla di speciale.' },
    photon: { hl: 2, d: 8, i: 4, t: '<b>Sfera fotonica · r = 1,5 r<sub>s</sub></b><br>Qui la gravità è così forte che la luce può orbitare in cerchio. L’anello sottile e brillante attorno all’ombra è luce che ha girato attorno al buco nero prima di raggiungerti. L’ombra nera appare 2,6 volte più grande dell’orizzonte.' },
    isco: { hl: 3, d: 15, i: 62, t: '<b>Ultima orbita stabile (ISCO) · r = 3 r<sub>s</sub></b><br>Più vicino di così non esistono orbite stabili: il gas smette di girare e precipita a spirale. È il bordo interno del disco, in azzurro.' },
    disk: { hl: 4, d: 20, i: 14, t: '<b>Disco di accrescimento</b><br>Gas a milioni di gradi che vortica a frazioni della velocità della luce. Precipitando converte in energia circa il 6% della sua massa (fino al 42% se il buco nero ruota): molto più della fusione nucleare delle stelle, che arriva allo 0,7%.' },
    doppler: { hl: 5, d: 16, i: 3, t: '<b>Doppler relativistico</b><br>Il lato del disco che viene verso di te è più luminoso e più blu, quello che si allontana è scuro e rosso. A queste velocità la luce viene "sparata" in avanti come il fascio di un faro. Prova a spegnere l’effetto qui sotto.' },
    lens: { hl: 6, d: 12, i: 2, t: '<b>Lente gravitazionale</b><br>Ho disegnato una griglia sul cielo: guarda come si deforma. La parte del disco <i>dietro</i> al buco nero appare sopra e sotto l’ombra, perché la sua luce viene piegata verso di te. È l’immagine di <i>Interstellar</i>, ed è fisica vera.' },
  };

  function resize() {
    const r = wrap.getBoundingClientRect();
    w = r.width; h = r.height;
    renderer.setPixelRatio(quality.scale);
    renderer.setSize(w, h, false);
    mat.uniforms.uRes.value.set(w, h);
    mat.uniforms.uShift.value = w > 900 ? 0.55 : 0.0;
    mat.uniforms.uFov.value = w < h ? 2.4 : 1.7;
  }

  function init() {
    const canvas = wrap.querySelector('canvas');
    renderer = OZ.makeRenderer(canvas, { antialias: false });
    quality = OZ.adaptive(touch ? 0.32 : 0.45, touch ? 0.7 : 1.0, touch ? 0.5 : 0.8);
    scene = new THREE.Scene();
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    mat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: frag,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
        uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() },
        uRight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() },
        uFov: { value: 1.7 }, uShift: { value: 0 }, uDoppler: { value: 1 }, uHL: { value: 0 },
        uStepK: { value: touch ? 0.075 : 0.055 },
      },
      depthTest: false, depthWrite: false,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    resize();
    bind(canvas);
  }

  function bind(canvas) {
    const dS = OZ.$('#bhDist'), iS = OZ.$('#bhInc');
    const dO = OZ.$('#bhDistOut'), iO = OZ.$('#bhIncOut');
    const syncSliders = () => {
      dS.value = state.tDist; iS.value = state.tInc; OZ.paintRange(dS); OZ.paintRange(iS);
      dO.textContent = state.tDist.toFixed(1); iO.textContent = Math.round(state.tInc);
    };
    dS.addEventListener('input', () => { state.tDist = parseFloat(dS.value); dO.textContent = state.tDist.toFixed(1); });
    iS.addEventListener('input', () => { state.tInc = parseFloat(iS.value); iO.textContent = Math.round(state.tInc); });
    OZ.$('#bhDoppler').addEventListener('change', (e) => { mat.uniforms.uDoppler.value = e.target.checked ? 1 : 0; });

    const info = OZ.$('#bhInfo');
    OZ.$$('#bhParts .chip').forEach((b) => b.addEventListener('click', () => {
      const P = PARTS[b.dataset.part];
      const on = !b.classList.contains('on');
      OZ.$$('#bhParts .chip').forEach((x) => x.classList.remove('on'));
      if (on) {
        b.classList.add('on');
        state.hl = P.hl; state.tDist = P.d; state.tInc = P.i;
        info.innerHTML = P.t;
      } else { state.hl = 0; info.innerHTML = '<b>Tocca una parte</b> per scoprirla. La telecamera si sposterà per mostrartela.'; }
      gsap.fromTo(info, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 });
      syncSliders();
    }));

    // trascinamento per orbitare
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, az: state.az, inc: state.tInc }; state.idle = 0; });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      state.az = drag.az - (e.clientX - drag.x) * 0.006;
      if (e.pointerType !== 'touch') state.tInc = OZ.clamp(drag.inc + (e.clientY - drag.y) * 0.25, -80, 80);
      state.idle = 0; syncSliders();
    });
    const end = () => { drag = null; };
    window.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), pos = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  function update(dt, t) {
    state.idle += dt;
    if (state.idle > 3) state.az += dt * 0.05;
    state.dist += (state.tDist - state.dist) * Math.min(1, dt * 2.2);
    state.inc += (state.tInc - state.inc) * Math.min(1, dt * 2.2);
    const inc = (state.inc + OZ.tilt.y * 10) * Math.PI / 180;
    const az = state.az + OZ.tilt.x * 0.35;
    pos.set(Math.cos(inc) * Math.sin(az), Math.sin(inc), Math.cos(inc) * Math.cos(az)).multiplyScalar(state.dist);
    fwd.copy(pos).negate().normalize();
    right.crossVectors(fwd, Y).normalize();
    up.crossVectors(right, fwd).normalize();
    const u = mat.uniforms;
    u.uCam.value.copy(pos); u.uFwd.value.copy(fwd); u.uRight.value.copy(right); u.uUp.value.copy(up);
    u.uT.value = t; u.uHL.value = state.hl;
    if (quality.sample(dt)) renderer.setPixelRatio(quality.scale), renderer.setSize(w, h, false);
    renderer.render(scene, cam);
  }

  if (OZ.hasGL) OZ.register({ el: wrap, init, update, resize: () => renderer && resize() });
})();
