/* Equazioni giganti che riaffiorano sullo sfondo mentre scorri */
(function () {
  const box = V.$('#eqBg');
  const LIST = [
    String.raw`i\hbar\frac{\partial}{\partial t}\Psi(\mathbf r,t)=\left[-\frac{\hbar^2}{2m}\nabla^2+V(\mathbf r,t)\right]\Psi(\mathbf r,t)`,
    String.raw`S=\int d^4x\,\sqrt{-g}\left[\frac{c^4}{16\pi G}(R-2\Lambda)+\mathcal{L}_M\right]`,
    String.raw`\mathcal{L}=-\tfrac14 F_{\mu\nu}F^{\mu\nu}+i\bar\psi\gamma^\mu D_\mu\psi+|D_\mu\phi|^2-V(\phi)`,
    String.raw`\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\varepsilon_0\frac{\partial\mathbf E}{\partial t}`,
    String.raw`Z=\int\mathcal{D}\phi\;e^{\frac{i}{\hbar}S[\phi]}`,
    String.raw`\left(\frac{\dot a}{a}\right)^2=\frac{8\pi G}{3}\rho-\frac{kc^2}{a^2}+\frac{\Lambda c^2}{3}`,
    String.raw`\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}=\prod_{p}\frac{1}{1-p^{-s}}`,
    String.raw`\hat H\,\Psi=0`,
    String.raw`\rho\left(\frac{\partial\mathbf u}{\partial t}+\mathbf u\cdot\nabla\mathbf u\right)=-\nabla p+\mu\nabla^2\mathbf u+\mathbf f`,
    String.raw`|\psi\rangle=\frac{1}{\sqrt2}\left(|01\rangle-|10\rangle\right)`,
    String.raw`\Delta v=v_e\ln\frac{m_0}{m_f}`,
    String.raw`H(X)=-\sum_x p(x)\log_2 p(x)`,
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
      const o = Math.max(0, 1 - Math.abs(k) * 1.1) * 0.1;
      e.d.style.opacity = o.toFixed(3);
      if (o > 0) {
        const tx = innerWidth * (0.5 + e.x) - (k * innerWidth * 0.25), ty = innerHeight * (0.15 + e.y * 0.7) - k * 120;
        e.d.style.transform = `translate(${tx.toFixed(0)}px,${ty.toFixed(0)}px) translate(-50%,-50%) rotate(${(e.i % 2 ? -4 : 3)}deg)`;
      }
    }
  }
  V.eqbg = { init() { build(); addEventListener('scroll', update, { passive: true }); update(); } };
})();
