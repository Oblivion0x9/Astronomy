/* Equazioni giganti che riaffiorano sullo sfondo mentre scorri */
(function () {
  const box = V.$('#eqBg');
  const LIST = [
    String.raw`v(r)=\sqrt{\frac{G\,M(r)}{r}}`,
    String.raw`\Omega_m\approx0.31,\quad \Omega_\Lambda\approx0.69`,
    String.raw`\rho_{DM}\gg\rho_{bar}`,
    String.raw`E=2mc^2`,
    String.raw`p+\bar p \to \gamma+\gamma`,
    String.raw`(i\gamma^\mu\partial_\mu - m)\psi = 0`,
    String.raw`\hat\alpha=\frac{4GM}{c^2 b}`,
    String.raw`\frac{n_B-n_{\bar B}}{n_\gamma}\sim10^{-9}`,
    String.raw`\theta_E=\sqrt{\frac{4GM}{c^2}\frac{D_{LS}}{D_L D_S}}`,
    String.raw`CP\!: \; \text{simmetria rotta?}`,
    String.raw`e^+ + e^- \to 2\gamma\;(511\,\mathrm{keV})`,
    String.raw`\beta=\frac{n_{\bar q}}{n_q}<1`,
  ];
  let els = [];
  function build() {
    box.innerHTML = '';
    els = LIST.map((tex, i) => {
      const d = document.createElement('div'); d.className = 'bg-eq';
      if (window.katex) katex.render(tex, d, { displayMode: false, throwOnError: false }); else d.textContent = tex;
      d.style.fontSize = (V.isTouch ? 34 : 56) + 'px';
      box.appendChild(d);
      return { d, i, x: (i % 3) * 0.3 - 0.15, y: ((i * 37) % 100) / 100 };
    });
  }
  function update() {
    const sc = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    if (H <= 0) return;
    const p = sc / H, n = els.length;
    for (const e of els) {
      const c = (e.i + 0.5) / n, k = (p - c) * n;          // -1..1 nella sua finestra
      const o = Math.max(0, 1 - Math.abs(k) * 1.1) * 0.07;
      e.d.style.opacity = o.toFixed(3);
      if (o > 0) {
        const tx = innerWidth * (0.5 + e.x) - (k * innerWidth * 0.25), ty = innerHeight * (0.15 + e.y * 0.7) - k * 120;
        e.d.style.transform = `translate(${tx.toFixed(0)}px,${ty.toFixed(0)}px) translate(-50%,-50%) rotate(${(e.i % 2 ? -3 : 2)}deg)`;
      }
    }
  }
  V.eqbg = { init() { build(); addEventListener('scroll', update, { passive: true }); update(); } };
})();
