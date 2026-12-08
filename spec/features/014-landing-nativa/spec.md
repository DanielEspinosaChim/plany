# Spec — Landing nativa (app móvil)

## Qué hace

Al abrir la app en el celular (APK) se ve una landing con el mismo lenguaje visual
de la web —blanco/negro, Inter Tight, foto a sangre del video, titular grande, pill
oscuro— en lugar de la portada simple de botones. Está construida solo con
componentes de React Native (sin GSAP, DOM ni CSS web): portada con foto y titular,
eventos con precio «desde», lugares destacados desde Firestore, «Cómo funciona» y
botones a la app (Arma tu plan, Lugares, Entrar o Mi cuenta, Contacto).

La web no cambia: `/` en navegador sigue sirviendo `index.web.tsx` (video-scroll).

Motivo: la materia es de desarrollo móvil; el APK debe verse como producto completo.

## Nivel de riesgo

Mediano: frontend de varios archivos y lógica de presentación nueva. Solo **lee**
`venues` activos con la consulta pública que ya existe (`listVenues`); no toca auth,
reglas, reservas ni datos personales.

## Módulos que toca

- [ ] Backend (sin cambios en reglas ni colecciones)
- [x] Frontend (`src/app/index.tsx`, `src/features/home/`, `heroImages`)
- [ ] Datos / ML / LLM

## Depende de

- 003-catalogo (`listVenues`, tipos), 012-landing (`landingContent`: textos y precios
  «desde» derivados del catálogo, `HOW_IT_WORKS`), 013-app-funcional (`useAuth`,
  `Button`, `Text`, `heroSource`, `remoteImage`, tokens).

## Supuestos

- Supuesto: «destacados» = hasta 3 lugares activos, primero los `featured`, luego por nombre (mismo orden que ya devuelve `listVenues`).
- Supuesto: el precio «desde» de cada evento sale de `landingExperiences()` (catálogo demo), igual que la web; no se escribe ningún precio a mano.
- Supuesto: foto de portada = cuadro `120` del video, empaquetado (se ve sin red).
- Supuesto: sin animación de scroll; como mucho un fade de entrada con `Animated` y duraciones de `tokens.ts`.

## Fuera de alcance

- Video-scroll y mapa de la península en nativo.
- Login con Google en nativo y firma propia del APK (feature 015).
- Fotos reales de Plany en Firebase Storage (pendiente de contenido).
- Cambios a la landing web.

## Criterios de aceptación

1. **Portada.** Al abrir la app en nativo se ve la foto de portada, el logo «plany», un titular grande y el botón «Arma tu plan».
   Ejemplo: render de `/` → hay texto «plany», un `header` con el titular y al tocar «Arma tu plan» se navega a `/plan`.
2. **Botón de cuenta según sesión.** Sin sesión el botón dice «Entrar» y lleva a `/login`; con sesión dice «Mi cuenta» y lleva a `/cuenta/reservas`; si el rol es admin aparece además «Admin» → `/admin`.
   Ejemplo: `homeCtas({ signedIn: false, role: null })` → incluye `{ label: 'Entrar', href: '/login' }` y no incluye «Admin»; `homeCtas({ signedIn: true, role: 'admin' })` → incluye «Mi cuenta» y «Admin».
3. **Eventos.** La sección de eventos muestra cada experiencia activa con nombre, descripción y «desde $X MXN» tomado de `landingExperiences()`; al tocar una se abre `/plan?evento=<tipo>`.
   Ejemplo: con el catálogo demo aparecen «Pedida de mano», «Despedida de soltera» y «Cumpleaños»; tocar «Pedida de mano» → `router.push({ pathname: '/plan', params: { evento: 'pedida' } })`.
4. **Lugares destacados.** Se muestran como máximo 3 lugares activos, primero los `featured`; cada tarjeta muestra nombre, tipo y zona, y su foto solo si es `https` (vía `remoteImage`). Tocar una abre `/plan` con ese lugar.
   Ejemplo: `featuredVenues([a(featured), b, c, d])` → `[a, b, c]`; tarjeta de `cenote-homun` → `/plan?lugar=cenote-homun&evento=<primer evento del lugar>`.
5. **Fallas de red sin romper la portada.** Si la carga de lugares falla, la sección muestra «No pudimos cargar los lugares» con un botón «Ver todos los lugares» (→ `/lugares`) y el resto de la landing sigue visible; si no hay lugares, la sección no se muestra.
   Ejemplo: `useAsync` en estado `error` → aparece ese texto y siguen visibles «Arma tu plan» y «Cómo funciona».
6. **Cómo funciona.** Se listan los 4 pasos de `HOW_IT_WORKS`, numerados 01–04.
   Ejemplo: render → aparecen «01» con «Arma tu plan» … «04» con «Agenda una llamada».
7. **La web no cambia.** `src/app/index.web.tsx` sigue existiendo y es la ruta `/` en web; la landing nativa vive solo en `src/app/index.tsx`.
   Ejemplo: `npx expo export -p web` compila y la captura de `/` en web sigue mostrando la landing de video-scroll.
