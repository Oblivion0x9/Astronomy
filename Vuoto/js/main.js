/* VUOTO — avvio */
(function () {
  const ld = V.$('#loader'), pct = V.$('#ldPct');
  if (!window.gsap || !window.Lenis) { V.$('.ld-txt').textContent = 'Serve internet per caricare le librerie'; return; }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  V.initCore(); V.lenis.stop();
  let started = false;
  function go() {
    if (started) return; started = true; pct.textContent = '100';
    setTimeout(() => {
      ld.classList.add('done'); document.body.classList.remove('loading');
      V.hero.scroll(); V.initLate(); V.lenis.start(); ScrollTrigger.refresh();
      gsap.from('h1', { letterSpacing: '0.6em', opacity: 0, duration: 2.2, ease: 'expo.out' });
      gsap.from('.eyebrow, .h-sub, .mouse, .hud', { opacity: 0, y: 16, duration: 1.2, delay: 0.6, stagger: 0.1 });
    }, 350);
  }
  V.hero.start(go, (p) => { pct.textContent = Math.round(p * 100); });
  setTimeout(go, 14000);
  V.$('#backTop').addEventListener('click', () => V.lenis.scrollTo(0, { duration: 9 }));
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
