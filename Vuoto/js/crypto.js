/* 05 · Crittografia: RSA passo per passo + effetto valanga di SHA-256 */
(function () {
  const PR = [17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251];
  const pS = V.$('#rsaP'), qS = V.$('#rsaQ'), msg = V.$('#rsaMsg');
  const steps = V.$('#rsaSteps'), oM = V.$('#rsaM'), oC = V.$('#rsaC'), oD = V.$('#rsaD'), bOut = V.$('#rsaBreakOut');
  PR.forEach((p) => { pS.add(new Option(p, p)); qS.add(new Option(p, p)); });
  pS.value = 61; qS.value = 53;

  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  function inv(e, m) { let [a, b, x0, x1] = [e, m, 1, 0]; while (b) { const q = Math.floor(a / b); [a, b] = [b, a - q * b]; [x0, x1] = [x1, x0 - q * x1]; } return ((x0 % m) + m) % m; }
  function mpow(b, e, m) { let r = 1n, x = BigInt(b) % BigInt(m), k = BigInt(e), M = BigInt(m); while (k > 0n) { if (k & 1n) r = r * x % M; x = x * x % M; k >>= 1n; } return Number(r); }
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let key = null;
  function run() {
    let p = +pS.value, q = +qS.value;
    if (p === q) { q = PR[(PR.indexOf(q) + 1) % PR.length]; qS.value = q; }
    const n = p * q, phi = (p - 1) * (q - 1);
    const e = [17, 3, 5, 7, 11, 13, 19, 23, 29, 31, 37].find((x) => x < phi && gcd(x, phi) === 1);
    const d = inv(e, phi);
    key = { p, q, n, phi, e, d };
    const row = (k, v, cls = '') => `<div class="${cls}"><span>${k}</span><b>${v}</b></div>`;
    steps.innerHTML = row('n = p · q', `${p} · ${q} = ${n}`) + row('φ(n) = (p−1)(q−1)', `${p - 1} · ${q - 1} = ${phi}`) +
      row('e (coprimo con φ)', e) + row('d = e⁻¹ mod φ', `${d}  (perché ${e}·${d} mod ${phi} = 1)`) +
      row('🔑 chiave pubblica', `(e, n) = (${e}, ${n})`, 'pub') + row('🗝 chiave privata', `(d, n) = (${d}, ${n})`, 'priv');
    const codes = Array.from(msg.value).map((ch) => { const c = ch.charCodeAt(0); return c < 256 ? c : 63; });
    const enc = codes.map((m) => mpow(m, e, n));
    const dec = enc.map((c) => mpow(c, d, n));
    oM.textContent = codes.join(' ');
    oC.textContent = enc.join(' ');
    oD.textContent = dec.join(' ') + '  →  "' + dec.map((c) => String.fromCharCode(c)).join('') + '"';
    bOut.textContent = '';
  }
  [pS, qS].forEach((s) => s.addEventListener('change', run));
  msg.addEventListener('input', run);
  V.$('#rsaBreak').addEventListener('click', () => {
    const n = key.n, t0 = performance.now(); let tries = 0, f = 0;
    for (let k = 2; k * k <= n; k++) { tries++; if (n % k === 0) { f = k; break; } }
    const ms = performance.now() - t0;
    const d = inv(key.e, (f - 1) * (n / f - 1));
    bOut.innerHTML = `Rotta in ${tries} tentativi (${ms < 1 ? '<1' : ms.toFixed(1)} ms): ${n} = ${f} · ${n / f}, quindi d = ${d}. ` +
      `Con i numeri piccoli è un attimo. Le chiavi vere hanno n di <b>2048 bit</b> (617 cifre): con i migliori algoritmi classici noti servirebbe un tempo enormemente più lungo dell'età dell'universo. Un computer quantistico abbastanza grande, con l'algoritmo di Shor, invece potrebbe farcela: per questo si stanno già adottando algoritmi "post-quantistici".`;
  });

  /* ---------- SHA-256 (implementazione compatta, sincrona) ---------- */
  const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(str) {
    const bytes = new TextEncoder().encode(str);
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(nb); m.set(bytes); m[l] = 0x80;
    const bits = l * 8; const dv = new DataView(m.buffer);
    dv.setUint32(nb - 4, bits >>> 0); dv.setUint32(nb - 8, Math.floor(bits / 2 ** 32));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return H;
  }
  const hex = (H) => Array.from(H, (x) => x.toString(16).padStart(8, '0')).join('');
  const hA = V.$('#hA'), hB = V.$('#hB'), grid = V.$('#hBits'), pct = V.$('#hPct'), oA = V.$('#hHA'), oB = V.$('#hHB');
  for (let i = 0; i < 256; i++) grid.appendChild(document.createElement('i'));
  const cells = grid.children;
  function aval() {
    const A = sha256(hA.value), B = sha256(hB.value); let n = 0;
    for (let i = 0; i < 256; i++) {
      const w = i >> 5, b = 31 - (i & 31);
      const diff = ((A[w] >>> b) & 1) !== ((B[w] >>> b) & 1);
      cells[i].classList.toggle('diff', diff); if (diff) n++;
    }
    pct.textContent = Math.round(n / 256 * 100) + '%';
    oA.textContent = 'A: ' + hex(A); oB.textContent = 'B: ' + hex(B);
  }
  [hA, hB].forEach((i) => i.addEventListener('input', aval));
  // controllo dell'implementazione con il vettore di prova standard
  if (hex(sha256('abc')) !== 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad') console.warn('SHA-256: test fallito');
  run(); aval();
})();
