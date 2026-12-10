/* =========================================================
   10 · EQUAZIONI — carte che si girano
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const CARDS = [
    ['E = mc^2', 'Massa-energia', 'Massa ed energia sono la stessa cosa. Un solo grammo di materia contiene l’energia di circa 21 kilotoni di tritolo, più della bomba di Hiroshima.'],
    ['\\gamma = \\frac{1}{\\sqrt{1-v^2/c^2}}', 'Fattore di Lorentz', 'Dice di quanto rallenta il tempo e si accorcia lo spazio quando ti muovi. A 0,99 c vale 7: un anno tuo sono 7 anni per chi è rimasto fermo.'],
    ['G_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}', 'Equazioni di campo', 'Dieci equazioni in una. Descrivono come materia ed energia curvano lo spaziotempo: da qui nascono buchi neri, onde gravitazionali ed espansione dell’universo.'],
    ['r_s = \\frac{2GM}{c^2}', 'Raggio di Schwarzschild', 'Se comprimi una massa sotto questo raggio diventa un buco nero. Per te (70 kg) sarebbe circa 10⁻²⁵ m: miliardi di volte più piccolo di un protone.'],
    ['T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}', 'Radiazione di Hawking', 'I buchi neri non sono del tutto neri: emettono una debole radiazione e lentamente evaporano. Più sono piccoli, più sono caldi. Uno di massa solare è a soli 60 miliardesimi di grado.'],
    ['S_{BH} = \\frac{k_B c^3 A}{4 G \\hbar}', 'Entropia di un buco nero', 'L’informazione di un buco nero è proporzionale alla sua superficie, non al volume. Questa idea ha portato al principio olografico: forse il nostro universo 3D è "scritto" su un bordo 2D.'],
    ['S = k_B \\ln \\Omega', 'Entropia di Boltzmann', 'È incisa sulla tomba di Ludwig Boltzmann a Vienna. Spiega perché il tempo ha una direzione: il disordine ha semplicemente molti più modi di esistere.'],
    ['\\Delta x\\,\\Delta p \\geq \\frac{\\hbar}{2}', 'Principio di indeterminazione', 'Non puoi conoscere insieme con precisione assoluta posizione e velocità di una particella. Non è un limite degli strumenti: è come è fatta la natura.'],
  ];
  const box = OZ.$('#eqCards');
  CARDS.forEach(([tex, title, txt], i) => {
    const b = document.createElement('button');
    b.className = 'eq-card reveal';
    b.innerHTML = `<div class="f-in"><div class="f-front"><div class="eqf"></div><div><b>${title}</b><br><small>tocca per girare</small></div></div><div class="f-back"><b>${title}</b><span>${txt}</span></div></div>`;
    box.appendChild(b);
    if (window.katex) OZ.tex(b.querySelector('.eqf'), tex);
    else b.querySelector('.eqf').textContent = tex;
    // inclinazione 3D seguendo mouse / giroscopio
    b.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(b, { rotateY: x * 14, rotateX: -y * 14, duration: 0.4, transformPerspective: 900 });
    });
    b.addEventListener('pointerleave', () => gsap.to(b, { rotateY: 0, rotateX: 0, duration: 0.6 }));
  });
})();
