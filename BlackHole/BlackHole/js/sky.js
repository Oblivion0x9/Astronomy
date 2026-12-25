/* =========================================================
   08 · COSTELLAZIONI — sfera celeste, il cielo come passato
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const wrap = OZ.$('[data-scene="sky"]');
  const labelsEl = OZ.$('#skyLabels');
  const NOW = 2026;

  // [nome, AR (ore), Dec (gradi), magnitudine, distanza (anni luce), colore]
  const C = {
    'Orione': { stars: [
      ['Betelgeuse', 5.919, 7.41, 0.5, 548, 0xffa070], ['Rigel', 5.242, -8.20, 0.13, 860, 0xb8d0ff],
      ['Bellatrix', 5.419, 6.35, 1.6, 250, 0xc8d8ff], ['Saiph', 5.796, -9.67, 2.1, 650, 0xc0d4ff],
      ['Alnitak', 5.679, -1.94, 1.8, 1260, 0xc8d8ff], ['Alnilam', 5.604, -1.20, 1.7, 2000, 0xc8d8ff],
      ['Mintaka', 5.533, -0.30, 2.2, 1200, 0xc8d8ff], ['Meissa', 5.585, 9.93, 3.4, 1100, 0xd0dcff]],
      lines: [[7, 0], [7, 2], [0, 4], [2, 6], [6, 5], [5, 4], [4, 3], [6, 1]],
      note: 'Il cacciatore. Betelgeuse è una supergigante rossa che un giorno esploderà come supernova.' },
    'Orsa Maggiore': { stars: [
      ['Dubhe', 11.062, 61.75, 1.8, 123, 0xffcc99], ['Merak', 11.031, 56.38, 2.4, 79, 0xf0f4ff],
      ['Phecda', 11.897, 53.69, 2.4, 83, 0xf0f4ff], ['Megrez', 12.257, 57.03, 3.3, 81, 0xf0f4ff],
      ['Alioth', 12.900, 55.96, 1.8, 83, 0xf0f4ff], ['Mizar', 13.399, 54.93, 2.2, 83, 0xf0f4ff],
      ['Alkaid', 13.792, 49.31, 1.9, 104, 0xd0dcff]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
      note: 'Il Grande Carro. Prolungando Merak-Dubhe cinque volte trovi la Stella Polare.' },
    'Cassiopea': { stars: [
      ['Caph', 0.153, 59.15, 2.3, 55, 0xfff4e0], ['Schedar', 0.675, 56.54, 2.2, 228, 0xffc890],
      ['Navi', 0.945, 60.72, 2.4, 550, 0xc8d8ff], ['Ruchbah', 1.430, 60.24, 2.7, 99, 0xf0f4ff],
      ['Segin', 1.907, 63.67, 3.4, 410, 0xc8d8ff]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
      note: 'La "W" del cielo del nord, la regina vanitosa del mito greco.' },
    'Cigno': { stars: [
      ['Deneb', 20.690, 45.28, 1.25, 2600, 0xf0f4ff], ['Sadr', 20.370, 40.26, 2.2, 1800, 0xfff0d0],
      ['Albireo', 19.512, 27.96, 3.1, 430, 0xffcc80], ['Gienah', 20.770, 33.97, 2.5, 72, 0xffd8a0],
      ['Fawaris', 19.750, 45.13, 2.9, 165, 0xd8e4ff]],
      lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
      note: 'La Croce del Nord. Deneb è una delle stelle più luminose conosciute: la vediamo nonostante sia lontanissima.' },
    'Scorpione': { stars: [
      ['Antares', 16.490, -26.43, 1.0, 550, 0xff7050], ['Dschubba', 16.006, -22.62, 2.3, 400, 0xc8d8ff],
      ['Acrab', 16.091, -19.81, 2.6, 400, 0xc8d8ff], ['Fang', 15.981, -26.11, 2.9, 590, 0xc8d8ff],
      ['Paikauhale', 16.598, -28.22, 2.8, 470, 0xc8d8ff], ['Larawag', 16.836, -34.29, 2.3, 64, 0xffcc90],
      ['Xamidimura', 16.864, -38.05, 3.0, 500, 0xc8d8ff], ['Zeta Sco', 16.900, -42.36, 3.6, 2500, 0xffc080],
      ['Eta Sco', 17.203, -43.24, 3.3, 72, 0xf8f8ff], ['Sargas', 17.622, -43.00, 1.9, 300, 0xfff0d0],
      ['Iota Sco', 17.793, -40.13, 3.0, 1800, 0xfff4e0], ['Girtab', 17.708, -39.03, 2.4, 480, 0xc8d8ff],
      ['Shaula', 17.560, -37.10, 1.6, 570, 0xc8d8ff], ['Lesath', 17.513, -37.30, 2.7, 580, 0xc8d8ff]],
      lines: [[2, 1], [1, 3], [1, 0], [0, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]],
      note: 'Antares, il "rivale di Marte", è così grande che al posto del Sole inghiottirebbe l’orbita di Marte.' },
    'Leone': { stars: [
      ['Regolo', 10.139, 11.97, 1.4, 79, 0xc8d8ff], ['Eta Leonis', 10.122, 16.76, 3.5, 1270, 0xf0f4ff],
      ['Algieba', 10.333, 19.84, 2.0, 130, 0xffcc80], ['Adhafera', 10.278, 23.42, 3.4, 270, 0xfff4e0],
      ['Rasalas', 9.879, 26.01, 3.9, 124, 0xffcc90], ['Algenubi', 9.764, 23.77, 3.0, 250, 0xffe0a0],
      ['Zosma', 11.235, 20.52, 2.6, 58, 0xf8f8ff], ['Denebola', 11.818, 14.57, 2.1, 36, 0xf8f8ff],
      ['Chertan', 11.237, 15.43, 3.3, 165, 0xf8f8ff]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0]],
      note: 'Il falcetto della testa del leone è un "punto interrogativo" rovesciato.' },
  };
  const SOLO = [
    ['Sirio', 6.752, -16.72, -1.46, 8.6, 0xd8e8ff, 'Cane Maggiore'],
    ['Vega', 18.616, 38.78, 0.03, 25, 0xdce8ff, 'Lira'],
    ['Stella Polare', 2.530, 89.26, 2.0, 433, 0xfff4d8, 'Orsa Minore'],
    ['Arturo', 14.261, 19.18, -0.05, 37, 0xffc080, 'Boote'],
    ['Altair', 19.846, 8.87, 0.76, 17, 0xf0f4ff, 'Aquila'],
    ['Aldebaran', 4.599, 16.51, 0.86, 65, 0xffa868, 'Toro'],
    ['Capella', 5.278, 45.99, 0.08, 43, 0xfff0c0, 'Auriga'],
  ];
  const EVENTS = [
    [-2560, 'si costruiva la Grande Piramide di Giza'], [-776, 'si correvano le prime Olimpiadi in Grecia'],
    [-753, 'secondo la leggenda veniva fondata Roma'], [-44, 'Giulio Cesare veniva assassinato'],
    [79, 'il Vesuvio seppelliva Pompei ed Ercolano'], [476, 'cadeva l’Impero Romano d’Occidente'],
    [800, 'Carlo Magno veniva incoronato imperatore'], [1000, 'i Vichinghi raggiungevano l’America'],
    [1088, 'nasceva l’Università di Bologna'], [1224, 'Federico II fondava l’Università di Napoli'],
    [1321, 'Dante completava la Divina Commedia'], [1492, 'Colombo attraversava l’Atlantico'],
    [1503, 'Leonardo iniziava la Gioconda'], [1610, 'Galileo puntava il telescopio verso Giove'],
    [1687, 'Newton pubblicava i Principia'], [1769, 'Watt brevettava la sua macchina a vapore'],
    [1861, 'nasceva il Regno d’Italia'], [1905, 'Einstein pubblicava la relatività ristretta'],
    [1915, 'Einstein completava la relatività generale'], [1945, 'finiva la Seconda guerra mondiale'],
    [1969, 'l’uomo sbarcava sulla Luna'], [1989, 'cadeva il Muro di Berlino'],
    [2007, 'usciva il primo iPhone'], [2019, 'veniva fotografato il primo buco nero, M87*'],
  ];

  const toVec = (ra, dec, R = 100) => {
    const a = (ra * 15) * Math.PI / 180, d = dec * Math.PI / 180;
    return new THREE.Vector3(Math.cos(d) * Math.cos(a) * R, Math.sin(d) * R, -Math.cos(d) * Math.sin(a) * R);
  };

  let renderer, scene, camera, w = 1, h = 1;
  const named = [];        // {name, const, ly, pos, col, mag}
  const groups = {};       // costellazione → {lines, label, center}
  let pickPts;
  const look = { yaw: -0.1, pitch: 0.03, tyaw: -0.1, tpitch: 0.03 };
  let planetarium = false, selected = null;

  const starVert = `
    attribute float size; attribute vec3 color; attribute float tw;
    varying vec3 vC; varying float vTw;
    uniform float uT, uPR;
    void main(){
      vC = color;
      vTw = 0.75 + 0.25*sin(uT*(1.5+tw*3.0) + tw*40.0);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = size * uPR * (0.8 + 0.2*vTw);
      gl_Position = projectionMatrix * mv;
    }`;
  const starFrag = `
    varying vec3 vC; varying float vTw;
    void main(){
      vec2 p = gl_PointCoord - 0.5; float d = length(p);
      float core = smoothstep(0.5, 0.0, d);
      float a = pow(core, 2.2) + smoothstep(0.08, 0.0, d);
      if(a < 0.01) discard;
      gl_FragColor = vec4(vC * vTw * a, a);
    }`;

  function makePoints(list) {
    const n = list.length;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), tw = new Float32Array(n);
    const c = new THREE.Color();
    list.forEach((s, i) => {
      pos.set([s.p.x, s.p.y, s.p.z], i * 3);
      c.setHex(s.c); col.set([c.r, c.g, c.b], i * 3);
      size[i] = s.s; tw[i] = Math.random();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    g.setAttribute('tw', new THREE.BufferAttribute(tw, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: starVert, fragmentShader: starFrag, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uPR: { value: 1 } },
    });
    return new THREE.Points(g, m);
  }

  const magSize = (m) => OZ.clamp(15 - m * 3.6, 3.5, 22);
  let bgPts, namedPts;

  function init() {
    const canvas = wrap.querySelector('canvas');
    renderer = OZ.makeRenderer(canvas);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
    camera.rotation.order = 'YXZ';

    // stelle di sfondo, più fitte sul piano galattico
    const ngp = toVec(12.857, 27.13, 1);
    const bg = [];
    const N = OZ.isTouch ? 3500 : 6000;
    while (bg.length < N) {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const v = new THREE.Vector3(s * Math.cos(t), u, s * Math.sin(t));
      const g = v.dot(ngp);
      if (Math.random() > 0.25 + 0.75 * Math.exp(-g * g * 18)) continue;
      const mag = 6.5 - Math.pow(Math.random(), 3.5) * 4;
      const warm = Math.random();
      bg.push({ p: v.multiplyScalar(110), c: warm < 0.2 ? 0xffd0a0 : warm > 0.85 ? 0xb8ccff : 0xe8eaf0, s: magSize(mag) * 0.5 });
    }
    bgPts = makePoints(bg); scene.add(bgPts);

    // stelle con nome + linee
    const all = [];
    Object.entries(C).forEach(([cname, def]) => {
      const pts = def.stars.map((s) => {
        const p = toVec(s[1], s[2]);
        const o = { name: s[0], cname, ly: s[4], p, c: s[5], s: magSize(s[3]), mag: s[3], note: def.note };
        named.push(o); all.push(o);
        return p;
      });
      const seg = [];
      def.lines.forEach(([a, b]) => { seg.push(pts[a].clone().multiplyScalar(0.995), pts[b].clone().multiplyScalar(0.995)); });
      const geo = new THREE.BufferGeometry().setFromPoints(seg);
      const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffb35c, transparent: true, opacity: 0.28 }));
      scene.add(lines);
      const center = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
      const label = document.createElement('button');
      label.className = 'sky-label'; label.textContent = cname;
      label.addEventListener('click', () => focusConst(cname));
      labelsEl.appendChild(label);
      groups[cname] = { lines, label, center };
    });
    SOLO.forEach((s) => {
      const o = { name: s[0], cname: s[6], ly: s[4], p: toVec(s[1], s[2]), c: s[5], s: magSize(s[3]), mag: s[3], note: '' };
      named.push(o); all.push(o);
    });
    namedPts = makePoints(all); scene.add(namedPts);
    pickPts = all;

    resize();
    bind(canvas);
    buildChips();
  }

  function resize() {
    const r = wrap.getBoundingClientRect(); w = r.width; h = r.height;
    const pr = Math.min(window.devicePixelRatio, OZ.isTouch ? 2 : 1.75);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 75 : 58; camera.updateProjectionMatrix();
    [bgPts, namedPts].forEach((p) => p && (p.material.uniforms.uPR.value = pr));
  }

  function dirToYawPitch(v) {
    const d = v.clone().normalize();
    return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y) };
  }

  function focusConst(name) {
    const g = groups[name];
    const yp = dirToYawPitch(g.center);
    planetarium = false; OZ.$('#planetBtn').classList.remove('on');
    // percorso più breve sullo yaw
    let dy = yp.yaw - look.tyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    look.tyaw += dy; look.tpitch = yp.pitch;
    Object.entries(groups).forEach(([k, gr]) => {
      gr.label.classList.toggle('on', k === name);
      gsap.to(gr.lines.material, { opacity: k === name ? 0.95 : 0.22, duration: 0.8 });
    });
    OZ.$$('#constList .chip').forEach((c) => c.classList.toggle('on', c.textContent === name));
    const brightest = named.filter((s) => s.cname === name).sort((a, b) => a.mag - b.mag)[0];
    showStar(brightest);
  }

  function showStar(s) {
    selected = s;
    const card = OZ.$('#starCard');
    const year = NOW - s.ly;
    let ev = null;
    for (const e of EVENTS) if (e[0] <= year) ev = e;
    const yTxt = year < 0 ? `${Math.round(-year)} a.C.` : `${Math.round(year)}`;
    OZ.$('#scConst').textContent = s.cname;
    OZ.$('#scName').textContent = s.name;
    OZ.$('#scLy').textContent = s.ly.toLocaleString('it-IT');
    let txt = `La luce che ti arriva stanotte è partita intorno al <b>${yTxt}</b>`;
    txt += ev && year - ev[0] < 150 ? `, più o meno quando ${ev[1]}.` : year < -2560 ? ', prima ancora delle piramidi.' : '.';
    if (s.ly > 400) txt += ' Se oggi esplodesse, lo sapremmo solo tra secoli.';
    if (s.note) txt += `<br><br><span style="color:#9b958c">${s.note}</span>`;
    OZ.$('#scText').innerHTML = txt;
    card.hidden = false;
    gsap.fromTo(card, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' });
  }

  function buildChips() {
    const list = OZ.$('#constList');
    Object.keys(C).forEach((k) => {
      const b = document.createElement('button'); b.className = 'chip'; b.textContent = k;
      b.addEventListener('click', () => focusConst(k));
      list.appendChild(b);
    });
  }

  function bind(canvas) {
    OZ.$('#starClose').addEventListener('click', () => { OZ.$('#starCard').hidden = true; });
    const pb = OZ.$('#planetBtn');
    const showPB = () => { if (OZ.gyroOn) pb.hidden = false; };
    document.addEventListener('oz:gyro', showPB); showPB();
    pb.addEventListener('click', () => {
      planetarium = !planetarium; pb.classList.toggle('on', planetarium);
      pb.textContent = planetarium ? '◉ Planetario attivo: punta il telefono' : '◎ Modalità planetario';
    });

    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: look.tyaw, pitch: look.tpitch, moved: 0 }; });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      const k = (camera.fov / 60) * 0.005;
      look.tyaw = drag.yaw + dx * k;
      if (e.pointerType !== 'touch') look.tpitch = OZ.clamp(drag.pitch + dy * k, -1.4, 1.4);
    });
    window.addEventListener('pointerup', (e) => {
      if (drag && drag.moved < 8 && e.target === canvas) pick(e);
      drag = null;
    });
    canvas.addEventListener('pointercancel', () => { drag = null; });
  }

  const v3 = new THREE.Vector3();
  function pick(e) {
    const r = wrap.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null, bd = 28;
    for (const s of pickPts) {
      v3.copy(s.p).project(camera);
      if (v3.z > 1) continue;
      const sx = (v3.x * 0.5 + 0.5) * w, sy = (-v3.y * 0.5 + 0.5) * h;
      const d = Math.hypot(sx - mx, sy - my);
      if (d < bd) { bd = d; best = s; }
    }
    if (best) {
      if (groups[best.cname]) {
        Object.entries(groups).forEach(([k, gr]) => {
          gr.label.classList.toggle('on', k === best.cname);
          gsap.to(gr.lines.material, { opacity: k === best.cname ? 0.95 : 0.22, duration: 0.8 });
        });
      }
      showStar(best);
    }
  }

  /* orientamento del dispositivo → quaternione camera (modalità planetario) */
  const zee = new THREE.Vector3(0, 0, 1), euler = new THREE.Euler(), q0 = new THREE.Quaternion();
  const q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  const qTarget = new THREE.Quaternion();
  function deviceQuat() {
    const o = OZ.orient, D = Math.PI / 180;
    const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    euler.set(o.beta * D, o.alpha * D, -o.gamma * D, 'YXZ');
    qTarget.setFromEuler(euler); qTarget.multiply(q1); qTarget.multiply(q0.setFromAxisAngle(zee, -so * D));
    return qTarget;
  }

  function update(dt, t) {
    if (planetarium && OZ.orient.has) {
      camera.quaternion.slerp(deviceQuat(), Math.min(1, dt * 8));
    } else {
      look.yaw += (look.tyaw - look.yaw) * Math.min(1, dt * 4);
      look.pitch += (look.tpitch - look.pitch) * Math.min(1, dt * 4);
      look.tyaw -= dt * 0.006;
      camera.rotation.set(look.pitch + OZ.tilt.y * 0.12, look.yaw - OZ.tilt.x * 0.2, 0, 'YXZ');
    }
    bgPts.material.uniforms.uT.value = t; namedPts.material.uniforms.uT.value = t;
    renderer.render(scene, camera);

    // etichette HTML
    for (const k in groups) {
      const g = groups[k];
      v3.copy(g.center).project(camera);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
      if (!vis) { g.label.style.opacity = '0'; g.label.style.pointerEvents = 'none'; continue; }
      const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
      g.label.style.opacity = '1'; g.label.style.pointerEvents = 'auto';
      g.label.style.transform = `translate(${x.toFixed(1)}px, ${(y + 26).toFixed(1)}px) translate(-50%, 0)`;
    }
  }

  if (OZ.hasGL) OZ.register({ el: wrap, init, update, resize: () => renderer && resize() });
})();
