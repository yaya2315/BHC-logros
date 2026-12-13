/* Agujero negro dibujado en un canvas: horizonte, anillo de fotones y disco de acreción.
   EV.agujero(canvas, opciones) devuelve un control:
     colocar({x, y, R})  centro y radio del horizonte (en px del canvas)
     set({vel, crece})   velocidad del disco y cuánto crece el horizonte (1 = normal)
     pulso()             un empujón breve (cuando algo cae dentro)
     play() / pause()
   El disco se ve inclinado: las partículas de arriba pasan detrás del horizonte y las de abajo por delante.
   Sin resplandores: trazos planos con colores de la marca. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  const COL = ['#F3F0FA', '#FF8559', '#FF6B35', '#FF6B35', '#C2410C'];

  EV.agujero = function (cv, op) {
    op = Object.assign({ particulas: 420, inclina: 0.26, giro: -0.17, fondo: null }, op);
    const cx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    let X = 0, Y = 0, R = 40;
    let vel = 1, velMeta = 1, crece = 1, creceMeta = 1, empuje = 0;
    let corre = false, previo = 0, t = 0;
    let parts = [];

    function nueva(cualquiera) {
      const u = Math.random();
      return {
        r: cualquiera ? 1.45 + Math.pow(u, 1.7) * 2.9 : 3.9 + Math.random() * 0.45,
        a: Math.random() * Math.PI * 2,
        col: Math.floor(Math.random() * COL.length),
        g: 0.8 + Math.random() * 1.6
      };
    }
    parts = Array.from({ length: op.particulas }, () => nueva(true));

    function medir() {
      // tamaño de diseño (sin transformaciones de las animaciones de pantalla)
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!corre) dibujar(0);
    }
    const ro = new ResizeObserver(medir);
    ro.observe(cv);

    // Coordenadas del disco inclinado y girado
    const cosG = Math.cos(op.giro), sinG = Math.sin(op.giro);
    function aPantalla(r, a, rr) {
      const px = Math.cos(a) * r * rr, py = Math.sin(a) * r * rr * op.inclina;
      return [X + px * cosG - py * sinG, Y + px * sinG + py * cosG];
    }

    function trazo(p, rr, dt) {
      const om = 1.25 * Math.pow(p.r, -1.5) * vel;
      const cola = Math.min(0.9, om * 0.22 + 0.06);
      const [x0, y0] = aPantalla(p.r, p.a, rr);
      const [x1, y1] = aPantalla(p.r, p.a - cola, rr);
      // el lado que viene hacia nosotros brilla más (efecto Doppler)
      const luz = 0.62 + 0.38 * Math.cos(p.a + 0.6);
      const cerca = Math.max(0, 1 - (p.r - 1.45) / 2.95);
      cx.globalAlpha = Math.max(0.1, Math.min(1, luz * (0.3 + cerca * 0.9)));
      cx.strokeStyle = COL[p.col];
      cx.lineWidth = p.g * (0.6 + cerca * 0.9);
      cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke();
    }
    // Imagen curvada del disco: la luz de atrás se ve como un aro por encima (y uno fino por debajo)
    function lente(p, Rh, arriba) {
      if (p.r > 2.6) return;
      const om = 1.25 * Math.pow(p.r, -1.5) * vel;
      const cola = Math.min(0.8, om * 0.2 + 0.05);
      const rad = Rh * (arriba ? 1.1 + (p.r - 1.45) * 0.32 : 1.06 + (p.r - 1.45) * 0.12);
      const a0 = arriba ? -Math.abs(Math.sin(p.a)) : Math.abs(Math.sin(p.a));
      const f0 = Math.atan2(a0, Math.cos(p.a)), f1 = f0 + (arriba ? cola : -cola) * Math.sign(Math.cos(p.a) || 1) * 0.6;
      const cerca = 1 - (p.r - 1.45) / 1.15;
      cx.globalAlpha = (arriba ? 0.75 : 0.35) * (0.35 + cerca * 0.65) * (0.55 + 0.45 * Math.cos(p.a + 0.6));
      cx.strokeStyle = COL[p.col];
      cx.lineWidth = p.g * (arriba ? 0.9 : 0.6);
      const px = (f) => X + Math.cos(f) * rad * cosG - Math.sin(f) * rad * 0.96 * sinG;
      const py = (f) => Y + Math.cos(f) * rad * sinG + Math.sin(f) * rad * 0.96 * cosG;
      cx.beginPath(); cx.moveTo(px(f0), py(f0)); cx.lineTo(px(f1), py(f1)); cx.stroke();
    }

    function dibujar(dt) {
      vel += (velMeta - vel) * Math.min(1, dt * 2.5);
      crece += (creceMeta - crece) * Math.min(1, dt * 3.2);
      empuje = Math.max(0, empuje - dt * 1.6);
      const rr = R * (1 + empuje * 0.12);
      const Rh = R * crece * (1 + empuje * 0.08);
      cx.clearRect(0, 0, w, h);
      cx.lineCap = 'round';

      // mover partículas: giran más rápido cerca del horizonte y caen despacio en espiral
      for (const p of parts) {
        p.a += 1.25 * Math.pow(p.r, -1.5) * vel * dt * 2.2;
        p.r -= dt * 0.05 * vel * (1 + empuje * 6);
        if (p.r < 1.3) Object.assign(p, nueva(false));
      }

      // 1. mitad de atrás del disco
      for (const p of parts) if (Math.sin(p.a) < 0) trazo(p, rr, dt);

      // 2. luz del disco trasero curvada alrededor del horizonte (lente gravitacional)
      for (const p of parts) if (Math.sin(p.a) < 0) lente(p, Rh, true);
      for (const p of parts) if (Math.sin(p.a) >= 0) lente(p, Rh, false);

      // 3. horizonte de sucesos y anillo de fotones
      cx.globalAlpha = 1;
      cx.fillStyle = '#030206';
      cx.beginPath(); cx.arc(X, Y, Rh, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = '#F3F0FA';
      cx.globalAlpha = 0.38;
      cx.lineWidth = 1.2;
      cx.beginPath(); cx.arc(X, Y, Rh * 1.035, 0, Math.PI * 2); cx.stroke();

      // 4. mitad de adelante del disco
      for (const p of parts) if (Math.sin(p.a) >= 0) trazo(p, rr, dt);

      // el horizonte crece por encima de todo al entrar
      if (crece > 1.6) {
        cx.globalAlpha = Math.min(1, (crece - 1.6) / 2);
        cx.fillStyle = '#030206';
        cx.beginPath(); cx.arc(X, Y, Rh, 0, Math.PI * 2); cx.fill();
      }
      cx.globalAlpha = 1;
    }

    function bucle(ahora) {
      if (!corre) return;
      const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora;
      t += dt;
      dibujar(calma.matches ? 0 : dt);
      requestAnimationFrame(bucle);
    }

    medir();
    return {
      colocar(o) { X = o.x; Y = o.y; R = o.R; if (!corre) dibujar(0); },
      set(o) { if (o.vel != null) velMeta = o.vel; if (o.crece != null) creceMeta = o.crece; if (o.ya) { vel = velMeta; crece = creceMeta; } },
      pulso() { empuje = 1; },
      play() { if (corre) return; corre = true; previo = performance.now(); requestAnimationFrame(bucle); },
      pause() { corre = false; },
      get tam() { return { w, h }; },
      get corriendo() { return corre; }
    };
  };
})();
