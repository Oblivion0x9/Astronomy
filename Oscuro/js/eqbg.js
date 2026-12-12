/* Equazioni giganti che riaffiorano sullo sfondo mentre scorri */
(function () {
  const box = V.$('#eqBg');
  const LIST = [
    String.raw`\nabla\cdot\mathbf E=\frac{\rho}{\varepsilon_0}`,
    String.raw`\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\varepsilon_0\frac{\partial\mathbf E}{\partial t}`,
    String.raw`c=\frac{1}{\sqrt{\mu_0\varepsilon_0}}`,
    String.raw`x'=\gamma(x-vt)\qquad t'=\gamma\Big(t-\frac{vx}{c^2}\Big)`,
    String.raw`E^2=(pc)^2+(mc^2)^2`,
    String.raw`\gamma=\frac{1}{\sqrt{1-v^2/c^2}}`,
    String.raw`ds^2=-c^2dt^2+dx^2+dy^2+dz^2`,
    String.raw`\Delta\tau=\Delta t\sqrt{1-\frac{2GM}{rc^2}}`,
    String.raw`G_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}`,
    String.raw`\frac{d^2x^\mu}{d\tau^2}+\Gamma^\mu_{\alpha\beta}\frac{dx^\alpha}{d\tau}\frac{dx^\beta}{d\tau}=0`,
    String.raw`\partial_\mu F^{\mu\nu}=\mu_0 J^\nu`,
    String.raw`\tau_{max}=\frac{\pi GM}{c^3}`,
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
