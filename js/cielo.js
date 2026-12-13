/* Fondo de estrellas que se mueve despacio. EV.cielo.velocidad(n) acelera el viaje (despegue). */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const cv = document.querySelector('[data-cielo]');
  if (!cv) return;
  const cx = cv.getContext('2d');
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, dpr = 1, estrellas = [], fugaz = null;
  let vel = 1, velMeta = 1, ultimo = performance.now();

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((w * h) / 5200);
    estrellas = Array.from({ length: n }, () => nueva(true));
  }
  function nueva(cualquiera) {
    const z = Math.random();
    return {
      x: cualquiera ? Math.random() * w : w + 4,
      y: Math.random() * h,
      z,
      r: 0.4 + z * 1.3,
      fase: Math.random() * Math.PI * 2,
      naranja: Math.random() < 0.035
    };
  }

  function dibujar(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    vel += (velMeta - vel) * Math.min(1, dt * 3);
    cx.clearRect(0, 0, w, h);
    const mover = calma.matches ? 0 : 1;
    for (const s of estrellas) {
      s.x -= (4 + s.z * 16) * vel * dt * mover;
      if (s.x < -10) Object.assign(s, nueva(false));
      const brillo = 0.35 + s.z * 0.55 + Math.sin(ahora / 900 + s.fase) * 0.15 * mover;
      cx.globalAlpha = Math.max(0.1, Math.min(1, brillo));
      cx.fillStyle = s.naranja ? '#FF8559' : '#F3F0FA';
      if (vel > 3) {
        // estela de velocidad durante el despegue
        cx.fillRect(s.x, s.y - s.r / 2, Math.min(220, s.z * vel * 9), s.r);
      } else {
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, Math.PI * 2); cx.fill();
      }
    }
    // estrella fugaz de vez en cuando
    if (!calma.matches) {
      if (!fugaz && Math.random() < dt * 0.08) {
        fugaz = { x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, vida: 0 };
      }
      if (fugaz) {
        fugaz.vida += dt;
        const p = fugaz.vida / 0.9;
        const x = fugaz.x - p * 360, y = fugaz.y + p * 160;
        const grad = cx.createLinearGradient(x, y, x + 90, y - 40);
        grad.addColorStop(0, 'rgba(243,240,250,0.85)');
        grad.addColorStop(1, 'rgba(243,240,250,0)');
        cx.globalAlpha = 1 - p;
        cx.strokeStyle = grad; cx.lineWidth = 1.6;
        cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 90, y - 40); cx.stroke();
        if (p >= 1) fugaz = null;
      }
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(dibujar);
  }

  window.addEventListener('resize', medir);
  medir();
  requestAnimationFrame(dibujar);

  EV.cielo = {
    velocidad(v) { velMeta = v; }
  };
})();
