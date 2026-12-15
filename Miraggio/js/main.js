/* Avvio */
(function () {
  const body = document.body;
  let hasGsap = true;
  try { V.initCore(); } catch (e) {
    console.error(e); hasGsap = false; body.classList.add('no-anim');
    V.$$('[data-go],#dots a').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); const t = V.$(a.dataset.go || a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth' }); }));
  }
  try { if (hasGsap) V.initLate(); } catch (e) { console.error(e); body.classList.add('no-anim'); V.$$('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); }
  try { V.eqbg.init(); } catch (e) { console.error(e); }
  body.classList.add('in');

  const nav = V.$('#nav');
  addEventListener('scroll', () => { nav.classList.toggle('solid', scrollY > innerHeight * 0.9); }, { passive: true });
  V.$('#topBtn').addEventListener('click', () => { if (V.lenis) V.lenis.scrollTo(0, { duration: 2.4 }); else scrollTo({ top: 0, behavior: 'smooth' }); });

  // le "fact" entrano con un piccolo timbro
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('stamp'); io.unobserve(e.target); } }), { threshold: 0.5 });
    V.$$('.fact').forEach((f) => io.observe(f));
  }
})();
