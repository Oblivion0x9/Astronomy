/* Audio originale generato dal vivo: ticchettio (1 tic = 1 giorno sulla Terra), drone, organo grave, colpi delle leggi */
(function () {
  const TICK = 3600 / (7 * 365.25);          // 1 ora = 7 anni → 1 giorno terrestre ogni 1,408 s
  let ac = null, master, organBus, tickBus, lawBus, muted = false, next = 0, n = 0, level = 1, chordTimer = 0, voices = [];
  const listeners = [];
  const CHORDS = [[55, 82.41, 110, 130.81], [43.65, 87.31, 110, 130.81], [36.71, 73.42, 87.31, 110], [41.2, 82.41, 98, 123.47]]; // Lam, Fa, Rem, Mim (gravi)

  function start() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(master);
    // riverbero sintetico
    const conv = ac.createConvolver(), len = ac.sampleRate * 3.2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    conv.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.35; conv.connect(wet).connect(comp);
    organBus = ac.createGain(); organBus.gain.value = 0.0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; organBus.connect(lp); lp.connect(comp); lp.connect(conv);
    tickBus = ac.createGain(); tickBus.gain.value = 0.9; tickBus.connect(comp); tickBus.connect(conv);
    lawBus = ac.createGain(); lawBus.gain.value = 0.8; lawBus.connect(comp); lawBus.connect(conv);
    // organo: 4 canne con armoniche, accordi che cambiano lentamente
    for (let k = 0; k < 4; k++) {
      const g = ac.createGain(); g.gain.value = 0; g.connect(organBus);
      const oscs = [1, 2, 3, 4, 6].map((h, i) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = CHORDS[0][k] * h; o.detune.value = (Math.random() - 0.5) * 6; og.gain.value = [1, 0.5, 0.28, 0.16, 0.07][i]; o.connect(og).connect(g); o.start(); return { o, h }; });
      voices.push({ g, oscs });
    }
    // rombo profondo
    const nb = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), nd = nb.getChannelData(0); let b = 0; for (let i = 0; i < nd.length; i++) { b = 0.995 * b + 0.05 * (Math.random() * 2 - 1); nd[i] = b; }
    const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true; const nf = ac.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 70; const ng = ac.createGain(); ng.gain.value = 0.9; ns.connect(nf).connect(ng).connect(comp); ns.start();
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.04; const lg = ac.createGain(); lg.gain.value = 0.35; lfo.connect(lg).connect(organBus.gain); lfo.start();
    setChord(0, 0.01);
    organBus.gain.setTargetAtTime(0.55, ac.currentTime, 8);
    master.gain.setTargetAtTime(muted ? 0 : 0.85, ac.currentTime, 2);
    next = ac.currentTime + 1.2;
    V.$('#muteBtn').hidden = false;
    loop();
  }
  function setChord(i, tc) {
    const ch = CHORDS[i % CHORDS.length], now = ac.currentTime;
    voices.forEach((v, k) => {
      v.oscs.forEach(({ o, h }) => o.frequency.setTargetAtTime(ch[k] * h, now, tc));
      v.g.gain.setTargetAtTime(k === 0 ? 0.32 : 0.16, now, 3);
    });
  }
  // un tic: clic secco + corpo legnoso; tic e tac leggermente diversi
  function tick(when) {
    const alt = n % 2;
    const len = 0.03, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    const s = ac.createBufferSource(); s.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = alt ? 2300 : 2900; bp.Q.value = 6;
    const g = ac.createGain(); g.gain.value = 0.9;
    s.connect(bp).connect(g).connect(tickBus); s.start(when);
    const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(alt ? 820 : 990, when); o.frequency.exponentialRampToValueAtTime(400, when + 0.04);
    og.gain.setValueAtTime(0.0001, when); og.gain.exponentialRampToValueAtTime(0.18, when + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
    o.connect(og).connect(tickBus); o.start(when); o.stop(when + 0.08);
  }
  function loop() {
    if (!ac) return;
    const now = ac.currentTime;
    while (next < now + 0.15) {
      tick(next); const delay = Math.max(0, (next - now) * 1000), k = n;
      setTimeout(() => listeners.forEach((f) => f(k)), delay);
      next += TICK; n++;
    }
    chordTimer += 0.05; if (chordTimer > 22) { chordTimer = 0; setChord(Math.floor(now / 22), 4); }
    setTimeout(loop, 50);
  }
  // colpo grave per ogni legge
  function law() {
    if (!ac || muted) return;
    const now = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(70, now); o.frequency.exponentialRampToValueAtTime(30, now + 0.9);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(1.0, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    o.connect(g).connect(lawBus); o.start(now); o.stop(now + 1.7);
    const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = 'sawtooth'; o2.frequency.value = 55;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, now); f.frequency.exponentialRampToValueAtTime(80, now + 1.2);
    g2.gain.setValueAtTime(0.0001, now); g2.gain.exponentialRampToValueAtTime(0.35, now + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    o2.connect(f).connect(g2).connect(lawBus); o2.start(now); o2.stop(now + 1.5);
  }
  // livello: 1 nell'abisso, più basso nelle sezioni di studio
  function setLevel(x) {
    if (!ac) return; level = x;
    organBus && organBus.gain.setTargetAtTime(0.18 + 0.4 * x, ac.currentTime, 1.5);
    tickBus && tickBus.gain.setTargetAtTime(0.35 + 0.6 * x, ac.currentTime, 1.5);
  }
  V.$('#muteBtn').addEventListener('click', (e) => {
    muted = !muted; e.currentTarget.classList.toggle('off', muted);
    if (ac) master.gain.setTargetAtTime(muted ? 0 : 0.85, ac.currentTime, 0.25);
  });
  V.audio = { start, law, setLevel, onTick: (f) => listeners.push(f), TICK, get on() { return !!ac && !muted; } };
})();
