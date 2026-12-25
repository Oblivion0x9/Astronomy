/* =========================================================
   02 · OROLOGI — dilatazione temporale (ristretta + generale)
   ========================================================= */
(function () {
  const OZ = window.OZ;
  const cA = OZ.$('#clockA'), cB = OZ.$('#clockB');
  const vS = OZ.$('#vSlider'), rS = OZ.$('#rSlider');
  const vOut = OZ.$('#vOut'), rOut = OZ.$('#rOut');
  const fOut = OZ.$('#clkFactor'), sent = OZ.$('#clkSentence');
  const aRead = OZ.$('#clockAread'), bRead = OZ.$('#clockBread'), bTag = OZ.$('#clockBtag');
  const note = OZ.$('#presetNote');
  const YEAR = 365.25 * 86400;

  let tA = 0, tB = 0, f = 1, gF = 1, vF = 1;

  function compute() {
    const v = parseFloat(vS.value);
    const x = parseFloat(rS.value);
    const q = Math.pow(10, x);            // r/rs - 1
    gF = Math.sqrt(q / (1 + q));          // √(1 - rs/r)
    vF = Math.sqrt(1 - v * v);            // 1/γ
    f = gF * vF;
    vOut.textContent = v.toFixed(4).replace('.', ',');
    rOut.innerHTML = x >= 5.95 ? '∞ (lontanissimo)' :
      (1 + q < 1.001 ? '1 + ' + q.toExponential(1).replace('.', ',') : OZ.fmt(1 + q, 3)) + ' r<sub>s</sub>';
    fOut.textContent = f > 0.001 ? f.toFixed(4).replace('.', ',') : f.toExponential(2).replace('.', ',');
    const other = YEAR / f;
    sent.innerHTML = f > 0.99995 ? '1 anno per lui = 1 anno per te' :
      `1 anno per lui = <b>${OZ.fmtDur(other)}</b> per te`;
    bTag.textContent = gF < 0.995 && vF < 0.995 ? 'VELOCE E VICINO A UN BUCO NERO' :
      gF < 0.995 ? 'VICINO A UN BUCO NERO' : vF < 0.995 ? 'IN VIAGGIO VELOCISSIMO' : 'VIAGGIATORE';
  }

  function drawClock(canvas, t, rate, warm) {
    const { ctx, w, h } = OZ.fit2D(canvas, 2);
    const R = Math.min(w, h) / 2 - 6, cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    // alone: spostamento verso il rosso (redshift gravitazionale/Doppler)
    const red = warm ? OZ.clamp(1 - rate, 0, 1) : 0;
    const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.05);
    glow.addColorStop(0, `rgba(${255},${Math.round(140 - red * 90)},${Math.round(60 - red * 50)},${0.03 + red * 0.22})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(243,237,228,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const big = i % 5 === 0;
      const r1 = R - (big ? 14 : 7), r2 = R - 3;
      ctx.strokeStyle = big ? 'rgba(243,237,228,.8)' : 'rgba(243,237,228,.25)';
      ctx.lineWidth = big ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
      ctx.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(243,237,228,.55)';
    ctx.font = `${Math.round(R * 0.13)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['12', 0], ['3', 0.25], ['6', 0.5], ['9', 0.75]].forEach(([s, k]) => {
      const a = k * Math.PI * 2; ctx.fillText(s, cx + Math.sin(a) * (R - 30), cy - Math.cos(a) * (R - 30));
    });

    const hand = (frac, len, width, color) => {
      const a = frac * Math.PI * 2;
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * len * 0.15, cy + Math.cos(a) * len * 0.15);
      ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); ctx.stroke();
    };
    // l'orologio parte da 10:10 per estetica
    const T = t + 10 * 3600 + 10 * 60;
    hand(((T / 3600) % 12) / 12, R * 0.48, 4, '#f3ede4');
    hand(((T / 60) % 60) / 60, R * 0.72, 2.5, '#f3ede4');
    // secondi: lancetta continua
    hand((T % 60) / 60, R * 0.86, 1.5, warm ? `rgb(255,${Math.round(138 - red * 80)},${Math.round(42 - red * 30)})` : '#7fc8ff');
    ctx.fillStyle = '#000'; ctx.strokeStyle = warm ? '#ff8a2a' : '#7fc8ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  const fmtRead = (s) => {
    if (s < 60) return s.toFixed(2).replace('.', ',') + ' s';
    return OZ.fmtDur(s);
  };

  function setSliders(v, x, text) {
    gsap.to(vS, { value: v, duration: 1.4, ease: 'power3.inOut', onUpdate: () => { OZ.paintRange(vS); compute(); } });
    gsap.to(rS, { value: x, duration: 1.4, ease: 'power3.inOut', onUpdate: () => { OZ.paintRange(rS); compute(); } });
    note.innerHTML = text;
    tA = 0; tB = 0;
  }

  const presets = {
    gps: [0, 6, '<b>GPS.</b> I satelliti orbitano a 20 200 km e 3,9 km/s. La gravità più debole fa andare i loro orologi <b>più veloci di 45 µs al giorno</b>; la velocità li rallenta di 7 µs. Totale: <b>+38 µs/giorno</b>. Sembra niente, ma senza correzione il tuo navigatore sbaglierebbe di circa <b>10 km al giorno</b>. Il tuo telefono usa la relatività ogni volta che apri Maps.'],
    muon: [0.998, 6, '<b>Muoni.</b> Nascono a ~15 km di quota quando i raggi cosmici colpiscono l’atmosfera e vivono solo 2,2 µs: senza relatività percorrerebbero 660 m e non arriverebbero mai a terra. Invece viaggiano a 0,998 c, il loro tempo scorre ~16 volte più lento e li rileviamo al suolo ogni secondo.'],
    twin: [0.99, 6, '<b>Paradosso dei gemelli.</b> Tua sorella parte a 0,99 c e viaggia per 10 anni secondo il suo orologio. Quando torna, sulla Terra ne sono passati <b>circa 71</b>. Non c’è simmetria: è lei ad aver accelerato e cambiato direzione.'],
    miller: [0, -9.576, '<b>Pianeta di Miller.</b> In <i>Interstellar</i> un’ora sul pianeta equivale a <b>7 anni sulla Terra</b>: un fattore di oltre 61 000. Serve stare a una distanza incredibilmente vicina all’orizzonte. Nel film è possibile perché Gargantua ruota quasi alla massima velocità; qui lo simuliamo con un buco nero non rotante.'],
    reset: [0, 6, 'Muovi gli slider o scegli un esempio reale.'],
  };

  OZ.$$('.presets .chip').forEach((b) => b.addEventListener('click', () => {
    OZ.$$('.presets .chip').forEach((x) => x.classList.toggle('on', x === b && b.dataset.preset !== 'reset'));
    const p = presets[b.dataset.preset]; setSliders(p[0], p[1], p[2]);
  }));
  [vS, rS].forEach((s) => s.addEventListener('input', () => { compute(); }));

  OZ.register({
    el: OZ.$('#orologi'),
    init() { compute(); },
    update(dt) {
      tA += dt; tB += dt * f;
      drawClock(cA, tA, 1, false);
      drawClock(cB, tB, f, true);
      aRead.textContent = fmtRead(tA);
      bRead.textContent = fmtRead(tB);
    },
  });
})();
