# 2026-12-07 — Landing con video-scroll (rama feat/012-landing-videoscroll)

**Método:** ODD (*Organic Driven Development*), por decisión del usuario: no hubo spec previa; se construyó en pasos chicos verificados en el navegador.

## Qué se hizo
- El video de Gemini (`assets/images/video/gemini_generated_video_4dabb989.mp4`: 20 s, 1280×720, 24 fps) se exportó a 240 cuadros WebP a 12 fps.
  - `public/hero/d/`: 1280 px de ancho, 9.8 MB.
  - `public/hero/m/`: 720 px de ancho, 5.2 MB.
- La landing web es un **solo video-scroll** en canvas. El scroll avanza el video y la información aparece encima, en este orden: intro, experiencias, lugares, velo, cómo funciona y cierre. Después siguen una cuadrícula simétrica 2×2 de tarjetas y el footer.
- **El corte feo del video** (10.8–11.7 s, la plataforma se deforma) queda tapado con un velo blanco más el titular "Una pregunta. Un lugar.".
- **Inercia del scroll:** el video persigue la posición del scroll con amortiguación exponencial (`smoothToward`, tau de 110 ms). No se instalaron dependencias.
- **Bug de scroll:** el HTML de Expo web pone `body{overflow:hidden}`, por eso la rueda y el touchpad no movían la página. Se corrigió en `styles.web.ts`.
- **Sistema visual nuevo**, extraído en vivo de pda.archi y wschupfer.com (WSM): blanco puro, negro, Inter Tight (alternativa libre a Sequel y Untitled Sans), palabras repartidas a lo ancho, pill oscuro y collage asimétrico. Sin crema, sin serif, sin degradados.
- El contenido sale del catálogo demo (`landingContent.ts`), no está duplicado.

- **v2 del cierre** (nuevas referencias del usuario: Templatehouse, Wedding Invitation y Susie & Jay). Al usuario no le gustó el collage asimétrico. Se agregaron:
  - Capítulos abajo del video, al estilo **Susie & Jay** (Inicio · Experiencias · Lugares · Cómo funciona · Reservar), con el activo marcado según el momento del video y clic que lleva a cada uno.
  - Una cuadrícula simétrica 2×2 de tarjetas redondeadas sobre `#EEEEEE`, con título centrado, al estilo **Templatehouse**.
  - Wedding Invitation se descartó porque también es asimétrica.

- **v3:**
  - **Intro centrada** al estilo de la portada de Susie & Jay: kicker, título, línea de servicios y botón «Explorar» en recuadro. Reemplaza las palabras repartidas a lo ancho, que no le gustaron al usuario.
  - **Mapa interactivo de la península** (`PeninsulaMap.web.tsx`, sección `#mapa`), basado en el globo de Susie & Jay:
    - Contorno en malla de Yucatán, Campeche y Quintana Roo tomado de Natural Earth 1:10m (dominio público), simplificado con un script y guardado en `yucatanShape.ts`.
    - Puntos en las zonas del catálogo con etiquetas en recuadro y líneas guía.
    - Al hacer clic se despliega un panel con los lugares de la zona: tipo, descripción, capacidad y eventos.
    - Se inclina un poco al mover el cursor.
    - En móvil las etiquetas se convierten en chips.
  - Las coordenadas de las localidades en `yucatanMap.ts` son aproximadas (centro de cada localidad).

- **v4:**
  - Se quitó la cuadrícula de tarjetas (y el enlace «Nosotros»): después del video solo quedan el mapa y el footer.
  - El mapa ahora es animado:
    - Al entrar en pantalla, el contorno y las líneas se dibujan solos.
    - Los puntos laten en todo momento.
    - Un recorrido automático ilumina una zona cada 2.6 s y se pausa con el cursor encima.
    - Las capas se mueven a distinta profundidad con el mouse.
    - Al elegir una zona, las demás se atenúan y sale una onda desde el punto.
  - El clic despliega una **galería de fotos** de los lugares de la zona (fotos del catálogo demo, de Wikimedia Commons) y la página se desliza sola hasta ella.

## Archivos
- `src/app/_layout.tsx`, `index.tsx` (portada nativa simple), `index.web.tsx`.
- `src/features/landing/`: `heroTimeline.ts` con su test, `landingContent.ts` con su test, `HeroScroll.web.tsx`, `SiteMenu.web.tsx`, `Sections.web.tsx`, `styles.web.ts`.
- `src/theme/tokens.ts`.

## Verificación
- Jest 66/66, typecheck limpio, lint limpio (queda 1 advertencia que ya existía en `guard.ts`), trazabilidad 38/38.
- Playwright: la rueda mueve la página y el video, la inercia avanza de forma gradual, el velo llega a 0.9 en el corte, los enlaces del menú llevan a su momento del video, el header cambia a negro sobre el blanco, y en móvil (390 px) se ven bien el layout y el menú fullscreen.

## Decisiones
- Las secciones aparte se descartaron: el usuario pidió que toda la información viva dentro del video.
- El botón "Reservar" lleva al cierre. El configurador y las reservas todavía no tienen UI, por eso aparece "Reservas en línea · muy pronto".
- Las fuentes se cargan de Google Fonts, que es una petición a un tercero.

## Pendiente
- Las fotos de la galería son las del catálogo demo (Wikimedia: turistas, mucho verde) y chocan con el estilo. Hay que cambiarlas por fotos propias de cada lugar.
- El usuario tiene que revisar el diseño. No hay commit todavía.
- Decidir si el mp4 fuente (10 MB) entra al repo o se guarda fuera.
- Precios "Desde $3,000 MXN" y zonas (incluida Tulum, que es Quintana Roo) vienen del catálogo **demo**: confirmar antes de publicar.
- Con la carpeta en OneDrive, Metro no detecta los cambios: hay que reiniciar `npx expo start --web --clear`.
- Actualizar CLAUDE.md: las referencias visuales y la estructura cambiaron.
- Bloqueo de scroll del menú móvil: el `!important` del CSS anula `body.style.overflow`. Es menor.
