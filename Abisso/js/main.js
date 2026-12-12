/* Avvio */
(function () {
  const body = document.body;
  let hasGsap = true;
  try { V.initCore(); } catch (e) {
    console.error(e); hasGsap = false; body.classList.add('no-anim');
    V.$$('#dots a').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); V.$(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' }); }));
  }
  if (V.lenis) V.lenis.stop();
  try { if (hasGsap) V.initLate(); } catch (e) { console.error(e); body.classList.add('no-anim'); }
  function enter(sound) {
    if (V.isTouch && V.enableGyro) V.enableGyro();
    if (sound) V.audio.start();
    V.hero.start();
    V.$('#gate').classList.add('off');
    body.classList.remove('locked');
    if (V.lenis) V.lenis.start();
    try { V.eqbg.init(); } catch (e) { console.error(e); }
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  V.$('#enterBtn').addEventListener('click', () => enter(true));
  V.$('#enterSilent').addEventListener('click', () => enter(false));
  V.$('#topBtn').addEventListener('click', () => { if (V.lenis) V.lenis.scrollTo(0, { duration: 3 }); else scrollTo({ top: 0, behavior: 'smooth' }); });
})();
