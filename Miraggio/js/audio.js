/* Suono grave del buco nero: cresce avvicinandosi (scroll nella landing), sfuma scendendo nel sito.
   Sintetizzato dal vivo. Parte al primo gesto dell'utente (autoplay bloccato dai browser). */
(function () {
  let ctx = null, master = null, lp = null, started = false, muted = false, userGain = 0.9, cur = 0, raf = 0;
  function build() {
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 95; lp.Q.value = 5; lp.connect(master);
    const dg = ctx.createGain(); dg.gain.value = 0.55; dg.connect(lp);
    // la "nota più bassa dell'universo": sub-bass con battimenti
    [30.87, 31.05, 46.25].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(dg); o.start(); });
    // rombo
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = nb.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = 0.98 * b + 0.04 * (Math.random() * 2 - 1); d[i] = b; }
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 70;
    const ng = ctx.createGain(); ng.gain.value = 0.6; ns.connect(nf).connect(ng).connect(master); ns.start();
    // respiro lento sul filtro
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = ctx.createGain(); lg.gain.value = 22; lfo.connect(lg).connect(lp.frequency); lfo.start();
  }
  function start() {
    if (started) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    started = true; build(); if (ctx.resume) ctx.resume();
    const mb = V.$('#muteBtn'); if (mb) mb.hidden = false;
    loop();
  }
  // livello in base allo scroll: cresce nella landing, sfuma appena si scende sotto
  function level() {
    const hero = V.$('#hero'); if (!hero) return 0;
    const H = hero.offsetHeight - innerHeight, y = scrollY;
    if (y <= H) { const p = H > 0 ? y / H : 0; return 0.18 + 0.82 * (p * p * (3 - 2 * p)); }
    return Math.max(0, 1 - (y - H) / (innerHeight * 1.4));
  }
  function loop() {
    if (!ctx) return;
    cur += (level() - cur) * 0.08;
    master.gain.setTargetAtTime(muted ? 0 : cur * userGain, ctx.currentTime, 0.12);
    raf = requestAnimationFrame(loop);
  }
  ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach((ev) => addEventListener(ev, start, { once: true, passive: true }));
  const mb = V.$('#muteBtn');
  if (mb) mb.addEventListener('click', () => { muted = !muted; mb.classList.toggle('off', muted); mb.textContent = muted ? '♪̸' : '♪'; if (!started) start(); });
  V.audio = { start, get on() { return !!ctx && !muted; } };
})();
