/* Avvio: blocca lo scroll durante la caduta, poi libera il sito */
(function () {
  const body = document.body;
  let started = false;
  try { V.initCore(); } catch (e) {
    console.error(e);
    // senza librerie (CDN bloccato): scroll nativo e scene comunque attive
    V.lenis = null;
    V.initLate = V.initLate || (() => {});
    setInterval(() => {}, 1e9);
  }
  if (V.lenis) V.lenis.stop();

  function unlock() {
    body.classList.remove('locked');
    if (V.lenis) V.lenis.start();
    if (!started) {
      started = true;
      try { V.initLate(); } catch (e) { console.error(e); V.$$('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); }
      try { V.eqbg.init(); } catch (e) { console.error(e); }
    }
    if (V.motionStart) V.motionStart();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  V.intro.onDone(unlock);

  V.$('#againBtn').addEventListener('click', () => {
    if (V.lenis) V.lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    if (V.lenis) V.lenis.stop();
    body.classList.add('locked');
    V.intro.again();
  });

  /* finale: polvere che spiraleggia verso un punto e scompare */
  const cv = V.$('#endCanvas');
  const P = Array.from({ length: 700 }, () => ({ r: 0.1 + Math.random(), a: Math.random() * 6.28, z: Math.random() }));
  V.register({
    el: cv, init() {},
    update(dt) {
      const { ctx, w, h } = V.fit2D(cv, 1.5);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, w, h);
      const R = Math.max(w, h) * 0.6, cx = w / 2, cy = h * 0.5;
      for (const p of P) {
        p.a += dt * 0.6 / Math.pow(p.r, 1.5); p.r -= dt * 0.03 / p.r;
        if (p.r < 0.03) { p.r = 1 + Math.random() * 0.2; p.a = Math.random() * 6.28; }
        const x = cx + Math.cos(p.a) * p.r * R, y = cy + Math.sin(p.a) * p.r * R * 0.42;
        const k = 1 - p.r;
        ctx.fillStyle = `rgba(255,${Math.round(122 + 100 * (1 - k))},${Math.round(46 + 120 * (1 - k))},${0.15 + k * 0.6})`;
        ctx.fillRect(x, y, 1.4 + k * 1.2, 1.4 + k * 1.2);
      }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * 0.035, 0, Math.PI * 2); ctx.fill();
    },
  });
})();
