# Misión Agujero Negro — black hole code

Juego para tablet de la celebración de talentos. Cuatro misiones cortas (unos 3 minutos por persona)
para descubrir cómo se crea una página web, con la mascota de black hole code acompañando todo el tiempo.

Sitio estático (HTML, CSS y JavaScript). No hay que instalar ni compilar nada.

## Las misiones

1. **Lluvia de estrellas**: tocar estrellas antes de que se apaguen, evitando los bugs. Las rachas valen más.
2. **Memoria de proyectos**: parejas con pantallas reales de los trabajos.
3. **Arma la página**: arrastrar las piezas (menú, portada, servicios…) a su lugar y "publicarla".
4. **Quiz del talento**: cinco preguntas sobre los trabajos y sobre cómo se hace una web.

Cada misión da de 1 a 3 estrellas (12 en total). Al final: rango, insignias y salón de la fama.

La mascota se puede tocar, arrastrar y lanzar; rebota en las orillas, se duerme si nadie juega y
tiene un secreto: en el mapa, lánzala al agujero negro.

## El día del evento

1. Abre el sitio en la tablet (Chrome o Safari) y usa **Agregar a la pantalla de inicio**: así abre a pantalla completa, como app.
2. Pon la tablet con el volumen arriba: los sonidos se generan en el momento, no hay archivos de audio.
3. Si usas el navegador normal, toca el ícono de pantalla completa (arriba a la derecha del inicio).

Funciona solo:

- Si alguien deja el juego a medias, a los 60 segundos pregunta "¿Sigues ahí?" y a los 10 más vuelve al inicio.
- La pantalla final vuelve sola al inicio a los 40 segundos para el siguiente jugador.
- Pide a la tablet que no apague la pantalla mientras está abierto.

**Panel de quien atiende:** en el inicio, mantén presionado el logo de arriba a la izquierda 3 segundos.
Ahí ves cuántas partidas hay y puedes borrar el salón de la fama.

El salón de la fama se guarda solo en esa tablet (no se envía a ningún lado).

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
| Preguntas del quiz, datos de los trabajos, nombres al azar, insignias, rangos y frases de la mascota | `js/datos.js` |
| Duración y dificultad de cada misión | `js/niveles.js` |
| Tiempos de espera del modo kiosco | `js/juego.js`, al inicio (`INACTIVO_JUEGO`, `AVISO`, `INACTIVO_FINAL`) |
| Cuándo se duerme la mascota | `js/mascota.js` → `DORMIR_MS` |
| Colores | Variables al inicio de `css/juego.css` |

Después de cambiar CSS o JS, sube el número `?v=` en `index.html` para que la tablet no use la versión vieja.
