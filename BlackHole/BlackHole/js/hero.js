/* =========================================================
   HERO — sequenza di frame guidata dallo scroll
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const FRAME_COUNT = window.OZ_FRAMES || 554;
  const HORIZON = 0.80;         // punto del video in cui si attraversa l'orizzonte
  const VIDEO_S = 55.33;        // durata originale del video (s)

  const canvas = OZ.$('#heroCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const set = () => (window.innerHeight > window.innerWidth * 1.05 ? 'm' : 'd');
  let folder = set();
  const frames = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  let current = -1, target = 0, progress = 0;
  let cw = 0, ch = 0;

  const src = (i) => `frames/${folder}/f${String(i).padStart(3, '0')}.webp`;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const r = canvas.getBoundingClientRect();
    cw = Math.round(r.width * dpr); ch = Math.round(r.height * dpr);
    canvas.width = cw; canvas.height = ch;
    ctx.imageSmoothingQuality = 'high';
    current = -1; draw();
  }

  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && loaded[i + d]) return i + d;
    }
    return -1;
  }

  function draw() {
    const i = nearestLoaded(target);
    if (i < 0 || i === current) return;
    const img = frames[i];
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(cw / iw, ch / ih);
    const w = iw * s, h = ih * s;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    current = i;
  }

  /* caricamento a passate: prima 1 frame su 8 (il sito parte subito), poi il resto */
  function loadAll(onFirstPass, onProgress) {
    const order = [];
    const seen = new Uint8Array(FRAME_COUNT);
    [8, 4, 2, 1].forEach((step) => {
      for (let i = 0; i < FRAME_COUNT; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
    });
    if (!seen[FRAME_COUNT - 1]) order.push(FRAME_COUNT - 1);
    const firstPass = Math.ceil(FRAME_COUNT / 8);
    let done = 0, next = 0, fired = false;
    const PAR = 6;

    function one() {
      if (next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => {
        if (img.naturalWidth) { frames[i] = img; loaded[i] = 1; }
        done++;
        if (!fired) {
          onProgress(Math.min(1, done / firstPass));
          if (done >= firstPass) { fired = true; onFirstPass(); }
        }
        if (Math.abs(i - target) < 12) { current = -1; draw(); }
        one();
      };
      img.src = src(i);
    }
    for (let k = 0; k < PAR; k++) one();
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

  const hud = {
    r: OZ.$('#hudR'), f: OZ.$('#hudF'), t: OZ.$('#hudT'), o: OZ.$('#hudO'), bar: OZ.$('#hudBar'),
  };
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

  /* --------- testi in sovrimpressione --------- */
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

  function onScroll(p) {
    progress = p;
    target = Math.round(p * (FRAME_COUNT - 1));
    draw();
    updateHUD(p);
    updateLines(p);
  }

  /* --------- parallasse giroscopio / mouse --------- */
  OZ.register({
    el: OZ.$('#hero'),
    init() {},
    update() {
      const t = OZ.tilt;
      canvas.style.transform = `translate3d(${(-t.x * 1.6).toFixed(3)}%, ${(-t.y * 1.6).toFixed(3)}%, 0) rotate(${(t.x * 0.8).toFixed(3)}deg)`;
    },
  });

  OZ.hero = {
    start(onReady, onProgress) {
      sizeCanvas();
      loadAll(onReady, onProgress);
    },
    initScroll() {
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * (OZ.isSmall() ? 6 : 7.5)),
        pin: true,
        pinSpacing: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (st) => onScroll(st.progress),
        onRefresh: (st) => onScroll(st.progress),
      });
      onScroll(0);
    },
    resize() {
      const f = set();
      if (f !== folder) { // orientamento cambiato: ricarica il set giusto
        folder = f; loaded.fill(0); frames.fill(undefined);
        loadAll(() => {}, () => {});
      }
      sizeCanvas();
    },
  };
  window.addEventListener('resize', () => OZ.hero.resize());
})();
