/* Recreaciones para probar la función estrella de cada proyecto.
   No son las páginas reales: son versiones pequeñas para tocar en la tablet.
   Cada demo recibe (raiz, api); api.hecho() marca la parte "Pruébala" como completada. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const $ = (s, c) => c.querySelector(s);
  const $$ = (s, c) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CHECK = '<svg aria-hidden="true"><use href="#i-check"/></svg>';

  // Cuenta interacciones distintas y llama a hecho() al llegar a la meta
  function meta(api, n) {
    const vistos = new Set();
    return (clave) => { vistos.add(clave); if (vistos.size >= n) api.hecho(); };
  }

  EV.demos = {
    /* ===== La Hornilla: del celular del cliente a la cocina ===== */
    pedido(raiz, api) {
      const S = api.sonido, M = api.mascota;
      const platos = [
        { id: 'torta', n: 'Torta', l: 'T', c: '#E0A23A' },
        { id: 'tacos', n: 'Tacos', l: 'T', c: '#C8D82A' },
        { id: 'quesadilla', n: 'Quesadilla', l: 'Q', c: '#E86A33' },
        { id: 'horchata', n: 'Horchata', l: 'H', c: '#EFE6D2' }
      ];
      const carrito = {};
      let pin = null, numero = 0;

      raiz.innerHTML =
        '<div class="hz">' +
        '<div class="hz-lado"><p class="hz-rotulo">El celular del cliente</p>' +
        '<div class="hz-cel">' +
        '<div class="hz-cel__top"><b>La Hornilla</b><span>Menú de ejemplo</span></div>' +
        '<div class="hz-vista" data-v="menu">' +
        '<ul class="hz-menu">' + platos.map((p) =>
          '<li><span class="hz-ico" style="--c:' + p.c + '" aria-hidden="true">' + p.l + '</span><b>' + p.n + '</b>' +
          '<span class="hz-cant" data-cant="' + p.id + '" aria-live="polite"></span>' +
          '<button type="button" class="hz-mas" data-mas="' + p.id + '" aria-label="Agregar ' + p.n + '">+</button></li>').join('') + '</ul>' +
        '<button type="button" class="hz-cta" data-ir-mapa disabled>Elegir ubicación <span class="hz-badge" data-total>0</span></button>' +
        '</div>' +
        '<div class="hz-vista" data-v="mapa" hidden>' +
        '<p class="hz-tip">Toca el mapa donde quieres recibirlo</p>' +
        '<div class="hz-mapa" data-mapa role="button" aria-label="Mapa: toca para marcar la ubicación">' + mapaSvg() + '<span class="hz-pin" data-pin hidden></span></div>' +
        '<button type="button" class="hz-cta hz-cta--wa" data-enviar disabled>Enviar por WhatsApp</button>' +
        '<button type="button" class="hz-link" data-atras>Volver al menú</button>' +
        '</div>' +
        '<div class="hz-vista" data-v="listo" hidden><div class="hz-listo"><span class="hz-listo__ok">' + CHECK + '</span><b>¡Pedido enviado!</b><p>Mira cómo le llega al negocio.</p>' +
        '<button type="button" class="hz-cta" data-otra>Hacer otro pedido</button></div></div>' +
        '</div></div>' +
        '<div class="hz-lado hz-lado--negocio"><p class="hz-rotulo">Lo que recibe el negocio</p>' +
        '<section class="hz-wa"><header><span class="hz-wa__foto" aria-hidden="true">LH</span><span><b>La Hornilla</b><small>WhatsApp</small></span></header>' +
        '<div class="hz-wa__chat" data-chat><p class="hz-vacio">Aquí llegará el mensaje del pedido.</p></div></section>' +
        '<section class="hz-cocina"><header><b>Pantalla de cocina</b><span class="hz-envivo">En tiempo real</span></header>' +
        '<div class="hz-cols"><div class="hz-col" data-col="0"><h4>Nuevos</h4></div><div class="hz-col" data-col="1"><h4>Preparando</h4></div><div class="hz-col" data-col="2"><h4>Listos</h4></div></div></section>' +
        '</div></div>';

      const vistas = $$('.hz-vista', raiz);
      const ver = (v) => vistas.forEach((el) => { el.hidden = el.dataset.v !== v; });
      const total = () => Object.values(carrito).reduce((a, b) => a + b, 0);
      function pintar() {
        platos.forEach((p) => { const n = carrito[p.id] || 0; $('[data-cant="' + p.id + '"]', raiz).textContent = n ? '× ' + n : ''; });
        const t = total();
        $('[data-total]', raiz).textContent = t;
        $('[data-ir-mapa]', raiz).disabled = !t;
      }
      raiz.addEventListener('click', (e) => {
        const mas = e.target.closest('[data-mas]');
        if (mas) {
          carrito[mas.dataset.mas] = (carrito[mas.dataset.mas] || 0) + 1;
          S.play('estrella', total());
          volar(mas, $('[data-total]', raiz));
          pintar();
          if (total() === 1) M.decir('Así se arma el carrito. Cuando quieras, elige la ubicación.', 2600);
          return;
        }
        if (e.target.closest('[data-ir-mapa]')) { S.play('woosh'); ver('mapa'); M.decir('Ahora marca en el mapa dónde lo quieres.', 2400); return; }
        if (e.target.closest('[data-atras]')) { S.play('toque'); ver('menu'); return; }
        if (e.target.closest('[data-enviar]')) { enviar(); return; }
        if (e.target.closest('[data-otra]')) {
          S.play('toque');
          Object.keys(carrito).forEach((k) => delete carrito[k]);
          pin = null; $('[data-pin]', raiz).hidden = true; $('[data-enviar]', raiz).disabled = true;
          pintar(); ver('menu');
          return;
        }
        const av = e.target.closest('[data-avanzar]');
        if (av) { avanzar(av.closest('.hz-orden')); return; }
        const tk = e.target.closest('[data-ticket]');
        if (tk) imprimir(tk.closest('.hz-orden'));
      });
      $('[data-mapa]', raiz).addEventListener('pointerdown', (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pin = { x: clamp((e.clientX - r.left) / r.width * 100, 4, 96), y: clamp((e.clientY - r.top) / r.height * 100, 8, 96) };
        const el = $('[data-pin]', raiz);
        el.hidden = false;
        el.style.left = pin.x + '%'; el.style.top = pin.y + '%';
        el.classList.remove('is-cae'); void el.offsetWidth; el.classList.add('is-cae');
        S.play('rebote');
        $('[data-enviar]', raiz).disabled = false;
      });

      function volar(desde, hasta) {
        if (calma.matches) return;
        const a = desde.getBoundingClientRect(), b = hasta.getBoundingClientRect();
        const f = document.createElement('span');
        f.className = 'hz-vuela';
        f.style.left = a.left + a.width / 2 + 'px'; f.style.top = a.top + a.height / 2 + 'px';
        document.body.appendChild(f);
        f.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(calc(-50% + ' + (b.left - a.left) + 'px), calc(-50% + ' + (b.top - a.top) + 'px)) scale(.4)', opacity: 0.4 }],
          { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => f.remove();
      }

      function enviar() {
        numero++;
        const lineas = platos.filter((p) => carrito[p.id]).map((p) => carrito[p.id] + ' × ' + p.n);
        S.play('woosh');
        ver('listo');
        const chat = $('[data-chat]', raiz);
        const vacio = $('.hz-vacio', chat); if (vacio) vacio.remove();
        const burbuja = document.createElement('div');
        burbuja.className = 'hz-msg';
        burbuja.innerHTML = '<span class="hz-escribe" aria-label="Escribiendo"><i></i><i></i><i></i></span>';
        chat.appendChild(burbuja);
        chat.scrollTop = chat.scrollHeight;
        // En pantallas chicas el negocio queda abajo: bajar para ver llegar el pedido
        const wa = chat.closest('.hz-wa'), rw = wa.getBoundingClientRect();
        if (rw.top < 0 || rw.bottom > innerHeight) api.despues(500, () => wa.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'start' }));
        api.despues(900, () => {
          burbuja.innerHTML = '<b>¡Hola! Quiero hacer un pedido:</b>' + lineas.map((l) => '<span>• ' + l + '</span>').join('') +
            '<span class="hz-msg__mapa" aria-hidden="true"><i style="left:' + pin.x + '%;top:' + pin.y + '%"></i></span><span>Entrega: ubicación marcada en el mapa</span><time>ahora</time>';
          chat.scrollTop = chat.scrollHeight;
          S.play('bien');
        });
        api.despues(1900, () => {
          const orden = document.createElement('article');
          orden.className = 'hz-orden';
          orden.dataset.paso = '0';
          orden.innerHTML = '<header><b>Pedido ' + numero + '</b><span>A domicilio</span></header><ul>' + lineas.map((l) => '<li>' + l + '</li>').join('') + '</ul>' +
            '<button type="button" class="hz-orden__btn" data-avanzar>Empezar a preparar</button>';
          $('[data-col="0"]', raiz).appendChild(orden);
          S.play('logro');
          const q = api.centro(orden); api.chispas(q.x, q.y, 14);
          api.hecho();
          M.decir('¡Llegó a la cocina en tiempo real! Toca el pedido para avanzarlo.', 3200);
        });
      }
      function avanzar(orden) {
        const paso = +orden.dataset.paso + 1;
        if (paso > 2) return;
        orden.dataset.paso = paso;
        orden.classList.add('is-mueve');
        api.despues(220, () => {
          $('[data-col="' + paso + '"]', raiz).appendChild(orden);
          orden.classList.remove('is-mueve');
          const btn = $('[data-avanzar]', orden);
          if (paso === 1) btn.textContent = 'Marcar como listo';
          else { btn.remove(); orden.insertAdjacentHTML('beforeend', '<button type="button" class="hz-orden__btn hz-orden__btn--ticket" data-ticket>Imprimir ticket</button>'); }
        });
        S.play(paso === 2 ? 'bien' : 'voltea');
        if (paso === 2) M.decir('En el restaurante, el ticket sale por una impresora Bluetooth.', 2800);
      }
      function imprimir(orden) {
        const b = $('[data-ticket]', orden);
        if (b) b.remove();
        const t = document.createElement('div');
        t.className = 'hz-ticket';
        t.innerHTML = '<b>LA HORNILLA</b><span>Pedido ' + orden.querySelector('b').textContent.replace('Pedido ', '') + '</span>' +
          Array.from(orden.querySelectorAll('li')).map((li) => '<span>' + li.textContent + '</span>').join('') + '<span>¡Gracias!</span>';
        orden.appendChild(t);
        S.play('cuenta');
      }
      pintar();

      function mapaSvg() {
        return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="300" height="220" fill="#E9E4D6"/>' +
          '<path d="M0 168 C 60 150, 110 190, 170 172 S 260 140, 300 150 L300 182 C 250 170, 220 205, 168 200 S 60 182, 0 198Z" fill="#A9D3E6"/>' +
          '<rect x="190" y="22" width="78" height="56" rx="8" fill="#BFD9A8"/>' +
          '<g stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" fill="none"><path d="M0 52 H300"/><path d="M0 118 H300"/><path d="M62 0 V220"/><path d="M150 0 V220"/><path d="M238 0 V140"/></g>' +
          '<g stroke="#FFFFFF" stroke-width="4" fill="none" opacity=".8"><path d="M0 86 H150"/><path d="M106 0 V160"/><path d="M194 86 H300"/></g>' +
          '</svg>';
      }
    },

    /* ===== mtaheat: verano o invierno ===== */
    clima(raiz, api) {
      const S = api.sonido, M = api.mascota;
      const listo = meta(api, 2);
      const T = {
        en: { kicker: 'Heating & air conditioning', h1: 'Cool in summer.', h2: 'Warm in winter.', p: 'Installation, repair and maintenance.', call: 'Call', est: 'Request an estimate', verano: 'Summer', invierno: 'Winter', afuera: 'Outside', arrastra: 'Drag the dial', msg: 'Hi! I would like an estimate for my air conditioning.', hoja: 'Request an estimate', enviar: 'Send' },
        es: { kicker: 'Calefacción y aire acondicionado', h1: 'Fresco en verano.', h2: 'Cálido en invierno.', p: 'Instalación, reparación y mantenimiento.', call: 'Llamar', est: 'Pedir un estimado', verano: 'Verano', invierno: 'Invierno', afuera: 'Afuera', arrastra: 'Arrastra el dial', msg: '¡Hola! Quiero un estimado para mi aire acondicionado.', hoja: 'Pedir un estimado', enviar: 'Enviar' }
      };
      let lang = 'en', temp = 91, anim = null;
      const MIN = 30, MAX = 115;

      raiz.innerHTML =
        '<div class="mt" data-tema="verano">' +
        '<canvas class="mt-clima" data-clima aria-hidden="true"></canvas>' +
        '<div class="mt-barra"><span class="mt-logo">' + logoMt() + '<b>More Than Air<small>and Heating</small></b></span>' +
        '<div class="mt-idioma" role="group" aria-label="Idioma"><button type="button" data-lang="en" aria-pressed="true">EN</button><button type="button" data-lang="es" aria-pressed="false">ES</button></div></div>' +
        '<div class="mt-hero">' +
        '<div class="mt-texto"><p class="mt-kicker" data-t="kicker"></p><h4><span data-t="h1"></span><b data-t="h2"></b></h4><p data-t="p"></p>' +
        '<div class="mt-btns"><button type="button" class="mt-btn mt-btn--lleno" data-llamar><span data-t="call"></span></button><button type="button" class="mt-btn" data-estimado><span data-t="est"></span></button></div></div>' +
        '<div class="mt-termo">' +
        '<div class="mt-tabs" role="group"><button type="button" data-modo="verano" aria-pressed="true"><span data-t="verano"></span></button><button type="button" data-modo="invierno" aria-pressed="false"><span data-t="invierno"></span></button></div>' +
        '<div class="mt-dial" data-dial role="slider" tabindex="0" aria-valuemin="' + MIN + '" aria-valuemax="' + MAX + '" aria-label="Temperatura">' +
        '<svg viewBox="0 0 240 240">' + marcas() +
        '<path class="mt-arco-fondo" d="' + arco() + '" pathLength="100"/>' +
        '<path class="mt-arco" data-arco d="' + arco() + '" pathLength="100"/>' +
        '<circle class="mt-perilla" data-perilla r="11"/></svg>' +
        '<div class="mt-lectura"><small data-t="afuera"></small><b data-temp>91</b><span>°F</span></div></div>' +
        '<p class="mt-ayuda" data-t="arrastra"></p></div></div>' +
        '<div class="mt-hoja" data-hoja hidden><div class="mt-hoja__caja"><b data-t="hoja"></b><p class="mt-hoja__msg" data-msg></p><button type="button" class="mt-btn mt-btn--lleno" data-cerrar><span data-t="enviar"></span></button></div></div>' +
        '<p class="mt-aviso" data-aviso hidden></p>' +
        '</div>';

      const caja = $('.mt', raiz), dial = $('[data-dial]', raiz), svg = $('svg', dial);
      function textos() {
        $$('[data-t]', raiz).forEach((el) => { el.textContent = T[lang][el.dataset.t]; });
        $$('[data-lang]', raiz).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      }
      function pintar() {
        const t = (temp - MIN) / (MAX - MIN);
        $('[data-arco]', raiz).style.strokeDasharray = (t * 100) + ' 100';
        const a = (135 + t * 270) * Math.PI / 180;
        const k = $('[data-perilla]', raiz);
        k.setAttribute('cx', 120 + 92 * Math.cos(a)); k.setAttribute('cy', 120 + 92 * Math.sin(a));
        $('[data-temp]', raiz).textContent = Math.round(temp);
        dial.setAttribute('aria-valuenow', Math.round(temp));
        caja.style.setProperty('--t', t.toFixed(3));
        const tema = temp >= 68 ? 'verano' : 'invierno';
        if (caja.dataset.tema !== tema) { caja.dataset.tema = tema; S.play(tema === 'verano' ? 'estrella' : 'voltea', 3); }
        $$('[data-modo]', raiz).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === tema)));
      }
      function ir(destino) {
        cancelAnimationFrame(anim);
        const desde = temp, t0 = performance.now(), dur = calma.matches ? 1 : 700;
        (function paso(t) {
          const k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
          temp = desde + (destino - desde) * e; pintar();
          if (k < 1) anim = requestAnimationFrame(paso);
        })(t0);
      }
      // Arrastrar el dial
      let arrastrando = false;
      function desdePuntero(e) {
        const r = svg.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width * 240 - 120, y = (e.clientY - r.top) / r.height * 240 - 120;
        let rel = ((Math.atan2(y, x) * 180 / Math.PI) - 135 + 720) % 360;
        if (rel > 270) rel = rel > 315 ? 0 : 270;
        const nueva = MIN + rel / 270 * (MAX - MIN);
        if (Math.abs(Math.round(nueva) - Math.round(temp)) >= 1) S.play('tic');
        temp = nueva; pintar();
      }
      dial.addEventListener('pointerdown', (e) => { arrastrando = true; cancelAnimationFrame(anim); dial.setPointerCapture(e.pointerId); desdePuntero(e); listo('dial'); });
      dial.addEventListener('pointermove', (e) => { if (arrastrando) desdePuntero(e); });
      dial.addEventListener('pointerup', () => { arrastrando = false; });
      dial.addEventListener('pointercancel', () => { arrastrando = false; });
      dial.addEventListener('keydown', (e) => {
        const d = { ArrowUp: 2, ArrowRight: 2, ArrowDown: -2, ArrowLeft: -2 }[e.key];
        if (d) { e.preventDefault(); temp = clamp(temp + d, MIN, MAX); pintar(); listo('dial'); }
      });
      raiz.addEventListener('click', (e) => {
        const l = e.target.closest('[data-lang]');
        if (l && l.dataset.lang !== lang) { lang = l.dataset.lang; S.play('voltea'); textos(); listo('idioma'); caja.classList.remove('is-idioma'); void caja.offsetWidth; caja.classList.add('is-idioma'); return; }
        const m = e.target.closest('[data-modo]');
        if (m) { S.play('toque'); ir(m.dataset.modo === 'verano' ? 91 : 38); listo('dial'); return; }
        if (e.target.closest('[data-llamar]')) { S.play('toque'); avisar(lang === 'en' ? 'On a phone, this button calls the company directly.' : 'En el celular, este botón llama directo a la empresa.'); listo('llamar'); return; }
        if (e.target.closest('[data-estimado]')) {
          S.play('woosh');
          const h = $('[data-hoja]', raiz); h.hidden = false;
          escribir($('[data-msg]', raiz), T[lang].msg);
          M.decir('El mensaje ya viene escrito: el cliente solo lo envía.', 2600);
          listo('estimado');
          return;
        }
        if (e.target.closest('[data-cerrar]') || e.target.matches('[data-hoja]')) { S.play('bien'); $('[data-hoja]', raiz).hidden = true; }
      });
      let avisoT = 0;
      function avisar(txt) {
        const a = $('[data-aviso]', raiz);
        a.textContent = txt; a.hidden = false;
        clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 2600);
      }
      api.alSalir(() => clearTimeout(avisoT));
      function escribir(el, txt) {
        el.textContent = '';
        let i = 0;
        const paso = () => { if (i <= txt.length) { el.textContent = txt.slice(0, i); i += 2; api.despues(28, paso); } };
        paso();
      }

      // Nieve en invierno, calor que sube en verano
      const cv = $('[data-clima]', raiz), cx = cv.getContext('2d');
      let w = 0, h = 0, parts = [], vivo = true;
      const ro = new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); });
      ro.observe(cv);
      let prev = performance.now();
      (function bucle(t) {
        if (!vivo) return;
        const dt = Math.min(0.05, (t - prev) / 1000); prev = t;
        if (!w || !h) { requestAnimationFrame(bucle); return; }
        const frio = caja.dataset.tema === 'invierno';
        const intensidad = frio ? (68 - temp) / 38 : (temp - 68) / 47;
        const cuantos = calma.matches ? 0 : Math.round(10 + clamp(intensidad, 0, 1) * 50);
        while (parts.length < cuantos) parts.push({ x: Math.random() * w, y: frio ? -10 - Math.random() * h : h + Math.random() * 40, r: 1.5 + Math.random() * 3, v: 20 + Math.random() * 40, f: Math.random() * 6 });
        if (parts.length > cuantos) parts.length = cuantos;
        cx.clearRect(0, 0, w, h);
        for (const p of parts) {
          p.f += dt;
          if (frio) { p.y += p.v * dt; p.x += Math.sin(p.f) * 0.4; if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; } }
          else { p.y -= p.v * dt * 0.6; p.x += Math.sin(p.f * 1.4) * 0.3; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; } }
          cx.globalAlpha = frio ? 0.85 : 0.35;
          cx.fillStyle = frio ? '#FFFFFF' : '#FF8A3D';
          cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
        }
        requestAnimationFrame(bucle);
      })(prev);
      api.alSalir(() => { vivo = false; ro.disconnect(); cancelAnimationFrame(anim); });

      textos(); pintar();

      function arco() {
        const p = (g) => { const a = g * Math.PI / 180; return (120 + 92 * Math.cos(a)).toFixed(2) + ' ' + (120 + 92 * Math.sin(a)).toFixed(2); };
        return 'M' + p(135) + ' A92 92 0 1 1 ' + p(45);
      }
      function marcas() {
        let s = '<g class="mt-marcas">';
        for (let i = 0; i <= 36; i++) {
          const a = (135 + i * 7.5) * Math.PI / 180, l = i % 6 === 0 ? 12 : 6;
          s += '<line x1="' + (120 + 108 * Math.cos(a)).toFixed(1) + '" y1="' + (120 + 108 * Math.sin(a)).toFixed(1) + '" x2="' + (120 + (108 - l) * Math.cos(a)).toFixed(1) + '" y2="' + (120 + (108 - l) * Math.sin(a)).toFixed(1) + '"/>';
        }
        return s + '</g>';
      }
      function logoMt() {
        return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 22 A12 12 0 0 1 32 22Z" fill="#F26B21"/>' +
          '<g stroke="#2F7FD0" stroke-width="2.6" stroke-linecap="round"><path d="M20 24 V38"/><path d="M13 27 L27 35"/><path d="M27 27 L13 35"/></g>' +
          '<g stroke="#F26B21" stroke-width="2.4" stroke-linecap="round"><path d="M20 4 V8"/><path d="M8 9 L11 12"/><path d="M32 9 L29 12"/><path d="M3 18 H7"/><path d="M33 18 H37"/></g></svg>';
      }
    },

    /* ===== Astra Nova: sistema solar para girar y tocar ===== */
    planetas(raiz, api) {
      const S = api.sonido, M = api.mascota;
      const listo = meta(api, 2);
      const PL = [
        { n: 'Mercurio', R: 46, s: 4, c: '#B5ADA4', v: 4.15, ano: '88 días', d: 'El más cercano al Sol. Un año ahí dura menos de tres meses.' },
        { n: 'Venus', R: 66, s: 6.5, c: '#E6C48E', v: 1.62, ano: '225 días', d: 'El más caliente por su atmósfera tan densa. Gira al revés que casi todos los planetas.' },
        { n: 'Tierra', R: 88, s: 7, c: '#3F86E0', v: 1, ano: '365 días', d: 'Nuestro hogar. Más de dos tercios de su superficie es agua.', luna: true },
        { n: 'Marte', R: 110, s: 5.2, c: '#CF5B3C', v: 0.53, ano: '687 días', d: 'El planeta rojo. Tiene el volcán más alto que se conoce: el Monte Olimpo.' },
        { n: 'Júpiter', R: 150, s: 15, c: '#D9AC7A', v: 0.084, ano: '12 años', d: 'El más grande. Su Gran Mancha Roja es una tormenta más grande que la Tierra.', bandas: true },
        { n: 'Saturno', R: 192, s: 12, c: '#E4D09E', v: 0.034, ano: '29 años', d: 'Sus anillos son de hielo y roca. Es tan poco denso que flotaría en agua.', anillo: true },
        { n: 'Urano', R: 226, s: 8.5, c: '#9CDCE3', v: 0.012, ano: '84 años', d: 'Gira acostado: su eje está casi de lado.' },
        { n: 'Neptuno', R: 254, s: 8.2, c: '#4E73E6', v: 0.006, ano: '165 años', d: 'El más lejano. Tiene los vientos más rápidos del sistema solar.' }
      ];
      PL.forEach((p, i) => { p.a = i * 1.7 + 0.4; });

      raiz.innerHTML =
        '<div class="an">' +
        '<div class="an-vista"><canvas data-cv aria-label="Sistema solar: arrastra para girar y toca un planeta"></canvas>' +
        '<div class="an-vel" role="group" aria-label="Velocidad">' + [0.5, 1, 2, 5].map((v) => '<button type="button" data-vel="' + v + '" aria-pressed="' + (v === 1) + '">' + v + 'x</button>').join('') + '</div>' +
        '<p class="an-ayuda">Arrastra para girar · Toca un planeta</p></div>' +
        '<aside class="an-info" data-info aria-live="polite"><p class="an-info__vacio">Toca un planeta para conocerlo.</p></aside>' +
        '<ol class="an-lista" data-lista>' + PL.map((p, i) => '<li><button type="button" data-p="' + i + '"><i style="--c:' + p.c + '"></i>' + p.n + '</button></li>').join('') + '</ol>' +
        '</div>';

      const cv = $('[data-cv]', raiz), cx = cv.getContext('2d');
      let w = 0, h = 0, yaw = 0, tilt = 0.55, vel = 1, sel = -1, vivo = true;
      let estrellas = [];
      const ro = new ResizeObserver(() => {
        const d = Math.min(devicePixelRatio || 1, 2);
        w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0);
        estrellas = Array.from({ length: Math.round(w * h / 2200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, a: Math.random() * 0.6 + 0.2 }));
      });
      ro.observe(cv);

      function escala() { return Math.min((w / 2 - 24) / 262, (h / 2 - 24) / (262 * Math.max(Math.sin(tilt), 0.3))); }
      function posicion(p, k) {
        const ang = p.a + yaw, x = Math.cos(ang) * p.R, z = Math.sin(ang) * p.R;
        return { x: w / 2 + x * k, y: h / 2 + z * k * Math.sin(tilt), z, r: p.s * clamp(k * 1.7, 0.75, 1.9) * (1 + z / 262 * 0.12 * Math.cos(tilt)) };
      }

      // Arrastrar para girar; tocar para elegir
      let arr = null;
      cv.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => {
        if (!arr) return;
        yaw += (e.clientX - arr.x) * 0.007;
        tilt = clamp(tilt - (e.clientY - arr.y) * 0.004, 0.2, 1.35);
        arr.x = e.clientX; arr.y = e.clientY;
        if (Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) > 30) listo('girar');
      });
      cv.addEventListener('pointerup', (e) => {
        if (arr && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 10) {
          const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, k = escala();
          let mejor = -1, md = Infinity;
          PL.forEach((p, i) => { const q = posicion(p, k), d = Math.hypot(q.x - px, q.y - py) - q.r; if (d < 22 && d < md) { md = d; mejor = i; } });
          if (mejor >= 0) elegir(mejor);
        }
        arr = null;
      });
      raiz.addEventListener('click', (e) => {
        const v = e.target.closest('[data-vel]');
        if (v) { vel = +v.dataset.vel; S.play('toque'); $$('[data-vel]', raiz).forEach((b) => b.setAttribute('aria-pressed', String(b === v))); return; }
        const p = e.target.closest('[data-p]');
        if (p) elegir(+p.dataset.p);
      });
      const vistos = new Set();
      function elegir(i) {
        sel = i;
        const p = PL[i];
        vistos.add(i);
        S.play('estrella', i + 1);
        $('[data-info]', raiz).innerHTML = '<span class="an-info__bola" style="--c:' + p.c + '" aria-hidden="true"></span><h4>' + p.n + '</h4><p>' + p.d + '</p><dl><dt>Un año dura</dt><dd>' + p.ano + '</dd><dt>Distancia al Sol</dt><dd>' + (i + 1) + '.º planeta</dd></dl>';
        $$('[data-p]', raiz).forEach((b) => b.classList.toggle('is-sel', +b.dataset.p === i));
        listo('planeta-' + Math.min(vistos.size, 2));
        if (vistos.size === 1) M.decir('En Astra Nova cada planeta tiene su textura y su información.', 2800);
      }

      let prev = performance.now();
      (function bucle(t) {
        if (!vivo) return;
        const dt = Math.min(0.05, (t - prev) / 1000); prev = t;
        const base = calma.matches ? 0.08 : 0.45;
        PL.forEach((p) => { p.a += dt * base * vel * Math.pow(p.v, 0.55); });
        if (!arr && !calma.matches) yaw += dt * 0.02;
        dibujar(t / 1000);
        requestAnimationFrame(bucle);
      })(prev);
      api.alSalir(() => { vivo = false; ro.disconnect(); });

      function dibujar(seg) {
        if (w < 40 || h < 40) return;
        cx.clearRect(0, 0, w, h);
        for (const e of estrellas) { cx.globalAlpha = e.a * (0.75 + Math.sin(seg * 2 + e.x) * 0.25); cx.fillStyle = '#FFFFFF'; cx.fillRect(e.x, e.y, e.r, e.r); }
        cx.globalAlpha = 1;
        const k = escala(), sy = Math.sin(tilt);
        // órbitas
        cx.lineWidth = 1;
        PL.forEach((p, i) => {
          cx.strokeStyle = i === sel ? 'rgba(25,227,195,.55)' : 'rgba(255,255,255,.12)';
          cx.beginPath(); cx.ellipse(w / 2, h / 2, p.R * k, p.R * k * sy, 0, 0, Math.PI * 2); cx.stroke();
        });
        const lista = PL.map((p, i) => ({ p, i, q: posicion(p, k) }));
        lista.push({ sol: true, q: { z: 0 } });
        lista.sort((a, b) => a.q.z - b.q.z);
        for (const o of lista) o.sol ? sol(k) : planeta(o.p, o.q, o.i === sel, seg);
      }
      function sol(k) {
        const r = 22 * clamp(k * 1.6, 0.8, 1.8), x = w / 2, y = h / 2;
        const g = cx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
        g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,140,40,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 2.6, 0, 7); cx.fill();
        const s = cx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        s.addColorStop(0, '#FFF3C4'); s.addColorStop(0.6, '#FFB347'); s.addColorStop(1, '#F07A1E');
        cx.fillStyle = s; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
      }
      function planeta(p, q, elegido, seg) {
        const lx = w / 2 - q.x, ly = h / 2 - q.y, ll = Math.hypot(lx, ly) || 1;
        const ox = lx / ll * q.r * 0.45, oy = ly / ll * q.r * 0.45;
        if (p.anillo) anillo(q, true);
        const g = cx.createRadialGradient(q.x + ox, q.y + oy, q.r * 0.1, q.x, q.y, q.r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.18, p.c); g.addColorStop(1, '#0A0912');
        cx.fillStyle = g; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill();
        if (p.bandas) {
          cx.save(); cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.clip();
          cx.globalAlpha = 0.25; cx.fillStyle = '#7A4A2A';
          [-0.45, -0.1, 0.3].forEach((b) => cx.fillRect(q.x - q.r, q.y + b * q.r, q.r * 2, q.r * 0.16));
          cx.restore(); cx.globalAlpha = 1;
        }
        if (p.anillo) anillo(q, false);
        if (p.luna) { const a = seg * 1.8; cx.fillStyle = '#CFCBC4'; cx.beginPath(); cx.arc(q.x + Math.cos(a) * q.r * 2.1, q.y + Math.sin(a) * q.r * 2.1 * Math.sin(tilt), Math.max(1.6, q.r * 0.28), 0, 7); cx.fill(); }
        if (elegido) {
          cx.strokeStyle = '#19E3C3'; cx.lineWidth = 2;
          cx.beginPath(); cx.arc(q.x, q.y, q.r + 7 + Math.sin(seg * 4) * 2, 0, 7); cx.stroke();
          cx.font = '600 13px "Space Grotesk", sans-serif'; cx.fillStyle = '#E8FFFA'; cx.textAlign = 'center';
          cx.fillText(p.n, q.x, q.y - q.r - 14);
        }
      }
      function anillo(q, atras) {
        cx.strokeStyle = 'rgba(228,208,158,.7)'; cx.lineWidth = Math.max(2, q.r * 0.28);
        cx.beginPath();
        cx.ellipse(q.x, q.y, q.r * 2, q.r * 2 * Math.max(Math.sin(tilt), 0.12) * 0.9, -0.25, atras ? Math.PI : 0, atras ? Math.PI * 2 : Math.PI);
        cx.stroke();
      }
    }
  };
})();
