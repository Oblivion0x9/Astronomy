/* =========================================================
   01 · SPAZIOTEMPO — griglia deformata dalla massa (three.js)
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const wrap = OZ.$('[data-scene="spacetime"]');
  const MAXM = 6;
  const G = 30;

  let renderer, scene, camera, plane, mat, starGlowTex;
  const masses = []; // {x,z,m,soft,targetM,targetSoft,mesh,glow,ring,isBH}
  const planets = [];
  const raycaster = new THREE.Raycaster();
  const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let w = 1, h = 1;

  function height(x, z) {
    let y = 0;
    for (const M of masses) {
      const dx = x - M.x, dz = z - M.z;
      y -= (M.m * 2.4) / Math.sqrt(dx * dx + dz * dz + M.soft * M.soft);
    }
    return Math.max(y, -16);
  }

  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,240,210,1)');
    gr.addColorStop(0.15, 'rgba(255,190,110,.8)');
    gr.addColorStop(0.45, 'rgba(255,110,30,.18)');
    gr.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    return t;
  }

  function addMass(x, z, m, soft, color) {
    if (masses.length >= MAXM) {
      const old = masses.splice(1, 1)[0];
      scene.remove(old.mesh, old.glow); if (old.ring) scene.remove(old.ring);
    }
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 16),
      new THREE.MeshBasicMaterial({ color: color || 0xffd6a0 })
    );
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: starGlowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    scene.add(mesh, glow);
    const M = { x, z, m: 0.001, soft, targetM: m, targetSoft: soft, mesh, glow, isBH: false };
    masses.push(M);
    return M;
  }

  function addPlanet(r, ang, dir = 1) {
    const M0 = masses[0];
    const x = M0.x + Math.cos(ang) * r, z = M0.z + Math.sin(ang) * r;
    const v = Math.sqrt((G * M0.targetM) / r) * dir;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10), new THREE.MeshBasicMaterial({ color: 0x8fd0ff }));
    const N = 140;
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0x7fc8ff, transparent: true, opacity: 0.55 }));
    trail.frustumCulled = false;
    scene.add(mesh, trail);
    const p = { x, z, vx: -Math.sin(ang) * v, vz: Math.cos(ang) * v, mesh, trail, hist: [], N, dead: false };
    planets.push(p);
    if (planets.length > 7) killPlanet(planets[0]);
  }
  function killPlanet(p) {
    p.dead = true; scene.remove(p.mesh, p.trail);
    p.mesh.geometry.dispose(); p.trail.geometry.dispose();
    planets.splice(planets.indexOf(p), 1);
  }

  const vert = `
    uniform vec4 uM[${MAXM}];
    uniform int uN;
    varying vec2 vP; varying float vY;
    void main(){
      vec3 p = position;
      float y = 0.0;
      for(int i=0;i<${MAXM};i++){
        if(i>=uN) break;
        vec2 d = p.xz - uM[i].xy;
        y -= uM[i].z*2.4 / sqrt(dot(d,d) + uM[i].w*uM[i].w);
      }
      p.y = max(y, -16.0);
      vP = p.xz; vY = p.y;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
    }`;
  const frag = `
    varying vec2 vP; varying float vY;
    uniform float uT;
    float grid(vec2 c, float w){
      vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
      return 1.0 - min(min(g.x, g.y) / w, 1.0);
    }
    void main(){
      float major = grid(vP / 2.0, 1.2);
      float minor = grid(vP / 0.5, 0.8) * 0.25;
      float depth = clamp(-vY / 9.0, 0.0, 1.0);
      vec3 cold = vec3(0.55, 0.62, 0.72);
      vec3 hot  = vec3(1.0, 0.55, 0.16);
      vec3 col = mix(cold, hot, pow(depth, 0.7));
      float r = length(vP);
      float fade = 1.0 - smoothstep(16.0, 30.0, r);
      float pulse = 0.5 + 0.5 * sin(r * 0.9 - uT * 2.2);
      float a = (major * (0.55 + 0.25 * pulse) + minor) * fade;
      a += depth * 0.10 * fade;
      gl_FragColor = vec4(col * (0.6 + depth * 1.4), a);
    }`;

  function resize() {
    const r = wrap.getBoundingClientRect();
    w = r.width; h = r.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, OZ.isTouch ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 62 : 45;
    camera.updateProjectionMatrix();
  }

  function init() {
    const canvas = wrap.querySelector('canvas');
    renderer = OZ.makeRenderer(canvas);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
    starGlowTex = glowTexture();

    mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag,
      uniforms: { uM: { value: Array.from({ length: MAXM }, () => new THREE.Vector4()) }, uN: { value: 0 }, uT: { value: 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      extensions: { derivatives: true },
    });
    const segs = OZ.isTouch ? 160 : 240;
    const geo = new THREE.PlaneGeometry(64, 64, segs, segs);
    geo.rotateX(-Math.PI / 2);
    plane = new THREE.Mesh(geo, mat);
    scene.add(plane);

    // stelline di sfondo
    const n = 1500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, R = 150;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = R * s * Math.cos(t); pos[i * 3 + 1] = R * u; pos[i * 3 + 2] = R * s * Math.sin(t);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: true, transparent: true, opacity: 0.7 })));

    reset();
    resize();
    bindUI(canvas);
  }

  function reset() {
    while (planets.length) killPlanet(planets[0]);
    masses.forEach((M) => { scene.remove(M.mesh, M.glow); if (M.ring) scene.remove(M.ring); });
    masses.length = 0;
    const s = parseFloat(OZ.$('#stMass').value);
    addMass(0, 0, s, 1.6);
    addPlanet(6, 0);
    addPlanet(9.5, 2.2);
    addPlanet(13, 4.1);
  }

  function bindUI(canvas) {
    const slider = OZ.$('#stMass'), out = OZ.$('#stMassOut');
    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value); out.textContent = v.toFixed(2);
      const M = masses[0]; if (!M.isBH) M.targetM = v;
    });
    OZ.$('#stBH').addEventListener('click', () => {
      const M = masses[0];
      if (M.isBH) return;
      M.isBH = true; M.targetM = Math.max(1.8, M.targetM * 1.4); M.targetSoft = 0.22;
      gsap.to(M.mesh.material.color, { r: 0, g: 0, b: 0, duration: 1.6, ease: 'power2.in' });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0 }));
      ring.rotation.x = Math.PI / 2; M.ring = ring; scene.add(ring);
      gsap.to(ring.material, { opacity: 1, duration: 1.2, delay: 1.2 });
      OZ.$('#stBH').textContent = 'Buco nero creato';
    });
    OZ.$('#stPlanet').addEventListener('click', () => addPlanet(4.5 + Math.random() * 9, Math.random() * 6.28, Math.random() < 0.85 ? 1 : -1));
    OZ.$('#stReset').addEventListener('click', () => { OZ.$('#stBH').textContent = 'Collassa in buco nero'; reset(); });

    // click/tap sulla griglia → nuova massa
    let down = null;
    canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (moved > 10 || performance.now() - down.t > 500) { down = null; return; }
      down = null;
      const r = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(flat, hit) && hit.length() < 24) {
        addMass(hit.x, hit.z, 0.35 + Math.random() * 0.5, 1.1, 0xbfe3ff);
      }
    });
  }

  const tmp = new THREE.Vector3();
  function update(dt, t) {
    // massa: transizioni morbide
    masses.forEach((M, i) => {
      M.m += (M.targetM - M.m) * Math.min(1, dt * 2.5);
      M.soft += (M.targetSoft - M.soft) * Math.min(1, dt * 1.2);
      const R = M.isBH ? 0.9 : 0.45 + M.m * 0.35;
      const y = height(M.x, M.z);
      M.mesh.scale.setScalar(R);
      M.mesh.position.set(M.x, y + R * 0.6, M.z);
      M.glow.position.copy(M.mesh.position);
      M.glow.scale.setScalar(M.isBH ? 2.5 : R * 7);
      M.glow.material.opacity = M.isBH ? 0.35 : 1;
      if (M.ring) { M.ring.position.copy(M.mesh.position); M.ring.rotation.z = t * 0.6; }
      const u = mat.uniforms.uM.value[i];
      u.set(M.x, M.z, M.m, M.soft);
    });
    mat.uniforms.uN.value = masses.length;
    mat.uniforms.uT.value = t;

    // pianeti: integrazione leapfrog nel piano
    const sub = 4, hs = Math.min(dt, 1 / 30) / sub;
    for (let s = 0; s < sub; s++) {
      for (const p of planets) {
        let ax = 0, az = 0;
        for (const M of masses) {
          const dx = M.x - p.x, dz = M.z - p.z;
          const d2 = dx * dx + dz * dz + 0.25;
          const inv = (G * M.m) / (d2 * Math.sqrt(d2));
          ax += dx * inv; az += dz * inv;
          if (M.isBH && d2 < 0.9) p.dead = true;
        }
        p.vx += ax * hs; p.vz += az * hs;
        p.x += p.vx * hs; p.z += p.vz * hs;
        if (p.x * p.x + p.z * p.z > 1600) p.dead = true;
      }
    }
    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i];
      if (p.dead) { killPlanet(p); continue; }
      const y = height(p.x, p.z) + 0.3;
      p.mesh.position.set(p.x, y, p.z);
      p.hist.push(p.x, y, p.z);
      if (p.hist.length > p.N * 3) p.hist.splice(0, 3);
      const arr = p.trail.geometry.attributes.position.array;
      const n = p.hist.length / 3;
      for (let k = 0; k < p.N; k++) {
        const j = Math.max(0, k - (p.N - n)) * 3;
        arr[k * 3] = p.hist[j]; arr[k * 3 + 1] = p.hist[j + 1]; arr[k * 3 + 2] = p.hist[j + 2];
      }
      p.trail.geometry.attributes.position.needsUpdate = true;
    }

    // camera: giroscopio / mouse
    const az = 0.35 * Math.sin(t * 0.07) + OZ.tilt.x * 0.6;
    const el = 0.62 + OZ.tilt.y * 0.22;
    const R = w < h ? 40 : 30;
    tmp.set(Math.sin(az) * Math.cos(el) * R, Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R);
    camera.position.copy(tmp);
    camera.lookAt(0, -3, 0);
    renderer.render(scene, camera);
  }

  if (OZ.hasGL) OZ.register({ el: wrap, init, update, resize: () => renderer && resize() });
})();
