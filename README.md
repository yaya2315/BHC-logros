# Proyectos — black hole code

Recorrido de la celebración de talentos, pensado para una tablet pero adaptable: también se ve bien
en celular (vertical u horizontal), laptop y pantallas grandes. En pantallas chicas cada vista se
desplaza y los botones para avanzar quedan fijos abajo. Muestra los proyectos del estudio
(La Hornilla de Zaid, More Than Air and Heating y Astra Nova) para que cada persona los explore tocando,
con la mascota de black hole code como guía.

Sitio estático (HTML, CSS y JavaScript). No hay que instalar ni compilar nada.

## Cómo se recorre

Primero aparece un agujero negro con la mascota dando vueltas. Al tocarlo, la mascota cae dentro,
el agujero cubre la pantalla y del otro lado salen las tres tarjetas de los proyectos. En el inicio
queda un agujero negro chico: al abrir un proyecto, su tarjeta cae en él; si lo tocas, se repite la
presentación.

En el inicio están los tres proyectos. Cada uno tiene cuatro partes:

1. **Mírala**: la página en computadora y en celular, con sus pantallas reales.
2. **Descúbrela**: puntos naranjas sobre la pantalla que explican qué hace cada parte.
3. **Pruébala**: una recreación para tocar de su función principal.
   - La Hornilla: arma un pedido, marca la ubicación en el mapa y míralo llegar a WhatsApp y a la pantalla de cocina, hasta imprimir el ticket.
   - mtaheat: mueve el termómetro de verano a invierno, cambia el idioma y pide un estimado con el mensaje ya escrito.
   - Astra Nova: gira el sistema solar, cambia la velocidad y toca los planetas.
4. **Cómo se hizo**: lo que hace el proyecto y con qué herramientas, explicadas en palabras sencillas.

### El sitio original, en una ventana

Cada proyecto se puede abrir de verdad en una ventana flotante en medio de la pantalla, sin salir del
recorrido: botón **Sitio real** en cada tarjeta, **Entrar al sitio** arriba de cada proyecto, y
también en Mírala, Pruébala y Cómo se hizo. La ventana tiene vista de computadora o de celular,
recargar y cerrar (o tocar fuera). Necesita internet; sin conexión muestra un aviso para intentar
otra vez. En modo kiosco los sitios no pueden abrir pestañas nuevas, para que nadie salga del recorrido.

Al completar las cuatro partes se gana el sello del proyecto. Con los tres sellos aparece el cierre.

La mascota se puede tocar, arrastrar y lanzar; se duerme si nadie toca el inicio.
Si la tocan muchas veces seguidas se va molestando; al toque 25 se enoja, lo dice, se va volando,
se asoma por un borde de la pantalla y a los pocos segundos vuelve (si la tocan asomada, vuelve antes).

## El día del evento

1. Abre el sitio en la tablet (Chrome o Safari) y usa **Agregar a la pantalla de inicio**: así abre a pantalla completa, como app.
2. Pon la tablet con el volumen arriba: los sonidos se generan en el momento, no hay archivos de audio.
3. Si usas el navegador normal, toca el ícono de pantalla completa (arriba a la derecha del inicio).

El modo kiosco (volver solo al inicio) se activa únicamente a pantalla completa, cuando está
instalada como app o si abres la dirección con `?kiosco` al final
(https://yaya2315.github.io/BHC-logros/?kiosco). En la tablet, al tocar un proyecto se pone en
pantalla completa sola. Quien la abra en su celular o computadora puede leer con calma.

En modo kiosco:

- Si alguien deja un proyecto a medias, a los 75 segundos pregunta "¿Sigues ahí?" y a los 10 más vuelve a la presentación.
- Con un sitio original abierto espera 2 minutos y medio (los toques dentro del sitio no se pueden contar).
- La pantalla final vuelve sola a la presentación a los 40 segundos.
- Si el inicio queda 2 minutos sin tocar, se borran los sellos de la persona anterior y vuelve la presentación.
- Pide a la tablet que no apague la pantalla mientras está abierto.

## Códigos QR

Cada proyecto muestra su dirección para abrirla en el celular. Si pones imágenes de código QR en
`assets/qr/` con estos nombres, aparecen junto a la dirección: `hornilla.svg`, `mtaheat.svg`,
`astranova.svg` y `bhc.svg` (el del cierre). Si no están, solo se ve la dirección.

## Verlo en tu computadora

```powershell
python -m http.server 8792
```

Abre http://localhost:8792

## Publicar en GitHub Pages

En GitHub: **Settings → Pages → Deploy from a branch → main / (root)**.
Queda en https://yaya2315.github.io/BHC-logros/

## Cambiar cosas

| Qué | Dónde |
|-----|-------|
| Textos de los proyectos, puntos para descubrir, herramientas y frases de la mascota | `js/datos.js` |
| Las demos de "Pruébala" | `js/demos.js` |
| Tiempos del modo kiosco | `js/recorrido.js`, al inicio (`INACTIVO`, `AVISO`, `INACTIVO_FINAL`, `OLVIDAR`, `INACTIVO_SITIO`) |
| Dibujo del agujero negro (disco, colores, inclinación) | `js/agujero.js` |
| Textos de la presentación | `index.html`, sección `data-portal` |
| Cuándo se duerme la mascota | `js/mascota.js` → `DORMIR_MS` |
| Cuántos toques para que se enoje | `js/recorrido.js` → `ENOJO` |
| Colores | Variables al inicio de `css/recorrido.css` |

Los puntos de "Descúbrela" se ubican con `x` y `y` en porcentaje sobre la captura.

Cada pantalla de un proyecto tiene dos capturas en `js/datos.js`: `src` (computadora) y `movil`
(celular, 390 × 844 a 1.5x). En Mírala las miniaturas cambian según el dispositivo elegido.

Después de cambiar CSS o JS, sube el número `?v=` en `index.html` para que la tablet no use la versión vieja.
