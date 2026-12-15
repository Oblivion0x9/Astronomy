/* =====================================================================
   CONFIGURAZIONE — l'unico file da toccare.
   ===================================================================== */
window.CONFIG = {
  stato: 'rosso',                     // 'rosso' = occupato · 'verde' = disponibile · 'arancio' = in cerca
  testiStato: { rosso: 'Non in cerca di occupazione', verde: 'Disponibile per collaborazioni e progetti', arancio: 'In cerca di opportunità' },
  notaStato: 'Al momento studio a tempo pieno.',
  linkedin: 'https://www.linkedin.com/in/vincenzo-cotugno-b666a7455/',
  github: [
    { nome: 'Oblivion0x9', url: 'https://github.com/Oblivion0x9' },
    { nome: 'http-vincel', url: 'https://github.com/http-vincel' },
  ],
  /* link dei progetti: sostituisci '#' con l'indirizzo vero */
  progetti: [
    { titolo: 'ABISSO', sottotitolo: 'Le leggi che nemmeno la luce può infrangere', immagine: 'img/abisso.webp', descrizione: 'Dalla luce di Maxwell al buco nero: sette leggi della fisica con esperimenti interattivi e matematica vera.', tag: ['WebGL', 'Relatività', 'Web Audio'], sito: '#', codice: '#' },
    { titolo: 'OVERFLOW', sottotitolo: 'Dalla memoria al controllo', immagine: 'img/overflow.webp', descrizione: 'Come funziona un attacco informatico dal basso: puntatori, stack, buffer overflow, reverse shell e SQL injection, simulati nel browser con le difese.', tag: ['Cybersecurity', 'C', 'ASM'], sito: '#', codice: '#' },
    { titolo: 'SINGOLARITÀ', sottotitolo: 'Caduta, hacking, materia che vibra', immagine: 'img/singolarita.webp', descrizione: 'Caduta cupa nel buco nero, una sfida di hacking simulata contro un satellite, il moto della Terra e cosa c’è oltre l’universo osservabile.', tag: ['WebGL', 'Web Audio', 'Cybersecurity'], sito: '#', codice: '#' },
    { titolo: 'VUOTO', sottotitolo: 'Laboratorio dello spaziotempo', immagine: 'img/vuoto.webp', descrizione: 'Sette laboratori: razzo, fionde gravitazionali, onde gravitazionali, doppia fenditura, RSA e SHA-256, Mandelbrot e Fourier.', tag: ['WebGL', 'Crittografia', 'Fisica'], sito: '#', codice: '#' },
    { titolo: 'ORIZZONTE', sottotitolo: 'Un viaggio di sola andata in un buco nero', immagine: 'img/orizzonte.webp', descrizione: 'Si cade in un buco nero calcolato in tempo reale nel browser con il ray tracing delle geodetiche, poi lente gravitazionale e dilatazione del tempo.', tag: ['WebGL', 'GLSL', 'Relatività'], sito: '#', codice: '#' },
    { titolo: 'ALTROVE', sottotitolo: 'Entra nel tuo prossimo viaggio', immagine: 'img/altrove.webp', descrizione: 'Un sito di viaggi dove la telecamera entra dentro la destinazione con effetto profondità, poi apri la pagina e prenoti.', tag: ['Canvas', 'GSAP', 'UI'], sito: '#', codice: '#' },
  ],
};
