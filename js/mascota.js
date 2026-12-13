/* La mascota: el isotipo de black hole code.
   - Su punto naranja es su ojo: mira hacia donde tocas.
   - Vive en un "ancla" de cada pantalla (elementos [data-ancla]) y flota ahí.
   - Se toca (salta y habla), se arrastra y se lanza: rebota en las orillas y luego vuelve a su sitio.
   - Se duerme si nadie toca la pantalla y despierta con el primer toque.
   - Festeja, se pone triste, gira y puede caer en el agujero negro del mapa.
   - Si la tocan muchas veces seguidas se enoja: lo dice, se va, se asoma por un borde y vuelve. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  const BASE = 200;
  const DORMIR_MS = 20000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const brackets = '<path d="M33 27.8 A42 42 0 0 0 18.6 52.7 L10 60 L18.6 67.3 A42 42 0 0 0 33 92.2"/><path d="M87 27.8 A42 42 0 0 1 101.4 52.7 L110 60 L101.4 67.3 A42 42 0 0 1 87 92.2"/>';
  function crear(tag, clase, html) {
    const el = document.createElement(tag);
    el.className = clase;
    el.innerHTML = html || '';
    document.body.appendChild(el);
    return el;
  }
  const el = crear('div', 'mascota',
    '<div class="mascota__cuerpo"><svg viewBox="0 0 120 120" focusable="false">' +
    '<circle cx="60" cy="60" r="24.4" fill="#08070D"/>' +
    '<g class="mascota__llaves" fill="none" stroke="#F3F0FA" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + brackets + '</g>' +
    '<g class="mascota__ojo" transform="rotate(-26 60 60)"><circle cx="60" cy="60" r="26" fill="none" stroke="#FF6B35" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="142 21.4"/>' +
    '<circle cx="84.6" cy="51.4" r="3.4" fill="#FF6B35"/></g></svg></div>');
  el.setAttribute('aria-hidden', 'true');
  const cuerpo = el.querySelector('.mascota__cuerpo');
  const ojo = el.querySelector('.mascota__ojo');
  const asa = crear('div', 'mascota__asa');
  asa.setAttribute('aria-hidden', 'true');
  const nota = crear('p', 'mascota__nota');
  nota.setAttribute('role', 'status');
  const zzz = crear('div', 'mascota__zzz', '<span>z</span><span>z</span><span>Z</span>');
  zzz.setAttribute('aria-hidden', 'true');

  // Estado
  let x = window.innerWidth / 2, y = window.innerHeight / 2, s = 160;
  let vx = 0, vy = 0, giro = 0, vgiro = 0;
  let modo = 'casa';            // casa | arrastre | vuelo | quieta | absorbida | guion
  let guion = null;             // { x, y, s, giro, vel, tocable } cuando sigue una escena (enojo)
  let toques = 0, ultimoToqueMascota = 0;
  const OLVIDA_TOQUES = 15000;  // tras este tiempo sin tocarla, vuelve a contar desde cero
  let anclaEl = null, anclaFija = null;
  let mira = { x: x + 100, y: y - 40 };
  let angulo = -26;
  let dormida = false, ultimoToque = performance.now();
  let quietaHasta = 0;
  let notaHasta = 0;
  let escondida = false;
  let atractor = null;          // { punto(): {x,y,r} | null, alEmpezar(), alCaer() }
  const oyentes = { soltar: [], toque: [], despertar: [], vuelo: [], lanzar: [] };
  const emitir = (n, d) => oyentes[n].forEach((f) => f(d));

  /* ---------- Hacia dónde ir ---------- */
  function destino() {
    if (anclaFija) return anclaFija;
    if (anclaEl) {
      const r = anclaEl.getBoundingClientRect();
      if (r.width > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) };
    }
    return { x: window.innerWidth - 70, y: window.innerHeight - 70, s: 90 };
  }

  /* ---------- Animaciones del cuerpo (Web Animations) ---------- */
  function animar(frames, opciones) {
    if (calma.matches) return null;
    return cuerpo.animate(frames, Object.assign({ duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.2)' }, opciones));
  }
  const poses = {
    saltar() {
      EV.sonido && EV.sonido.play('salto');
      return animar([
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(6%) scale(1.12,.86)', offset: 0.15 },
        { transform: 'translateY(-34%) scale(.92,1.1)', offset: 0.5 },
        { transform: 'translateY(4%) scale(1.08,.92)', offset: 0.82 },
        { transform: 'translateY(0) scale(1,1)' }
      ], { duration: 620 });
    },
    festejar() {
      return animar([
        { transform: 'translateY(0) rotate(0) scale(1)' },
        { transform: 'translateY(-30%) rotate(200deg) scale(1.12)', offset: 0.4 },
        { transform: 'translateY(-12%) rotate(360deg) scale(1.05)', offset: 0.7 },
        { transform: 'translateY(-24%) rotate(360deg) scale(1.1)', offset: 0.85 },
        { transform: 'translateY(0) rotate(360deg) scale(1)' }
      ], { duration: 1200 });
    },
    triste() {
      return animar([
        { transform: 'translateX(0) rotate(0)' },
        { transform: 'translateX(-7%) rotate(-8deg)' },
        { transform: 'translateX(6%) rotate(7deg)' },
        { transform: 'translateX(-4%) rotate(-4deg)' },
        { transform: 'translateX(0) translateY(6%) scale(1,.94)' },
        { transform: 'translateX(0) rotate(0)' }
      ], { duration: 640, easing: 'ease-out' });
    },
    asiente() {
      return animar([
        { transform: 'translateY(0)' }, { transform: 'translateY(-10%) scale(1.04)' }, { transform: 'translateY(0)' }
      ], { duration: 360 });
    },
    girar() {
      return animar([{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' });
    },
    enojada() {
      return animar([
        { transform: 'scale(1)' },
        { transform: 'scale(1.16) translateX(-5%) rotate(-6deg)', offset: 0.1 },
        { transform: 'scale(1.16) translateX(5%) rotate(6deg)', offset: 0.2 },
        { transform: 'scale(1.16) translateX(-5%) rotate(-6deg)', offset: 0.3 },
        { transform: 'scale(1.16) translateX(5%) rotate(6deg)', offset: 0.4 },
        { transform: 'scale(1.2) translateY(-4%)', offset: 0.55 },
        { transform: 'scale(1.12) translateX(-3%) rotate(-3deg)', offset: 0.7 },
        { transform: 'scale(1.12) translateX(3%) rotate(3deg)', offset: 0.85 },
        { transform: 'scale(1)' }
      ], { duration: 1400, easing: 'ease-in-out' });
    },
    aparecer() {
      return animar([{ transform: 'scale(0) rotate(-180deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(10deg)', opacity: 1, offset: 0.7 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 700 });
    }
  };

  /* ---------- Hablar ---------- */
  function decir(texto, ms, fuerte) {
    nota.textContent = texto;
    nota.classList.toggle('is-fuerte', !!fuerte);
    nota.classList.add('is-on');
    notaHasta = performance.now() + (ms || Math.max(2200, texto.length * 70));
  }
  function callar() { nota.classList.remove('is-on'); notaHasta = 0; }

  /* ---------- Dormir y despertar ---------- */
  function dormir() {
    if (dormida || modo !== 'casa') return;
    dormida = true;
    el.classList.add('is-dormida');
    zzz.classList.add('is-on');
    callar();
    EV.sonido && EV.sonido.play('dormir');
  }
  function despertar(porToque) {
    if (!dormida) return;
    dormida = false;
    el.classList.remove('is-dormida');
    zzz.classList.remove('is-on');
    poses.saltar();
    if (porToque) emitir('despertar');
  }
  function actividad(e) {
    ultimoToque = performance.now();
    if (e && e.clientX != null) mira = { x: e.clientX, y: e.clientY };
    if (dormida) {
      despertar(e && e.target === asa);
      decir(pick(['¡Ah! Ya desperté.', '¿Ya es hora de jugar?', 'Estaba soñando con código...']));
    }
  }
  window.addEventListener('pointerdown', actividad, { passive: true });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mira = { x: e.clientX, y: e.clientY }; }, { passive: true });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- Tocar, arrastrar y lanzar ---------- */
  let arrastre = null;
  asa.addEventListener('pointerdown', (e) => {
    if (modo === 'absorbida') return;
    if (modo === 'guion') {
      e.preventDefault();
      if (guion && guion.tocable && guion.alTocar) guion.alTocar();
      return;
    }
    e.preventDefault();
    asa.setPointerCapture(e.pointerId);
    arrastre = { id: e.pointerId, dx: x - e.clientX, dy: y - e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), movio: false, hist: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
  });
  asa.addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const d = Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0);
    if (!arrastre.movio && d > 10) {
      arrastre.movio = true;
      modo = 'arrastre';
      el.classList.add('is-asida');
      callar();
    }
    if (arrastre.movio) {
      x = e.clientX + arrastre.dx;
      y = e.clientY + arrastre.dy;
      mira = { x: e.clientX, y: e.clientY };
      const ahora = performance.now();
      arrastre.hist.push({ x: e.clientX, y: e.clientY, t: ahora });
      while (arrastre.hist.length > 2 && ahora - arrastre.hist[0].t > 100) arrastre.hist.shift();
    }
  });
  function soltar(e) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const a = arrastre;
    arrastre = null;
    el.classList.remove('is-asida');
    if (!a.movio) {
      const t = performance.now();
      if (t - ultimoToqueMascota > OLVIDA_TOQUES) toques = 0;
      ultimoToqueMascota = t;
      toques++;
      emitir('toque', { n: toques });
      if (modo === 'guion') return;
      poses.saltar();
      return;
    }
    const h = a.hist, p0 = h[0], p1 = h[h.length - 1];
    const dt = Math.max(16, p1.t - p0.t) / 1000;
    vx = clamp((p1.x - p0.x) / dt, -3200, 3200);
    vy = clamp((p1.y - p0.y) / dt, -3200, 3200);
    const rapidez = Math.hypot(vx, vy);
    if (rapidez > 260) {
      modo = 'vuelo';
      vgiro = (vx >= 0 ? 1 : -1) * Math.min(900, rapidez * 0.5);
      emitir('lanzar', { rapidez });
      EV.sonido && EV.sonido.play('woosh');
    } else {
      modo = 'quieta';
      quietaHasta = performance.now() + 2200;
      vx = vy = 0;
      const ag = atractor && atractor.punto();
      if (ag && Math.hypot(ag.x - x, ag.y - y) < ag.r * 0.8) caer(ag);
    }
    emitir('soltar', { x, y });
  }
  asa.addEventListener('pointerup', soltar);
  asa.addEventListener('pointercancel', soltar);
  asa.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- Caer en el agujero negro ---------- */
  // ¿El tramo recorrido en este cuadro pasó por el centro del agujero?
  function cerca(x0, y0, x1, y1, a) {
    const vx_ = x1 - x0, vy_ = y1 - y0, l2 = vx_ * vx_ + vy_ * vy_;
    const t = l2 ? clamp(((a.x - x0) * vx_ + (a.y - y0) * vy_) / l2, 0, 1) : 0;
    return Math.hypot(x0 + vx_ * t - a.x, y0 + vy_ * t - a.y) < a.r * 0.62;
  }
  function caer(a) {
    atractor.alEmpezar && atractor.alEmpezar();
    absorber(a.x, a.y, atractor.alCaer);
  }
  function absorber(cx, cy, listo) {
    cancelarEscena();
    modo = 'absorbida';
    callar();
    EV.sonido && EV.sonido.play('absorber');
    const x0 = x, y0 = y, s0 = s, t0 = performance.now(), dur = calma.matches ? 300 : 1300;
    const ang0 = Math.atan2(y0 - cy, x0 - cx), r0 = Math.hypot(x0 - cx, y0 - cy);
    (function paso(ahora) {
      const p = clamp((ahora - t0) / dur, 0, 1);
      const e = p * p;
      const r = r0 * (1 - e);
      const a = ang0 + e * Math.PI * 5;
      x = cx + Math.cos(a) * r;
      y = cy + Math.sin(a) * r;
      s = Math.max(2, s0 * (1 - e));
      giro += 18;
      if (p < 1) return requestAnimationFrame(paso);
      el.style.opacity = '0';
      setTimeout(() => {
        const d = destino();
        x = d.x; y = d.y; s = d.s; vx = vy = 0; giro = 0;
        el.style.opacity = '';
        modo = 'casa';
        poses.aparecer();
        listo && listo();
      }, 600);
    })(t0);
  }

  /* ---------- Enojo: lo dice, se va, se asoma por un borde y vuelve ---------- */
  let escena = [];
  function cancelarEscena() { escena.forEach(clearTimeout); escena = []; guion = null; if (modo === 'guion') modo = 'casa'; }
  const luego = (ms, fn) => escena.push(setTimeout(fn, ms));
  function enojarse(fr) {
    if (modo === 'guion' || modo === 'absorbida') return;
    cancelarEscena();
    despertar();
    const W = window.innerWidth, H = window.innerHeight;
    modo = 'guion'; vx = vy = 0;
    guion = { x, y, s: s * 1.08, giro: 0, vel: 8, tocable: false };
    // 1. se enoja y lo dice con tiempo para leerlo
    EV.sonido && EV.sonido.play('error');
    poses.enojada();
    decir(fr.enojo, 4200, true);
    // 2. se va volando por el lado más cercano
    luego(3900, () => {
      callar();
      EV.sonido && EV.sonido.play('woosh');
      const izq = x < W / 2;
      guion = { x: izq ? -s * 1.4 : W + s * 1.4, y: y - H * 0.08, s, giro: izq ? -540 : 540, vel: 3.2, tocable: false };
    });
    // 3. un ratito después se asoma por un borde
    luego(8200, () => {
      const W2 = window.innerWidth, H2 = window.innerHeight, t = Math.max(70, Math.min(150, s));
      const borde = ['izq', 'der', 'abajo'][Math.floor(Math.random() * 3)];
      let px, py, gx, gy, rot;
      if (borde === 'izq') { py = gy = H2 * (0.3 + Math.random() * 0.4); px = -t; gx = t * 0.12; rot = 30; }
      else if (borde === 'der') { py = gy = H2 * (0.3 + Math.random() * 0.4); px = W2 + t; gx = W2 - t * 0.12; rot = -30; }
      else { px = gx = W2 * (0.25 + Math.random() * 0.5); py = H2 + t; gy = H2 - t * 0.1; rot = 0; }
      x = px; y = py; giro = rot;
      guion = { x: gx, y: gy, s: t, giro: rot, vel: 2.6, tocable: true, alTocar: () => volver(fr.encontrada) };
      EV.sonido && EV.sonido.play('rebote');
      luego(900, () => decir(fr.asoma, 3200));
    });
    // 4. vuelve a su lugar
    luego(12800, () => volver(fr.vuelve));
  }
  function volver(texto) {
    escena.forEach(clearTimeout); escena = [];
    guion = null; modo = 'casa'; vx = vy = 0;
    toques = 0;
    ultimoToque = performance.now();  // que no se duerma apenas regresa
    callar();
    EV.sonido && EV.sonido.play('cometa');
    setTimeout(() => { if (modo === 'casa') { poses.saltar(); decir(texto, 3000); } }, 650);
  }

  /* ---------- Bucle ---------- */
  let previo = performance.now();
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - previo) / 1000);
    previo = ahora;
    const W = window.innerWidth, H = window.innerHeight;
    const d = destino();

    if (modo === 'casa') {
      const k = 70, amort = 14;
      vx += ((d.x - x) * k - vx * amort) * dt;
      vy += ((d.y - y) * k - vy * amort) * dt;
      x += vx * dt; y += vy * dt;
      s += (d.s - s) * Math.min(1, dt * 6);
      giro += ((Math.round(giro / 360) * 360) - giro) * Math.min(1, dt * 6);
      if (!dormida && ahora - ultimoToque > DORMIR_MS && EV.mascota.dormible) dormir();
    } else if (modo === 'vuelo') {
      const r = s / 2;
      const roce = Math.pow(0.55, dt);
      vx *= roce; vy *= roce;
      // Gravedad del agujero negro: atrae a la mascota si pasa cerca
      const a = atractor && atractor.punto();
      if (a) {
        const dx = a.x - x, dy = a.y - y, d = Math.hypot(dx, dy) || 1;
        if (d < a.r * 3.4) {
          const f = 16000 * (1 - d / (a.r * 3.4));
          vx += dx / d * f * dt; vy += dy / d * f * dt;
        }
      }
      const x0 = x, y0 = y;
      x += vx * dt; y += vy * dt;
      if (a && cerca(x0, y0, x, y, a)) { caer(a); requestAnimationFrame(cuadro); return; }
      let reboto = false;
      if (x < r) { x = r; vx = Math.abs(vx) * 0.82; reboto = true; }
      if (x > W - r) { x = W - r; vx = -Math.abs(vx) * 0.82; reboto = true; }
      if (y < r) { y = r; vy = Math.abs(vy) * 0.82; reboto = true; }
      if (y > H - r) { y = H - r; vy = -Math.abs(vy) * 0.82; reboto = true; }
      if (reboto && Math.hypot(vx, vy) > 200) {
        EV.sonido && EV.sonido.play('rebote');
        animar([{ transform: 'scale(1.18,.84)' }, { transform: 'scale(1)' }], { duration: 220 });
      }
      giro += vgiro * dt;
      vgiro *= Math.pow(0.5, dt);
      emitir('vuelo', { x, y });
      if (modo === 'vuelo' && Math.hypot(vx, vy) < 60) {
        modo = 'quieta';
        quietaHasta = ahora + 1400;
      }
    } else if (modo === 'guion' && guion) {
      // sigue la escena: se desliza hacia el punto que marca el guion
      const f = Math.min(1, dt * guion.vel);
      x += (guion.x - x) * f; y += (guion.y - y) * f;
      s += (guion.s - s) * f;
      giro += (guion.giro - giro) * f;
    } else if (modo === 'quieta') {
      giro += ((Math.round(giro / 360) * 360) - giro) * Math.min(1, dt * 5);
      if (ahora > quietaHasta) {
        modo = 'casa';
        vx = vy = 0;
        if (Math.random() < 0.6) decir(pick(['¡Vuelvo a mi lugar!', 'Qué buen viaje.', 'Wiii... ¡otra vez!']), 1600);
      }
    }

    // El ojo: hacia el dedo, hacia donde vuela o, dormida, hacia abajo
    let meta;
    if (dormida) meta = 70;
    else if (modo === 'vuelo') meta = Math.atan2(vy, vx) * 180 / Math.PI + 19.3;
    else if (modo === 'guion') meta = Math.atan2(H / 2 - y, W / 2 - x) * 180 / Math.PI + 19.3;
    else meta = Math.atan2(mira.y - y, mira.x - x) * 180 / Math.PI + 19.3;
    let dif = ((meta - angulo + 540) % 360) - 180;
    angulo += dif * Math.min(1, dt * 8);
    ojo.setAttribute('transform', 'rotate(' + angulo.toFixed(1) + ' 60 60)');

    // Flotar en su sitio
    const flota = (modo === 'casa' && !calma.matches) ? Math.sin(ahora / 640) * s * 0.04 : 0;
    const k = s / BASE;
    el.style.transform = 'translate(' + (x - s / 2).toFixed(1) + 'px,' + (y - s / 2 + flota).toFixed(1) + 'px) scale(' + k.toFixed(4) + ') rotate(' + giro.toFixed(1) + 'deg)';
    const ar = Math.max(56, s * 0.9);
    asa.style.width = asa.style.height = ar + 'px';
    asa.style.transform = 'translate(' + (x - ar / 2).toFixed(1) + 'px,' + (y - ar / 2 + flota).toFixed(1) + 'px)';
    asa.style.display = (escondida || modo === 'absorbida' || (modo === 'guion' && !(guion && guion.tocable))) ? 'none' : 'block';

    // Burbuja y zzz junto a la mascota
    if (notaHasta && ahora > notaHasta) callar();
    if (nota.classList.contains('is-on')) {
      const nw = nota.offsetWidth, nh = nota.offsetHeight;
      const hud = document.querySelector('.hud:not([hidden])');
      const techo = hud ? hud.getBoundingClientRect().bottom + 8 : 8;
      let nx = x - nw / 2, ny = y - s / 2 - nh - 10;
      if (ny < techo) {
        // sin sitio arriba: a la derecha (o a la izquierda si no cabe)
        ny = clamp(y - nh / 2, techo, H - nh - 8);
        nx = x + s / 2 + 12;
        if (nx + nw > W - 8) nx = x - s / 2 - nw - 12;
      }
      nota.style.transform = 'translate(' + clamp(nx, 8, W - nw - 8).toFixed(1) + 'px,' + clamp(ny, 8, H - nh - 8).toFixed(1) + 'px)';
    }
    if (dormida) zzz.style.transform = 'translate(' + (x + s * 0.28).toFixed(1) + 'px,' + (y - s * 0.62).toFixed(1) + 'px)';

    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  EV.mascota = {
    dormible: false,
    ancla(nombre) {
      anclaFija = null;
      anclaEl = typeof nombre === 'string' ? document.querySelector('[data-ancla="' + nombre + '"]') : nombre;
      if (modo === 'quieta') quietaHasta = 0;
    },
    fijar(p) { anclaFija = p; },
    decir(t, ms) { if (modo !== 'guion') decir(t, ms); },
    callar() { if (modo !== 'guion') callar(); },
    saltar: () => poses.saltar(),
    festejar() { despertar(); poses.festejar(); },
    triste: () => poses.triste(),
    asiente: () => poses.asiente(),
    girar: () => poses.girar(),
    absorber,
    actividad,
    enojarse,
    get enojada() { return modo === 'guion'; },
    mirarA(px, py) { mira = { x: px, y: py }; },
    esconder(v) { escondida = v; el.classList.toggle('is-escondida', v); nota.classList.toggle('is-escondida', v); },
    get dormida() { return dormida; },
    get pos() { return { x, y, s }; },
    on(n, f) { oyentes[n] && oyentes[n].push(f); },
    atraer(a) { atractor = a; }
  };
})();
