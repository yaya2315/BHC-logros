/* Todo el contenido del recorrido: los proyectos, sus pantallas con puntos para descubrir,
   lo que hace cada uno y con qué se hizo. Para cambiar un texto, edita este archivo.
   Los puntos (x, y) están en porcentaje sobre la imagen. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const img = (n) => 'assets/proyectos/' + n + '.webp';

  EV.datos = {
    proyectos: [
      {
        id: 'hornilla',
        nombre: 'La Hornilla de Zaid',
        tipo: 'Comida mexicana a domicilio · Sonsonate',
        resumen: 'Empezó como la vitrina de un restaurante y también ayuda a atenderlo: el cliente pide, el equipo lo recibe y la cocina lo prepara.',
        claves: ['Pedidos por WhatsApp con mapa', 'Panel para el dueño', 'Pantalla de cocina en tiempo real'],
        url: 'yaya2315.github.io/la-hornilla-de-zaid',
        qr: 'assets/qr/hornilla.svg',
        movil: img('hornilla-movil'),
        pantallas: [
          {
            src: img('hornilla-desktop'), movil: img('hornilla-movil'), nombre: 'Portada', alt: 'Portada de La Hornilla de Zaid: tacos y salsas con botón para pedir en línea',
            puntos: [
              { x: 64, y: 43.5, t: 'Solo delivery', d: 'Lo más importante se dice de entrada: el servicio es a domicilio en Sonsonate.' },
              { x: 62, y: 52.3, t: 'Pedir en línea', d: 'Lleva al pedido: se arma un carrito, se marca la ubicación en un mapa y se envía por WhatsApp.' },
              { x: 62, y: 60.1, t: 'Menú mexicano', d: 'Platillos, categorías, bebidas y extras que el dueño cambia desde su panel, sin tocar el código.' },
              { x: 95, y: 5, t: 'Menú de navegación', d: 'Inicio, menú, pedido y ubicación, a un toque desde cualquier parte.' },
              { x: 50, y: 89, t: 'Opiniones y canal', d: 'Más abajo están las reseñas de clientes y el canal de WhatsApp con promociones.' }
            ]
          },
          {
            src: img('hornilla-detalle1'), movil: img('hornilla-movil2'), nombre: 'Opiniones', alt: 'Sección de opiniones de clientes y canal de WhatsApp',
            puntos: [
              { x: 74, y: 13, t: 'Opiniones reales', d: 'Se publican todas las reseñas, buenas o malas, y el dueño las responde desde su panel.' },
              { x: 31, y: 59.7, t: 'Dejar mi reseña', d: 'El cliente deja su opinión desde la misma página.' },
              { x: 50, y: 91, t: 'Canal de WhatsApp', d: 'Las promociones de la semana llegan directo al WhatsApp de quien sigue el canal.' }
            ]
          },
          { src: img('hornilla-detalle2'), movil: img('hornilla-movil3'), nombre: 'Canal y pie', alt: 'Canal de WhatsApp y pie de página', puntos: [] }
        ],
        hechos: [
          { t: 'Lo que ve el cliente', d: 'Inicio, menú, pedido y ubicación. El pedido se arma en un carrito, se marca la ubicación en un mapa y se envía por WhatsApp.' },
          { t: 'Un panel para manejarlo', d: 'Platillos, categorías, bebidas, extras, promociones y respuestas a reseñas se cambian sin tocar el código.' },
          { t: 'Del salón a la cocina', d: 'Pedidos para comer ahí, para llevar o a domicilio; la pantalla de cocina se actualiza en tiempo real.' },
          { t: 'Tickets y fidelidad', d: 'Tickets en impresora térmica por Bluetooth, historial por fechas y tarjeta de sellos para clientes.' }
        ],
        tecnologia: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Leaflet', 'GitHub Pages'],
        demo: 'pedido',
        demoNombre: 'Haz un pedido',
        demoTexto: 'Así pide un cliente: elige, marca su ubicación y envía. Mira cómo llega a WhatsApp y a la cocina.'
      },
      {
        id: 'mtaheat',
        nombre: 'More Than Air and Heating',
        tipo: 'Aire acondicionado y calefacción · Arizona',
        resumen: 'Un sitio de servicios en dos idiomas que reemplazó al anterior en Wix, pensado para que el cliente llame o pida un estimado sin buscar.',
        claves: ['Termómetro interactivo', 'Inglés y español', 'Panel instalable en el celular'],
        url: 'mtaheat.com',
        qr: 'assets/qr/mtaheat.svg',
        movil: img('mtaheat-movil'),
        pantallas: [
          {
            src: img('mtaheat-desktop'), movil: img('mtaheat-movil'), nombre: 'Portada', alt: 'Portada de More Than Air and Heating con termómetro interactivo',
            puntos: [
              { x: 66.5, y: 47, t: 'Termómetro interactivo', d: 'Cambia entre verano e invierno, la misma idea del logo: mitad sol, mitad copo de nieve. Pruébalo en "Pruébala".' },
              { x: 60, y: 8.8, t: 'Inglés y español', d: 'Un botón cambia el idioma de todo el sitio.' },
              { x: 9, y: 69.4, t: 'Llamar con un toque', d: 'Desde el celular, el cliente llama sin copiar el número.' },
              { x: 56, y: 69.4, t: 'Pedir un estimado', d: 'Abre la solicitud con el mensaje ya escrito.' },
              { x: 91.7, y: 55.6, t: 'Desde 1994', d: 'La trayectoria de la empresa se ve desde la portada.' }
            ]
          },
          {
            src: img('mtaheat-detalle1'), movil: img('mtaheat-movil2'), nombre: 'Credenciales', alt: 'Sección de credenciales de la empresa',
            puntos: [
              { x: 26.5, y: 50, t: 'A quién contratas', d: 'Una sección para que el cliente confíe: años de experiencia y respaldo.' },
              { x: 55, y: 37, t: 'Licencia', d: 'El número de licencia y un enlace a todas las credenciales.' },
              { x: 66, y: 62, t: 'Hablamos español', d: 'Atención en los dos idiomas, dicho con claridad.' },
              { x: 28, y: 88, t: 'Zona de servicio', d: 'Las ciudades donde trabajan; el sitio también tiene un mapa de la zona.' }
            ]
          },
          { src: img('mtaheat-detalle2'), movil: img('mtaheat-movil3'), nombre: 'Contacto', alt: 'Pie de página con datos de contacto', puntos: [] }
        ],
        hechos: [
          { t: 'Verano e invierno en la portada', d: 'Un termómetro interactivo cambia entre calor y frío, la misma idea del logo nuevo.' },
          { t: 'En inglés y en español', d: 'Un botón cambia el idioma de todo el sitio. Las secciones se deslizan de lado, como páginas.' },
          { t: 'Pensado para que llamen', d: 'Botón de llamada, WhatsApp, estimado con el mensaje ya escrito y mapa de la zona de servicio.' },
          { t: 'El cliente lo actualiza', d: 'Un panel instalable en el celular para aprobar reseñas, subir fotos y videos y cambiar imágenes.' }
        ],
        tecnologia: ['HTML', 'CSS', 'JavaScript', 'Firebase', 'OpenStreetMap', 'Dominio propio'],
        demo: 'clima',
        demoNombre: 'Verano o invierno',
        demoTexto: 'Mueve el termómetro y cambia el idioma: la portada se adapta al clima.'
      },
      {
        id: 'astranova',
        nombre: 'Astra Nova',
        tipo: 'Experiencia interactiva sobre el universo',
        resumen: 'Un sitio para explorar: se gira, se toca y se juega mientras se aprende.',
        claves: ['Sistema solar en 3D', 'Modo historia en 5 capítulos', 'Seis minijuegos'],
        url: 'yaya2315.github.io/AstraNova',
        qr: 'assets/qr/astranova.svg',
        movil: img('astranova-movil'),
        pantallas: [
          {
            src: img('astranova-desktop'), movil: img('astranova-movil'), nombre: 'Portada', alt: 'Portada de Astra Nova con el título Explora sin límites',
            puntos: [
              { x: 30, y: 35, t: 'Portada que atrapa', d: 'Título grande sobre un fondo de aurora que se genera en vivo.' },
              { x: 3.6, y: 44, t: 'Navegación lateral', d: 'Inicio, sistema, historia, constelaciones, galería y misiones.' },
              { x: 26, y: 66.7, t: 'Explorar universo', d: 'Lleva al sistema solar en 3D.' },
              { x: 50, y: 81, t: 'Datos en tarjetas', d: 'Cifras del universo para leer de un vistazo.' }
            ]
          },
          {
            src: img('astranova-detalle2'), movil: img('astranova-movil2'), nombre: 'Sistema solar', alt: 'Sistema solar interactivo de Astra Nova',
            puntos: [
              { x: 51, y: 83, t: 'Sistema solar en 3D', d: 'Se arrastra para girar y cada planeta revela sus secretos. Pruébalo en "Pruébala".' },
              { x: 14, y: 49, t: 'Modo inmersivo', d: 'Pantalla completa para explorar sin distracciones.' },
              { x: 90, y: 50, t: 'Velocidad', d: 'Controla qué tan rápido giran los planetas.' }
            ]
          },
          {
            src: img('astranova-detalle1'), movil: img('astranova-movil3'), nombre: 'Historia', alt: 'Modo historia de Astra Nova',
            puntos: [
              { x: 24, y: 57, t: 'Capítulos', d: 'Cinco capítulos, desde el origen hasta el destino del universo.' },
              { x: 17, y: 82, t: 'Un reto en cada capítulo', d: 'Ordenar, responder, verdadero o falso o conectar.' }
            ]
          }
        ],
        hechos: [
          { t: 'Un sistema solar en 3D', d: 'Los planetas llevan texturas propias y la escena se gira y explora desde el navegador.' },
          { t: 'Modo historia', d: 'Cinco capítulos, del origen al destino del universo, cada uno con un reto.' },
          { t: 'Misiones que se juegan', d: 'Seis minijuegos inspirados en misiones espaciales, con tres niveles y un modo accesible.' },
          { t: 'Viajar por capas', d: 'La navegación avanza con un efecto de acercamiento sobre un fondo de aurora generado en vivo.' }
        ],
        tecnologia: ['Next.js', 'React', 'TypeScript', 'Three.js', 'Framer Motion', 'Tailwind CSS'],
        demo: 'planetas',
        demoNombre: 'Explora el sistema solar',
        demoTexto: 'Arrastra para girar, cambia la velocidad y toca los planetas para conocerlos.'
      }
    ],

    // Qué hace cada herramienta, en palabras sencillas
    herramientas: {
      'React': 'Arma la página con piezas que se reutilizan.',
      'TypeScript': 'JavaScript con reglas que evitan errores.',
      'Tailwind CSS': 'Da estilo rápido y ordenado.',
      'Firebase': 'Guarda los datos y los actualiza al instante.',
      'Leaflet': 'Muestra mapas que se tocan y se mueven.',
      'GitHub Pages': 'Publica la página en internet.',
      'HTML': 'La estructura: títulos, textos y botones.',
      'CSS': 'El diseño: colores, tamaños y animaciones.',
      'JavaScript': 'Hace que la página responda al tocarla.',
      'OpenStreetMap': 'Mapas libres de todo el mundo.',
      'Dominio propio': 'Una dirección .com con el nombre del negocio.',
      'Next.js': 'Base para sitios rápidos hechos con React.',
      'Three.js': 'Gráficos en 3D dentro del navegador.',
      'Framer Motion': 'Animaciones suaves y naturales.'
    },

    capitulos: [
      { id: 'mira', nombre: 'Mírala', pista: 'Así se ve en computadora. Toca "Celular" para verla en el teléfono.' },
      { id: 'descubre', nombre: 'Descúbrela', pista: 'Toca los puntos naranjas para descubrir qué hace cada parte.' },
      { id: 'prueba', nombre: 'Pruébala', pista: '' },
      { id: 'hizo', nombre: 'Cómo se hizo', pista: 'Toca cada herramienta para saber para qué sirve.' }
    ],

    frases: {
      // Al tocar la mascota. Cuantos más toques seguidos, más se molesta; a los 25 se enoja y se va un rato.
      toque: [
        '¡Hola! Soy la mascota de black hole code.', 'Soy un agujero negro, pero no muerdo.', 'Arrástrame y lánzame. ¡Prueba!',
        'Mi punto naranja te está viendo.', 'Todo esto se hizo desde cero.', 'Vengo del agujero negro del inicio.',
        'Si me dejas quieta un rato, me duermo.', 'Cada proyecto esconde puntos en "Descúbrela".', '¿Ya probaste las demos de "Pruébala"?',
        'Junta los tres sellos para terminar el recorrido.', 'Toca "Sitio real" para abrir la página original.', '¡Jiji, cosquillas!',
        'Aquí sigo, por si me necesitas.', 'Me hicieron con código, igual que estas páginas.'
      ],
      molesta: [
        'Oye, ya fueron varios toques...', 'Me haces cosquillas, ¡ya!', 'Me estoy mareando un poquito.',
        'Los proyectos también se tocan, ¿eh?', '¿No prefieres tocar un proyecto?', 'Cuidado, que me gasto.'
      ],
      aviso: ['Llevas {n} toques. Voy a contar hasta 25...', '{n}... sigo contando.', 'Uy, {n}. Ya casi me enojo.', 'En serio: a los 25 me voy.', '{n}. Respira... respira...'],
      enojo: ['¡YA BASTA! Me voy un rato a mi agujero negro.', '¡Suficiente! Necesito espacio... mucho espacio.', '¡Uf! Me voy a otra galaxia. No me sigas.'],
      asoma: ['...¿ya te calmaste?', 'Solo vine a ver si sigues ahí.', 'Psst... no estoy enojada. Bueno, un poquito.'],
      vuelve: ['Está bien, ya volví. Pero con cariño, ¿sí?', 'Te perdono. Sigamos explorando.', 'Ya se me pasó. ¿Seguimos?'],
      encontrada: ['¡Me encontraste! Está bien, ya vuelvo.', '¡Ay, me viste! Ya regreso.'],
      inicio: ['Toca un proyecto para explorarlo.', 'Tres páginas reales, hechas desde cero.', 'Cada proyecto tiene cosas para probar.'],
      descubierto: ['¡Bien visto!', '¡Encontraste otro!', '¡Eso!', 'Buen ojo.'],
      sello: ['¡Proyecto explorado! Ganaste su sello.', '¡Sello conseguido!']
    }
  };
})();
