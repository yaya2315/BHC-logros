/* Motor del juego: pantallas, mapa de misiones, resultados, salón de la fama, insignias,
   efectos (confeti, chispas, textos que flotan) y modo kiosco para la tablet
   (vuelve solo al inicio si nadie juega, mantiene la pantalla encendida, pantalla completa). */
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
  const mezclar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const INACTIVO_JUEGO = 60;   // segundos sin tocar antes de preguntar "¿Sigues ahí?"
  const AVISO = 10;            // segundos para responder
  const INACTIVO_FINAL = 40;   // en la pantalla final, vuelve solo al inicio
  const CLAVE_FAMA = 'bhc-logros-fama';

  /* ---------- Estado ---------- */
  const estado = {
    pantalla: 'inicio',
    jugador: '',
    jugando: false,
    niveles: [],
    logros: new Set(),
    toques: 0,
    pausa: 0,
    origenTrabajos: 'inicio'
  };
  function nuevoJuego(nombre) {
    estado.jugador = nombre;
    estado.jugando = true;
    estado.niveles = EV.niveles.map(() => ({ hecho: false, estrellas: 0, puntos: 0 }));
    estado.logros = new Set();
    estado.toques = 0;
  }
  const totalPuntos = () => estado.niveles.reduce((t, n) => t + n.puntos, 0);
  const totalEstrellas = () => estado.niveles.reduce((t, n) => t + n.estrellas, 0);
  const siguiente = () => estado.niveles.findIndex((n) => !n.hecho);

  /* ---------- Pantallas ---------- */
  const pantallas = $$('[data-pantalla]');
  const hud = $('[data-hud]');
  const alEntrar = {};
  function ir(nombre, o) {
    if (estado.pantalla === 'nivel' && nombre !== 'nivel') limpiarNivel();
    estado.pantalla = nombre;
    pantallas.forEach((p) => {
      const activa = p.dataset.pantalla === nombre;
      p.classList.toggle('is-activa', activa);
      p.toggleAttribute('inert', !activa);
    });
    hud.hidden = !(estado.jugando && (nombre === 'mapa' || nombre === 'nivel'));
    document.body.dataset.pantalla = nombre;
    M.ancla(nombre);
    M.dormible = nombre === 'inicio' || nombre === 'trabajos';
    M.callar();
    S.play('woosh');
    inactividad.reiniciar();
    if (!(o && o.sinEntrar)) alEntrar[nombre] && alEntrar[nombre]();
  }

  /* ---------- HUD ---------- */
  const hudPuntos = $('[data-hud-puntos]'), hudEstrellas = $('[data-hud-estrellas]'), hudNombre = $('[data-hud-nombre]');
  function contar(el, hasta, ms = 700) {
    const desde = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
    if (desde === hasta || calma.matches) { el.textContent = hasta.toLocaleString('es-SV'); return; }
    const t0 = performance.now();
    (function paso(t) {
      const p = clamp((t - t0) / ms, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(desde + (hasta - desde) * e).toLocaleString('es-SV');
      if (p < 1) requestAnimationFrame(paso);
    })(t0);
  }
  function pintarHud() {
    hudNombre.textContent = estado.jugador;
    contar(hudPuntos, totalPuntos());
    hudEstrellas.textContent = totalEstrellas();
  }
  const btnSonido = $('[data-sonido]');
  function pintarSonido() { btnSonido.setAttribute('aria-pressed', String(!S.mudo)); btnSonido.classList.toggle('is-mudo', S.mudo); }
  btnSonido.addEventListener('click', () => { S.alternar(); pintarSonido(); });
  pintarSonido();
  $('[data-salir]').addEventListener('click', () => {
    pausar(true);
    modal({
      titulo: '¿Salir del juego?',
      texto: 'Se pierde el avance de ' + estado.jugador + '.',
      botones: [
        { txt: 'Seguir jugando', clase: 'btn--primario', fn: () => pausar(false) },
        { txt: 'Salir', clase: 'btn--fantasma', fn: () => { pausar(false); terminarPartida(); } }
      ],
      alEscape: () => pausar(false)
    });
  });
  function pausar(si) { estado.pausa = Math.max(0, estado.pausa + (si ? 1 : -1)); }

  /* ---------- Modal ---------- */
  const capa = $('[data-modal]'), caja = $('[data-modal-caja]');
  let alEscape = null, focoPrevio = null;
  function modal(o) {
    focoPrevio = document.activeElement;
    M.callar();
    caja.className = 'modal__caja' + (o.clase ? ' ' + o.clase : '');
    caja.innerHTML = (o.arriba || '') +
      '<h2 id="modal-titulo">' + esc(o.titulo) + '</h2>' +
      (o.texto ? '<p class="modal__texto">' + esc(o.texto) + '</p>' : '') +
      (o.html || '') +
      '<div class="modal__botones"></div>';
    const fila = $('.modal__botones', caja);
    (o.botones || []).forEach((b) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'btn ' + (b.clase || 'btn--fantasma');
      el.innerHTML = b.html || esc(b.txt);
      el.addEventListener('click', () => { S.play('toque'); cerrarModal(); b.fn && b.fn(); });
      fila.appendChild(el);
    });
    alEscape = o.alEscape || null;
    capa.hidden = false;
    requestAnimationFrame(() => capa.classList.add('is-on'));
    const primero = fila.querySelector('button');
    primero && primero.focus({ preventScroll: true });
    return caja;
  }
  function cerrarModal() {
    capa.classList.remove('is-on');
    capa.hidden = true;
    caja.innerHTML = '';
    alEscape = null;
    if (focoPrevio && document.contains(focoPrevio)) focoPrevio.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !capa.hidden && alEscape) { const f = alEscape; cerrarModal(); f(); }
  });

  /* ---------- Efectos: confeti, chispas y textos que flotan ---------- */
  const cv = $('[data-confeti]'), cx = cv.getContext('2d');
  let parts = [], corriendo = false, dpr = 1;
  function medirCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', medirCanvas);
  medirCanvas();
  const COLORES = ['#FF6B35', '#FF8559', '#F3F0FA', '#C9C4DA', '#A29DB8'];
  function confeti(x = innerWidth / 2, y = innerHeight / 3, n = 120) {
    if (calma.matches) n = Math.round(n / 4);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
      const v = 380 + Math.random() * 620;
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
        p.vx *= p.t === 's' ? 0.9 : 0.985; p.vy = p.vy * (p.t === 's' ? 0.9 : 0.985) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = clamp((p.vida - p.edad) / 0.5, 0, 1);
        cx.fillStyle = p.col;
        if (p.t === 's') { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - p.edad / p.vida), 0, 7); cx.fill(); }
        else {
          p.r += p.vr * dt;
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.cos(p.edad * 9)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
        }
      }
      cx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(paso); else { corriendo = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
    })(prev);
  }
  function flotar(txt, x, y, tipo) {
    const el = document.createElement('span');
    el.className = 'flota flota--' + (tipo || 'bien');
    el.textContent = txt;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
    setTimeout(() => el.remove(), 1600);
  }

  /* ---------- Insignias ---------- */
  const zonaLogros = $('[data-logros]');
  function logro(id) {
    if (!estado.jugando || estado.logros.has(id) || !D.insignias[id]) return;
    estado.logros.add(id);
    const i = D.insignias[id];
    const el = document.createElement('div');
    el.className = 'logro';
    el.innerHTML = '<span class="logro__icono" aria-hidden="true">' + i.icono + '</span><span><small>Insignia nueva</small><b>' + esc(i.nombre) + '</b><span>' + esc(i.desc) + '</span></span>';
    zonaLogros.appendChild(el);
    S.play('logro');
    setTimeout(() => el.classList.add('is-sale'), 3200);
    setTimeout(() => el.remove(), 3700);
  }

  /* ---------- Salón de la fama (se guarda en esta tablet) ---------- */
  function fama() { try { return JSON.parse(localStorage.getItem(CLAVE_FAMA)) || []; } catch (e) { return []; } }
  function guardarFama(reg) {
    const lista = fama();
    lista.push(reg);
    lista.sort((a, b) => b.p - a.p || b.e - a.e || a.t - b.t);
    localStorage.setItem(CLAVE_FAMA, JSON.stringify(lista.slice(0, 100)));
    return lista.findIndex((r) => r.t === reg.t) + 1;
  }
  function pintarFama(ol, cuantos, resaltar) {
    const lista = fama();
    if (!lista.length) { ol.innerHTML = '<li class="fama__vacia">Todavía nadie. ¡Sé la primera persona!</li>'; return; }
    let filas = lista.slice(0, cuantos).map((r, i) => fila(r, i + 1, r.t === resaltar));
    const pos = resaltar ? lista.findIndex((r) => r.t === resaltar) : -1;
    if (pos >= cuantos) filas.push('<li class="fama__sep" aria-hidden="true">···</li>' + fila(lista[pos], pos + 1, true));
    ol.innerHTML = filas.join('');
  }
  function fila(r, n, yo) {
    return '<li class="fama__fila' + (yo ? ' is-yo' : '') + (n <= 3 ? ' fama__fila--' + n : '') + '"><span class="fama__pos">' + n + '</span><span class="fama__nombre">' + esc(r.n) + '</span><span class="fama__est"><svg aria-hidden="true"><use href="#i-star"/></svg>' + r.e + '</span><span class="fama__pts">' + r.p.toLocaleString('es-SV') + '</span></li>';
  }

  /* ---------- Inicio ---------- */
  alEntrar.inicio = () => {
    estado.jugando = false;
    pintarFama($('[data-fama]'), 5);
    setTimeout(() => { if (estado.pantalla === 'inicio' && !M.dormida) M.decir(pick(D.frases.inicio), 2600); }, 900);
  };
  $('[data-jugar]').addEventListener('click', () => {
    S.play('toque');
    pedirPantallaCompleta();
    ir('nombre');
  });
  $$('[data-ver-trabajos]').forEach((b) => b.addEventListener('click', () => { estado.origenTrabajos = estado.pantalla; ir('trabajos'); }));

  /* ---------- Nombre ---------- */
  const inNombre = $('[data-nombre-input]');
  function nombreAzar() {
    let n;
    do n = pick(D.nombres.a) + ' ' + pick(D.nombres.b); while (n === inNombre.value);
    return n;
  }
  alEntrar.nombre = () => {
    inNombre.value = nombreAzar();
    M.decir('¡Hola, ' + inNombre.value + '!', 2200);
  };
  $('[data-azar]').addEventListener('click', () => {
    inNombre.value = nombreAzar();
    inNombre.classList.remove('is-nuevo'); void inNombre.offsetWidth; inNombre.classList.add('is-nuevo');
    S.play('voltea');
    M.saltar();
    M.decir('¿Qué tal ' + inNombre.value + '?', 1800);
  });
  inNombre.addEventListener('focus', () => inNombre.select());
  $('[data-volver-inicio]').addEventListener('click', () => ir('inicio'));
  $('[data-nombre-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = inNombre.value.replace(/\s+/g, ' ').trim().slice(0, 22) || nombreAzar();
    inNombre.blur();
    nuevoJuego(n);
    despegue(() => ir('mapa'));
  });

  /* ---------- Cuenta regresiva y despegue ---------- */
  const cuentaEl = $('[data-cuenta]'), cuentaNum = $('[data-cuenta-num]');
  function cuenta(pasos, alFin) {
    cuentaEl.hidden = false;
    let i = 0;
    (function sig() {
      if (i >= pasos.length) { cuentaEl.hidden = true; alFin(); return; }
      const ultimo = i === pasos.length - 1;
      cuentaNum.textContent = pasos[i];
      cuentaNum.classList.remove('is-pop'); void cuentaNum.offsetWidth; cuentaNum.classList.add('is-pop');
      S.play('cuenta', ultimo);
      i++;
      setTimeout(sig, ultimo ? 650 : 720);
    })();
  }
  function despegue(alFin) {
    M.girar();
    EV.cielo.velocidad(5);
    cuenta(['3', '2', '1', '¡Despegue!'], () => {
      EV.cielo.velocidad(1);
      alFin();
    });
    setTimeout(() => EV.cielo.velocidad(26), 1900);
  }

  /* ---------- Mapa de misiones ---------- */
  const listaPlanetas = $('[data-planetas]');
  const POS = [[14, 73.3], [40, 36.7], [64, 66.7], [87, 28.3]];
  EV.niveles.forEach((n, i) => {
    const li = document.createElement('li');
    li.className = 'planeta planeta--' + (i + 1);
    li.style.left = POS[i][0] + '%';
    li.style.top = POS[i][1] + '%';
    li.innerHTML =
      '<span class="ancla ancla--planeta" aria-hidden="true"></span>' +
      '<button type="button" class="planeta__boton" data-nivel="' + i + '">' +
      '<span class="planeta__cuerpo" aria-hidden="true"><span class="planeta__icono">' + n.icono + '</span></span>' +
      '<span class="planeta__nombre"><small>Misión ' + (i + 1) + '</small>' + n.nombre + '</span>' +
      '<span class="planeta__estrellas" aria-hidden="true">' + '<svg><use href="#i-star"/></svg>'.repeat(3) + '</span>' +
      '<span class="sr" data-planeta-estado></span>' +
      '</button>';
    listaPlanetas.appendChild(li);
  });
  const rutaHecha = $('[data-ruta-hecha]');
  const largoRuta = rutaHecha.getTotalLength();
  // A qué largo del camino está cada planeta
  const largos = POS.map(([px, py]) => {
    let mejor = 0, dist = Infinity;
    for (let l = 0; l <= largoRuta; l += 4) {
      const p = rutaHecha.getPointAtLength(l);
      const d = Math.hypot(p.x - px * 10, p.y - py * 6);
      if (d < dist) { dist = d; mejor = l; }
    }
    return mejor;
  });
  rutaHecha.style.strokeDasharray = largoRuta;

  let recienHecho = -1;
  alEntrar.mapa = () => {
    pintarHud();
    const sig = siguiente();
    $$('.planeta', listaPlanetas).forEach((li, i) => {
      const n = estado.niveles[i];
      const b = $('.planeta__boton', li);
      li.classList.toggle('is-hecho', n.hecho);
      li.classList.toggle('is-siguiente', i === sig);
      li.classList.toggle('is-bloqueado', !n.hecho && i !== sig);
      li.style.setProperty('--est', n.estrellas);
      $$('.planeta__estrellas svg', li).forEach((s, k) => s.classList.toggle('is-ganada', k < n.estrellas));
      $('[data-planeta-estado]', li).textContent = n.hecho ? ', completada con ' + n.estrellas + ' de 3 estrellas. Toca para repetir.' : i === sig ? ', disponible.' : ', bloqueada.';
      b.setAttribute('aria-disabled', String(!n.hecho && i !== sig));
      if (i === recienHecho) { li.classList.remove('is-recien'); void li.offsetWidth; li.classList.add('is-recien'); }
    });
    const hasta = sig === -1 ? largoRuta : largos[sig];
    rutaHecha.style.strokeDashoffset = String(largoRuta - hasta);
    const titulo = $('[data-mapa-titulo]'), pista = $('[data-mapa-pista]');
    if (sig === -1) {
      titulo.textContent = '¡Completaste las cuatro misiones!';
      pista.innerHTML = '<button type="button" class="btn btn--primario" data-ver-final>Ver mi resultado <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>';
      $('[data-ver-final]', pista).addEventListener('click', () => ir('final'));
      M.ancla($$('.ancla--planeta', listaPlanetas)[3]);
    } else {
      titulo.textContent = sig === 0 ? 'Elige tu misión' : 'Misión ' + (sig + 1) + ' de 4';
      pista.textContent = sig === 0 ? 'Toca el planeta que brilla para empezar. Psst: también puedes lanzarme al agujero negro.' : 'Toca el planeta que brilla. Puedes repetir una misión para mejorar tus estrellas.';
      const destino = $$('.ancla--planeta', listaPlanetas)[sig];
      const antes = recienHecho >= 0 ? $$('.ancla--planeta', listaPlanetas)[recienHecho] : destino;
      M.ancla(antes);
      if (recienHecho >= 0) setTimeout(() => { if (estado.pantalla === 'mapa') { M.saltar(); M.ancla(destino); } }, 900);
      setTimeout(() => {
        if (estado.pantalla !== 'mapa') return;
        M.decir(sig === 0 ? '¡Hola, ' + estado.jugador + '! Empecemos por aquí.' : '¡Vamos a la misión ' + (sig + 1) + '!', 2200);
      }, recienHecho >= 0 ? 1500 : 500);
    }
    recienHecho = -1;
  };
  listaPlanetas.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nivel]');
    if (!b) return;
    const i = +b.dataset.nivel;
    if (b.getAttribute('aria-disabled') === 'true') {
      S.play('error');
      b.parentElement.classList.remove('is-nop'); void b.offsetWidth; b.parentElement.classList.add('is-nop');
      M.decir('Esa misión se abre cuando termines la anterior.', 1800);
      return;
    }
    S.play('toque');
    introNivel(i);
  });

  // El agujero negro del mapa: si lanzas a la mascota ahí, se la traga
  const hoyo = $('[data-hoyo]');
  hoyo.addEventListener('click', () => {
    S.play('toque');
    hoyo.classList.remove('is-pulso'); void hoyo.offsetWidth; hoyo.classList.add('is-pulso');
    M.decir('Ese es el agujero negro. Arrástrame y lánzame ahí... si te atreves.', 2600);
  });
  let tragando = false;
  M.atraer({
    punto() {
      if (estado.pantalla !== 'mapa' || tragando || !capa.hidden) return null;
      const r = hoyo.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
    },
    alEmpezar() { tragando = true; hoyo.classList.add('is-traga'); },
    alCaer() {
      tragando = false;
      hoyo.classList.remove('is-traga');
      logro('horizonte');
      M.decir('¡Fui y volví del agujero negro!', 2200);
      confeti(M.pos.x, M.pos.y, 40);
    }
  });

  /* ---------- Mascota: insignias por jugar con ella ---------- */
  M.on('toque', () => {
    M.decir(pick(D.frases.toque), 1700);
    if (estado.jugando && ++estado.toques === 10) logro('cosquillas');
  });
  M.on('lanzar', () => logro('lanzador'));
  M.on('despertar', () => logro('despertador'));

  /* ---------- Un nivel ---------- */
  const esc_ = $('[data-escenario]');
  const nivelNum = $('[data-nivel-num]'), nivelTitulo = $('[data-nivel-titulo]'), nivelInfo = $('[data-nivel-info]'), nivelPuntos = $('[data-nivel-puntos]');
  const tiempo = $('[data-tiempo]'), tiempoBarra = $('[data-tiempo-barra]');
  let timers = new Set(), relojes = new Set(), salidas = [], nivelActual = -1, nivelVivo = false;

  function introNivel(i) {
    const n = EV.niveles[i];
    const previo = estado.niveles[i];
    modal({
      clase: 'modal__caja--intro',
      arriba: '<div class="intro__icono" aria-hidden="true">' + n.icono + '</div><p class="modal__sobre">Misión ' + (i + 1) + ' de 4</p>',
      titulo: n.nombre,
      texto: n.instruccion,
      html: '<p class="intro__meta"><svg aria-hidden="true"><use href="#i-star"/></svg> ' + esc(n.meta) + '</p>' +
        (previo.hecho ? '<p class="intro__previo">Tu mejor resultado: ' + previo.estrellas + ' de 3 estrellas, ' + previo.puntos + ' puntos.</p>' : ''),
      botones: [
        { html: 'Empezar <svg aria-hidden="true"><use href="#i-play"/></svg>', clase: 'btn--primario', fn: () => empezarNivel(i) },
        { txt: 'Volver al mapa', clase: 'btn--fantasma', fn: () => {} }
      ],
      alEscape: () => {}
    });
  }

  function empezarNivel(i) {
    const n = EV.niveles[i];
    nivelActual = i;
    nivelNum.textContent = 'Misión ' + (i + 1) + ' de 4';
    nivelTitulo.textContent = n.nombre;
    nivelInfo.textContent = '';
    nivelPuntos.textContent = '0';
    esc_.innerHTML = '';
    esc_.dataset.nivel = n.id;
    tiempo.hidden = true;
    ir('nivel');
    cuenta(['3', '2', '1', '¡Ya!'], () => {
      if (estado.pantalla !== 'nivel') return;
      nivelVivo = true;
      n.iniciar(crearApi(i));
    });
  }

  function crearApi(i) {
    const api = {
      escenario: esc_,
      info: (t) => { nivelInfo.textContent = t; },
      puntos: (p) => contar(nivelPuntos, p, 300),
      flotar, chispas, confeti, logro, mezclar,
      mascota: M, sonido: S,
      pausado: () => estado.pausa > 0,
      despues(ms, fn) {
        const id = setTimeout(() => { timers.delete(id); if (nivelVivo) fn(); }, ms);
        timers.add(id);
        return id;
      },
      alSalir: (fn) => salidas.push(fn),
      reloj({ seg, alTic, alFin }) {
        tiempo.hidden = false;
        let pasado = 0, prev = performance.now(), vivo = true, ultimoSeg = Math.ceil(seg);
        const r = { parar() { vivo = false; relojes.delete(r); } };
        relojes.add(r);
        (function paso(t) {
          if (!vivo || !nivelVivo) return;
          const dt = (t - prev) / 1000; prev = t;
          if (estado.pausa === 0) pasado += dt;
          const resta = Math.max(0, seg - pasado);
          const frac = resta / seg;
          tiempoBarra.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
          tiempo.classList.toggle('is-poco', resta <= 5);
          const s = Math.ceil(resta);
          if (s !== ultimoSeg) { ultimoSeg = s; alTic && alTic(s, frac); }
          if (resta <= 0) { r.parar(); alFin && alFin(); return; }
          requestAnimationFrame(paso);
        })(prev);
        return r;
      },
      terminar(res) { terminarNivel(i, res); }
    };
    return api;
  }

  function limpiarNivel() {
    nivelVivo = false;
    timers.forEach(clearTimeout); timers.clear();
    relojes.forEach((r) => r.parar()); relojes.clear();
    salidas.forEach((f) => f()); salidas = [];
    $$('.pieza--fantasma').forEach((f) => f.remove());
  }

  function terminarNivel(i, res) {
    if (!nivelVivo) return;
    limpiarNivel();
    const n = estado.niveles[i];
    const mejora = !n.hecho || res.puntos > n.puntos;
    const primera = !n.hecho;
    n.hecho = true;
    n.estrellas = Math.max(n.estrellas, res.estrellas);
    n.puntos = Math.max(n.puntos, res.puntos);
    recienHecho = primera ? i : -1;
    S.play('nivel');
    M.festejar();
    if (res.estrellas === 3) confeti(innerWidth / 2, innerHeight * 0.4, 90);
    const titulos = ['¡Bien hecho!', '¡Muy bien!', '¡Excelente!'];
    const ultimo = siguiente() === -1;
    const caja = modal({
      clase: 'modal__caja--resultado',
      arriba: '<div class="resultado__estrellas" aria-hidden="true">' + [0, 1, 2].map((k) => '<span class="resultado__estrella" data-k="' + k + '"><svg><use href="#i-star"/></svg></span>').join('') + '</div>' +
        '<p class="modal__sobre">' + esc(EV.niveles[i].nombre) + '</p>',
      titulo: titulos[res.estrellas - 1] || titulos[0],
      html: '<p class="resultado__puntos"><span data-res-puntos>0</span> puntos</p>' +
        '<p class="sr">' + res.estrellas + ' de 3 estrellas.</p>' +
        '<p class="modal__texto">' + esc(res.detalle || '') + '</p>' +
        (!primera && mejora ? '<p class="resultado__mejora">¡Nuevo récord en esta misión!</p>' : ''),
      botones: [
        ultimo
          ? { html: 'Ver mi resultado <svg aria-hidden="true"><use href="#i-arrow"/></svg>', clase: 'btn--primario', fn: () => ir('final') }
          : { html: 'Volver al mapa <svg aria-hidden="true"><use href="#i-arrow"/></svg>', clase: 'btn--primario', fn: () => ir('mapa') },
        { txt: 'Repetir misión', clase: 'btn--fantasma', fn: () => empezarNivel(i) }
      ]
    });
    contar($('[data-res-puntos]', caja), res.puntos, 900);
    M.decir(res.estrellas === 3 ? '¡Perfecto! ¡Tres estrellas!' : res.estrellas === 2 ? '¡Muy bien!' : '¡Misión cumplida!', 2200);
    $$('.resultado__estrella', caja).forEach((s, k) => {
      if (k < res.estrellas) setTimeout(() => { s.classList.add('is-ganada'); S.play('estrellaGanada', k); const r = s.getBoundingClientRect(); chispas(r.left + r.width / 2, r.top + r.height / 2, 14); }, 350 + k * 380);
    });
  }

  /* ---------- Final ---------- */
  let finalTimer = null, regFinal = null;
  alEntrar.final = () => {
    const e = totalEstrellas(), p = totalPuntos();
    if (e === 12) logro('perfecto');
    const rango = D.rangos.find((r) => e >= r.min);
    $('[data-final-rango]').textContent = rango.nombre;
    $('[data-final-titulo]').textContent = '¡Misión cumplida, ' + estado.jugador + '!';
    contar($('[data-final-puntos]'), p, 1400);
    $('[data-final-estrellas]').textContent = e;
    regFinal = { n: estado.jugador, p, e, t: Date.now() };
    const puesto = guardarFama(regFinal);
    $('[data-final-puesto]').textContent = '#' + puesto;
    $('[data-final-puesto-txt]').textContent = 'de ' + fama().length + ' en el salón';
    pintarFama($('[data-fama-final]'), 5, regFinal.t);
    const ul = $('[data-insignias]');
    const todas = Object.keys(D.insignias);
    ul.innerHTML = todas.map((id) => {
      const i = D.insignias[id], tiene = estado.logros.has(id);
      return '<li class="insignia' + (tiene ? ' is-ganada' : '') + '"><span class="insignia__icono" aria-hidden="true">' + (tiene ? i.icono : '?') + '</span><span><b>' + esc(tiene ? i.nombre : 'Secreta') + '</b><small>' + esc(tiene ? i.desc : 'Sigue explorando') + '</small></span></li>';
    }).join('');
    $('[data-final-reinicio]').textContent = '';
    S.play('final');
    setTimeout(() => confeti(innerWidth / 2, innerHeight * 0.35, 180), 200);
    setTimeout(() => { M.festejar(); M.decir(puesto === 1 ? '¡Primer lugar! ¡Eres leyenda!' : '¡Gracias por jugar, ' + estado.jugador + '!', 3000); }, 600);
    estado.jugando = false;
  };
  $('[data-otra-vez]').addEventListener('click', () => ir('inicio'));
  function terminarPartida() { estado.jugando = false; ir('inicio'); }

  /* ---------- Trabajos reales (carrusel) ---------- */
  const pista = $('[data-carrusel-pista]'), puntos = $('[data-carrusel-puntos]'), carrusel = $('[data-carrusel]');
  let slide = 0;
  D.trabajos.forEach((t, i) => {
    const art = document.createElement('article');
    art.className = 'trabajo';
    art.setAttribute('aria-roledescription', 'diapositiva');
    art.setAttribute('aria-label', (i + 1) + ' de ' + D.trabajos.length + ': ' + t.nombre);
    art.innerHTML =
      '<div class="trabajo__medios">' +
      '<div class="navegador navegador--real"><div class="navegador__barra"><i></i><i></i><i></i><span class="navegador__url">' + esc(t.url) + '</span></div>' +
      '<img class="trabajo__img" src="' + t.pantallas[0].src + '" alt="' + esc(t.pantallas[0].alt) + '" draggable="false" loading="lazy"></div>' +
      '<img class="trabajo__movil" src="' + t.movil + '" alt="' + esc(t.nombre) + ' en un celular" draggable="false" loading="lazy">' +
      '<div class="trabajo__vistas" role="group" aria-label="Pantallas de ' + esc(t.nombre) + '">' +
      t.pantallas.map((p, k) => '<button type="button" aria-pressed="' + (k === 0) + '" data-k="' + k + '">' + esc(p.nombre) + '</button>').join('') +
      '</div></div>' +
      '<div class="trabajo__info"><h3>' + esc(t.nombre) + '</h3><p class="trabajo__tipo">' + esc(t.tipo) + '</p><p>' + esc(t.texto) + '</p>' +
      '<ul class="trabajo__hechos">' + t.hechos.map((h) => '<li>' + esc(h) + '</li>').join('') + '</ul>' +
      '<ul class="trabajo__tec" aria-label="Con qué se hizo">' + t.tecnologia.map((h) => '<li>' + esc(h) + '</li>').join('') + '</ul></div>';
    pista.appendChild(art);
    $$('.trabajo__vistas button', art).forEach((b) => b.addEventListener('click', () => {
      const p = t.pantallas[+b.dataset.k];
      const im = $('.trabajo__img', art);
      im.classList.add('is-cambia');
      setTimeout(() => { im.src = p.src; im.alt = p.alt; im.classList.remove('is-cambia'); }, 160);
      $$('.trabajo__vistas button', art).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      S.play('voltea');
    }));
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', t.nombre);
    dot.addEventListener('click', () => irSlide(i));
    puntos.appendChild(dot);
  });
  function irSlide(i, sinSonido) {
    slide = (i + D.trabajos.length) % D.trabajos.length;
    pista.style.transform = 'translateX(' + (-slide * 100) + '%)';
    $$('button', puntos).forEach((d, k) => d.setAttribute('aria-selected', String(k === slide)));
    $$('.trabajo', pista).forEach((a, k) => { a.classList.toggle('is-activo', k === slide); a.toggleAttribute('inert', k !== slide); });
    if (!sinSonido) S.play('woosh');
  }
  $$('[data-carrusel-mover]').forEach((b) => b.addEventListener('click', () => irSlide(slide + +b.dataset.carruselMover)));
  // Deslizar con el dedo
  let desliz = null;
  carrusel.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    desliz = { x0: e.clientX, y0: e.clientY, id: e.pointerId, dx: 0 };
    pista.style.transition = 'none';
  });
  carrusel.addEventListener('pointermove', (e) => {
    if (!desliz || e.pointerId !== desliz.id) return;
    desliz.dx = e.clientX - desliz.x0;
    pista.style.transform = 'translateX(calc(' + (-slide * 100) + '% + ' + desliz.dx + 'px))';
  });
  const finDesliz = (e) => {
    if (!desliz || e.pointerId !== desliz.id) return;
    pista.style.transition = '';
    const dx = desliz.dx; desliz = null;
    if (Math.abs(dx) > 60) irSlide(slide + (dx < 0 ? 1 : -1)); else irSlide(slide, true);
  };
  carrusel.addEventListener('pointerup', finDesliz);
  carrusel.addEventListener('pointercancel', finDesliz);
  alEntrar.trabajos = () => {
    irSlide(0, true);
    setTimeout(() => { if (estado.pantalla === 'trabajos') M.decir('Desliza para ver cada página. Todas están en línea.', 2600); }, 700);
  };
  // Al volver a la pantalla final no se vuelve a guardar el resultado
  $('[data-trabajos-volver]').addEventListener('click', () => {
    const alFinal = estado.origenTrabajos === 'final';
    ir(alFinal ? 'final' : 'inicio', { sinEntrar: alFinal });
  });

  /* ---------- Inactividad (modo kiosco) ---------- */
  const inactividad = (() => {
    let ultimo = performance.now(), aviso = null, cuentaAviso = 0;
    function reiniciar() {
      ultimo = performance.now();
      if (aviso) cerrarAviso(false);
    }
    function cerrarAviso(reset) {
      if (!aviso) return;
      aviso.remove(); aviso = null;
      pausar(false);
      if (reset) { cerrarModal(); terminarPartida(); }
    }
    function mostrarAviso() {
      pausar(true);
      cuentaAviso = AVISO;
      aviso = document.createElement('div');
      aviso.className = 'aviso';
      aviso.setAttribute('role', 'alertdialog');
      aviso.setAttribute('aria-labelledby', 'aviso-t');
      aviso.innerHTML = '<div class="aviso__caja"><h2 id="aviso-t">¿Sigues ahí?</h2><p>El juego vuelve al inicio en <b data-aviso-n>' + AVISO + '</b> segundos.</p><button type="button" class="btn btn--primario">Sigo jugando</button></div>';
      document.body.appendChild(aviso);
      $('button', aviso).focus();
      $('button', aviso).addEventListener('click', () => { S.play('toque'); reiniciar(); });
      M.decir('¿Hola? ¿Sigues ahí?', 3000);
    }
    ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, (e) => {
      if (aviso && !aviso.contains(e.target)) return;
      if (!aviso) ultimo = performance.now();
    }, { passive: true, capture: true }));
    setInterval(() => {
      const quieto = (performance.now() - ultimo) / 1000;
      const p = estado.pantalla;
      if (p === 'final') {
        const resta = Math.ceil(INACTIVO_FINAL - quieto);
        $('[data-final-reinicio]').textContent = resta <= 15 && resta > 0 ? 'Volvemos al inicio en ' + resta + ' s para el siguiente jugador.' : '';
        if (quieto >= INACTIVO_FINAL) ir('inicio');
        return;
      }
      if (p === 'inicio') return;
      if (p === 'trabajos' && !estado.jugando) { if (quieto > 90) ir('inicio'); return; }
      if (!aviso && quieto >= INACTIVO_JUEGO) mostrarAviso();
      if (aviso) {
        cuentaAviso--;
        const n = $('[data-aviso-n]', aviso);
        if (n) n.textContent = Math.max(0, cuentaAviso);
        if (cuentaAviso > 0) S.play('tic');
        if (cuentaAviso <= 0) cerrarAviso(true);
      }
    }, 1000);
    return { reiniciar };
  })();

  /* ---------- Tablet: pantalla completa, pantalla encendida, sin zoom ---------- */
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  function pedirPantallaCompleta(forzar) {
    const d = document.documentElement;
    if (document.fullscreenElement || !(tactil || forzar)) return;
    const f = d.requestFullscreen || d.webkitRequestFullscreen;
    if (f) { try { const r = f.call(d, { navigationUI: 'hide' }); r && r.catch && r.catch(() => {}); } catch (e) { /* no disponible */ } }
  }
  $('[data-completa]').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else pedirPantallaCompleta(true);
  });
  let candado = null;
  async function mantenerEncendida() {
    try { if ('wakeLock' in navigator && !candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } } catch (e) { /* sin permiso */ }
  }
  window.addEventListener('pointerdown', mantenerEncendida, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') mantenerEncendida(); });
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());

  /* ---------- Panel de quien atiende: mantén presionado el logo 3 segundos ---------- */
  const logoAdmin = $('[data-admin]');
  let presion = null;
  logoAdmin.addEventListener('pointerdown', () => { presion = setTimeout(abrirAdmin, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => logoAdmin.addEventListener(ev, () => clearTimeout(presion)));
  function abrirAdmin() {
    const n = fama().length;
    modal({
      titulo: 'Panel del evento',
      texto: n + (n === 1 ? ' partida guardada' : ' partidas guardadas') + ' en esta tablet.',
      botones: [
        { txt: 'Cerrar', clase: 'btn--primario' },
        {
          txt: 'Borrar salón de la fama', clase: 'btn--fantasma', fn: () => modal({
            titulo: '¿Borrar el salón de la fama?',
            texto: 'Se borran los ' + n + ' resultados de esta tablet. No se puede deshacer.',
            botones: [
              { txt: 'No, dejarlo', clase: 'btn--primario' },
              { txt: 'Sí, borrar', clase: 'btn--fantasma', fn: () => { localStorage.removeItem(CLAVE_FAMA); ir('inicio'); } }
            ]
          })
        }
      ]
    });
  }

  /* ---------- Arranque ---------- */
  ir('inicio');
})();
