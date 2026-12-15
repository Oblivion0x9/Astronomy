/* Laboratorio · seno e coseno dal cerchio unitario */
(function () {
  const cv = V.$('#trigCanvas'), tag = V.$('#trigTag'), sinO = V.$('#trigSin'), cosO = V.$('#trigCos'), angO = V.$('#trigAng');
  let ang = Math.PI / 4, playing = true, drag = false, hist = [];
  V.$('#trigPlay').addEventListener('click', (e) => { playing = !playing; e.currentTarget.textContent = playing ? '❚❚ pausa' : '▶ anima'; e.currentTarget.classList.toggle('on', playing); });
  cv.addEventListener('pointerdown', (e) => { drag = true; playing = false; V.$('#trigPlay').textContent = '▶ anima'; V.$('#trigPlay').classList.remove('on'); setAng(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => drag && setAng(e));
  cv.addEventListener('pointerup', () => (drag = false));
  function setAng(e) { const p = V.local(e, cv), cx = cvCx(), cy = cvCy(); ang = Math.atan2(-(p.y - cy), p.x - cx); hist = []; }
  let _cx = 0, _cy = 0, _R = 0;
  const cvCx = () => _cx, cvCy = () => _cy;
  function draw(dt) {
    if (playing) { ang += dt * 1.1; }
    ang = (ang % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const { ctx, w, h } = V.fit2D(cv, 2);
    ctx.clearRect(0, 0, w, h);
    const circW = Math.min(w * 0.42, h * 0.9), R = circW * 0.42;
    const cx = circW * 0.5 + 10, cy = h * 0.5; _cx = cx; _cy = cy; _R = R;
    const s = Math.sin(ang), c = Math.cos(ang), px = cx + c * R, py = cy - s * R;
    // assi + cerchio
    ctx.strokeStyle = 'rgba(120,140,170,.25)'; ctx.beginPath(); ctx.moveTo(cx - R * 1.2, cy); ctx.lineTo(cx + R * 1.2, cy); ctx.moveTo(cx, cy - R * 1.2); ctx.lineTo(cx, cy + R * 1.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(154,110,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
    // arco dell'angolo
    ctx.strokeStyle = 'rgba(255,200,120,.7)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, -ang, true); ctx.stroke();
    // triangolo: coseno (x) e seno (y)
    ctx.strokeStyle = '#6cc0ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke();      // cos
    ctx.strokeStyle = '#ff5a6e'; ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();                          // sin
    ctx.strokeStyle = 'rgba(230,236,245,.9)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke(); ctx.lineWidth = 1;
    const g = ctx.createRadialGradient(px, py, 0, px, py, 12); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.font = '11px "JetBrains Mono",monospace'; ctx.fillStyle = '#6cc0ff'; ctx.textAlign = 'center'; ctx.fillText('cos', (cx + px) / 2, cy + (s >= 0 ? 15 : -8)); ctx.fillStyle = '#ff5a6e'; ctx.fillText('sin', px + (c >= 0 ? 16 : -16), (cy + py) / 2);
    // onde a destra (se c'è spazio)
    if (w > 560) {
      const wx0 = circW + 24, ww = w - wx0 - 16, wcy = cy, amp = R * 0.9;
      ctx.strokeStyle = 'rgba(120,140,170,.2)'; ctx.beginPath(); ctx.moveTo(wx0, wcy); ctx.lineTo(w - 10, wcy); ctx.stroke();
      // traccia storica di seno e coseno nel tempo
      hist.push([s, c]); if (hist.length > ww) hist.shift();
      const drawW = (sel, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((v, i) => { const x = wx0 + i, y = wcy - v[sel] * amp; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.lineWidth = 1; };
      drawW(1, '#6cc0ff'); drawW(0, '#ff5a6e');
      // collega il punto corrente
      const lx = wx0 + hist.length - 1; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, wcy - s * amp); ctx.stroke(); ctx.moveTo(px, cy); ctx.setLineDash([]);
      ctx.fillStyle = '#6cc0ff'; ctx.textAlign = 'left'; ctx.fillText('cos θ', wx0 + 4, wcy - amp - 4); ctx.fillStyle = '#ff5a6e'; ctx.fillText('sin θ', wx0 + 54, wcy - amp - 4);
    }
    const deg = Math.round(ang * 180 / Math.PI);
    sinO.textContent = s.toFixed(3).replace('.', ','); cosO.textContent = c.toFixed(3).replace('.', ','); angO.textContent = deg + '° · ' + (ang / Math.PI).toFixed(2).replace('.', ',') + 'π';
    tag.textContent = 'il punto gira: la sua altezza è il seno, la sua ombra è il coseno';
    ctx.textAlign = 'left';
  }
  V.register({ el: V.$('#trig'), init() {}, update: draw });
})();
