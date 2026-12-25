/* =========================================================
   ORIZZONTE — avvio
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const loader = OZ.$('#loader'), pct = OZ.$('#loaderPct');

  if (!window.gsap || !window.Lenis || !window.THREE) {
    OZ.$('.loader-title').textContent = 'Serve una connessione internet per caricare le librerie';
    return;
  }

  document.body.classList.add('loading');
  OZ.initCore();
  OZ.lenis.stop();
  window.scrollTo(0, 0);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  let started = false;
  const shown = { v: 0 };
  function reveal() {
    if (started) return; started = true;
    gsap.to(shown, { v: 100, duration: 0.4, onUpdate: () => { pct.textContent = Math.round(shown.v); } });
    setTimeout(() => {
      loader.classList.add('done');
      document.body.classList.remove('loading');
      OZ.hero.initScroll();
      OZ.initLate();
      OZ.lenis.start();
      ScrollTrigger.refresh();
      // ingresso del titolo
      gsap.from('.hero-title span', { yPercent: 110, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12 });
      gsap.from('.hero-copy .kicker, .hero-sub, .scroll-hint', { opacity: 0, y: 20, duration: 1.2, delay: 0.5, stagger: 0.1 });
      gsap.from('.hud', { opacity: 0, x: 30, duration: 1.2, delay: 0.8 });
    }, 450);
  }

  OZ.hero.start(reveal, (p) => {
    gsap.to(shown, { v: p * 100, duration: 0.3, overwrite: true, onUpdate: () => { pct.textContent = Math.round(shown.v); } });
  });
  setTimeout(reveal, 15000); // non restare mai bloccato sul loader

  // pulsante finale: torna su facendo scorrere il video all'indietro
  OZ.$('#rewind').addEventListener('click', () => {
    OZ.lenis.scrollTo(0, { duration: 9, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
