/* Sonidos del juego, generados en el momento con Web Audio (no hay archivos que cargar).
   El navegador solo deja sonar después del primer toque: se activa solo en ese momento. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const CLAVE = 'bhc-logros-mudo';
  let ctx = null;
  let master = null;
  let mudo = localStorage.getItem(CLAVE) === '1';

  function listo() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, listo, { passive: true }));

  // Un tono con envolvente corta. slide: frecuencia final (glissando)
  function tono(f, dur, o = {}) {
    if (mudo || !listo()) return;
    const t = ctx.currentTime + (o.en || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.tipo || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const v = o.vol == null ? 0.16 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function ruido(dur, o = {}) {
    if (mudo || !listo()) return;
    const t = ctx.currentTime + (o.en || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(o.desde || 400, t);
    f.frequency.exponentialRampToValueAtTime(o.hasta || 2400, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.12, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t);
  }

  const notas = (base, pasos) => pasos.map((s) => base * Math.pow(2, s / 12));

  const sonidos = {
    toque: () => tono(720, 0.07, { tipo: 'triangle', vol: 0.09 }),
    estrella: (n = 0) => {
      const f = 560 * Math.pow(2, Math.min(n, 14) / 12);
      tono(f, 0.12, { tipo: 'triangle', vol: 0.14 });
      tono(f * 2, 0.08, { tipo: 'sine', vol: 0.05, en: 0.03 });
    },
    cometa: () => notas(880, [0, 4, 7, 12, 16]).forEach((f, i) => tono(f, 0.14, { tipo: 'triangle', vol: 0.1, en: i * 0.05 })),
    error: () => tono(210, 0.24, { tipo: 'sawtooth', vol: 0.07, slide: 110 }),
    bien: () => { tono(660, 0.1, { tipo: 'triangle' }); tono(990, 0.18, { tipo: 'triangle', en: 0.08 }); },
    voltea: () => tono(430, 0.06, { tipo: 'square', vol: 0.04, slide: 620 }),
    salto: () => tono(320, 0.16, { tipo: 'sine', vol: 0.14, slide: 760 }),
    rebote: () => tono(180, 0.08, { tipo: 'sine', vol: 0.12, slide: 120 }),
    woosh: () => ruido(0.35, { desde: 300, hasta: 3000, vol: 0.06 }),
    tic: () => tono(1200, 0.04, { tipo: 'square', vol: 0.04 }),
    cuenta: (ultimo) => tono(ultimo ? 1046 : 523, ultimo ? 0.4 : 0.16, { tipo: 'triangle', vol: 0.15 }),
    estrellaGanada: (i) => tono(notas(784, [0, 4, 7])[i] || 784, 0.22, { tipo: 'triangle', vol: 0.15 }),
    nivel: () => notas(523, [0, 4, 7, 12]).forEach((f, i) => tono(f, 0.22, { tipo: 'triangle', vol: 0.13, en: i * 0.09 })),
    final: () => {
      notas(392, [0, 4, 7, 12, 7, 12, 16, 19]).forEach((f, i) => tono(f, 0.26, { tipo: 'triangle', vol: 0.12, en: i * 0.11 }));
      ruido(0.6, { desde: 2000, hasta: 6000, vol: 0.03, en: 0.8 });
    },
    absorber: () => { tono(900, 1.1, { tipo: 'sine', vol: 0.12, slide: 60 }); ruido(1.1, { desde: 3000, hasta: 120, vol: 0.05 }); },
    logro: () => notas(1046, [0, 7, 12]).forEach((f, i) => tono(f, 0.16, { tipo: 'sine', vol: 0.1, en: i * 0.07 })),
    dormir: () => tono(300, 0.5, { tipo: 'sine', vol: 0.05, slide: 200 })
  };

  EV.sonido = {
    play(nombre, arg) { try { sonidos[nombre] && sonidos[nombre](arg); } catch (e) { /* sin sonido */ } },
    get mudo() { return mudo; },
    alternar() {
      mudo = !mudo;
      localStorage.setItem(CLAVE, mudo ? '1' : '0');
      if (!mudo) sonidos.toque();
      return mudo;
    }
  };
})();
