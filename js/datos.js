/* Todo el contenido del juego en un solo lugar: trabajos, preguntas, nombres, insignias y rangos.
   Para cambiar textos o agregar preguntas, edita este archivo. */
(function () {
  'use strict';
  const EV = window.EV = window.EV || {};
  const img = (n) => 'assets/proyectos/' + n + '.webp';

  EV.datos = {
    trabajos: [
      {
        id: 'hornilla',
        nombre: 'La Hornilla de Zaid',
        tipo: 'Comida mexicana a domicilio, Sonsonate',
        texto: 'Empezó como la vitrina de un restaurante y también ayuda a atenderlo: el cliente pide, el equipo lo recibe y la cocina lo prepara.',
        url: 'yaya2315.github.io/la-hornilla-de-zaid',
        pantallas: [
          { src: img('hornilla-desktop'), alt: 'Portada de La Hornilla de Zaid: tacos y salsas con botón para pedir en línea', nombre: 'Portada' },
          { src: img('hornilla-detalle1'), alt: 'Sección de opiniones de clientes y canal de WhatsApp', nombre: 'Opiniones' },
          { src: img('hornilla-detalle2'), alt: 'Canal de WhatsApp y pie de página', nombre: 'Canal y pie' }
        ],
        movil: img('hornilla-movil'),
        hechos: ['Carrito de pedido con mapa y envío por WhatsApp', 'Panel para cambiar platillos y promociones', 'Pantalla de cocina en tiempo real', 'Tickets por Bluetooth y tarjeta de sellos'],
        tecnologia: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Leaflet']
      },
      {
        id: 'mtaheat',
        nombre: 'More Than Air and Heating',
        tipo: 'Aire acondicionado y calefacción, Arizona',
        texto: 'Un sitio de servicios en dos idiomas que reemplazó al anterior en Wix, pensado para que el cliente llame o pida un estimado sin buscar.',
        url: 'mtaheat.com',
        pantallas: [
          { src: img('mtaheat-desktop'), alt: 'Portada de More Than Air and Heating con termómetro interactivo', nombre: 'Portada' },
          { src: img('mtaheat-detalle1'), alt: 'Sección de credenciales de la empresa', nombre: 'Credenciales' },
          { src: img('mtaheat-detalle2'), alt: 'Pie de página con datos de contacto', nombre: 'Contacto' }
        ],
        movil: img('mtaheat-movil'),
        hechos: ['Termómetro interactivo: calor y frío', 'Todo el sitio en inglés y en español', 'Botón de llamada y estimado con mensaje listo', 'Panel instalable para subir fotos y reseñas'],
        tecnologia: ['HTML', 'CSS', 'JavaScript', 'Firebase', 'OpenStreetMap']
      },
      {
        id: 'astranova',
        nombre: 'Astra Nova',
        tipo: 'Experiencia interactiva sobre el universo',
        texto: 'Un sitio para explorar: se gira, se toca y se juega mientras se aprende.',
        url: 'yaya2315.github.io/AstraNova',
        pantallas: [
          { src: img('astranova-desktop'), alt: 'Portada de Astra Nova con el título Explora sin límites', nombre: 'Portada' },
          { src: img('astranova-detalle1'), alt: 'Modo historia de Astra Nova', nombre: 'Historia' },
          { src: img('astranova-detalle2'), alt: 'Sistema solar interactivo de Astra Nova', nombre: 'Sistema solar' }
        ],
        movil: img('astranova-movil'),
        hechos: ['Sistema solar en 3D que se puede girar', 'Modo historia en cinco capítulos', 'Seis minijuegos con tres dificultades', 'Fondo de aurora generado en vivo'],
        tecnologia: ['Next.js', 'React', 'TypeScript', 'Three.js', 'Framer Motion']
      }
    ],

    // Cartas de memoria: 6 parejas con pantallas reales
    memoria: [
      { id: 'hornilla-d', src: img('hornilla-desktop'), dato: 'La Hornilla de Zaid: el pedido se arma en un carrito y se envía por WhatsApp.' },
      { id: 'mtaheat-d', src: img('mtaheat-desktop'), dato: 'More Than Air and Heating: un termómetro cambia la portada entre calor y frío.' },
      { id: 'astranova-d', src: img('astranova-desktop'), dato: 'Astra Nova: un sistema solar en 3D que se gira con el dedo.' },
      { id: 'hornilla-m', src: img('hornilla-movil'), dato: 'Cada página se diseña primero para el celular.' },
      { id: 'mtaheat-m', src: img('mtaheat-movil'), dato: 'mtaheat.com funciona en inglés y en español.' },
      { id: 'astranova-m', src: img('astranova-movil'), dato: 'Astra Nova tiene seis minijuegos de misiones espaciales.' }
    ],

    // Piezas para armar una página, de arriba hacia abajo
    piezas: [
      { id: 'menu', nombre: 'Menú', desc: 'Para moverse por la página' },
      { id: 'portada', nombre: 'Portada', desc: 'Lo primero que se ve' },
      { id: 'servicios', nombre: 'Servicios', desc: 'Lo que ofrece el negocio' },
      { id: 'galeria', nombre: 'Galería', desc: 'Fotos del trabajo' },
      { id: 'contacto', nombre: 'Botón de contacto', desc: 'Para que te escriban' },
      { id: 'pie', nombre: 'Pie de página', desc: 'Datos al final' }
    ],

    // Preguntas del quiz: la primera respuesta es la correcta (se mezclan al jugar)
    preguntas: [
      { p: '¿Qué página tiene un termómetro que cambia entre calor y frío?', r: ['More Than Air and Heating', 'Astra Nova', 'La Hornilla de Zaid', 'Ninguna'], img: img('mtaheat-desktop'), dato: 'Es la portada de mtaheat.com: mitad sol, mitad copo de nieve.' },
      { p: '¿Qué proyecto tiene un sistema solar en 3D?', r: ['Astra Nova', 'La Hornilla de Zaid', 'More Than Air and Heating', 'Todos'], img: img('astranova-detalle2'), dato: 'Se hizo con Three.js y cada planeta lleva su propia textura.' },
      { p: 'En La Hornilla de Zaid, ¿por dónde se envía el pedido?', r: ['WhatsApp', 'Carta', 'Fax', 'Paloma mensajera'], img: img('hornilla-desktop'), dato: 'El cliente arma su carrito, marca su ubicación y lo manda por WhatsApp.' },
      { p: '¿En cuántos idiomas está el sitio de More Than Air and Heating?', r: ['Dos', 'Uno', 'Tres', 'Cinco'], img: img('mtaheat-detalle1'), dato: 'Un botón cambia todo el sitio entre inglés y español.' },
      { p: '¿Cuántos capítulos tiene el modo historia de Astra Nova?', r: ['Cinco', 'Dos', 'Diez', 'Uno'], img: img('astranova-detalle1'), dato: 'Del origen al destino del universo, cada capítulo con un reto.' },
      { p: '¿Qué lenguaje le da estructura a una página web?', r: ['HTML', 'Excel', 'PowerPoint', 'Paint'], dato: 'HTML ordena el contenido; CSS le da estilo y JavaScript la hace interactiva.' },
      { p: '¿Qué hace que una página se mueva y responda cuando la tocas?', r: ['JavaScript', 'Una impresora', 'El mouse solamente', 'Un archivo PDF'], dato: 'Este mismo juego está hecho con JavaScript, sin descargar nada.' },
      { p: '¿Qué se diseña primero en una página moderna?', r: ['La vista en celular', 'El fax', 'La versión impresa', 'Nada, se improvisa'], dato: 'La mayoría de las personas entra desde el celular, así que se piensa primero ahí.' },
      { p: 'En La Hornilla de Zaid, ¿cómo se imprimen los tickets?', r: ['Impresora térmica por Bluetooth', 'A mano', 'No hay tickets', 'Por correo'], img: img('hornilla-detalle1'), dato: 'La cocina recibe y el ticket sale solo, sin cables.' }
    ],

    nombres: {
      a: ['Cometa', 'Estrella', 'Nebulosa', 'Púlsar', 'Meteoro', 'Cohete', 'Quásar', 'Satélite', 'Galaxia', 'Órbita', 'Eclipse', 'Astro', 'Supernova', 'Luna'],
      b: ['veloz', 'brillante', 'valiente', 'genial', 'imparable', 'audaz', 'gigante', 'feliz', 'increíble', 'estelar', 'sin límites', 'de fuego', 'del código']
    },

    insignias: {
      racha: { nombre: 'Racha estelar', desc: 'Atrapaste 8 estrellas seguidas', icono: '✦' },
      cometa: { nombre: 'Caza cometas', desc: 'Atrapaste un cometa dorado', icono: '☄' },
      memoria: { nombre: 'Memoria de elefante', desc: 'Memoria en 9 intentos o menos', icono: '◉' },
      arquitecto: { nombre: 'Arquitecto web', desc: 'Armaste la página sin errores', icono: '▦' },
      sabio: { nombre: 'Sabelotodo', desc: 'Todas las preguntas bien', icono: '✓' },
      rapido: { nombre: 'Rayo', desc: 'Respondiste en menos de 3 segundos', icono: 'ϟ' },
      lanzador: { nombre: 'Lanzador', desc: 'Lanzaste a la mascota', icono: '➶' },
      despertador: { nombre: 'Despertador', desc: 'Despertaste a la mascota', icono: '☼' },
      cosquillas: { nombre: 'Cosquillas', desc: 'Tocaste a la mascota 10 veces', icono: '♥' },
      horizonte: { nombre: 'Horizonte de eventos', desc: 'Lanzaste a la mascota al agujero negro', icono: '●' },
      perfecto: { nombre: 'Misión perfecta', desc: 'Las 12 estrellas', icono: '★' }
    },

    rangos: [
      { min: 12, nombre: 'Leyenda del agujero negro' },
      { min: 9, nombre: 'Comandante web' },
      { min: 6, nombre: 'Piloto del código' },
      { min: 0, nombre: 'Cadete espacial' }
    ],

    frases: {
      toque: ['¡Hola!', '¡Eso hace cosquillas!', 'Soy un agujero negro, pero no muerdo.', 'Arrástrame y lánzame.', '¿Jugamos?', 'Mi punto naranja te está viendo.', 'Hecho con código, desde cero.'],
      inicio: ['¡Toca el botón y juguemos!', 'Cuatro misiones, doce estrellas.', '¿Te atreves?', 'Puedes lanzarme, ¡prueba!'],
      bien: ['¡Bien!', '¡Eso!', '¡Genial!', '¡Así se hace!', '¡Crack!'],
      mal: ['¡Uy!', 'Casi...', '¡Ese era un bug!', 'No pasa nada.']
    }
  };
})();
