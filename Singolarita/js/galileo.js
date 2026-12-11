/* 03 · La nave di Galileo: velocità costante vs accelerazione */
(function () {
  const cv = V.$('#shipCanvas'), tag = V.$('#shipTag'), vS = V.$('#shipV'), vO = V.$('#shipVOut');
  const G = 9.81, ACC = 6;                     // m/s² durante "accelera/frena"
  let v = 10, a = 0, hold = 0, view = 'in', ball = null, x = 0, waves = 0, lean = 0, water = 0, trail = [], shipX = 0;

  const kmh = () => Math.round(v * 3.6);
  vS.addEventListener('input', () => { v = +vS.value * 30; });
  V.$('#shipThrow').addEventListener('click', () => { ball = { y: 0, vy: 6.5, rx: 0, vxw: v, t: 0 }; trail = []; });
  V.$('#shipView').addEventListener('click', (e) => { view = view === 'in' ? 'out' : 'in'; e.currentTarget.textContent = view === 'in' ? '👁 Vista da fuori' : '👁 Vista da dentro'; trail = []; });
  const bindHold = (el, dir) => {
    const on = (e) => { e.preventDefault(); hold = dir; el.classList.add('on'); };
    const off = () => { if (hold === dir) hold = 0; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  bindHold(V.$('#shipAcc'), 1); bindHold(V.$('#shipBrk'), -1);

  function draw(dt) {
    const { ctx, w, h } = V.fit2D(cv, 2);
    // dinamica della nave
    a = hold * ACC; if (v <= 0 && hold < 0) a = 0;
    v = V.clamp(v + a * dt, 0, 30); vS.value = v / 30; V.paint(vS);
    vO.textContent = kmh() + ' km/h';
    x += v * dt; shipX += v * dt;
    // palla: in aria segue l'inerzia (velocità orizzontale costante nel mondo)
    if (ball) {
      ball.t += dt; ball.vy -= G * dt; ball.y += ball.vy * dt;
      ball.rx += (ball.vxw - v) * dt;                            // spostamento relativo alla nave
      if (ball.y <= 0) { ball.y = 0; ball = ball.t > 0.2 ? null : ball; }
    }
    // inclinazioni percepite (lampada, acqua, persona) ∝ accelerazione
    const tilt = Math.atan2(-a, G);
    lean += (tilt - lean) * Math.min(1, dt * 6); water += (tilt - water) * Math.min(1, dt * 3);
    tag.textContent = a > 0 ? '⚠ accelera: lo senti!' : a < 0 ? '⚠ frena: lo senti!' : `velocità costante (${kmh()} km/h): nessun effetto`;

    if (view === 'in') {
      // interno della cabina
      ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, w, h);
      const fy = h * 0.78;
      // oblò con il mare che scorre: l'unico indizio del moto
      const pr = Math.min(w, h) * 0.11;
      [w * 0.25, w * 0.75].forEach((px) => {
        ctx.save(); ctx.beginPath(); ctx.arc(px, h * 0.22, pr, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = '#2a4e78'; ctx.fillRect(px - pr, h * 0.22 - pr, pr * 2, pr * 2);
        ctx.fillStyle = '#0f2a44'; ctx.fillRect(px - pr, h * 0.22 + pr * 0.15, pr * 2, pr);
        ctx.strokeStyle = 'rgba(255,255,255,.5)';
        for (let k = 0; k < 6; k++) { const wx = px - pr + ((k * 37 - x * 6) % (pr * 2) + pr * 2) % (pr * 2); ctx.beginPath(); ctx.moveTo(wx, h * 0.22 + pr * 0.3); ctx.lineTo(wx + 8, h * 0.22 + pr * 0.3); ctx.stroke(); }
        ctx.restore(); ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, h * 0.22, pr, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
      });
      // pavimento
      ctx.fillStyle = '#3a2716'; ctx.fillRect(0, fy, w, h - fy);
      for (let k = 0; k < 10; k++) { ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.moveTo(k * w / 10, fy); ctx.lineTo(k * w / 10, h); ctx.stroke(); }
      // lampada appesa
      const lx = w * 0.5, ly = h * 0.08, L = h * 0.22;
      const bx = lx + Math.sin(lean) * L, by = ly + Math.cos(lean) * L;
      ctx.strokeStyle = '#a39a8c'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(bx, by); ctx.stroke();
      const lg = ctx.createRadialGradient(bx, by, 2, bx, by, 60); lg.addColorStop(0, 'rgba(255,190,110,.9)'); lg.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(bx, by, 60, 0, Math.PI * 2); ctx.fill();
      // vaso con l'acqua
      const vx = w * 0.8, vw = w * 0.13, vh = h * 0.12;
      ctx.save(); ctx.beginPath(); ctx.rect(vx - vw / 2, fy - vh, vw, vh); ctx.clip();
      ctx.fillStyle = 'rgba(80,150,220,.6)'; ctx.beginPath();
      const s = Math.tan(water) * vw / 2;
      ctx.moveTo(vx - vw / 2, fy - vh * 0.6 + s); ctx.lineTo(vx + vw / 2, fy - vh * 0.6 - s); ctx.lineTo(vx + vw / 2, fy); ctx.lineTo(vx - vw / 2, fy); ctx.fill();
      ctx.restore(); ctx.strokeStyle = 'rgba(232,226,214,.6)'; ctx.strokeRect(vx - vw / 2, fy - vh, vw, vh);
      // persona che lancia
      const px0 = w * 0.32, ph = h * 0.2;
      ctx.save(); ctx.translate(px0, fy); ctx.rotate(lean * 0.8);
      ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -ph * 0.45); ctx.moveTo(0, 0); ctx.lineTo(10, -ph * 0.45);
      ctx.moveTo(0, -ph * 0.45); ctx.lineTo(0, -ph * 0.85); ctx.moveTo(0, -ph * 0.75); ctx.lineTo(22, -ph * 0.95); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -ph, 10, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.lineWidth = 1;
      // palla
      const handX = px0 + 22, handY = fy - ph * 0.95, k = h * 0.045;
      const pxb = ball ? handX + ball.rx * k : handX, pyb = ball ? handY - ball.y * k : handY;
      if (ball) { trail.push([pxb, pyb]); if (trail.length > 120) trail.shift(); }
      ctx.strokeStyle = 'rgba(255,179,92,.5)'; ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.arc(pxb, pyb, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(163,154,140,.85)'; ctx.font = '11px "IBM Plex Mono",monospace';
      ctx.fillText('sotto coperta: niente ti dice quanto vai veloce', 12, h - 12);
    } else {
      // vista dalla riva: la nave passa, la palla disegna una parabola
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0b1424'); sky.addColorStop(1, '#1b2f4a');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      const sea = h * 0.66; ctx.fillStyle = '#0d2238'; ctx.fillRect(0, sea, w, h - sea);
      const scale = w / 120, sx = ((shipX * scale) % (w + 200)) - 100;
      ctx.fillStyle = '#5a3d22'; ctx.beginPath(); ctx.moveTo(sx - 70, sea - 6); ctx.lineTo(sx + 70, sea - 6); ctx.lineTo(sx + 50, sea + 18); ctx.lineTo(sx - 50, sea + 18); ctx.fill();
      ctx.strokeStyle = '#a39a8c'; ctx.beginPath(); ctx.moveTo(sx, sea - 6); ctx.lineTo(sx, sea - 110); ctx.stroke();
      ctx.fillStyle = 'rgba(232,226,214,.8)'; ctx.beginPath(); ctx.moveTo(sx + 2, sea - 105); ctx.lineTo(sx + 50, sea - 30); ctx.lineTo(sx + 2, sea - 30); ctx.fill();
      if (ball) {
        const bx = sx - 20 + ball.rx * scale * 3, by = sea - 20 - ball.y * scale * 3;
        trail.push([bx + (shipX * scale), by]); if (trail.length > 200) trail.shift();
        ctx.strokeStyle = 'rgba(255,179,92,.7)'; ctx.beginPath(); trail.forEach((p, i) => { const tx = p[0] - shipX * scale; i ? ctx.lineTo(tx, p[1]) : ctx.moveTo(tx, p[1]); }); ctx.stroke();
        ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(163,154,140,.85)'; ctx.font = '11px "IBM Plex Mono",monospace';
      ctx.fillText('dalla riva: la palla fa una parabola, ma ricade in mano', 12, h - 12);
    }
  }
  V.register({ el: cv, init() { v = +vS.value * 30; }, update: (dt) => draw(dt) });
})();
