/* Avvio DELTA-V */
(function () {
  const body = document.body;

  // stato + link dalla config
  try {
    const c = { verde: '#7dffb0', ambra: '#ffb347', rosso: '#ff5a6e' }[DV.stato.colore] || '#888';
    const ns = V.$('#navStato'); ns.style.setProperty('--c', c); ns.querySelector('b').textContent = DV.stato.testo;
    const fl = V.$('#footLinks'); if (fl) DV.link.forEach(l => { const a = document.createElement('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.nome; fl.appendChild(a); });
  } catch (e) { console.error(e); }

  // dots laterali dalle sezioni con data-dot
  try {
    const dots = V.$('#dots');
    V.$$('section[data-dot]').forEach(s => { const a = document.createElement('a'); a.href = '#' + s.id; a.innerHTML = '<span>' + s.dataset.dot + '</span>'; dots.appendChild(a); });
  } catch (e) { console.error(e); }

  let hasGsap = true;
  try { V.initCore(); } catch (e) {
    console.error(e); hasGsap = false; body.classList.add('no-anim');
    V.$$('[data-go],#dots a').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); const t = V.$(a.dataset.go || a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth' }); }));
  }
  try { if (hasGsap) V.initLate(); } catch (e) { console.error(e); body.classList.add('no-anim'); V.$$('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); }
  body.classList.add('in');

  const nav = V.$('#nav');
  addEventListener('scroll', () => { nav.classList.toggle('solid', scrollY > innerHeight * 0.9); }, { passive: true });
  const tb = V.$('#topBtn'); if (tb) tb.addEventListener('click', () => { if (V.lenis) V.lenis.scrollTo(0, { duration: 2.4 }); else scrollTo({ top: 0, behavior: 'smooth' }); });
})();
