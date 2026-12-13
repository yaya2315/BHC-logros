/* Las cuatro misiones. Cada una recibe "api" desde juego.js:
   api.escenario      contenedor donde dibujarse
   api.info(txt)      texto de estado en la cabeza del nivel
   api.puntos(n)      puntos actuales del nivel
   api.flotar(txt, x, y, tipo)  texto que sube y se desvanece
   api.reloj({seg, alTic, alFin}) cuenta regresiva que respeta la pausa; devuelve { parar }
   api.despues(ms, fn) setTimeout que se limpia al salir
   api.terminar({ puntos, estrellas, detalle })
   api.logro(id), api.mascota, api.sonido, api.pausado(), api.confeti(x, y), api.mezclar(arr) */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const D = () => EV.datos;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const centro = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  const calma = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Responde al toque al instante y también al teclado (Enter / espacio)
  function alTocar(el, fn) {
    el.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); fn(e); });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
  }

  /* ============ 1. Lluvia de estrellas ============ */
  const lluvia = {
    id: 'lluvia',
    nombre: 'Lluvia de estrellas',
    icono: '✦',
    instruccion: 'Toca las estrellas naranjas antes de que se apaguen. ¡Cuidado con los bugs! Si encadenas estrellas, cada una vale más.',
    meta: '3 estrellas con 400 puntos',
    iniciar(api) {
      const DUR = 25;
      api.escenario.innerHTML = '<div class="lluvia" data-zona><p class="lluvia__combo" data-combo aria-hidden="true"></p></div>';
      const zona = api.escenario.querySelector('[data-zona]');
      const comboEl = zona.querySelector('[data-combo]');
      let puntos = 0, combo = 0, mejor = 0, atrapadas = 0, vivo = true, progreso = 0, cometas = 0;
      api.info('Racha: 0');

      function mostrarCombo() {
        api.info('Racha: ' + combo + (mejor > 1 ? ' · Mejor: ' + mejor : ''));
        if (combo >= 3) {
          comboEl.textContent = 'x' + combo;
          comboEl.classList.remove('is-pulso'); void comboEl.offsetWidth; comboEl.classList.add('is-pulso');
        } else comboEl.textContent = '';
      }

      function ciclo() {
        if (!vivo) return;
        if (api.pausado()) return api.despues(300, ciclo);
        crear();
        // Más adelante a veces salen dos a la vez
        if (progreso > 0.45 && Math.random() < 0.3) api.despues(160, () => { if (vivo) crear(); });
        api.despues((640 - progreso * 300) * (0.7 + Math.random() * 0.6), ciclo);
      }
      function crear() {
        const r = Math.random();
        const tipo = r < 0.06 ? 'cometa' : r < 0.26 + progreso * 0.1 ? 'bug' : 'estrella';
        const zr = zona.getBoundingClientRect();
        const tam = tipo === 'cometa' ? 92 : tipo === 'bug' ? 78 : 86 - progreso * 10;
        const margen = tam / 2 + 10;
        const px = margen + Math.random() * Math.max(10, zr.width - margen * 2);
        const py = margen + Math.random() * Math.max(10, zr.height - margen * 2);
        const etiqueta = tipo === 'bug' ? 'Bug, no lo toques' : tipo === 'cometa' ? 'Cometa dorado' : 'Estrella';
        const b = html('<button type="button" class="objetivo objetivo--' + tipo + '" aria-label="' + etiqueta + '" style="--t:' + tam + 'px;left:' + px + 'px;top:' + py + 'px">' +
          (tipo === 'bug' ? '<svg aria-hidden="true"><use href="#i-bug"/></svg>' : '<svg aria-hidden="true"><use href="#i-star"/></svg>') + '</button>');
        const vida = tipo === 'cometa' ? 1300 : tipo === 'bug' ? 2000 : 1650 - progreso * 650;
        b.style.setProperty('--vida', vida + 'ms');
        if (tipo === 'cometa') {
          b.style.setProperty('--dx', (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160) + 'px');
          b.style.setProperty('--dy', (Math.random() * 120 - 60) + 'px');
        }
        let hecho = false;
        alTocar(b, (e) => {
          if (hecho || !vivo) return;
          hecho = true;
          const c = e.clientX != null && e.clientX !== 0 ? { x: e.clientX, y: e.clientY } : centro(b);
          api.mascota.mirarA(c.x, c.y);
          if (tipo === 'bug') {
            combo = 0;
            puntos = Math.max(0, puntos - 15);
            api.flotar('−15', c.x, c.y, 'mal');
            api.sonido.play('error');
            api.mascota.triste();
            if (Math.random() < 0.5) api.mascota.decir(pick(D().frases.mal), 1200);
            zona.classList.remove('is-tiembla'); void zona.offsetWidth; zona.classList.add('is-tiembla');
          } else {
            combo++; atrapadas++;
            mejor = Math.max(mejor, combo);
            const v = tipo === 'cometa' ? 50 : 10 + Math.min(combo, 10) * 2;
            puntos += v;
            api.flotar('+' + v, c.x, c.y, tipo === 'cometa' ? 'oro' : 'bien');
            api.sonido.play(tipo === 'cometa' ? 'cometa' : 'estrella', combo);
            api.chispas(c.x, c.y, tipo === 'cometa' ? 26 : 10);
            if (tipo === 'cometa') { cometas++; api.logro('cometa'); api.mascota.festejar(); }
            if (combo === 8) api.logro('racha');
            if (combo > 0 && combo % 5 === 0) { api.mascota.saltar(); api.mascota.decir('¡Racha de ' + combo + '!', 1100); }
          }
          api.puntos(puntos);
          mostrarCombo();
          b.classList.add('is-tocada');
          setTimeout(() => b.remove(), 320);
        });
        b.addEventListener('animationend', (e) => {
          if (e.animationName !== 'apagarse' || hecho) return;
          hecho = true;
          if (tipo === 'estrella' && combo > 0) { combo = 0; mostrarCombo(); }
          b.remove();
        });
        zona.appendChild(b);
      }

      api.reloj({
        seg: DUR,
        alTic(resta, frac) {
          progreso = 1 - frac;
          if (resta <= 3 && resta > 0) api.sonido.play('tic');
        },
        alFin() {
          vivo = false;
          zona.querySelectorAll('.objetivo').forEach((o) => o.classList.add('is-fuera'));
          const estrellas = puntos >= 400 ? 3 : puntos >= 220 ? 2 : 1;
          api.terminar({
            puntos,
            estrellas,
            detalle: atrapadas + ' estrellas atrapadas · racha máxima de ' + mejor + (cometas ? ' · ' + cometas + ' cometa' + (cometas > 1 ? 's' : '') : '')
          });
        }
      });
      api.despues(250, ciclo);
    }
  };

  /* ============ 2. Memoria de proyectos ============ */
  const memoria = {
    id: 'memoria',
    nombre: 'Memoria de proyectos',
    icono: '◧',
    instruccion: 'Encuentra las parejas: son pantallas de páginas web reales. Primero tendrás unos segundos para memorizarlas.',
    meta: '3 estrellas en 9 intentos o menos',
    iniciar(api) {
      const cartas = api.mezclar(D().memoria.concat(D().memoria));
      api.escenario.innerHTML = '<div class="memoria" data-tablero></div>';
      const tablero = api.escenario.querySelector('[data-tablero]');
      cartas.forEach((c, i) => {
        tablero.appendChild(html(
          '<button type="button" class="carta" data-id="' + c.id + '" aria-label="Carta ' + (i + 1) + ', boca abajo">' +
          '<span class="carta__dentro"><span class="carta__dorso"><svg aria-hidden="true"><use href="#i-iso"/></svg></span>' +
          '<span class="carta__frente"><img src="' + c.src + '" alt="" draggable="false"></span></span></button>'));
      });
      const btns = Array.from(tablero.children);
      let abiertas = [], intentos = 0, parejas = 0, bloqueado = true, segundos = 0;
      const t0 = performance.now();
      api.info('Memoriza...');

      // Vista previa
      btns.forEach((b, i) => api.despues(60 + i * 40, () => b.classList.add('is-volteada')));
      api.despues(2600, () => {
        btns.forEach((b) => b.classList.remove('is-volteada'));
        api.sonido.play('woosh');
        api.despues(400, () => { bloqueado = false; actualizar(); });
      });

      function actualizar() { api.info('Intentos: ' + intentos + ' · Parejas: ' + parejas + '/6'); }

      btns.forEach((b) => alTocar(b, () => {
        if (bloqueado || b.classList.contains('is-volteada')) return;
        b.classList.add('is-volteada');
        b.setAttribute('aria-label', 'Carta abierta');
        api.sonido.play('voltea');
        abiertas.push(b);
        if (abiertas.length < 2) return;
        intentos++;
        bloqueado = true;
        const [a, c] = abiertas;
        abiertas = [];
        if (a.dataset.id === c.dataset.id) {
          parejas++;
          api.despues(260, () => {
            a.classList.add('is-pareja'); c.classList.add('is-pareja');
            a.setAttribute('aria-label', 'Pareja encontrada'); c.setAttribute('aria-label', 'Pareja encontrada');
            api.sonido.play('bien');
            const p = centro(c);
            api.chispas(p.x, p.y, 12);
            const dato = D().memoria.find((m) => m.id === a.dataset.id);
            api.mascota.decir(dato.dato, 3000);
            api.mascota.asiente();
            api.puntos(calcular());
            bloqueado = false;
            actualizar();
            if (parejas === 6) fin();
          });
        } else {
          api.despues(820, () => {
            a.classList.remove('is-volteada'); c.classList.remove('is-volteada');
            a.setAttribute('aria-label', 'Carta boca abajo'); c.setAttribute('aria-label', 'Carta boca abajo');
            bloqueado = false;
            actualizar();
          });
          api.despues(300, () => { a.classList.add('is-nop'); c.classList.add('is-nop'); api.despues(400, () => { a.classList.remove('is-nop'); c.classList.remove('is-nop'); }); });
        }
      }));

      function calcular() {
        segundos = Math.round((performance.now() - t0) / 1000);
        return Math.max(100, parejas * 100 - Math.max(0, intentos - parejas) * 25);
      }
      function fin() {
        const base = calcular();
        const bonus = Math.max(0, 70 - segundos) * 3;
        const puntos = base + bonus;
        const estrellas = intentos <= 9 ? 3 : intentos <= 14 ? 2 : 1;
        if (intentos <= 9) api.logro('memoria');
        api.puntos(puntos);
        api.despues(900, () => api.terminar({ puntos, estrellas, detalle: intentos + ' intentos en ' + segundos + ' segundos' + (bonus ? ' · +' + bonus + ' por rapidez' : '') }));
      }
    }
  };

  /* ============ 3. Arma la página ============ */
  function maqueta(id) {
    switch (id) {
      case 'menu': return '<span class="mq mq--menu"><i class="mq__logo"></i><i class="mq__l"></i><i class="mq__l"></i><i class="mq__l"></i><i class="mq__pill"></i></span>';
      case 'portada': return '<span class="mq mq--portada"><span class="mq__col"><i class="mq__t"></i><i class="mq__t mq__t--c"></i><i class="mq__l"></i><i class="mq__pill"></i></span><i class="mq__img"></i></span>';
      case 'servicios': return '<span class="mq mq--servicios"><i class="mq__card"></i><i class="mq__card"></i><i class="mq__card"></i></span>';
      case 'galeria': return '<span class="mq mq--galeria"><i class="mq__img"></i><i class="mq__img"></i><i class="mq__img"></i><i class="mq__img"></i></span>';
      case 'contacto': return '<span class="mq mq--contacto"><i class="mq__l"></i><i class="mq__pill mq__pill--grande"></i></span>';
      case 'pie': return '<span class="mq mq--pie"><i class="mq__logo"></i><i class="mq__l"></i><i class="mq__l"></i></span>';
    }
    return '';
  }
  const armar = {
    id: 'armar',
    nombre: 'Arma la página',
    icono: '▦',
    instruccion: 'Arrastra cada pieza a su lugar en la pantalla, de arriba hacia abajo. También puedes tocar una pieza y luego su lugar. Fíjate en la forma.',
    meta: '3 estrellas sin errores y en menos de 40 segundos',
    iniciar(api) {
      const piezas = D().piezas;
      api.escenario.innerHTML =
        '<div class="armar">' +
        '<div class="armar__bandeja" data-bandeja role="group" aria-label="Piezas"></div>' +
        '<div class="navegador" data-navegador><div class="navegador__barra"><i></i><i></i><i></i><span class="navegador__url" data-url>&nbsp;</span></div>' +
        '<div class="navegador__pagina" data-pagina></div></div></div>';
      const bandeja = api.escenario.querySelector('[data-bandeja]');
      const pagina = api.escenario.querySelector('[data-pagina]');
      const nav = api.escenario.querySelector('[data-navegador]');
      piezas.forEach((p, i) => pagina.appendChild(html(
        '<button type="button" class="ranura ranura--' + p.id + '" data-id="' + p.id + '" aria-label="Lugar ' + (i + 1) + ' de la página, vacío">' + maqueta(p.id) + '</button>')));
      api.mezclar(piezas.slice()).forEach((p) => bandeja.appendChild(html(
        '<button type="button" class="pieza" data-id="' + p.id + '"><span class="pieza__mq">' + maqueta(p.id) + '</span><span class="pieza__txt"><b>' + p.nombre + '</b><small>' + p.desc + '</small></span></button>')));

      let elegida = null, errores = 0, puestas = 0, fantasma = null, arr = null, terminado = false;
      const t0 = performance.now();
      const seg = () => Math.round((performance.now() - t0) / 1000);
      const actualizar = () => api.info('Piezas: ' + puestas + '/6 · Errores: ' + errores);
      actualizar();

      function elegir(p) {
        if (elegida) elegida.classList.remove('is-elegida');
        elegida = p;
        if (p) { p.classList.add('is-elegida'); api.sonido.play('toque'); }
        pagina.classList.toggle('is-esperando', !!p);
      }

      function intentar(pieza, ranura) {
        if (!pieza || !ranura || ranura.classList.contains('is-llena')) return;
        if (pieza.dataset.id === ranura.dataset.id) {
          puestas++;
          ranura.classList.add('is-llena');
          ranura.setAttribute('aria-label', 'Lugar con ' + piezas.find((p) => p.id === ranura.dataset.id).nombre);
          pieza.classList.add('is-puesta');
          pieza.disabled = true;
          elegir(null);
          api.sonido.play('bien');
          const c = centro(ranura);
          api.chispas(c.x, c.y, 10);
          api.flotar('¡Bien!', c.x, c.y, 'bien');
          api.mascota.asiente();
          actualizar();
          if (puestas === piezas.length) fin();
        } else {
          errores++;
          api.sonido.play('error');
          api.mascota.triste();
          api.mascota.decir('Esa pieza va en otro lugar. Mira la forma.', 1800);
          [pieza, ranura].forEach((el) => { el.classList.remove('is-nop'); void el.offsetWidth; el.classList.add('is-nop'); });
          actualizar();
        }
      }

      // Arrastrar con el dedo
      bandeja.addEventListener('pointerdown', (e) => {
        const p = e.target.closest('.pieza');
        if (!p || p.disabled || terminado) return;
        e.preventDefault();
        arr = { p, id: e.pointerId, x0: e.clientX, y0: e.clientY, movio: false };
        p.setPointerCapture(e.pointerId);
      });
      bandeja.addEventListener('pointermove', (e) => {
        if (!arr || e.pointerId !== arr.id) return;
        if (!arr.movio && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) > 8) {
          arr.movio = true;
          elegir(arr.p);
          const r = arr.p.getBoundingClientRect();
          fantasma = arr.p.cloneNode(true);
          fantasma.className = 'pieza pieza--fantasma';
          fantasma.style.width = r.width + 'px';
          document.body.appendChild(fantasma);
          arr.dx = r.left - arr.x0; arr.dy = r.top - arr.y0;
          arr.p.classList.add('is-arrastrando');
        }
        if (fantasma) {
          fantasma.style.transform = 'translate(' + (e.clientX + arr.dx) + 'px,' + (e.clientY + arr.dy) + 'px) rotate(-3deg)';
          const bajo = document.elementFromPoint(e.clientX, e.clientY);
          pagina.querySelectorAll('.ranura').forEach((r) => r.classList.toggle('is-encima', !!bajo && r.contains(bajo)));
        }
      });
      function finArrastre(e) {
        if (!arr || e.pointerId !== arr.id) return;
        const a = arr; arr = null;
        a.p.classList.remove('is-arrastrando');
        pagina.querySelectorAll('.is-encima').forEach((r) => r.classList.remove('is-encima'));
        if (fantasma) { fantasma.remove(); fantasma = null; }
        if (!a.movio) { elegir(elegida === a.p ? null : a.p); return; }
        const bajo = document.elementFromPoint(e.clientX, e.clientY);
        const ranura = bajo && bajo.closest('.ranura');
        if (ranura) intentar(a.p, ranura); else elegir(null);
      }
      bandeja.addEventListener('pointerup', finArrastre);
      bandeja.addEventListener('pointercancel', finArrastre);
      bandeja.addEventListener('click', (e) => { const p = e.target.closest('.pieza'); if (p && e.detail === 0) elegir(elegida === p ? null : p); });
      pagina.addEventListener('click', (e) => {
        const r = e.target.closest('.ranura');
        if (!r) return;
        if (elegida) intentar(elegida, r);
        else if (!r.classList.contains('is-llena')) api.mascota.decir('Primero toca una pieza de la izquierda.', 1600);
      });

      function fin() {
        terminado = true;
        const s = seg();
        const bonus = Math.max(0, 45 - s) * 6;
        const puntos = Math.max(100, 600 - errores * 60) + bonus;
        const estrellas = errores === 0 && s < 40 ? 3 : errores <= 2 ? 2 : 1;
        if (errores === 0) api.logro('arquitecto');
        api.puntos(puntos);
        // La página "se publica"
        const url = api.escenario.querySelector('[data-url]');
        const texto = 'tu-negocio.com';
        let i = 0;
        url.textContent = '';
        const escribir = () => { url.textContent = texto.slice(0, ++i); api.sonido.play('tic'); if (i < texto.length) api.despues(55, escribir); };
        escribir();
        api.escenario.querySelector('.armar').classList.add('is-lista');
        api.despues(texto.length * 55 + 200, () => {
          nav.classList.add('is-publicada');
          api.sonido.play('nivel');
          const c = centro(nav);
          api.confeti(c.x, c.y);
          api.mascota.decir('¡Publicada! Así se arma una página de verdad.', 2600);
        });
        api.despues(texto.length * 55 + 2100, () => api.terminar({ puntos, estrellas, detalle: errores + (errores === 1 ? ' error' : ' errores') + ' en ' + s + ' segundos' }));
      }
    }
  };

  /* ============ 4. Quiz del talento ============ */
  const quiz = {
    id: 'quiz',
    nombre: 'Quiz del talento',
    icono: '?',
    instruccion: 'Cinco preguntas sobre los trabajos y sobre cómo se hace una web. Mientras más rápido respondas, más puntos.',
    meta: '3 estrellas con las 5 correctas',
    iniciar(api) {
      const SEG = 15;
      const preguntas = api.mezclar(D().preguntas.slice()).slice(0, 5);
      let i = 0, bien = 0, puntos = 0, reloj = null;
      api.escenario.innerHTML = '<div class="quiz" data-quiz></div>';
      const caja = api.escenario.querySelector('[data-quiz]');

      function mostrar() {
        const q = preguntas[i];
        const correcta = q.r[0];
        const opciones = api.mezclar(q.r.slice());
        api.info('Pregunta ' + (i + 1) + ' de ' + preguntas.length);
        caja.innerHTML =
          '<div class="quiz__tarjeta' + (q.img ? '' : ' quiz__tarjeta--sin-img') + '">' +
          (q.img ? '<div class="quiz__img"><img src="' + q.img + '" alt="" draggable="false"></div>' : '') +
          '<div class="quiz__cuerpo"><h3 class="quiz__pregunta" tabindex="-1">' + q.p + '</h3>' +
          '<div class="quiz__opciones">' + opciones.map((o, k) => '<button type="button" class="opcion" data-ok="' + (o === correcta ? 1 : 0) + '"><span class="opcion__letra">' + 'ABCD'[k] + '</span><span>' + o + '</span></button>').join('') + '</div>' +
          '<p class="quiz__dato" data-dato aria-live="polite"></p></div></div>';
        const tarjeta = caja.firstElementChild;
        requestAnimationFrame(() => tarjeta.classList.add('is-dentro'));
        caja.querySelector('.quiz__pregunta').focus({ preventScroll: true });
        const t0 = performance.now();
        let respondida = false;
        const responder = (btn) => {
          if (respondida) return;
          respondida = true;
          reloj && reloj.parar();
          const tardo = (performance.now() - t0) / 1000;
          const ok = btn && btn.dataset.ok === '1';
          caja.querySelectorAll('.opcion').forEach((o) => {
            o.disabled = true;
            if (o.dataset.ok === '1') o.classList.add('is-correcta');
          });
          if (btn && !ok) btn.classList.add('is-mal');
          const dato = caja.querySelector('[data-dato]');
          if (ok) {
            bien++;
            const v = 100 + Math.round(Math.max(0, SEG - tardo) * 6);
            puntos += v;
            api.puntos(puntos);
            const c = centro(btn);
            api.flotar('+' + v, c.x, c.y, 'bien');
            api.chispas(c.x, c.y, 12);
            api.sonido.play('bien');
            api.mascota.saltar();
            api.mascota.decir(pick(D().frases.bien), 1200);
            if (tardo < 3) api.logro('rapido');
            dato.innerHTML = '<b>¡Correcto!</b> ' + q.dato;
          } else {
            api.sonido.play('error');
            api.mascota.triste();
            dato.innerHTML = '<b>' + (btn ? 'Era: ' : '¡Se acabó el tiempo! Era: ') + correcta + '.</b> ' + q.dato;
          }
          dato.classList.add('is-on');
          const sig = html('<button type="button" class="btn btn--primario btn--chico quiz__sig">' + (i < preguntas.length - 1 ? 'Siguiente' : 'Ver resultado') + ' <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>');
          dato.after(sig);
          let fue = false;
          const avanzar = () => { if (fue) return; fue = true; i++; if (i < preguntas.length) mostrar(); else fin(); };
          sig.addEventListener('click', avanzar);
          api.despues(ok ? 3200 : 4200, avanzar);
        };
        caja.querySelectorAll('.opcion').forEach((o) => alTocar(o, () => responder(o)));
        reloj = api.reloj({
          seg: SEG,
          alTic(resta) { if (resta <= 3 && resta > 0) api.sonido.play('tic'); },
          alFin() { responder(null); }
        });
      }
      function fin() {
        if (bien === preguntas.length) api.logro('sabio');
        const estrellas = bien === 5 ? 3 : bien >= 3 ? 2 : 1;
        api.terminar({ puntos, estrellas, detalle: bien + ' de ' + preguntas.length + ' respuestas correctas' });
      }
      mostrar();
    }
  };

  EV.niveles = [lluvia, memoria, armar, quiz];
})();
