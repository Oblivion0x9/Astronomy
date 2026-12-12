/* Nastri di formule, leggi che «timbrano», puntini di navigazione, livello audio per sezione */
(function () {
  /* puntini laterali */
  const dots = V.$('#dots');
  V.$$('[data-dot]').forEach((s) => { const a = document.createElement('a'); a.href = '#' + s.id; a.innerHTML = `<span>${s.dataset.dot}</span>`; dots.appendChild(a); });

  /* elenco finale delle leggi, copiato dalle schede */
  const list = V.$('#lawsList');
  V.$$('.law').forEach((l, i) => { const li = document.createElement('li'); li.className = 'reveal'; li.innerHTML = `<span>LEGGE ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]}</span><p>${l.querySelector('p').innerHTML}</p>`; list.appendChild(li); });

  /* nastri: scorrono da soli e più in fretta quando scorri; le formule appaiono e svaniscono */
  const ribbons = V.$$('.ribbon').map((r) => {
    const track = document.createElement('div'); track.className = 'track';
    const items = [...r.children]; items.forEach((s) => track.appendChild(s));
    items.forEach((s) => track.appendChild(s.cloneNode(true)));
    r.appendChild(track);
    return { r, track, x: 0, dir: +r.dataset.dir || 1, vis: false };
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => { const rb = ribbons.find((x) => x.r === e.target); if (rb) rb.vis = e.isIntersecting; }));
  ribbons.forEach((rb) => io.observe(rb.r));
  let lastY = scrollY, vel = 0, lastT = performance.now(), fadeT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const y = scrollY; vel += ((y - lastY) / Math.max(dt, 0.001) - vel) * 0.1; lastY = y;
    fadeT += dt;
    for (const rb of ribbons) {
      if (!rb.vis) continue;
      const w = rb.track.scrollWidth / 2 || 1;
      rb.x -= rb.dir * (28 + Math.abs(vel) * 0.15) * dt;
      if (rb.x < -w) rb.x += w; if (rb.x > 0) rb.x -= w;
      rb.track.style.transform = `translate3d(${rb.x.toFixed(1)}px,0,0)`;
      if (fadeT > 1.1) { const sp = rb.track.children; const k = Math.floor(Math.random() * sp.length); sp[k].classList.toggle('fade'); }
    }
    if (fadeT > 1.1) fadeT = 0;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* leggi: entrano con un colpo */
  const lio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; lio.unobserve(el);
    setTimeout(() => { el.classList.add('stamp'); V.audio.law(); }, 250);
  }), { threshold: 0.6 });
  V.$$('.law').forEach((l) => lio.observe(l));

  /* audio più forte nell'abisso, più basso nelle sezioni di studio; contatore finale */
  const hero = V.$('#hero'), fin = V.$('#finalEarth');
  setInterval(() => {
    const r = hero.getBoundingClientRect(); const inHero = r.bottom > innerHeight * 0.4;
    V.audio.setLevel(inHero ? 1 : 0.35);
    fin.innerHTML = `Mentre eri qui, sulla Terra sono passati <b>${V.fmtEarth(V.heroEarth())}</b>.`;
  }, 500);
})();
