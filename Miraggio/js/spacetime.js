/* Laboratorio · velocità nello spaziotempo: la freccia è sempre lunga c, la dividi tra spazio e tempo */
(function () {
  const cv = V.$('#stCanvas'), bS = V.$('#stB'), bO = V.$('#stVOut'), vV = V.$('#stV'), vT = V.$('#stT'), clk = V.$('#stClk'), tag = V.$('#stTag');
  let t = 0, clockAng = 0;
  const it = (x, d) => x.toFixed(d).replace('.', ',');
  function ui() {
    const b = +bS.value, g = Math.sqrt(1 - b * b);
    bO.textContent = it(b, 3) + ' c';
    vV.textContent = it(b, 3) + ' c';
    vT.textContent = it(g, 3) + ' c';
    clk.textContent = b < 0.999 ? '×' + it(g, 3) : 'ferma';
    clk.className = b > 0.9 ? 'bad' : '';
  }
  bS.addEventListener('input', ui);
  function draw(dt) {
    t += dt;
    const b = +bS.value, g = Math.sqrt(1 - b * b);
    clockAng += dt * g * 2.2;                          // la lancetta rallenta con g = dτ/dt
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const split = w < 620;
    const gw = split ? w : w * 0.6;
    const ox = Math.min(90, gw * 0.14), oy = h - Math.min(70, h * 0.14);
    const R = Math.min(gw - ox - 30, oy - 30);
    // assi
    ctx.strokeStyle = 'rgba(200,210,230,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - R - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + R + 20, oy); ctx.stroke();
    const arrow = (x, y, dx, dy) => { const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a - 0.4) * 9, y - Math.sin(a - 0.4) * 9); ctx.lineTo(x - Math.cos(a + 0.4) * 9, y - Math.sin(a + 0.4) * 9); ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = 'rgba(200,210,230,.7)'; arrow(ox, oy - R - 20, 0, -1); arrow(ox + R + 20, oy, 1, 0);
    ctx.font = '13px "JetBrains Mono",monospace'; ctx.fillStyle = 'rgba(200,210,230,.8)'; ctx.textAlign = 'left';
    ctx.fillText('tempo', ox + 8, oy - R - 16); ctx.fillText('spazio', ox + R - 20, oy + 20);
    // quarto di cerchio (andatura sempre = c)
    ctx.strokeStyle = 'rgba(150,160,200,.35)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(ox, oy, R, -Math.PI / 2, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(154,110,255,.8)'; ctx.save(); ctx.translate(ox + Math.cos(-Math.PI / 4) * (R + 16), oy + Math.sin(-Math.PI / 4) * (R + 16)); ctx.rotate(-Math.PI / 4); ctx.textAlign = 'center'; ctx.fillText('andatura sempre = c', 0, 0); ctx.restore();
    // componenti: spazio = b*R (oriz), tempo = g*R (vert)
    const sx = ox + b * R, ty = oy - g * R;
    // proiezioni
    ctx.strokeStyle = 'rgba(255,90,150,.5)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(sx, oy); ctx.stroke();
    ctx.strokeStyle = 'rgba(108,192,255,.5)'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, ty); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,160,200,.3)'; ctx.beginPath(); ctx.moveTo(sx, oy); ctx.lineTo(sx, ty); ctx.lineTo(ox, ty); ctx.stroke(); ctx.setLineDash([]);
    // la freccia (lunga sempre R)
    ctx.strokeStyle = '#ffcf8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(sx, ty); ctx.stroke();
    ctx.fillStyle = '#ffcf8a'; arrow(sx, ty, b, -g); ctx.lineWidth = 1;
    const glow = ctx.createRadialGradient(sx, ty, 0, sx, ty, 14); glow.addColorStop(0, 'rgba(255,207,138,.9)'); glow.addColorStop(1, 'rgba(255,207,138,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, ty, 14, 0, Math.PI * 2); ctx.fill();
    // etichette componenti
    ctx.font = '11px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5a96'; ctx.fillText('nello spazio', (ox + sx) / 2, oy + 16);
    ctx.save(); ctx.fillStyle = '#6cc0ff'; ctx.translate(ox - 14, (oy + ty) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('nel tempo', 0, 0); ctx.restore();
    // orologio (riquadro a destra o in alto se stretto)
    const cx = split ? w - 54 : gw + (w - gw) * 0.5, cy = split ? 54 : h * 0.34, cr = split ? 30 : Math.min(46, (w - gw) * 0.3);
    ctx.strokeStyle = '#6cc0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * cr * 0.82, cy + Math.sin(a) * cr * 0.82); ctx.lineTo(cx + Math.cos(a) * cr * 0.95, cy + Math.sin(a) * cr * 0.95); ctx.stroke(); }
    ctx.strokeStyle = '#ffcf8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(clockAng) * cr * 0.7, cy - Math.cos(clockAng) * cr * 0.7); ctx.stroke(); ctx.lineWidth = 1;
    if (!split) { ctx.fillStyle = b > 0.9 ? '#ff5a6e' : 'rgba(168,220,255,.9)'; ctx.font = '12px "JetBrains Mono",monospace'; ctx.fillText(b < 0.999 ? 'il tuo orologio ×' + it(g, 2) : 'orologio fermo', cx, cy + cr + 20); }
    tag.textContent = b < 0.001 ? 'fermo: tutto il moto è nel tempo' : b > 0.985 ? 'come la luce: tutto nello spazio, fuori dal tempo' : 'un po’ nello spazio → il tempo rallenta';
    ctx.textAlign = 'left';
  }
  V.register({ el: V.$('#spacetime'), init: ui, update: draw });
})();
