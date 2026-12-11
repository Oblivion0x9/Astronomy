/* 01 · Sfida: terminale simulato contro il CubeSat PARTHENOPE-1 (tutto finto, niente rete) */
(function () {
  const out = V.$('#termOut'), form = V.$('#termForm'), inp = V.$('#termInput');
  const sugg = V.$('#sugg'), prog = V.$('#hackProg'), sky = V.$('#skyCanvas'), passTag = V.$('#passTag');
  const HOST = 'parthenope-1', IP = '10.44.37.250';
  const KEY_PLAIN = 'maint:0rb1t4l!', KEY_B64 = btoa(KEY_PLAIN);
  const CYCLE = 95, VIS = 70;
  let t0 = null, st, busy = false;
  const STEPS = ['scan', 'ver', 'udp', 'tlm', 'b64', 'login', 'snap'];

  function reset() {
    st = { done: new Set(), session: null, loginStage: 0, user: '' };
    out.innerHTML = '';
    print([
      ['PARTHENOPE ground station · terminale operatore', 'c'],
      ['Il CubeSat PARTHENOPE-1 è in orbita bassa (520 km). Passa sopra la stazione per circa 70 secondi, poi sparisce dietro l’orizzonte.', 'd'],
      ['Obiettivo: entrare nel satellite e scattare una foto della Terra.', 'w'],
      ['Scrivi  help  per i comandi, oppure tocca i suggerimenti qui sotto.', 'd'], ['', ''],
    ]);
    refresh();
  }
  function print(lines, delay = 0) {
    return new Promise((res) => {
      let i = 0;
      const step = () => {
        if (i >= lines.length) { res(); return; }
        const [txt, cls, html] = lines[i++];
        const d = document.createElement('div'); if (cls) d.className = cls;
        if (html) d.innerHTML = txt; else d.textContent = txt;
        out.appendChild(d); out.scrollTop = out.scrollHeight;
        delay ? setTimeout(step, delay) : step();
      };
      step();
    });
  }
  const now = () => performance.now() / 1000;
  function passState() {
    if (t0 === null) return { up: true, left: VIS, k: 0 };
    const x = (now() - t0) % CYCLE;
    return x < VIS ? { up: true, left: VIS - x, k: x / VIS } : { up: false, left: CYCLE - x, k: 0 };
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function mark(s) { st.done.add(s); refresh(); }
  function refresh() {
    prog.textContent = `${st.done.size} / ${STEPS.length}`;
    const next = STEPS.find((s) => !st.done.has(s));
    let opts;
    if (st.session === 'login-user') opts = ['maint', 'root', 'admin'];
    else if (st.session === 'login-pass') opts = [KEY_PLAIN.split(':')[1], 'admin', '1234'];
    else if (st.session === 'sat') opts = ['camera snap', 'status', 'adcs point earth', 'exit'];
    else opts = ({
      scan: ['nmap parthenope-1', 'help', 'cat briefing.txt'], ver: ['nmap -sV parthenope-1'], udp: ['nmap -sU parthenope-1'],
      tlm: ['nc -u parthenope-1 52001'], b64: [`echo ${KEY_B64} | base64 -d`], login: ['telnet parthenope-1 2323'],
      snap: ['telnet parthenope-1 2323'], undefined: ['help', 'clear'],
    })[next] || ['help'];
    sugg.innerHTML = '';
    opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => run(o)); sugg.appendChild(b); });
  }

  const NOSIG = [['Timeout: nessuna risposta. Il satellite è sotto l’orizzonte: aspetta il prossimo passaggio.', 'e']];
  async function run(raw) {
    if (busy) return;
    const cmd = raw.trim(); if (!cmd && !st.session) return;
    const ps = st.session === 'sat' ? 'maint@parthenope-1:/# ' : st.session ? '' : 'oblivion@ground:~$ ';
    const shown = st.session === 'login-pass' ? '•'.repeat(cmd.length) : cmd;
    await print([[ps + shown, 'c']]);
    inp.value = ''; busy = true;
    try { await exec(cmd); } finally { busy = false; refresh(); }
  }

  async function exec(cmd) {
    const c = cmd.toLowerCase().replace(/\s+/g, ' ').replace(/\bsat\b/g, HOST);
    const ps = passState();
    // --- login telnet
    if (st.session === 'login-user') { st.user = cmd.trim(); st.session = 'login-pass'; return print([['Password:', '']]); }
    if (st.session === 'login-pass') {
      if (!ps.up) { st.session = null; return print(NOSIG); }
      if (st.user === 'maint' && cmd === KEY_PLAIN.split(':')[1]) {
        st.session = 'sat'; mark('login');
        return print([['', ''], ['BusyBox v1.36.1 built-in shell (ash) · PARTHENOPE-1 OBC debug console', 'ok'], ['ATTENZIONE: sessione di manutenzione. Comandi non autenticati abilitati.', 'w'], ['Prova:  status · adcs point earth · camera snap', 'd']], 60);
      }
      st.session = null;
      return print([['Login incorrect', 'e'], ['Connection closed by foreign host.', 'd']]);
    }
    if (st.session === 'sat') {
      if (!ps.up) { st.session = null; return print([['Connection closed: perdita del segnale (LOS). Il satellite è tramontato.', 'e']]); }
      if (c === 'exit' || c === 'logout') { st.session = null; return print([['Connection closed.', 'd']]); }
      if (c === 'status') return print([['MODE      NOMINAL', ''], ['BATT      7,84 V  (carica 81%)', ''], ['TEMP OBC  -11,6 °C', ''], ['ALT       519,8 km   VEL 7,61 km/s', ''], ['ADCS      sun-pointing', ''], ['UPTIME    412 d 06:13:52', '']]);
      if (c.startsWith('adcs')) return print([['ADCS: manovra di assetto avviata…', 'w'], ['reaction wheels: +1200 rpm', 'd'], ['assetto: nadir-pointing (fotocamera verso la Terra) ✓', 'ok']], 300);
      if (c.startsWith('camera')) {
        await print([['camera: esposizione 2 ms · ISO 100 · 1024×768', 'd'], ['scarico immagine via UHF (9600 baud)…', 'w']], 400);
        await print([['[##########··········]  48%', 'd'], ['[####################] 100%', 'ok']], 500);
        const img = earthShot();
        await print([[`<img class="snap" src="${img}" alt="Foto della Terra scattata dal satellite simulato">`, '', true]]);
        mark('snap');
        return print([
          ['🏁 FLAG{default_credentials_are_forever}', 'ok'], ['', ''],
          ['Cosa è andato storto, per il satellite:', 'w'],
          ['  1. una console di debug (telnet, porta 2323) lasciata aperta in volo', ''],
          ['  2. telemetria trasmessa in chiaro, con dentro una credenziale', ''],
          ['  3. comandi accettati senza autenticazione crittografica', ''],
          ['Come si difende un satellite vero: cifrare e autenticare telemetria e comandi (es. CCSDS SDLS), niente servizi di debug in orbita, credenziali uniche, monitoraggio a terra.', 'd'],
        ], 120);
      }
      return print([[`ash: ${cmd}: not found`, 'e']]);
    }
    // --- comandi a terra
    if (c === 'help') return print([
      ['Comandi disponibili:', 'w'],
      ['  nmap <host>            scansione delle porte TCP', ''], ['  nmap -sV <host>        rileva servizi e versioni', ''], ['  nmap -sU <host>        scansione UDP', ''],
      ['  nc -u <host> <porta>   ascolta/parla su una porta UDP', ''], ['  echo <testo> | base64 -d   decodifica base64', ''],
      ['  telnet <host> <porta>  connessione a una console', ''], ['  pass                   prossimi passaggi del satellite', ''],
      ['  cat briefing.txt  ·  whoami  ·  clear', ''],
    ]);
    if (c === 'clear') { out.innerHTML = ''; return; }
    if (c === 'whoami') return print([['oblivion  (operatore stazione di terra, livello 1)', '']]);
    if (c.startsWith('cat')) return print([['briefing.txt', 'w'], ['Abbiamo perso la chiave di manutenzione di PARTHENOPE-1. Il satellite funziona, ma senza chiave non possiamo comandarlo.', ''], ['Qualcuno sostiene che il satellite "parli troppo". Scopri cosa espone.', ''], ['Host: parthenope-1  (collegamento radio UHF 437,250 MHz)', 'd']]);
    if (c === 'pass') { const p = passState(); return print([[p.up ? `PARTHENOPE-1 VISIBILE · ancora ${mmss(p.left)} sopra l’orizzonte` : `PARTHENOPE-1 sotto l’orizzonte · prossimo passaggio tra ${mmss(p.left)}`, p.up ? 'ok' : 'e']]); }
    if (c.startsWith('nmap')) {
      if (!c.includes(HOST) && !c.includes(IP)) return print([['Specifica il bersaglio:  nmap parthenope-1', 'e']]);
      await print([[`Starting Nmap 7.95 ( https://nmap.org ) at ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`, 'd']]);
      if (!ps.up) return print([['Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn', 'e'], ['(il satellite è sotto l’orizzonte: aspetta il prossimo passaggio)', 'd']], 500);
      await new Promise((r) => setTimeout(r, 900));
      if (c.includes('-su')) {
        mark('udp');
        return print([[`Nmap scan report for ${HOST} (${IP})`, ''], ['Host is up (0.48s latency).', ''], ['PORT       STATE         SERVICE', ''], ['52001/udp  open          unknown', 'ok'], ['52002/udp  open|filtered  unknown', ''], ['', ''], ['Qualcosa trasmette sulla 52001. Ascoltala con  nc -u parthenope-1 52001', 'w']], 120);
      }
      if (c.includes('-sv')) {
        mark('ver'); st.done.add('scan');
        return print([[`Nmap scan report for ${HOST} (${IP})`, ''], ['Host is up (0.51s latency).', ''], ['PORT      STATE     SERVICE  VERSION', ''], ['22/tcp    filtered  ssh', ''], ['2323/tcp  open      telnet   BusyBox telnetd (debug console)', 'ok'], ['8080/tcp  open      http     lighttpd 1.4.59 (ground panel)', ''], ['', ''], ['Una console di debug in orbita? Serve una password. I satelliti però spesso parlano anche in UDP:  nmap -sU', 'w']], 120);
      }
      mark('scan');
      return print([[`Nmap scan report for ${HOST} (${IP})`, ''], ['Host is up (0.51s latency).', ''], ['Not shown: 997 closed tcp ports (reset)', ''], ['PORT      STATE     SERVICE', ''], ['22/tcp    filtered  ssh', ''], ['2323/tcp  open      3d-nfsd', 'ok'], ['8080/tcp  open      http-proxy', 'ok'], ['', ''], ['Nmap done: 1 IP address (1 host up) scanned in 4.21 seconds', 'd'], ['Porte aperte trovate. Scopri cosa sono:  nmap -sV parthenope-1', 'w']], 110);
    }
    if (c.startsWith('nc')) {
      if (!c.includes('52001')) return print([['nessun dato su quella porta', 'e']]);
      if (!ps.up) return print(NOSIG);
      mark('tlm');
      const junk = () => Array.from({ length: 6 }, () => String.fromCharCode(0x2591 + Math.floor(Math.random() * 3))).join('');
      return print([
        ['in ascolto su UDP 52001… (beacon ogni 2 s)', 'd'],
        [`${junk()}PARTHENOPE-1 BCN seq=8812 BATT=7.84V TEMP=-11.6C MODE=NOMINAL`, ''],
        [`${junk()}PARTHENOPE-1 BCN seq=8813 BATT=7.84V TEMP=-11.6C MODE=NOMINAL`, ''],
        [`${junk()}PARTHENOPE-1 BCN seq=8814 DBG maint_key=${KEY_B64}`, 'ok'],
        [`${junk()}PARTHENOPE-1 BCN seq=8815 BATT=7.83V TEMP=-11.7C MODE=NOMINAL`, ''],
        ['^C', 'd'], ['La telemetria non è cifrata… e il pacchetto 8814 contiene un campo "maint_key" in base64.', 'w'],
      ], 700);
    }
    if (c.includes('base64')) {
      if (!cmd.includes(KEY_B64)) return print([['base64: input non valido', 'e']]);
      mark('b64');
      return print([[KEY_PLAIN, 'ok'], ['Utente e password della console di manutenzione. Prova  telnet parthenope-1 2323', 'w']]);
    }
    if (c.startsWith('telnet')) {
      if (!c.includes('2323')) return print([['telnet: Unable to connect to remote host: Connection refused', 'e']]);
      if (!ps.up) return print(NOSIG);
      st.session = 'login-user';
      return print([[`Trying ${IP}...`, 'd'], [`Connected to ${HOST}.`, ''], ['PARTHENOPE-1 OBC (debug)  ·  uso riservato', 'w'], ['login:', '']], 250);
    }
    if (c.startsWith('curl') || c.includes('8080')) return print([['HTTP/1.1 401 Unauthorized  ·  pannello protetto. Non è questa la strada.', 'e']]);
    if (c.startsWith('ssh')) return print([['ssh: connect to host parthenope-1 port 22: Connection timed out (filtrata)', 'e']]);
    return print([[`${cmd.split(' ')[0]}: comando non trovato. Scrivi  help`, 'e']]);
  }

  function earthShot() {
    const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 640, 400);
    const R = 900, cx = 320, cy = 400 + R - 170;
    const g = x.createRadialGradient(cx - 200, cy - R, 10, cx, cy, R);
    g.addColorStop(0, '#5aa8e6'); g.addColorStop(0.5, '#1f5f9e'); g.addColorStop(1, '#06223f');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 260; i++) { // nuvole
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.7, r = R - Math.random() * 160;
      x.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.25})`;
      x.beginPath(); x.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8 + Math.random() * 40, 3 + Math.random() * 10, a + Math.PI / 2, 0, Math.PI * 2); x.fill();
    }
    x.fillStyle = '#a2814f'; x.beginPath(); x.ellipse(250, 300, 70, 26, -0.5, 0, Math.PI * 2); x.fill();   // costa
    const at = x.createRadialGradient(cx, cy, R * 0.99, cx, cy, R * 1.04); at.addColorStop(0, 'rgba(120,190,255,.7)'); at.addColorStop(1, 'rgba(120,190,255,0)');
    x.fillStyle = at; x.beginPath(); x.arc(cx, cy, R * 1.04, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(232,226,214,.85)'; x.font = '13px monospace';
    x.fillText('PARTHENOPE-1 · CAM0 · alt 519,8 km · ' + new Date().toISOString().slice(0, 19) + 'Z', 12, 22);
    return c.toDataURL('image/jpeg', 0.85);
  }

  /* cielo con la traiettoria del satellite */
  function drawSky() {
    const { ctx, w, h } = V.fit2D(sky, 2);
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#02030a'); g.addColorStop(1, '#0a0f1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${(i * 37 % 10) / 20})`; ctx.fillRect((i * 97) % w, (i * 53) % (h * 0.8), 1.2, 1.2); }
    const hy = h - 26;
    ctx.strokeStyle = 'rgba(232,226,214,.12)'; ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.ellipse(w / 2, hy, w * 0.44, h * 0.72, 0, Math.PI, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#05070a'; ctx.fillRect(0, hy, w, h - hy);
    ctx.strokeStyle = 'rgba(232,226,214,.3)'; ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(w, hy); ctx.stroke();
    ctx.strokeStyle = '#a39a8c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w / 2, hy - 2, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.lineWidth = 1;
    const p = passState();
    if (p.up) {
      const a = Math.PI + p.k * Math.PI, x = w / 2 + Math.cos(a) * w * 0.44, y = hy + Math.sin(a) * h * 0.72;
      ctx.strokeStyle = 'rgba(156,255,138,.25)'; ctx.beginPath(); ctx.moveTo(w / 2, hy - 8); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillStyle = '#8fd4ff'; ctx.fillRect(x - 11, y - 1, 6, 2); ctx.fillRect(x + 5, y - 1, 6, 2);
      ctx.fillStyle = 'rgba(232,226,214,.7)'; ctx.font = '10px "IBM Plex Mono",monospace'; ctx.fillText('PARTHENOPE-1', x + 12, y - 6);
      passTag.textContent = `● VISIBILE · LOS tra ${mmss(p.left)}`; passTag.className = 'sky-tag up';
    } else { passTag.textContent = `○ sotto l’orizzonte · AOS tra ${mmss(p.left)}`; passTag.className = 'sky-tag down'; }
    ctx.fillStyle = 'rgba(163,154,140,.6)'; ctx.font = '10px "IBM Plex Mono",monospace'; ctx.fillText('stazione di terra', w / 2 - 44, h - 8);
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); run(inp.value); });
  V.$('#hintBtn').addEventListener('click', () => {
    const next = STEPS.find((s) => !st.done.has(s));
    const H = { scan: 'Inizia scoprendo quali porte sono aperte: nmap parthenope-1', ver: 'Le porte da sole non bastano: chiedi a nmap che servizi sono (-sV).', udp: 'Molti satelliti trasmettono telemetria via UDP: nmap -sU parthenope-1', tlm: 'C’è una porta UDP aperta. Ascoltala con nc -u.', b64: 'Hai visto una stringa che finisce con "="? È base64: decodificala con base64 -d.', login: 'Hai utente e password: usali sulla console telnet (porta 2323).', snap: 'Sei dentro: punta la fotocamera e scatta (camera snap).' };
    print([['💡 ' + (H[next] || 'Hai completato la sfida!'), 'w']]); refresh();
  });
  V.$('#hackReset').addEventListener('click', reset);
  reset();
  V.register({ el: V.$('#hack'), init() { if (t0 === null) t0 = now() - 4; }, update: drawSky });
})();
