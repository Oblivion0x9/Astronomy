/* =========================================================
   ORIZZONTE — core: utilità, giroscopio, scene manager, scroll
   ========================================================= */
window.OZ = (function () {
  const OZ = {};
  const mq = (q) => window.matchMedia(q).matches;

  OZ.isTouch = mq('(hover: none), (pointer: coarse)');
  OZ.isSmall = () => window.innerWidth < 760;
  OZ.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  OZ.lerp = (a, b, t) => a + (b - a) * t;
  OZ.smooth = (e0, e1, x) => { const t = OZ.clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  OZ.$ = (s, r = document) => r.querySelector(s);
  OZ.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* formattazione numeri all'italiana */
  OZ.fmt = (v, d = 2) => Number(v).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* durate leggibili */
  OZ.fmtDur = (s) => {
    if (!isFinite(s)) return '∞';
    const a = Math.abs(s);
    if (a < 1e-6) return OZ.fmt(s * 1e9, 1) + ' ns';
    if (a < 1e-3) return OZ.fmt(s * 1e6, 1) + ' µs';
    if (a < 1) return OZ.fmt(s * 1e3, 1) + ' ms';
    if (a < 60) return OZ.fmt(s, 1) + ' s';
    if (a < 3600) return OZ.fmt(s / 60, 1) + ' min';
    if (a < 86400) return OZ.fmt(s / 3600, 1) + ' ore';
    if (a < 86400 * 365.25) return OZ.fmt(s / 86400, 1) + ' giorni';
    const y = s / (86400 * 365.25);
    if (y < 1e4) return OZ.fmt(y, y < 10 ? 1 : 0) + ' anni';
    if (y < 1e6) return OZ.fmt(y / 1e3, 1) + ' mila anni';
    if (y < 1e9) return OZ.fmt(y / 1e6, 1) + ' mln di anni';
    if (y < 1e12) return OZ.fmt(y / 1e9, 1) + ' mld di anni';
    return y.toExponential(1).replace('.', ',') + ' anni';
  };

  OZ.fmtLen = (m) => {
    const a = Math.abs(m);
    if (a < 1) return OZ.fmt(m * 100, 1) + ' cm';
    if (a < 1000) return OZ.fmt(m, 0) + ' m';
    if (a < 1e9) return OZ.fmt(m / 1000, 0) + ' km';
    if (a < 1.496e11 * 0.5) return OZ.fmt(m / 1e9, 1) + ' mln km';
    return OZ.fmt(m / 1.496e11, 1) + ' UA';
  };

  /* canvas 2D nitido su schermi retina */
  OZ.fit2D = (canvas, cap = 2) => {
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  };

  /* =======================================================
     GIROSCOPIO + mouse → OZ.tilt (x,y in -1..1, smussati)
     ======================================================= */
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  OZ.tilt = tilt;
  OZ.orient = { alpha: 0, beta: 0, gamma: 0, has: false };
  OZ.gyroOn = false;
  let base = null;

  function onOrient(e) {
    if (e.beta == null) return;
    OZ.orient.alpha = e.alpha || 0; OZ.orient.beta = e.beta; OZ.orient.gamma = e.gamma || 0; OZ.orient.has = true;
    if (!base) base = { b: e.beta, g: e.gamma || 0 };
    const portrait = window.innerHeight >= window.innerWidth;
    let gx = (e.gamma || 0) - base.g, gy = e.beta - base.b;
    if (!portrait) { const t = gx; gx = gy; gy = -t; }
    tilt.tx = OZ.clamp(gx / 28, -1, 1);
    tilt.ty = OZ.clamp(gy / 28, -1, 1);
    // ricalibrazione lenta: la posizione "neutra" segue come tieni il telefono
    base.b += (e.beta - base.b) * 0.004;
    base.g += ((e.gamma || 0) - base.g) * 0.004;
  }

  function enableGyro() {
    const D = window.DeviceOrientationEvent;
    const start = () => {
      window.addEventListener('deviceorientation', onOrient, true);
      OZ.gyroOn = true; base = null;
      const btn = OZ.$('#gyroBtn');
      btn.classList.add('on'); btn.querySelector('.pill-txt').textContent = 'Giroscopio attivo';
      document.dispatchEvent(new CustomEvent('oz:gyro'));
    };
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then((s) => { if (s === 'granted') start(); }).catch(() => {});
    } else start();
  }
  OZ.enableGyro = enableGyro;

  function initGyroButton() {
    const btn = OZ.$('#gyroBtn');
    if (!OZ.isTouch || !('DeviceOrientationEvent' in window)) return;
    btn.hidden = false;
    btn.addEventListener('click', () => { if (!OZ.gyroOn) enableGyro(); else { base = null; } });
    // Android: nessun permesso richiesto, attiva subito
    if (typeof window.DeviceOrientationEvent.requestPermission !== 'function') enableGyro();
  }

  window.addEventListener('pointermove', (e) => {
    if (OZ.gyroOn || e.pointerType === 'touch') return;
    tilt.tx = (e.clientX / window.innerWidth) * 2 - 1;
    tilt.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* =======================================================
     SCENE MANAGER — ogni scena gira solo quando è visibile
     ======================================================= */
  const scenes = [];
  OZ.register = (scene) => {
    scene.visible = false; scene.ready = false;
    scenes.push(scene);
    return scene;
  };

  let io;
  function initObserver() {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const s = scenes.find((x) => x.el === en.target);
        if (!s) return;
        s.visible = en.isIntersecting;
        if (s.visible && !s.ready) { s.ready = true; try { s.init && s.init(); } catch (err) { console.error(err); } }
        if (s.onVisible) s.onVisible(s.visible);
      });
    }, { rootMargin: '200px 0px' });
    scenes.forEach((s) => io.observe(s.el));
  }

  let last = performance.now();
  OZ.time = 0;
  function tick() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    OZ.time += dt;
    const k = 1 - Math.pow(0.0015, dt);
    tilt.x += (tilt.tx - tilt.x) * k;
    tilt.y += (tilt.ty - tilt.y) * k;
    for (const s of scenes) if (s.visible && s.ready && s.update) {
      try { s.update(dt, OZ.time); } catch (err) { console.error(err); s.update = null; }
    }
    // cursore
    cur.x += (cur.tx - cur.x) * 0.35; cur.y += (cur.ty - cur.y) * 0.35;
    cur.rx += (cur.tx - cur.rx) * 0.15; cur.ry += (cur.ty - cur.ry) * 0.15;
    if (cur.dot) {
      cur.dot.style.transform = `translate(${cur.x}px,${cur.y}px) translate(-50%,-50%)`;
      cur.ring.style.transform = `translate(${cur.rx}px,${cur.ry}px) translate(-50%,-50%)`;
    }
  }

  /* resize condiviso */
  let rT;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { scenes.forEach((s) => s.ready && s.resize && s.resize()); }, 120);
  });

  /* =======================================================
     CURSORE PERSONALIZZATO
     ======================================================= */
  const cur = { x: -100, y: -100, rx: -100, ry: -100, tx: -100, ty: -100 };
  function initCursor() {
    if (OZ.isTouch) return;
    const c = OZ.$('#cursor');
    cur.dot = c.querySelector('.c-dot'); cur.ring = c.querySelector('.c-ring');
    window.addEventListener('pointermove', (e) => { cur.tx = e.clientX; cur.ty = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest('button, a, input, .sky-label, [data-scene] canvas');
      c.classList.toggle('hover', !!hit);
    });
  }

  /* =======================================================
     SCROLL: Lenis + GSAP ScrollTrigger
     ======================================================= */
  function initScroll() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
    });
    OZ.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => { lenis.raf(t * 1000); tick(); });
    gsap.ticker.lagSmoothing(0);

    OZ.$$('[data-scrollto], #sidenav a').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = a.getAttribute('data-scrollto') || a.getAttribute('href');
        lenis.scrollTo(target, { duration: 2.2 });
      });
    });
  }

  /* reveal + nav attiva */
  function initReveals() {
    OZ.$$('.reveal').forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
    const links = OZ.$$('#sidenav a');
    links.forEach((a) => {
      const sec = OZ.$(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: (st) => { if (st.isActive) { links.forEach((l) => l.classList.remove('on')); a.classList.add('on'); } },
      });
    });
    // titoli h2: le parole entrano una a una
    OZ.$$('.sec-head h2, .panel h2').forEach((h) => {
      gsap.from(h, { letterSpacing: '0.06em', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
    });
  }

  /* slider: riempimento colorato */
  OZ.paintRange = (inp) => {
    const p = ((inp.value - inp.min) / (inp.max - inp.min)) * 100;
    inp.style.setProperty('--p', p + '%');
  };
  function initRanges() {
    OZ.$$('input[type=range]').forEach((inp) => {
      OZ.paintRange(inp);
      inp.addEventListener('input', () => OZ.paintRange(inp));
    });
  }

  /* KaTeX */
  OZ.tex = (el, src, display = true) => {
    try { katex.render(src, el, { displayMode: display, throwOnError: false, output: 'html' }); }
    catch (e) { el.textContent = src; }
  };
  function initTex() {
    if (!window.katex) return;
    OZ.$$('[data-tex]').forEach((el) => OZ.tex(el, el.getAttribute('data-tex')));
  }

  /* flip cards */
  function initFlips() {
    document.addEventListener('click', (e) => {
      const f = e.target.closest('.flip, .eq-card');
      if (f) f.classList.toggle('on');
    });
  }

  /* pannelli sopra le scene 3D: richiudibili su mobile */
  function initPanels() {
    OZ.$$('.scene-section .panel').forEach((panel) => {
      const b = document.createElement('button');
      b.className = 'panel-toggle';
      b.setAttribute('aria-expanded', 'true');
      b.innerHTML = '<span>Nascondi</span><i>▾</i>';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const closed = panel.classList.toggle('collapsed');
        b.setAttribute('aria-expanded', String(!closed));
        b.querySelector('span').textContent = closed ? 'Mostra' : 'Nascondi';
        if (!closed) gsap.fromTo(panel.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.03, clearProps: 'transform' });
        if (closed) { const r = panel.getBoundingClientRect(); if (r.top < 60 && OZ.lenis) OZ.lenis.scrollTo(panel, { offset: -80, duration: 0.8 }); }
        setTimeout(() => ScrollTrigger.refresh(), 60);
      });
      panel.appendChild(b);
    });
  }

  OZ.initCore = () => {
    initPanels();
    initTex();
    initScroll();
    initCursor();
    initGyroButton();
    initRanges();
    initFlips();
  };
  OZ.initLate = () => {
    initReveals();
    initObserver();
  };

  /* WebGL disponibile? */
  OZ.hasGL = (() => {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
    catch (e) { return false; }
  })();

  /* renderer three.js condiviso nelle impostazioni */
  OZ.makeRenderer = (canvas, opts = {}) => {
    const r = new THREE.WebGLRenderer({
      canvas, antialias: opts.antialias ?? !OZ.isTouch, alpha: false,
      powerPreference: 'high-performance',
    });
    r.setClearColor(0x030303, 1);
    return r;
  };

  /* qualità adattiva: abbassa la risoluzione se il frame è lento */
  OZ.adaptive = (min, max, start) => {
    const q = { scale: start, min, max, acc: 0, n: 0 };
    q.sample = (dt) => {
      q.acc += dt; q.n++;
      if (q.n >= 30) {
        const avg = q.acc / q.n; q.acc = 0; q.n = 0;
        if (avg > 1 / 45 && q.scale > q.min) { q.scale = Math.max(q.min, q.scale * 0.85); return true; }
        if (avg < 1 / 58 && q.scale < q.max) { q.scale = Math.min(q.max, q.scale * 1.06); return true; }
      }
      return false;
    };
    return q;
  };

  return OZ;
})();
