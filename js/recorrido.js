/* Recorrido por los proyectos.
   Cada proyecto tiene cuatro partes: Mírala (computadora y celular), Descúbrela (puntos sobre la pantalla),
   Pruébala (una recreación de su función estrella, en demos.js) y Cómo se hizo.
   Al completar las cuatro se gana el sello del proyecto; con los tres sellos, el cierre.
   Modo kiosco: si nadie toca la pantalla, pregunta y vuelve solo al inicio para la siguiente persona. */
(function () {
  'use strict';
  const EV = window.EV;
  const D = EV.datos, M = EV.mascota, S = EV.sonido;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  const P = D.proyectos, C = D.capitulos;

  const INACTIVO = 75;        // segundos sin tocar dentro de un proyecto antes de preguntar
  const AVISO = 10;           // segundos para responder "¿Sigues ahí?"
  const INACTIVO_FINAL = 40;  // el cierre vuelve solo al inicio
  const OLVIDAR = 120;        // en el inicio, borra el avance de la persona anterior y vuelve a la presentación
  const INACTIVO_SITIO = 150; // con el sitio original abierto (los toques dentro del sitio no se pueden contar)

  /* ---------- Estado ---------- */
  const estado = { pantalla: 'inicio', p: 0, c: 0, hechos: {}, vistos: {} };
  function reiniciarEstado() {
    P.forEach((p) => { estado.hechos[p.id] = new Set(); estado.vistos[p.id] = new Set(); });
  }
  reiniciarEstado();
  const completo = (id) => estado.hechos[id].size === C.length;
  const sellos = () => P.filter((p) => completo(p.id)).length;

  /* ---------- Pantallas ---------- */
  const pantallas = $$('.pantalla[data-pantalla]');
  const alEntrar = {};
  function ir(nombre) {
    if (estado.pantalla === 'proyecto' && nombre !== 'proyecto') salirCapitulo();
    estado.pantalla = nombre;
    pantallas.forEach((p) => {
      const on = p.dataset.pantalla === nombre;
      p.classList.toggle('is-activa', on);
      p.toggleAttribute('inert', !on);
      if (on) p.scrollTop = 0;
    });
    document.body.dataset.pantalla = nombre;
    M.ancla(nombre);
    M.dormible = nombre === 'inicio' && !portal.abierto;
    M.callar();
    if (nombre === 'inicio') mini.play(); else mini.pause();
    S.play('woosh');
    kiosco.reiniciar();
    alEntrar[nombre] && alEntrar[nombre]();
  }

  /* ---------- Efectos ---------- */
  const cv = $('[data-confeti]'), cx = cv.getContext('2d');
  let parts = [], corriendo = false;
  function medir() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener('resize', medir); medir();
  const COLORES = ['#FF6B35', '#FF8559', '#F3F0FA', '#C9C4DA', '#A29DB8'];
  function confeti(x = innerWidth / 2, y = innerHeight / 3, n = 120) {
    if (calma.matches) n = Math.round(n / 4);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = 380 + Math.random() * 620;
      parts.push({ t: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, col: pick(COLORES), vida: 2.6 + Math.random(), edad: 0 });
    }
    arrancar();
  }
  function chispas(x, y, n = 10) {
    if (calma.matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260;
      parts.push({ t: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: 2 + Math.random() * 3, col: Math.random() < 0.75 ? '#FF6B35' : '#F3F0FA', vida: 0.5 + Math.random() * 0.3, edad: 0 });
    }
    arrancar();
  }
  function arrancar() {
    if (corriendo) return;
    corriendo = true;
    let prev = performance.now();
    (function paso(t) {
      const dt = Math.min(0.04, (t - prev) / 1000); prev = t;
      cx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => (p.edad += dt) < p.vida);
      for (const p of parts) {
        const roce = p.t === 's' ? 0.9 : 0.985;
        p.vx *= roce; p.vy = p.vy * roce + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = clamp((p.vida - p.edad) / 0.5, 0, 1);
        cx.fillStyle = p.col;
        if (p.t === 's') { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - p.edad / p.vida), 0, 7); cx.fill(); }
        else { p.r += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.cos(p.edad * 9)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); }
      }
      cx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(paso); else { corriendo = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
    })(prev);
  }
  function aviso(titulo, texto, icono) {
    const el = document.createElement('div');
    el.className = 'logro';
    el.innerHTML = '<span class="logro__icono" aria-hidden="true">' + (icono || '<svg><use href="#i-check"/></svg>') + '</span><span><b>' + esc(titulo) + '</b><span>' + esc(texto) + '</span></span>';
    $('[data-logros]').appendChild(el);
    setTimeout(() => el.classList.add('is-sale'), 3000);
    setTimeout(() => el.remove(), 3500);
  }
  const centro = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  /* ---------- Sonido y pantalla completa ---------- */
  const btnSonido = $('[data-sonido]');
  const pintarSonido = () => { btnSonido.setAttribute('aria-pressed', String(!S.mudo)); btnSonido.classList.toggle('is-mudo', S.mudo); };
  btnSonido.addEventListener('click', () => { S.alternar(); pintarSonido(); });
  pintarSonido();
  // Tablet: pantalla táctil de al menos 600 px por lado. Ahí se pide pantalla completa al tocar un proyecto.
  const tactil = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) >= 600;
  // Modo kiosco (volver solo al inicio): a pantalla completa, instalada como app o con ?kiosco en la dirección.
  const conKiosco = new URLSearchParams(location.search).has('kiosco');
  const modoApp = matchMedia('(display-mode: fullscreen), (display-mode: standalone)');
  const esKiosco = () => conKiosco || modoApp.matches || !!document.fullscreenElement;
  function pantallaCompleta(forzar) {
    const d = document.documentElement;
    if (document.fullscreenElement || !(tactil || forzar)) return;
    const f = d.requestFullscreen || d.webkitRequestFullscreen;
    if (f) { try { const r = f.call(d, { navigationUI: 'hide' }); r && r.catch && r.catch(() => {}); } catch (e) { /* no disponible */ } }
  }
  $('[data-completa]').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else pantallaCompleta(true); });
  let candado = null;
  async function encendida() { try { if ('wakeLock' in navigator && !candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } } catch (e) { /* sin permiso */ } }
  addEventListener('pointerdown', encendida, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') encendida(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  /* ---------- Pasaporte de sellos ---------- */
  function pintarPasaporte() {
    $('[data-pasaporte]').innerHTML = '<span class="pasaporte__txt">Sellos</span>' + P.map((p) =>
      '<span class="sello-mini' + (completo(p.id) ? ' is-on' : '') + '" title="' + esc(p.nombre) + '"><svg aria-hidden="true"><use href="#i-stamp"/></svg><span class="sr">' + esc(p.nombre) + (completo(p.id) ? ': explorado' : ': pendiente') + '</span></span>').join('');
  }

  /* ---------- Inicio ---------- */
  const tarjetas = $('[data-tarjetas]');
  function pintarTarjetas() {
    tarjetas.classList.remove('is-emergen');
    tarjetas.innerHTML = P.map((p, i) => {
      const n = estado.hechos[p.id].size;
      return '<li class="tarjeta' + (completo(p.id) ? ' is-completa' : '') + '" style="--i:' + i + '">' +
        '<button type="button" class="tarjeta__boton" data-abrir="' + i + '">' +
        '<span class="tarjeta__pantalla"><span class="mini-nav"><i></i><i></i><i></i></span><img src="' + p.pantallas[0].src + '" alt="" draggable="false"></span>' +
        '<span class="tarjeta__info"><b>' + esc(p.nombre) + '</b><small>' + esc(p.tipo) + '</small>' +
        '<span class="tarjeta__avance" aria-label="' + n + ' de 4 partes exploradas">' + C.map((c) => '<i class="' + (estado.hechos[p.id].has(c.id) ? 'is-on' : '') + '"></i>').join('') + '</span>' +
        '<span class="tarjeta__cta">' + (completo(p.id) ? '<svg aria-hidden="true"><use href="#i-check"/></svg> Explorado · Ver otra vez' : n ? 'Seguir explorando' : 'Explorar') + ' <svg aria-hidden="true"><use href="#i-arrow"/></svg></span></span>' +
        (completo(p.id) ? '<span class="tarjeta__sello" aria-hidden="true"><svg><use href="#i-stamp"/></svg></span>' : '') +
        '</button>' +
        '<button type="button" class="tarjeta__sitio" data-sitio-p="' + i + '" aria-label="Entrar al sitio original de ' + esc(p.nombre) + '"><svg aria-hidden="true"><use href="#i-web"/></svg> Sitio real</button>' +
        '</li>';
    }).join('');
    // Las tarjetas salen del agujero negro: cada una parte desde su centro
    const o = origenHoyo();
    $$('.tarjeta', tarjetas).forEach((li) => {
      const c = centro(li);
      li.style.setProperty('--dx', (o.x - c.x).toFixed(0) + 'px');
      li.style.setProperty('--dy', (o.y - c.y).toFixed(0) + 'px');
    });
    void tarjetas.offsetWidth;
    tarjetas.classList.add('is-emergen');
  }
  // Centro del agujero del inicio (o de la mascota si el agujero no se ve en esta pantalla)
  function origenHoyo() {
    const r = miniBtn.getBoundingClientRect();
    if (r.width > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    return centro($('[data-ancla="inicio"]'));
  }
  tarjetas.addEventListener('click', (e) => {
    const sitio = e.target.closest('[data-sitio-p]');
    if (sitio) { S.play('toque'); ventana.abrir(P[+sitio.dataset.sitioP], sitio); return; }
    const b = e.target.closest('[data-abrir]');
    if (!b || !navLibre()) return;
    pantallaCompleta();
    const i = +b.dataset.abrir;
    const abrir = () => abrirProyecto(i, completo(P[i].id) ? 0 : primerPendiente(i));
    if (calma.matches) { S.play('toque'); return abrir(); }
    // la tarjeta cae en espiral dentro del agujero y del otro lado aparece el proyecto
    const li = b.closest('.tarjeta'), o = origenHoyo(), c = centro(li);
    S.play('absorber');
    mini.pulso();
    li.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translate(' + (o.x - c.x) * 0.45 + 'px,' + (o.y - c.y) * 0.45 + 'px) scale(.55) rotate(-25deg)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + (o.x - c.x) + 'px,' + (o.y - c.y) + 'px) scale(.04) rotate(-80deg)', opacity: 0 }
    ], { duration: 560, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards' });
    setTimeout(abrir, 470);
  });
  // Inclinación al tocar una tarjeta
  tarjetas.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.tarjeta__boton');
    if (!b || calma.matches) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -10 + 'deg');
    b.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg');
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => tarjetas.addEventListener(ev, (e) => {
    const b = e.target.closest && e.target.closest('.tarjeta__boton');
    if (b) { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); }
  }, true));
  const primerPendiente = (i) => Math.max(0, C.findIndex((c) => !estado.hechos[P[i].id].has(c.id)));

  alEntrar.inicio = () => {
    pintarTarjetas();
    pintarPasaporte();
    setTimeout(() => { if (estado.pantalla === 'inicio' && !portal.abierto && !ventana.abierta && !M.dormida) M.decir(sellos() ? 'Te faltan ' + (3 - sellos()) + ' por explorar.' : pick(D.frases.inicio), 2600); }, 900);
  };

  /* ---------- El agujero negro del inicio ---------- */
  const miniBtn = $('[data-agujero-mini]');
  const mini = (() => {
    const h = EV.agujero($('canvas', miniBtn), { particulas: 170, inclina: 0.3 });
    const colocar = () => { const w = miniBtn.offsetWidth; if (w) h.colocar({ x: w / 2, y: miniBtn.offsetHeight / 2, R: w / 9.6 }); };
    new ResizeObserver(colocar).observe(miniBtn);
    return {
      play() { colocar(); if (miniBtn.offsetWidth) h.play(); },
      pause: () => h.pause(),
      pulso: () => h.pulso()
    };
  })();
  miniBtn.addEventListener('click', () => { if (navLibre()) portal.abrir(); });

  /* ---------- Presentación: todo empieza en el agujero negro ---------- */
  const portal = (() => {
    const el = $('[data-portal]'), texto = $('[data-portal-texto]'), app = $('.app');
    const hoyo = EV.agujero($('[data-portal-cv]'), { particulas: innerWidth < 700 ? 320 : 560 });
    let abierto = false, entrando = false, orbita = -0.6, raf = 0, geo = { x: 0, y: 0, R: 40 }, invita = 0;
    // la mascota invita a entrar al poco de abrir y lo repite mientras nadie toque
    function invitar() {
      clearTimeout(invita);
      invita = setTimeout(() => {
        if (!abierto || entrando) return;
        M.decir(pick(['¡Toca el agujero negro para entrar!', 'Toca el agujero negro: los proyectos están del otro lado.', '¿Te atreves? Toca el agujero negro.']), 3600);
        invitar();
      }, invita ? 9000 : 1400);
    }
    function colocar() {
      const W = innerWidth, H = innerHeight, t = texto.getBoundingClientRect();
      let x, y, ancho, alto;
      if (t.top < H * 0.45 && t.left > W * 0.3) { ancho = t.left; alto = H; x = ancho / 2; y = H / 2; }      // texto a un lado
      else { ancho = W; alto = t.top; x = W / 2; y = alto / 2 + 10; }                     // texto abajo
      geo = { x, y, R: clamp(Math.min(ancho / (ancho < 600 ? 8 : 9.4), alto / 5.6), 20, 118) };
      hoyo.colocar(geo);
    }
    // la mascota da vueltas alrededor del agujero mientras espera
    function orbitar() {
      if (!abierto || entrando) return;
      if (!calma.matches) orbita += 0.0055;
      const sn = Math.sin(orbita), s = geo.R * (1.05 + 0.3 * sn);
      M.fijar({ x: geo.x + Math.cos(orbita) * geo.R * 3.5, y: geo.y + sn * geo.R * 2, s: clamp(s, 40, 150) });
      raf = requestAnimationFrame(orbitar);
    }
    function abrir() {
      if (abierto) return;
      abierto = true; entrando = false;
      el.hidden = false;
      el.classList.remove('is-sale', 'is-entrando');
      document.body.classList.add('con-portal');
      app.inert = true;
      mini.pause();
      hoyo.set({ vel: 1, crece: 1, ya: true });
      colocar(); hoyo.play();
      M.dormible = false; M.callar();
      orbitar();
      invita = 0;
      invitar();
    }
    function entrar() {
      if (!abierto || entrando) return;
      entrando = true;
      cancelAnimationFrame(raf);
      clearTimeout(invita);
      pantallaCompleta();
      M.callar();
      M.fijar(null);
      M.ancla('inicio');
      el.classList.add('is-entrando');
      if (calma.matches) return cerrar();
      hoyo.set({ vel: 6 });
      hoyo.pulso();
      M.absorber(geo.x, geo.y);
      setTimeout(() => hoyo.set({ crece: Math.hypot(innerWidth, innerHeight) / geo.R }), 950);
      setTimeout(cerrar, 1550);
    }
    function cerrar() {
      abierto = false; entrando = false;
      document.body.classList.remove('con-portal');
      el.classList.add('is-sale');
      app.inert = false;
      setTimeout(() => { if (abierto) return; el.hidden = true; hoyo.pause(); }, 650);
      M.dormible = estado.pantalla === 'inicio';
      if (estado.pantalla === 'inicio') { pintarTarjetas(); pintarPasaporte(); mini.play(); }
      S.play('woosh');
      kiosco.reiniciar();
      setTimeout(() => { if (!abierto && estado.pantalla === 'inicio') M.decir(pick(D.frases.inicio), 2600); }, 2100);
    }
    el.addEventListener('click', entrar);
    addEventListener('resize', () => { if (abierto && !entrando) colocar(); });
    return { abrir, get abierto() { return abierto; } };
  })();

  /* ---------- Ventana flotante con el sitio original ---------- */
  const ventana = (() => {
    const el = $('[data-ventana]'), caja = $('[data-ventana-caja]'), cuerpo = $('[data-ventana-cuerpo]');
    const ifr = $('[data-ventana-iframe]'), carga = $('[data-ventana-carga]'), error = $('[data-ventana-error]');
    let abierta = false, proy = null, desde = null, esperando = false, timer = 0;
    function modo(m) {
      cuerpo.dataset.modo = m;
      $$('[data-ventana-modo]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ventanaModo === m)));
    }
    function fallo() { esperando = false; clearTimeout(timer); carga.hidden = true; error.hidden = false; }
    function cargar() {
      clearTimeout(timer);
      carga.hidden = false; error.hidden = true;
      cuerpo.classList.remove('is-lista');
      // dentro de la tablet del evento no se abren pestañas nuevas; el sitio nunca puede mover esta página
      ifr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms' + (esKiosco() ? '' : ' allow-popups allow-popups-to-escape-sandbox'));
      if (!navigator.onLine) return fallo();
      esperando = true;
      ifr.src = 'https://' + proy.url + '/';
      timer = setTimeout(fallo, 20000);
    }
    ifr.addEventListener('load', () => {
      if (!esperando) return;
      esperando = false; clearTimeout(timer);
      carga.hidden = true;
      cuerpo.classList.add('is-lista');
    });
    function abrir(p, boton) {
      if (abierta) return;
      abierta = true; proy = p; desde = boton || null;
      $('[data-ventana-url]').textContent = p.url;
      $('[data-ventana-titulo]').textContent = 'Sitio original de ' + p.nombre;
      ifr.title = 'Sitio original de ' + p.nombre;
      modo('pc');
      el.hidden = false;
      el.classList.remove('is-sale');
      $('.app').inert = true;
      M.callar(); M.esconder(true);
      // la ventana sale del botón que la abrió
      const o = desde ? centro(desde) : { x: innerWidth / 2, y: innerHeight / 2 };
      const r = caja.getBoundingClientRect();
      caja.style.transformOrigin = (o.x - r.left).toFixed(0) + 'px ' + (o.y - r.top).toFixed(0) + 'px';
      if (!calma.matches) caja.animate([
        { transform: 'scale(.06) rotate(-10deg)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 540, easing: 'cubic-bezier(.2,.9,.25,1.04)' });
      S.play('woosh');
      cargar();
      $('.redondo[data-ventana-cerrar]', el).focus({ preventScroll: true });
      kiosco.reiniciar();
    }
    function cerrar() {
      if (!abierta) return;
      abierta = false; esperando = false; clearTimeout(timer);
      el.classList.add('is-sale');
      const fin = () => { if (abierta) return; el.hidden = true; ifr.src = 'about:blank'; caja.getAnimations().forEach((a) => a.cancel()); };
      if (calma.matches) fin();
      else caja.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'scale(.05) rotate(12deg)', opacity: 0 }
      ], { duration: 360, easing: 'cubic-bezier(.6,0,.85,.35)', fill: 'forwards' }).onfinish = fin;
      $('.app').inert = false;
      M.esconder(false);
      S.play('toque');
      if (desde && desde.isConnected) desde.focus({ preventScroll: true });
      kiosco.reiniciar();
    }
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-ventana-cerrar]')) return cerrar();
      const m = e.target.closest('[data-ventana-modo]');
      if (m) { S.play('voltea'); return modo(m.dataset.ventanaModo); }
      if (e.target.closest('[data-ventana-recargar], [data-ventana-reintentar]')) { S.play('toque'); cargar(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta) cerrar(); });
    return { abrir, cerrar, get abierta() { return abierta; } };
  })();

  /* ---------- Un proyecto ---------- */
  // Después de cada cambio de parte o de pantalla se ignoran los toques de navegación por un momento:
  // así un toque doble (o tocar otra vez mientras corre la animación) avanza solo un paso.
  const PAUSA_NAV = 500;
  let navHasta = 0;
  function navLibre() {
    const t = performance.now();
    if (t < navHasta) return false;
    navHasta = t + PAUSA_NAV;
    return true;
  }
  const escena = $('[data-escena]');
  const navCap = $('[data-capitulos]');
  let limpiar = [];
  function salirCapitulo() { limpiar.forEach((f) => { try { f(); } catch (e) { /* nada */ } }); limpiar = []; }

  function abrirProyecto(i, c) {
    // Otro proyecto (o volver desde el inicio): quitar ya lo que quedó en escena, sin animación de salida
    if (estado.p !== i || estado.pantalla !== 'proyecto') { salirCapitulo(); escena.replaceChildren(); }
    estado.p = i;
    const p = P[i];
    $('[data-p-nombre]').textContent = p.nombre;
    $('[data-p-tipo]').textContent = p.tipo;
    document.body.dataset.proyecto = p.id;
    if (estado.pantalla !== 'proyecto') ir('proyecto');
    mostrarCapitulo(c || 0, 0);
  }

  // El proyecto que sigue en la lista (y vuelve a empezar al llegar al final) que aún no tiene sello
  function siguientePendiente() {
    for (let d = 1; d < P.length; d++) {
      const k = (estado.p + d) % P.length;
      if (!completo(P[k].id)) return k;
    }
    return -1;
  }

  function pintarNavCap() {
    const p = P[estado.p];
    navCap.innerHTML = C.map((c, k) =>
      '<button type="button" class="capitulo' + (k === estado.c ? ' is-actual' : '') + (estado.hechos[p.id].has(c.id) ? ' is-hecho' : '') + '" data-cap="' + k + '"' + (k === estado.c ? ' aria-current="step"' : '') + '>' +
      '<span class="capitulo__num" aria-hidden="true">' + (estado.hechos[p.id].has(c.id) ? '<svg><use href="#i-check"/></svg>' : k + 1) + '</span>' +
      '<span>' + esc(k === 2 ? 'Pruébala' : c.nombre) + '</span></button>').join('');
    $('[data-pnav-puntos]').innerHTML = C.map((c, k) => '<i class="' + (k === estado.c ? 'is-on' : '') + '"></i>').join('');
    const ultimo = estado.c === C.length - 1;
    $('[data-anterior]').disabled = estado.c === 0;
    $('[data-anterior-txt]').textContent = 'Anterior';
    let sig = 'Siguiente: ' + (estado.c < C.length - 1 ? C[estado.c + 1].nombre : '');
    if (ultimo) {
      const pendiente = siguientePendiente();
      sig = sellos() === P.length ? 'Terminar recorrido' : pendiente >= 0 ? 'Siguiente proyecto' : 'Volver a los proyectos';
    }
    $('[data-siguiente-txt]').textContent = sig;
  }
  navCap.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cap]');
    if (!b) return;
    const k = +b.dataset.cap;
    if (k === estado.c || !navLibre()) return;
    S.play('toque');
    mostrarCapitulo(k, k > estado.c ? 1 : -1);
  });
  $('[data-anterior]').addEventListener('click', () => {
    if (estado.c === 0 || !navLibre()) return;
    S.play('toque');
    mostrarCapitulo(estado.c - 1, -1);
  });
  $('[data-siguiente]').addEventListener('click', () => {
    if (!navLibre()) return;
    S.play('toque');
    if (estado.c < C.length - 1) return mostrarCapitulo(estado.c + 1, 1);
    marcar(C[estado.c].id);
    if (sellos() === P.length) return ir('final');
    const pendiente = siguientePendiente();
    if (pendiente >= 0) abrirProyecto(pendiente, primerPendiente(pendiente));
    else ir('inicio');
  });
  $('[data-sitio]').addEventListener('click', (e) => { S.play('toque'); ventana.abrir(P[estado.p], e.currentTarget); });
  escena.addEventListener('click', (e) => { const b = e.target.closest('[data-sitio-aqui]'); if (b) { S.play('toque'); ventana.abrir(P[estado.p], b); } });
  $('[data-volver]').addEventListener('click', () => { if (!navLibre()) return; S.play('toque'); ir('inicio'); });

  function mostrarCapitulo(k, dir) {
    salirCapitulo();
    M.callar();
    estado.c = k;
    const p = P[estado.p], c = C[k];
    const caja = document.createElement('div');
    caja.className = 'capa capa--' + c.id;
    caja.style.setProperty('--dir', dir || 0);
    // Cada capa que sigue en escena sale (si hubo cambios muy seguidos puede haber más de una)
    escena.querySelectorAll(':scope > .capa:not(.is-sale)').forEach((viejo) => {
      viejo.classList.add('is-sale');
      viejo.style.setProperty('--dir', dir || 0);
      setTimeout(() => viejo.remove(), 420);
    });
    escena.appendChild(caja);
    const pant = escena.closest('.pantalla');
    if (pant.scrollTop > 0) pant.scrollTo({ top: 0, behavior: calma.matches ? 'auto' : 'smooth' });
    RENDER[c.id](caja, p);
    pintarNavCap();
    if (c.pista) setTimeout(() => { if (estado.pantalla === 'proyecto' && estado.c === k) M.decir(c.pista, 3200); }, 650);
    kiosco.reiniciar();
  }

  // Marca una parte como hecha; si con eso se completan las cuatro, entrega el sello
  function marcar(id) {
    const p = P[estado.p];
    const set = estado.hechos[p.id];
    if (set.has(id)) return;
    const antes = completo(p.id);
    set.add(id);
    pintarNavCap();
    const b = $('.capitulo[data-cap="' + C.findIndex((c) => c.id === id) + '"]', navCap);
    if (b) { b.classList.add('is-recien'); const q = centro(b); chispas(q.x, q.y, 10); }
    S.play('bien');
    if (!antes && completo(p.id)) setTimeout(() => sello(p), 500);
  }

  const detalle = $('[data-detalle]');
  function sello(p) {
    detalle.hidden = false;
    detalle.innerHTML = '<div class="sello-grande" role="status"><span class="sello-grande__marca" aria-hidden="true"><svg><use href="#i-stamp"/></svg></span><b>' + esc(p.nombre) + '</b><span>Proyecto explorado</span></div>';
    S.play('final');
    confeti(innerWidth / 2, innerHeight * 0.4, 140);
    M.festejar();
    M.decir(pick(D.frases.sello), 2600);
    pintarPasaporte();
    const quitar = () => { detalle.hidden = true; detalle.innerHTML = ''; detalle.removeEventListener('pointerdown', quitar); };
    detalle.addEventListener('pointerdown', quitar);
    setTimeout(quitar, 2400);
  }

  /* ---------- Las cuatro partes ---------- */
  const RENDER = {
    /* 1. Mírala: computadora o celular, y sus pantallas */
    mira(caja, p) {
      caja.innerHTML =
        '<div class="mira">' +
        '<div class="mira__escenario" data-modo="pc">' +
        '<div class="dispositivo dispositivo--pc"><div class="nav-real"><i></i><i></i><i></i><span>' + esc(p.url) + '</span></div><img class="dispositivo__img" data-img src="' + p.pantallas[0].src + '" alt="' + esc(p.pantallas[0].alt) + '" draggable="false"></div>' +
        '<div class="dispositivo dispositivo--cel"><span class="dispositivo__muesca" aria-hidden="true"></span><div class="dispositivo__pantalla"><img data-img-cel src="' + p.pantallas[0].movil + '" alt="' + esc(p.pantallas[0].alt) + ', en un celular" draggable="false"></div></div>' +
        '</div>' +
        '<div class="mira__panel">' +
        '<div class="segmentos" role="group" aria-label="Ver en">' +
        '<button type="button" aria-pressed="true" data-modo-btn="pc"><svg aria-hidden="true"><use href="#i-pc"/></svg> Computadora</button>' +
        '<button type="button" aria-pressed="false" data-modo-btn="cel"><svg aria-hidden="true"><use href="#i-cel"/></svg> Celular</button></div>' +
        '<div class="vistas" role="group" aria-label="Pantallas" data-vistas>' + p.pantallas.map((s, k) => '<button type="button" aria-pressed="' + (k === 0) + '" data-k="' + k + '"><span class="vistas__mini"><img src="' + s.src + '" alt="" draggable="false"><img src="' + s.movil + '" alt="" draggable="false"></span><span>' + esc(s.nombre) + '</span></button>').join('') + '</div>' +
        '<p class="mira__resumen">' + esc(p.resumen) + '</p>' +
        '<ul class="claves">' + p.claves.map((k) => '<li>' + esc(k) + '</li>').join('') + '</ul>' +
        '<button type="button" class="btn btn--fantasma mira__sitio" data-sitio-aqui><svg aria-hidden="true"><use href="#i-web"/></svg> Entrar al sitio original</button>' +
        '</div></div>';
      const esc_ = $('.mira__escenario', caja), img = $('[data-img]', caja), imgCel = $('[data-img-cel]', caja);
      const vistas = $('[data-vistas]', caja);
      let celular = false, cambios = 0;
      const avanzar = () => { if (++cambios >= 1) marcar('mira'); };
      $$('[data-modo-btn]', caja).forEach((b) => b.addEventListener('click', () => {
        const modo = b.dataset.modoBtn;
        if (esc_.dataset.modo === modo) return;
        esc_.dataset.modo = modo;
        $$('[data-modo-btn]', caja).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        // las mismas vistas, ahora con las pantallas del dispositivo elegido
        vistas.classList.toggle('is-cel', modo === 'cel');
        S.play('woosh');
        if (modo === 'cel' && !celular) { celular = true; M.decir('Así se ve en un celular: todo se acomoda a la pantalla.', 2600); }
        avanzar();
      }));
      vistas.addEventListener('click', (e) => {
        const b = e.target.closest('[data-k]');
        if (!b) return;
        const s = p.pantallas[+b.dataset.k];
        const visible = esc_.dataset.modo === 'cel' ? imgCel : img;
        visible.classList.add('is-cambia');
        setTimeout(() => {
          img.src = s.src; img.alt = s.alt;
          imgCel.src = s.movil; imgCel.alt = s.alt + ', en un celular';
          visible.classList.remove('is-cambia');
          imgCel.parentElement.scrollTop = 0;
        }, 180);
        $$('[data-k]', vistas).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        S.play('voltea');
        avanzar();
      });
      const t = setTimeout(() => marcar('mira'), 6000);
      limpiar.push(() => clearTimeout(t));
    },

    /* 2. Descúbrela: puntos sobre la pantalla */
    descubre(caja, p) {
      const conPuntos = p.pantallas.map((s, k) => ({ s, k })).filter((o) => o.s.puntos.length);
      const total = conPuntos.reduce((t, o) => t + o.s.puntos.length, 0);
      const meta = Math.min(4, total);
      const vistos = estado.vistos[p.id];
      caja.innerHTML =
        '<div class="descubre">' +
        '<div class="descubre__escenario"><div class="dispositivo dispositivo--pc dispositivo--plano"><div class="nav-real"><i></i><i></i><i></i><span>' + esc(p.url) + '</span></div>' +
        '<div class="descubre__lienzo" data-lienzo><img data-img src="' + conPuntos[0].s.src + '" alt="' + esc(conPuntos[0].s.alt) + '" draggable="false"><div class="puntos" data-puntos></div></div></div>' +
        '<div class="vistas vistas--fila" role="group" aria-label="Pantallas" data-vistas>' + conPuntos.map((o, n) => '<button type="button" aria-pressed="' + (n === 0) + '" data-k="' + o.k + '"><img src="' + o.s.src + '" alt="" draggable="false"><span>' + esc(o.s.nombre) + '</span><em data-cuenta-k="' + o.k + '"></em></button>').join('') + '</div></div>' +
        '<aside class="descubre__panel"><p class="descubre__cuenta"><b data-cuenta>0</b> de ' + total + ' descubiertos</p>' +
        '<div class="barra-avance"><span data-avance></span></div>' +
        '<div class="hallazgo" data-hallazgo><p class="hallazgo__vacio">Toca un punto naranja de la pantalla.</p></div>' +
        '<ol class="lista-hallazgos" data-lista></ol></aside></div>';
      const img = $('[data-img]', caja), capaPuntos = $('[data-puntos]', caja), hallazgo = $('[data-hallazgo]', caja), lista = $('[data-lista]', caja);
      let actual = conPuntos[0].k;

      function contar() {
        $('[data-cuenta]', caja).textContent = vistos.size;
        $('[data-avance]', caja).style.transform = 'scaleX(' + (vistos.size / total) + ')';
        conPuntos.forEach((o) => {
          const n = o.s.puntos.filter((_, j) => vistos.has(o.k + '-' + j)).length;
          $('[data-cuenta-k="' + o.k + '"]', caja).textContent = n + '/' + o.s.puntos.length;
        });
        lista.innerHTML = conPuntos.flatMap((o) => o.s.puntos.map((pt, j) => vistos.has(o.k + '-' + j) ? '<li><svg aria-hidden="true"><use href="#i-check"/></svg>' + esc(pt.t) + '</li>' : '')).join('');
      }
      function pantalla(k) {
        actual = k;
        const s = p.pantallas[k];
        img.src = s.src; img.alt = s.alt;
        capaPuntos.innerHTML = s.puntos.map((pt, j) =>
          '<button type="button" class="punto' + (vistos.has(k + '-' + j) ? ' is-visto' : '') + '" style="left:' + pt.x + '%;top:' + pt.y + '%;--d:' + (j * 0.12) + 's" data-j="' + j + '" aria-label="' + esc(pt.t) + '"><span>' + (j + 1) + '</span></button>').join('');
        $$('[data-k]', caja).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === k)));
      }
      capaPuntos.addEventListener('click', (e) => {
        const b = e.target.closest('[data-j]');
        if (!b) return;
        const j = +b.dataset.j, pt = p.pantallas[actual].puntos[j], clave = actual + '-' + j;
        const nuevo = !vistos.has(clave);
        vistos.add(clave);
        $$('.punto', capaPuntos).forEach((o) => o.classList.toggle('is-elegido', o === b));
        b.classList.add('is-visto');
        hallazgo.innerHTML = '<p class="hallazgo__num">' + (j + 1) + '</p><h3>' + esc(pt.t) + '</h3><p>' + esc(pt.d) + '</p>';
        hallazgo.classList.remove('is-nuevo'); void hallazgo.offsetWidth; hallazgo.classList.add('is-nuevo');
        const q = centro(b);
        M.mirarA(q.x, q.y);
        if (nuevo) {
          S.play('estrella', vistos.size);
          chispas(q.x, q.y, 12);
          if (vistos.size % 2 === 1) M.decir(pick(D.frases.descubierto), 1300);
          if (vistos.size === meta) { marcar('descubre'); M.decir('¡Muy bien! Sigue buscando o pasa a probarla.', 2400); }
          if (vistos.size === total) M.decir('¡Los descubriste todos!', 2200);
        } else S.play('toque');
        contar();
      });
      $('[data-vistas]', caja).addEventListener('click', (e) => {
        const b = e.target.closest('[data-k]');
        if (!b) return;
        S.play('voltea');
        img.classList.add('is-cambia');
        setTimeout(() => { pantalla(+b.dataset.k); img.classList.remove('is-cambia'); }, 180);
      });
      pantalla(actual);
      contar();
    },

    /* 3. Pruébala: la recreación de su función estrella */
    prueba(caja, p) {
      caja.innerHTML = '<div class="prueba"><div class="prueba__cabeza"><h3>' + esc(p.demoNombre) + '</h3><p>' + esc(p.demoTexto) + '</p>' +
        '<p class="prueba__nota">Recreación para probarla aquí. <button type="button" class="enlace" data-sitio-aqui>Probar la original en ' + esc(p.url) + '</button></p></div><div class="prueba__demo" data-demo></div></div>';
      const timers = new Set();
      const api = {
        mascota: M, sonido: S, chispas, confeti, centro,
        hecho: () => marcar('prueba'),
        despues(ms, fn) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; },
        alSalir: (fn) => limpiar.push(fn)
      };
      limpiar.push(() => timers.forEach(clearTimeout));
      EV.demos[p.demo]($('[data-demo]', caja), api);
    },

    /* 4. Cómo se hizo */
    hizo(caja, p) {
      caja.innerHTML =
        '<div class="hizo">' +
        '<div class="hizo__hechos">' + p.hechos.map((h, k) => '<article class="hecho" style="--i:' + k + '"><span class="hecho__num">0' + (k + 1) + '</span><h3>' + esc(h.t) + '</h3><p>' + esc(h.d) + '</p></article>').join('') + '</div>' +
        '<aside class="hizo__lado">' +
        '<h3>Con qué se hizo</h3><ul class="herramientas">' + p.tecnologia.map((t) => '<li><button type="button" class="herramienta" aria-pressed="false"><span class="herramienta__cara">' + esc(t) + '</span><span class="herramienta__dorso">' + esc(D.herramientas[t] || '') + '</span></button></li>').join('') + '</ul>' +
        '<div class="qr qr--proyecto"><img src="' + p.qr + '" alt="" width="104" height="104" data-qr-img><p><b>Ábrela en tu celular</b><span>' + esc(p.url) + '</span></p></div>' +
        '<button type="button" class="btn btn--fantasma hizo__sitio" data-sitio-aqui><svg aria-hidden="true"><use href="#i-web"/></svg> O entra aquí mismo</button>' +
        '</aside></div>';
      $$('.herramienta', caja).forEach((b) => b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        S.play('voltea');
      }));
      revisarQr(caja);
      const t = setTimeout(() => marcar('hizo'), 1500);
      limpiar.push(() => clearTimeout(t));
    }
  };

  // Si todavía no existe la imagen del QR, se muestra solo la dirección en grande
  function revisarQr(c) {
    $$('[data-qr-img]', c).forEach((im) => {
      const sin = () => im.closest('.qr').classList.add('qr--sin-imagen');
      if (im.complete && !im.naturalWidth) sin();
      im.addEventListener('error', sin);
    });
  }

  /* ---------- Cierre ---------- */
  alEntrar.final = () => {
    $('[data-final-sellos]').innerHTML = P.map((p, i) => '<div class="sello-final" style="--i:' + i + '"><span class="sello-final__marca"><svg aria-hidden="true"><use href="#i-stamp"/></svg></span><b>' + esc(p.nombre) + '</b></div>').join('');
    $('[data-final-reinicio]').textContent = '';
    revisarQr($('[data-pantalla="final"]'));
    S.play('final');
    setTimeout(() => confeti(innerWidth / 2, innerHeight * 0.35, 200), 300);
    setTimeout(() => { M.festejar(); M.decir('¡Gracias por recorrer los proyectos!', 3000); }, 700);
  };
  $('[data-reiniciar]').addEventListener('click', () => { if (!navLibre()) return; reiniciarEstado(); ir('inicio'); portal.abrir(); });

  /* ---------- Mascota ---------- */
  const ENOJO = 25;  // toques seguidos para que se enoje
  // frases sin repetir hasta agotar la lista
  const bolsas = {};
  const sacar = (k) => { if (!bolsas[k] || !bolsas[k].length) bolsas[k] = D.frases[k].slice().sort(() => Math.random() - 0.5); return bolsas[k].pop(); };
  M.on('toque', ({ n }) => {
    if (M.enojada) return;
    if (n >= ENOJO) {
      return M.enojarse({ enojo: sacar('enojo'), asoma: sacar('asoma'), vuelve: sacar('vuelve'), encontrada: sacar('encontrada') });
    }
    if (n >= 18) M.decir(sacar('aviso').replace('{n}', n), 1900);
    else if (n >= 10) M.decir(sacar('molesta'), 1900);
    else M.decir(sacar('toque'), 2200);
  });

  /* ---------- Modo kiosco ---------- */
  const kiosco = (() => {
    let ultimo = performance.now(), caja = null, resta = 0;
    function reiniciar() { ultimo = performance.now(); if (caja) cerrar(false); }
    function cerrar(volver) {
      if (!caja) return;
      caja.remove(); caja = null;
      if (volver) { ventana.cerrar(); reiniciarEstado(); ir('inicio'); portal.abrir(); }
    }
    function preguntar() {
      resta = AVISO;
      caja = document.createElement('div');
      caja.className = 'aviso';
      caja.setAttribute('role', 'alertdialog');
      caja.setAttribute('aria-labelledby', 'aviso-t');
      caja.innerHTML = '<div class="aviso__caja"><h2 id="aviso-t">¿Sigues ahí?</h2><p>Volvemos al inicio en <b data-n>' + AVISO + '</b> segundos.</p><button type="button" class="btn btn--primario">Sigo explorando</button></div>';
      document.body.appendChild(caja);
      $('button', caja).focus();
      $('button', caja).addEventListener('click', () => { S.play('toque'); reiniciar(); });
    }
    // tocar dentro del sitio original mueve el foco a la ventana: cuenta como actividad
    addEventListener('blur', () => { if (ventana.abierta && !caja) ultimo = performance.now(); });
    ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, (e) => { if (!caja) ultimo = performance.now(); else if (caja.contains(e.target)) ultimo = performance.now(); }, { passive: true, capture: true }));
    setInterval(() => {
      if (!esKiosco()) { if (caja) cerrar(false); $('[data-final-reinicio]').textContent = ''; ultimo = performance.now(); return; }
      const quieto = (performance.now() - ultimo) / 1000;
      const sitio = ventana.abierta;
      if (portal.abierto) return;
      if (!sitio && estado.pantalla === 'inicio') {
        if (quieto > OLVIDAR) { reiniciarEstado(); pintarPasaporte(); portal.abrir(); }
        return;
      }
      if (!sitio && estado.pantalla === 'final') {
        const r = Math.ceil(INACTIVO_FINAL - quieto);
        $('[data-final-reinicio]').textContent = r <= 15 && r > 0 ? 'Volvemos al inicio en ' + r + ' s.' : '';
        if (quieto >= INACTIVO_FINAL) { reiniciarEstado(); ir('inicio'); portal.abrir(); }
        return;
      }
      if (!caja && quieto >= (sitio ? INACTIVO_SITIO : INACTIVO)) preguntar();
      if (caja) {
        resta--;
        $('[data-n]', caja).textContent = Math.max(0, resta);
        if (resta > 0) S.play('tic');
        if (resta <= 0) cerrar(true);
      }
    }, 1000);
    return { reiniciar };
  })();

  ir('inicio');
  portal.abrir();
})();
