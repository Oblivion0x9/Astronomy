/* Biblioteca · podcast da leggere: episodi a blocchi specchiati con demo da toccare */
(function () {
  // ── illustrazioni statiche (SVG) ──────────────────────────────
  const TWINS = `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <circle cx="110" cy="95" r="22" fill="#6cc0ff"/><rect x="96" y="120" width="28" height="60" rx="12" fill="#6cc0ff"/>
    <text x="110" y="215" fill="#e4e8f2" font-family="JetBrains Mono,monospace" font-size="13" text-anchor="middle">resta a casa</text>
    <text x="110" y="236" fill="#6cc0ff" font-family="JetBrains Mono,monospace" font-size="18" text-anchor="middle">50 anni</text>
    <circle cx="290" cy="95" r="18" fill="#ff7a55"/><rect x="279" y="117" width="22" height="48" rx="10" fill="#ff7a55"/>
    <text x="290" y="215" fill="#e4e8f2" font-family="JetBrains Mono,monospace" font-size="13" text-anchor="middle">viaggia veloce</text>
    <text x="290" y="236" fill="#ff7a55" font-family="JetBrains Mono,monospace" font-size="18" text-anchor="middle">30 anni</text>
    <path d="M160 95 L240 95" stroke="#9a6cff" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="M232 88 L244 95 L232 102 Z" fill="#9a6cff"/><path d="M168 88 L156 95 L168 102 Z" fill="#9a6cff"/>
    <text x="200" y="80" fill="#c0a6ff" font-family="JetBrains Mono,monospace" font-size="11" text-anchor="middle">viaggio</text>
  </svg>`;
  const EMC = `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff2cc"/><stop offset="55%" stop-color="#ffcf6a"/><stop offset="100%" stop-color="rgba(255,120,40,0)"/></radialGradient></defs>
    <circle cx="200" cy="100" r="80" fill="url(#sun)"/>
    <text x="200" y="215" fill="#e4e8f2" font-family="JetBrains Mono,monospace" font-size="42" text-anchor="middle">E = mc²</text>
    <text x="200" y="250" fill="#949cb0" font-family="JetBrains Mono,monospace" font-size="13" text-anchor="middle">un pizzico di massa, un oceano di energia</text>
  </svg>`;

  // ── episodi ───────────────────────────────────────────────────
  const EP = [
    {
      id: 'rr', n: '01', t: 'Relatività ristretta', sub: 'Quando il tempo smette di essere uguale per tutti', min: 8, pronto: true,
      blocks: [
        { k: 'hero', p: "<p>Nel 1905 un impiegato dell'ufficio brevetti di Berna prese un'idea quasi banale e ne tirò fuori conseguenze che ancora oggi sembrano impossibili. L'idea è una sola: <b>la velocità della luce è identica per chiunque la misuri</b>. Non importa se corri verso un raggio di luce o se scappi: lo misurerai sempre a circa 300.000 km al secondo. Tutto il resto — il tempo che rallenta, le distanze che si accorciano, la formula più famosa della fisica — nasce di qui.</p>" },
        {
          k: 'b', h: 'Il tempo rallenta', demo: 'clock', beta: 0.6,
          p: "<p>Immagina un orologio fatto di luce: due specchi e un fotone che rimbalza su e giù. Ogni rimbalzo è un “tic”. Fermo, il fotone fa la strada più corta: su e giù.</p><p>Ma se l'orologio si muove, per te che stai fermo il fotone deve seguire un cammino <b>diagonale</b>, più lungo. E siccome la luce va sempre alla stessa velocità, per percorrere più strada ci mette di più: ogni tic dura di più. L'orologio in movimento <b>rallenta davvero</b>. Trascina la velocità e guarda il fotone allungare il passo.</p>"
        },
        {
          k: 'b', h: 'Lo spazio si accorcia', demo: 'ruler', beta: 0.7,
          p: "<p>Se il tempo cambia, deve cambiare anche lo spazio: le due cose sono legate. Un oggetto che sfreccia a velocità altissime, visto da te che sei fermo, si <b>accorcia</b> nella direzione del moto.</p><p>Non è un'illusione ottica e non è lo strumento che sbaglia: è proprio la lunghezza a essere diversa. Un'astronave lunga 100 metri, lanciata a gran parte della velocità della luce, per te è davvero più corta. Trascina e guardala comprimersi.</p>"
        },
        {
          k: 'b', h: 'Il paradosso dei gemelli', svg: TWINS,
          p: "<p>Due gemelli: uno resta a casa, l'altro parte su un'astronave velocissima e poi torna. Al ritorno il viaggiatore è <b>più giovane</b> di chi è rimasto. Ha vissuto meno tempo, non per magia, ma perché il suo orologio — come tutto il resto — ha rallentato.</p><p>Sembra fantascienza, ma lo misuriamo per davvero: con orologi atomici portati in volo sugli aerei, e con i muoni, particelle che nascono in alta atmosfera e arrivano fino a terra solo perché, correndo veloci, per loro il tempo scorre più lento.</p>"
        },
        {
          k: 'b', h: 'E = mc²', svg: EMC,
          p: "<p>L'ultima conseguenza è la più celebre: massa ed energia sono <b>la stessa cosa</b>, due facce di una moneta. La <i>c²</i> nella formula è un numero enorme, quindi anche un pizzico di massa nasconde una quantità gigantesca di energia.</p><p>È il motore delle stelle, che trasformano una parte della loro massa in luce, ed è il principio delle centrali nucleari. Un grammo di materia, convertito del tutto, basterebbe a illuminare una città per settimane.</p>"
        },
        {
          k: 'end', h: 'Una stoffa sola: lo spaziotempo', link: 'spacetime', linkt: 'Provalo nel laboratorio →',
          p: "<p>Il filo che tiene insieme tutto questo è che <b>spazio e tempo non sono due cose separate</b>: sono un'unica stoffa, lo spaziotempo. Muoversi nello spazio significa spendere meno “movimento” nel tempo, ed è per questo che il tempo rallenta. Nel laboratorio del sito puoi vederlo con le tue mani.</p>"
        }
      ]
    },
    { id: 'rg', n: '02', t: 'Relatività generale', sub: 'La gravità è la forma dello spazio', min: 9, pronto: false },
    { id: 'mq', n: '03', t: 'Meccanica quantistica', sub: 'Il mondo a pacchetti e probabilità', min: 9, pronto: false },
    { id: 'orb', n: '04', t: 'Meccanica orbitale', sub: 'Cadere di lato e non colpire mai il suolo', min: 7, pronto: false },
    { id: 'cosmo', n: '05', t: 'Cosmologia', sub: 'Uno spazio che non smette di dilatarsi', min: 8, pronto: false }
  ];

  // ── demo interattive ──────────────────────────────────────────
  function clock(ctx, w, h, st, dt) {
    const b = st.beta, g = 1 / Math.sqrt(1 - b * b);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#03040c'; ctx.fillRect(0, 0, w, h);
    const boxH = h * 0.42, cy = h * 0.44, topY = cy - boxH / 2, botY = cy + boxH / 2, half = Math.min(26, w * 0.05);
    st.x = (st.x == null ? w * 0.14 : st.x) + dt * b * w * 0.22; if (st.x > w * 0.86) { st.x = w * 0.14; st.trail = []; }
    st.ph = (st.ph || 0) + dt * 0.9 / g;
    const frac = Math.sin(st.ph * Math.PI * 2) * 0.5 + 0.5, px = st.x, py = topY + frac * boxH;
    st.trail = st.trail || []; st.trail.push([px, py]); if (st.trail.length > 70) st.trail.shift();
    ctx.strokeStyle = 'rgba(255,210,122,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); st.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,180,255,.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px - half, topY); ctx.lineTo(px + half, topY); ctx.moveTo(px - half, botY); ctx.lineTo(px + half, botY); ctx.stroke();
    const gl = ctx.createRadialGradient(px, py, 0, px, py, 11); gl.addColorStop(0, '#fff2cc'); gl.addColorStop(1, 'rgba(255,210,122,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(px, py, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(px, py, 3.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#e4e8f2'; ctx.font = '13px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillText('1 tic qui = ×' + g.toFixed(2).replace('.', ',') + ' di tempo da fermo', w / 2, h - 14);
    ctx.textAlign = 'left';
  }
  function ruler(ctx, w, h, st, dt) {
    const b = st.beta, f = Math.sqrt(1 - b * b);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#03040c'; ctx.fillRect(0, 0, w, h);
    const cy = h * 0.42, full = w * 0.74, x0 = (w - full) / 2, rh = h * 0.2;
    ctx.strokeStyle = 'rgba(150,160,200,.4)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(x0, cy - rh / 2, full, rh); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(150,160,200,.55)'; ctx.font = '11px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('lunghezza a riposo', w / 2, cy - rh / 2 - 10);
    const len = full * f, rx = w / 2 - len / 2, grad = ctx.createLinearGradient(rx, 0, rx + len, 0); grad.addColorStop(0, '#9a6cff'); grad.addColorStop(1, '#6cc0ff');
    ctx.fillStyle = grad; ctx.fillRect(rx, cy - rh / 2, len, rh);
    ctx.fillStyle = '#e4e8f2'; ctx.font = '15px "JetBrains Mono",monospace'; ctx.fillText(Math.round(f * 100) + '%', w / 2, cy + rh / 2 + 30);
    ctx.fillStyle = '#949cb0'; ctx.font = '12px "JetBrains Mono",monospace'; ctx.fillText('della lunghezza originale', w / 2, cy + rh / 2 + 48);
    ctx.textAlign = 'left';
  }
  const DEMO = { clock, ruler };

  // ── griglia biblioteca ────────────────────────────────────────
  const grid = V.$('#epGrid'), reader = V.$('#reader');
  EP.forEach(ep => {
    const c = document.createElement('button');
    c.className = 'epcard ' + (ep.pronto ? 'ready' : 'soon');
    c.innerHTML = `<span class="epn">episodio ${ep.n}</span><h3>${ep.t}</h3><span class="epsub">${ep.sub}</span><span class="epmeta">${ep.pronto ? ep.min + ' min di lettura' : 'in arrivo'}</span>`;
    if (ep.pronto) c.addEventListener('click', () => open(ep));
    grid.appendChild(c);
  });

  // ── reader ────────────────────────────────────────────────────
  let demos = [], raf = null, last = 0;
  function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function open(ep) {
    demos = [];
    reader.innerHTML = `<div class="r-top"><span class="rt-t">${ep.n} · ${ep.t}</span><button class="r-close" aria-label="Chiudi">✕</button><i class="r-prog"></i></div><div class="r-body"></div>`;
    const body = reader.querySelector('.r-body'); let flip = false;
    ep.blocks.forEach(bl => {
      if (bl.k === 'hero') {
        const hb = el('div', 'r-hero');
        hb.innerHTML = `<span class="epn">episodio ${ep.n} · ${ep.min} min</span><h1>${ep.t}</h1><p class="epsub">${ep.sub}</p>${bl.p}`;
        body.appendChild(hb); return;
      }
      if (bl.k === 'end') {
        const eb = el('div', 'r-end');
        eb.innerHTML = `<h2>${bl.h}</h2>${bl.p}` + (bl.link ? `<button class="btn" data-link="${bl.link}">${bl.linkt}</button>` : '');
        body.appendChild(eb);
        if (bl.link) eb.querySelector('.btn').addEventListener('click', () => { close(); const s = V.$('#' + bl.link); if (s) s.scrollIntoView({ behavior: 'smooth' }); });
        return;
      }
      const b = el('div', 'blk' + (flip ? ' flip' : '')); flip = !flip;
      const vis = el('div', 'vis');
      if (bl.demo) {
        const cv = el('canvas', 'rcv'); vis.appendChild(cv);
        const lab = el('label', 'ctl'); lab.innerHTML = `velocità <output>${(bl.beta).toFixed(2).replace('.', ',')} c</output><input type="range" min="0" max="0.95" step="0.01" value="${bl.beta}">`;
        vis.appendChild(lab);
        const st = { beta: bl.beta }, inp = lab.querySelector('input'), out = lab.querySelector('output');
        inp.addEventListener('input', () => { st.beta = +inp.value; out.textContent = st.beta.toFixed(2).replace('.', ',') + ' c'; inp.style.setProperty('--p', (st.beta / 0.95 * 100) + '%'); });
        inp.style.setProperty('--p', (bl.beta / 0.95 * 100) + '%');
        demos.push({ cv, id: bl.demo, st });
      } else if (bl.svg) vis.innerHTML = bl.svg;
      const txt = el('div', 'txt'); txt.innerHTML = `<h2>${bl.h}</h2>${bl.p}`;
      b.append(vis, txt); body.appendChild(b);
    });
    reader.querySelector('.r-close').addEventListener('click', close);
    const prog = reader.querySelector('.r-prog');
    reader.onscroll = () => { const m = reader.scrollHeight - reader.clientHeight; prog.style.width = (m > 0 ? reader.scrollTop / m * 100 : 0) + '%'; };
    reader.scrollTop = 0;
    document.documentElement.classList.add('reading'); reader.classList.add('open'); reader.setAttribute('aria-hidden', 'false');
    if (V.lenis && V.lenis.stop) V.lenis.stop();
    if (demos.length) { last = performance.now(); raf = requestAnimationFrame(loop); }
    document.addEventListener('keydown', esc);
  }
  function loop() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    demos.forEach(d => { const r = V.fit2D(d.cv, 2); DEMO[d.id](r.ctx, r.w, r.h, d.st, dt); });
    raf = requestAnimationFrame(loop);
  }
  function close() {
    reader.classList.remove('open'); reader.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('reading');
    if (raf) cancelAnimationFrame(raf), raf = null;
    if (V.lenis && V.lenis.start) V.lenis.start();
    document.removeEventListener('keydown', esc);
  }
  function esc(e) { if (e.key === 'Escape') close(); }
})();
