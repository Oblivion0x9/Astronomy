/* =========================================================
   06 · WORMHOLE — volo nel tunnel (shader procedurale)
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const wrap = OZ.$('[data-scene="wormhole"]');
  let renderer, scene, cam, mat, quality, w = 1, h = 1;
  let speed = 0.2, target = 0.2, z = 0, holding = false;
  const off = { x: 0, y: 0 };
  const bar = OZ.$('#warpBar'), val = OZ.$('#warpVal');

  const frag = `
    precision highp float;
    uniform vec2 uRes, uOff; uniform float uT, uZ, uSpeed;
    varying vec2 vUv;
    float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    float pnoise(vec2 p, float per){
      vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      vec2 i1 = i + 1.0;
      i.x = mod(i.x, per); i1.x = mod(i1.x, per);
      float a = hash(i), b = hash(vec2(i1.x, i.y)), c = hash(vec2(i.x, i1.y)), d = hash(i1);
      return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
    }
    float pfbm(vec2 p, float per){ float s=0.0, a=0.5; for(int k=0;k<4;k++){ s += a*pnoise(p, per); p *= 2.0; per *= 2.0; a *= 0.5; } return s; }

    vec3 beyond(vec2 q, float r){ // l'universo dall'altra parte
      vec2 p = q*28.0 + uOff*3.0;
      vec2 id = floor(p); vec2 f = fract(p)-0.5;
      float hs = hash(id);
      float st = hs > 0.9 ? smoothstep(0.18, 0.0, length(f - (vec2(hash(id+3.1), hash(id+7.7))-0.5)*0.6)) : 0.0;
      float neb = pfbm(vec2(atan(q.y,q.x)/6.2831*6.0, r*6.0 - uT*0.05), 6.0);
      vec3 c = mix(vec3(0.05,0.02,0.12), vec3(0.2,0.65,0.85), neb) * 0.9;
      c += mix(vec3(1.0,0.6,0.9), vec3(0.7,0.9,1.0), hash(id+1.0)) * st * 2.0;
      c += vec3(0.9,0.95,1.0) * smoothstep(0.08, 0.0, r) * 1.2;
      return c;
    }

    void main(){
      vec2 uv = (vUv - 0.5) * vec2(uRes.x/uRes.y, 1.0) * 2.0;
      float r0 = length(uv);
      vec2 c = uOff * (0.45 / (r0 + 0.45));
      vec2 q = uv - c;
      float r = length(q);
      float a = atan(q.y, q.x);
      float depth = 0.42 / max(r, 0.001);
      float zz = depth + uZ;
      float ang = a / 6.28318;
      float n  = pfbm(vec2(ang*8.0, zz*1.4), 8.0);
      float s  = pnoise(vec2(ang*48.0, zz*0.35 - uT*0.2), 48.0);
      s = pow(s, 4.0) * (0.6 + 2.6*uSpeed);
      float ribs = pow(0.5 + 0.5*sin(zz*12.566 + n*3.0), 10.0) * 0.55;
      vec3 cold = vec3(0.15, 0.45, 1.0), warm = vec3(1.0, 0.52, 0.18);
      vec3 col = mix(cold, warm, smoothstep(0.35, 0.75, n + 0.15*sin(zz*0.7)));
      float b = n*0.85 + s + ribs;
      b *= smoothstep(0.0, 0.35, r) * (0.55 + 0.45*smoothstep(2.5, 0.3, depth*0.4));
      col *= b * 1.25;
      // lampi di materia esotica
      col += vec3(0.6,0.3,1.0) * pow(pnoise(vec2(ang*5.0, zz*0.5 + uT*0.4), 5.0), 6.0) * 1.5;
      float e = smoothstep(0.30, 0.02, r);
      col = mix(col, beyond(q, r), e);
      col *= 1.0 - smoothstep(0.9, 2.2, r0) * 0.6;
      col = col / (1.0 + col*0.6);
      gl_FragColor = vec4(col, 1.0);
    }`;

  function resize() {
    const r = wrap.getBoundingClientRect(); w = r.width; h = r.height;
    renderer.setPixelRatio(quality.scale); renderer.setSize(w, h, false);
    mat.uniforms.uRes.value.set(w, h);
  }

  function init() {
    const canvas = wrap.querySelector('canvas');
    renderer = OZ.makeRenderer(canvas, { antialias: false });
    quality = OZ.adaptive(OZ.isTouch ? 0.4 : 0.5, OZ.isTouch ? 0.85 : 1.25, OZ.isTouch ? 0.6 : 0.9);
    scene = new THREE.Scene(); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    mat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }',
      fragmentShader: frag,
      uniforms: { uRes: { value: new THREE.Vector2() }, uOff: { value: new THREE.Vector2() }, uT: { value: 0 }, uZ: { value: 0 }, uSpeed: { value: 0.2 } },
      depthTest: false, depthWrite: false,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    resize();

    const down = () => { holding = true; };
    const up = () => { holding = false; };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function update(dt, t) {
    target = holding ? 0.995 : 0.2;
    speed += (target - speed) * Math.min(1, dt * (holding ? 0.9 : 1.6));
    const gamma = 1 / Math.sqrt(1 - speed * speed);
    z += dt * (0.25 + speed * 0.6) * Math.min(gamma, 6) * 0.8;
    off.x += (OZ.tilt.x * 0.55 - off.x) * Math.min(1, dt * 3);
    off.y += (-OZ.tilt.y * 0.4 - off.y) * Math.min(1, dt * 3);
    const u = mat.uniforms;
    u.uT.value = t; u.uZ.value = z; u.uSpeed.value = speed; u.uOff.value.set(off.x, off.y);
    bar.style.setProperty('--w', (speed * 100).toFixed(1) + '%');
    val.textContent = speed.toFixed(3).replace('.', ',') + ' c';
    if (quality.sample(dt)) { renderer.setPixelRatio(quality.scale); renderer.setSize(w, h, false); }
    renderer.render(scene, cam);
  }

  if (OZ.hasGL) OZ.register({ el: wrap, init, update, resize: () => renderer && resize() });
})();
