/* Simulazione CERN · collisione all'LHC con tracce che curvano nel campo magnetico */
(function () {
  const cv = V.$('#cernCanvas'), tag = V.$('#cernTag'), eS = V.$('#cernE'), eO = V.$('#cernEOut');
  const nOut = V.$('#cernN'), evOut = V.$('#cernEv'), out = V.$('#cernOut');
  let tracks = [], beams = null, t = 0, W = 1, H = 1, special = null;
  eS.addEventListener('input', () => (eO.textContent = (+eS.value).toFixed(1).replace('.', ',') + ' TeV'));
  V.$('#cernGo').addEventListener('click', collide);
  cv.addEventListener('click', collide);

  const PARTS = [
    { n: 'π', c: 1, col: [120, 200, 255] }, { n: 'π', c: -1, col: [255, 120, 140] },
    { n: 'K', c: 1, col: [150, 255, 190] }, { n: 'p', c: 1, col: [255, 200, 120] },
    { n: 'γ', c: 0, col: [255, 240, 150] }, { n: 'n', c: 0, col: [160, 170, 190] },
    { n: 'μ', c: -1, col: [200, 160, 255] },
  ];
  function collide() {
    const E = +eS.value; beams = { t: 0 }; special = null;
    setTimeout(() => {
      tracks = []; const n = Math.round(10 + E * 3 + Math.random() * 8);
      for (let i = 0; i < n; i++) {
        const pr = PARTS[Math.floor(Math.random() * PARTS.length)];
        const ang = Math.random() * Math.PI * 2;
        const p = (0.3 + Math.random() * 2.5) * (0.5 + E / 13);         // momento → raggio di curvatura
        tracks.push({ x: 0, y: 0, a: ang, c: pr.c, p, col: pr.col, n: pr.n, path: [[0, 0]], done: false, len: 0 });
      }
      // evento raro: ~ H → γγ (due fotoni back-to-back ad alta energia) oppure H → 4 muoni
      if (E >= 10 && Math.random() < 0.35) {
        const a = Math.random() * Math.PI * 2;
        if (Math.random() < 0.5) { special = 'H → γγ'; [a, a + Math.PI].forEach((ang) => tracks.push({ x: 0, y: 0, a: ang, c: 0, p: 9, col: [255, 255, 180], n: 'γ', path: [[0, 0]], done: false, len: 0, big: 1 })); }
        else { special = 'H → ZZ → 4μ'; for (let k = 0; k < 4; k++) tracks.push({ x: 0, y: 0, a: a + k * 1.4, c: k % 2 ? 1 : -1, p: 6, col: [210, 170, 255], n: 'μ', path: [[0, 0]], done: false, len: 0, big: 1 }); }
      }
      nOut.textContent = tracks.length;
      evOut.textContent = special || 'ordinario'; evOut.className = special ? 'good' : '';
      out.innerHTML = special
        ? `Evento raro: <b>${special}</b>. È così che si scopre una particella nuova — non vedendola, ma riconoscendo le tracce dei suoi frammenti. Il bosone di Higgs fu trovato così, nel 2012.`
        : `Due protoni si scontrano a <b>${E.toFixed(1).replace('.', ',')} TeV</b>. L’energia si trasforma in decine di particelle (E = mc² al contrario). Le cariche <b>curvano</b> nel campo magnetico: il verso dice il segno, il raggio dice la quantità di moto.`;
    }, 260);
  }
  function draw(dt) {
    t += dt; const r = V.fit2D(cv, 2); const ctx = r.ctx; W = r.w; H = r.h;
    ctx.fillStyle = '#04060c'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, Rdet = Math.min(W, H) * 0.46;
    // strati del rivelatore
    const layers = [[0.28, 'rgba(108,192,255,.10)', 'tracciatore'], [0.46, 'rgba(255,200,120,.08)', 'calorimetro'], [0.46, '', ''], [0.62, 'rgba(200,160,255,.06)', 'camere a muoni']];
    [[0.9, 'rgba(120,140,170,.10)'], [0.62, 'rgba(200,160,255,.05)'], [0.46, 'rgba(255,200,120,.06)'], [0.28, 'rgba(108,192,255,.08)']].forEach(([rr, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, Rdet * rr, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(120,140,170,.15)'; ctx.stroke(); });
    ctx.fillStyle = 'rgba(120,140,170,.5)'; ctx.font = '9px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillText('tracciatore', cx, cy - Rdet * 0.28 + 12); ctx.fillText('calorimetro', cx, cy - Rdet * 0.46 + 12); ctx.fillText('camere a muoni', cx, cy - Rdet * 0.62 + 12);
    // fasci in arrivo
    if (beams) { beams.t += dt; const k = Math.min(1, beams.t / 0.26); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; const d = (1 - k) * Rdet; ctx.beginPath(); ctx.moveTo(cx - Rdet, cy); ctx.lineTo(cx - d, cy); ctx.moveTo(cx + Rdet, cy); ctx.lineTo(cx + d, cy); ctx.stroke(); ctx.lineWidth = 1; if (k >= 1) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill(); beams = null; } }
    else { ctx.strokeStyle = 'rgba(120,140,170,.2)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(cx - Rdet, cy); ctx.lineTo(cx + Rdet, cy); ctx.stroke(); ctx.setLineDash([]); }
    // tracce
    const scale = Rdet / 10;
    for (const tr of tracks) {
      if (!tr.done) {
        const step = dt * 9;
        const curv = tr.c === 0 ? 0 : tr.c * 0.9 / tr.p;          // raggio ∝ p
        for (let s = 0; s < 3; s++) { tr.a += curv * step * 0.33; tr.x += Math.cos(tr.a) * step; tr.y += Math.sin(tr.a) * step; tr.len += step; }
        tr.path.push([tr.x, tr.y]);
        const rr = Math.hypot(tr.x, tr.y);
        if (rr * scale > Rdet || tr.len > 40) tr.done = true;
      }
      ctx.strokeStyle = `rgba(${tr.col},${tr.big ? 0.95 : 0.8})`; ctx.lineWidth = tr.big ? 2.6 : 1.4; ctx.beginPath();
      tr.path.forEach((p, i) => { const x = cx + p[0] * scale, y = cy + p[1] * scale; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      if (tr.done) { const e = tr.path[tr.path.length - 1]; const x = cx + e[0] * scale, y = cy + e[1] * scale; ctx.fillStyle = `rgb(${tr.col})`; ctx.font = `${tr.big ? 12 : 9}px "JetBrains Mono",monospace`; ctx.textAlign = 'center'; ctx.fillText(tr.n, x, y); }
    }
    ctx.lineWidth = 1; ctx.textAlign = 'left';
    tag.textContent = tracks.length ? (special || 'collisione protone–protone') : 'premi «collidi»';
  }
  V.register({ el: V.$('#cern'), init() {}, update: draw });
})();
