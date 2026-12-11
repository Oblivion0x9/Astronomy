/* Ingresso: sequenza di fotogrammi guidata dallo scroll (sticky, niente pin) */
(function () {
  const N = 240;
  const cv = V.$('#heroCanvas'), ctx = cv.getContext('2d', { alpha: false });
  const set = () => (innerHeight > innerWidth * 1.05 ? 'm' : 'd');
  let folder = set();
  let frames = new Array(N), loaded = new Uint8Array(N), cur = -1, target = 0, cw = 0, ch = 0;
  const src = (i) => `frames/${folder}/f${String(i).padStart(3, '0')}.webp`;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cw = Math.round(cv.clientWidth * dpr); ch = Math.round(cv.clientHeight * dpr);
    cv.width = cw; cv.height = ch; cur = -1; draw();
  }
  function nearest(i) {
    if (loaded[i]) return i;
    for (let d = 1; d < N; d++) { if (i - d >= 0 && loaded[i - d]) return i - d; if (i + d < N && loaded[i + d]) return i + d; }
    return -1;
  }
  function draw() {
    const i = nearest(target); if (i < 0 || i === cur) return;
    const im = frames[i], s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); cur = i;
  }
  function load(onFirst, onProg) {
    const order = [], seen = new Uint8Array(N);
    [8, 4, 2, 1].forEach((st) => { for (let i = 0; i < N; i += st) if (!seen[i]) { seen[i] = 1; order.push(i); } });
    if (!seen[N - 1]) order.push(N - 1);
    const first = Math.ceil(N / 8); let done = 0, next = 0, fired = false;
    const one = () => {
      if (next >= order.length) return;
      const i = order[next++], im = new Image(); im.decoding = 'async';
      im.onload = im.onerror = () => {
        if (im.naturalWidth) { frames[i] = im; loaded[i] = 1; }
        done++;
        if (!fired) { onProg(Math.min(1, done / first)); if (done >= first) { fired = true; onFirst(); } }
        if (Math.abs(i - target) < 10) { cur = -1; draw(); }
        one();
      };
      im.src = src(i);
    };
    for (let k = 0; k < 6; k++) one();
  }

  const lines = V.$$('.h-line').map((el) => { const [a, b] = el.dataset.r.split(',').map(Number); return { el, a, b, first: el.classList.contains('first') }; });
  const hud = { d: V.$('#hudD'), n: V.$('#hudN'), s: V.$('#hudS'), bar: V.$('#hudBar') };
  function onP(p) {
    target = Math.round(p * (N - 1)); draw();
    const F = 0.025;
    for (const L of lines) {
      const o = L.first ? 1 - V.smooth(L.b - F, L.b, p) : V.smooth(L.a, L.a + F, p) * (1 - V.smooth(L.b - F, L.b, p));
      L.el.style.opacity = o.toFixed(3); L.el.style.visibility = o > 0.002 ? 'visible' : 'hidden';
      const y = (1 - o) * 24 * (p > (L.a + L.b) / 2 ? -1 : 1);
      L.el.style.transform = `translateY(${y}px)`;
    }
    // HUD
    if (p < 0.46) { const z = 62 * Math.exp(-4.08 * Math.pow(p / 0.46, 1.8)); hud.d.textContent = V.fmt(z * 0.8, 2) + ' UA'; hud.n.textContent = '3'; hud.s.textContent = p > 0.3 ? 'distorto' : 'stabile'; }
    else if (p < 0.6) { hud.d.textContent = '0,00 UA'; hud.n.textContent = '3 → ?'; hud.s.textContent = 'perso'; }
    else { hud.d.textContent = '∞'; hud.n.textContent = p > 0.75 ? '4?' : '4'; hud.s.textContent = p > 0.85 ? 'nessuno' : 'eco'; }
    hud.s.classList.toggle('warn', p >= 0.3); hud.n.classList.toggle('warn', p >= 0.46);
    hud.bar.style.width = (p * 100).toFixed(2) + '%';
  }

  V.register({ el: V.$('#hero'), update() {
    cv.style.transform = `translate3d(${(-V.tilt.x * 1.4).toFixed(2)}%,${(-V.tilt.y * 1.4).toFixed(2)}%,0)`;
  } });

  V.hero = {
    start(onFirst, onProg) { size(); load(onFirst, onProg); },
    scroll() {
      ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', onUpdate: (st) => onP(st.progress), onRefresh: (st) => onP(st.progress) });
      onP(0);
    },
  };
  addEventListener('resize', () => {
    const f = set();
    if (f !== folder) { folder = f; frames = new Array(N); loaded = new Uint8Array(N); load(() => {}, () => {}); }
    size();
  });
})();
