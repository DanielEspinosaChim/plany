# 2026-12-07 — Cierre de 012 y arranque de UI funcional (013–015)

## Qué se hizo
- 012 verificada en su rama: Jest 66/66, typecheck limpio, lint 0 errores (1 warning previo en `guard.ts`), trazabilidad 38/38. No se corrieron tests de reglas (012 no toca `firestore.rules`).
- Merge local `--no-ff` de `feat/012-landing-videoscroll` a `main`, con OK del usuario. Jest 66/66 en `main`.
- Se creó la rama `feat/013-cuentas-ui` y se actualizó el roadmap con 012–015.

## Decisiones (usuario)
- Se mantiene el diseño de la landing (blanco/negro, Inter Tight). Las pantallas recuperan la funcionalidad del frontend borrado (commit `61e8ec0`) y se reestilizan.
- Contacto por WhatsApp y correo (wa.me / mailto), sin colección nueva. Faltan el número y el correo reales.
- El trabajo se divide en 3 features: 013 cuentas, 014 plan + carrito + reservas + llamada + contacto, 015 panel admin.
- Aclaración: no hay endpoints HTTP. Las pantallas consumen los servicios cliente (`auth/service`, `catalog/repo`, `booking/service`) protegidos por `firestore.rules`.

## Implementación de 013 (misma sesión)
- A pedido del usuario («intégralo todo»), las 3 features se juntaron en **una sola: `013-app-funcional`**. La rama se renombró a `feat/013-app-funcional`.
- Pantallas nuevas, con el sistema visual de la landing (blanco/negro, Inter Tight, pill oscuro, tarjetas #EEEEEE):
  - `/login`, `/registro`, `/recuperar`.
  - `/plan`, `/lugares`, `/contacto`.
  - `/cuenta/{perfil,carrito,reservas,llamada}` (protegidas).
  - `/admin` (solo rol admin).
- Componentes base en `src/components/ui/`. En `tokens.ts` se agregó `ui`, una escala numérica para RN.
- Landing:
  - «Reservas en línea · muy pronto» pasó a «Arma tu plan».
  - El header muestra «Entrar» o «Mi cuenta», y «Reservar» lleva a `/plan`.
  - El footer tiene enlaces a la app.
  - Se navega con `router.push`, sin recargar la página.
- Admin: todas las acciones muestran el error si fallan (antes fallaban sin avisar), y el formulario no se cierra si no se guardó.
- Contacto: `EXPO_PUBLIC_CONTACT_WHATSAPP` y `EXPO_PUBLIC_CONTACT_EMAIL` (en `.env.example`). Sin esas variables, la página ofrece agendar una llamada.
- Verificado:
  - Jest 84/84, typecheck limpio, lint sin problemas y trazabilidad 47/47.
  - `npx expo export -p web` compila las 13 rutas nuevas.
- **No verificado en navegador:** el puerto 8081 estaba ocupado por un servidor del usuario y el navegador de Playwright estaba en uso por otra sesión.

## Pendiente
- **`origin` sí existe** (PR #1 y #2), así que CLAUDE.md debe pasar a modo PR. `main` local va adelante de `origin/main`. `feat/012` no se borró, para poder abrir PR con `/pr`.
- El usuario debe elegir los módulos extra de agencia de *wedding planner*.
- El mp4 fuente sigue sin rastrear en git (`assets/images/video/`).

## Auditoría de seguridad de 013 (auditor-seguridad)
**Resultado:** aprobada con observaciones, sin bloqueantes (P0). `firestore.rules` protege todo lo que hace la UI: rol, precio, carrito, reservas, llamadas y CRUD de admin.

**Corregido en esta sesión:**
- La UI solo muestra mensajes de errores ya traducidos (`src/lib/userMessage.ts`, con test).
- `next` se sanea también en los enlaces entre login y registro.
- Las fotos de `/lugares` solo se muestran si la URL es https.

**Queda pendiente:**
- P1 `npm audit`: `cross-spawn` (crítica) y `websocket-driver` (alta), las dos transitivas. Probar `npm audit fix` sin `--force`.
- P1: aviso de privacidad (LFPDPPP) en el registro. El admin ve nombre, teléfono y correo de los clientes. El texto lo debe validar un abogado.
- P2: las reglas permiten que el admin reactive una reserva cancelada y eso abre la puerta a una doble reserva. La UI no ofrece esa opción, pero hay que cerrarla en las reglas.
- P2: App Check antes de producción.
- P2: tope del subtotal y validación de los extras en reglas (requiere Cloud Function).
- P2: el aviso de correo verificado al reservar o agendar es genérico.

## Bug: botones de la landing → pantalla en blanco (corregido)
- **Síntoma:** al entrar por URL directa las pantallas funcionaban, pero al dar clic desde la landing salía la pantalla en blanco.
- **Causa raíz:** `router.push` deja la landing montada debajo en el stack de Expo Router. Su CSS global del video-scroll (`#root{display:block!important}`, `html/body` con `height:auto`) rompe el layout de la pantalla nueva.
- **Arreglo:** entre la landing y la app se navega con carga completa de página: `AppLink.web.tsx` es un `<a href>` normal y `goHome()` usa `window.location` en web. La sesión de Firebase persiste en el navegador.
- **Verificado con Playwright (headless, puerto 8082):** Reservar → `/plan`, logo → `/`, Entrar → `/login` y footer Contacto → `/contacto`, todas con contenido visible.

## Bug: «el menú no abre su página» (corregido)
- **Causa raíz:** la plantilla HTML por defecto de Expo declara `lang="en"`. Chrome traducía la página (el menú decía «Administrador» en lugar de «Admin»). Google Translate reescribe los nodos de texto y rompe React, y por eso los enlaces dejaban de responder.
- **Arreglo:** `public/index.html` con `lang="es-MX"`, `translate="no"` y `<meta name="google" content="notranslate">`. Lo cubre un test (C013-9).
- Se agregó «Salir» en el header cuando hay sesión, para cambiar de cuenta.
- **Verificado con Playwright, con sesión iniciada y clic de mouse en coordenadas:** las 8 opciones del menú abren su página.
- **Cuentas de prueba creadas en `plany-yucatan`** desde el registro de la app: `cliente.demo@example.com` y `admin.demo@example.com`. Las contraseñas se dieron solo en el chat; no están en el repo.
  - Dar el rol admin a `admin.demo` quedó **bloqueado por permisos**: debe hacerlo el usuario.
  - El catálogo de ejemplo se carga desde `/admin` con una cuenta admin.
  - Las cuentas `@example.com` no pueden verificar el correo, así que las reglas no les dejan reservar ni agendar llamadas.
- El MCP de Firebase falla en las consultas con «read_time cannot be in the future».

## Rediseño visual de la app para unificarla con la landing (2026-12-07)
- **Menú de la landing:** más grande. Los enlaces miden 1rem y están dentro de una cápsula translúcida con blur sobre el video; «Reservar» va en un pill blanco. Cuando el header se pone sobre blanco, la cápsula cambia a #EEEEEE con el pill negro. En móvil se mantiene visible «Reservar».
- **Pantallas de la app:**
  - Cada sección tiene una banda a sangre con un cuadro del video (`heroImages.ts`), tinte oscuro, header blanco con la misma cápsula, página activa en pill blanco y título display que escala con el ancho.
  - Tarjetas y opciones en blanco con línea fina; la opción elegida va en negro. El resumen de precio del plan es una tarjeta negra.
  - El botón tiene una variante `light`.
- **Login, registro y recuperar:** foto a pantalla completa con el formulario en un panel blanco redondeado.
- **Tokens nuevos:** `glass`, `glassLine`, `heroTint`, `whiteMuted` y `type.nav`.
- **Nativo:** no hay carpeta `public`, así que la banda se muestra negra, sin foto.

## Catálogo de ejemplo cargado en Firebase `plany-yucatan` (2026-12-07, a petición del usuario)
- Se escribió con el MCP de Firebase desde `demo-data.ts`, sin cambios a los datos: 3 experiencias, 7 lugares «demo» y 6 extras.
  - Paquetes: Esencial $3,000, Romántico $6,500 y Premium $12,000.
  - Recargos por lugar: de $800 a $3,000.
  - Extras: de $800 a $2,500.
- **Son precios supuestos e ilustrativos, no tarifas reales.** Se editan desde `/admin`.
- **Verificado con Playwright:**
  - `/lugares` muestra los 7 lugares.
  - Plan de prueba: Pedida · Romántico · Cenote Valladolid · Trío. Da $10,500 de total y $3,150 de anticipo (6,500 + 1,500 + 2,500 = 10,500; 30 % = 3,150).
  - Se agregó al carrito con `cliente.demo`. Ese plan quedó en su carrito.
- Las fotos son de Wikimedia (créditos en `docs/creditos-fotos.md`) y hay que cambiarlas por fotos propias antes de publicar.

## Calendario para elegir fecha (2026-12-07)
- `Calendar.tsx` y `calendarGrid.ts` son propios, sin dependencias nuevas. La semana empieza en lunes, la página va mes por mes, el día elegido sale en negro y los días no disponibles salen atenuados y sin acción.
  - **Plan:** bloquea por `dateError` (de 3 a 365 días de anticipación).
  - **Llamada:** bloquea por `callDateError` (de 1 a 60 días, sin domingos). Al cambiar de día se limpia el horario.
- Tests C013-5: la cuadrícula del mes y el componente (elegir un día, día bloqueado, cambiar de mes). Jest 91/91.
- **Pendiente opcional:** atenuar también los días que ya están reservados en el lugar elegido. Hoy eso solo se avisa al agregar al carrito.

## «Mis reservas» en vivo (C013-10)

- Reporte: el admin aceptó y «nada se mueve de status». Revisión en Firestore: el cambio del admin sí se guardó (reserva Cenote Homún 10-dic → `realizada`); lo que veía el cliente era un artículo del **carrito** (aún no reserva, botón Reservar deshabilitado por falta de teléfono, C013-7).
- Bug real encontrado: `Mis reservas` cargaba una sola vez y el stack de Expo Router en web deja la pantalla montada, así que no reflejaba cambios del admin sin recargar.
- Arreglo: `watchMyBookings` (onSnapshot) en `booking/service.ts`; `cuenta/reservas.tsx` se suscribe y se desuscribe al desmontar. Spec: criterio 10. Test `reservas-screen.test.tsx`.
- Sin cambios a `firestore.rules` (la escucha usa la misma regla de lectura por `uid`).
- Pendiente opcional: aplicar lo mismo a carrito y llamadas del cliente.

## Acceso: logo en la esquina y entrar a la app tras login

- `AuthShell`: el logo «plany» queda fijo arriba a la izquierda (mismo margen que el header de la app); el panel se centra solo.
- Login/registro sin `next` válido van a `/plan` (antes `/` = landing). Spec C013-3 actualizada; el test que esperaba `/` se cambió a `/plan` por cambio de spec, y se agregó el caso sin `next`.
- Verificado con captura headless de `/login`.

## APK de prueba local (adelanto de 009)

- `app.json`: `android.package = mx.plany.app` (permanente si se publica en Play Store). `expo prebuild` cambió los scripts `android`/`ios` de `package.json` a `expo run:*`.
- Compilado **en local, sin cuenta de Expo**: `expo prebuild -p android` + `gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a`, con `JAVA_HOME` = JBR de Android Studio.
- Problema Windows: rutas > 260 caracteres desde la carpeta de OneDrive (CMake/ninja). `subst` no sirve (las herramientas resuelven la ruta real). Solución: copia en `C:\pl\plany` + ninja 1.12.1 de VS Build Tools vía `-DCMAKE_MAKE_PROGRAM` en `android/app/build.gradle` de la copia (el ninja 1.10.2 del SDK no soporta rutas largas).
- Resultado: `C:\pl\Plany.apk` (~31 MB, arm64). Firmado con la llave de depuración: sirve para probar, **no** para Play Store.
- Pendiente (009 formal): llave de firma propia, Google login en nativo (SHA en Firebase), fotos hero en nativo, eas.json si se usa la nube, script reproducible del build en Windows.

## 2026-12-08 · Fotos en el APK (C013-11)

- Causa: fondos hero solo existían en web (`public/`); fotos de lugares (Wikimedia) daban 403 al User-Agent de Android (okhttp). Verificado con curl: okhttp → 403, `Plany/1.0 (mx.plany.app)` → 200.
- Arreglo: `heroSource()` con `require` de los 6 cuadros (~250 KB) para web y nativo; `remoteImage()` pide la primera foto https con User-Agent de la app. `imageStyle` fija la foto al tamaño de la banda (con asset empaquetado se desbordaba en web).
- Verificado en web con captura de `/lugares`. APK regenerado en `C:\pl\Plany.apk` (no probado en un dispositivo desde aquí).
- Pendiente: landing nativa (la de web usa GSAP/DOM y no corre en nativo) → feature nueva con spec. Fotos reales en Firebase Storage antes de publicar.

## 2026-12-08 · Web desplegada en la VPS

- URL: https://plany.bioviva.world · APK: https://plany.bioviva.world/Plany.apk
- VPS Ubuntu 24.04 compartida con bioviva, maias y puntoapunto (no se tocaron; verificados 200 tras el cambio).
- Acceso: llave SSH `~/.ssh/plany_vps` (creada por el usuario) para `root`. DNS: registro A `plany` en Namecheap.
- Despliegue: `npx expo export -p web` + APK en `dist/` → `/var/www/plany` (tar por ssh). Sitio Nginx propio `/etc/nginx/sites-available/plany` (SPA con `try_files … /index.html`, cache largo en `/_expo/`, APK como descarga). `nginx -t` antes de recargar. HTTPS con Certbot (`--redirect`).
- Pendiente usuario: agregar `plany.bioviva.world` en Firebase → Authentication → Authorized domains.
- Deuda: todo corre como root; puerto 8080 abierto en ufw sin uso; warning preexistente de MIME duplicado en el sitio puntoapunto; registro `www` de bioviva.world con A y CNAME a la vez. Falta script de despliegue reproducible (feature 009).

## 2026-12-08 · Spec 014-landing-nativa

- Creada `spec/features/014-landing-nativa/` (spec, plan, tasks), nivel mediano, 7 criterios (C014-1..7). Enlazada en el roadmap (📝 spec).
- Decisiones: sin preguntas al usuario; supuestos anotados en la spec (3 destacados = featured primero; precios «desde» de `landingExperiences()`; portada = cuadro 120 empaquetado; sin video-scroll en nativo).
- Reutiliza `landingContent`, `heroSource`, `remoteImage`, `listVenues`. Sin cambios a reglas ni dependencias nuevas.
- Pendiente: aprobación del usuario → rama `feat/014-landing-nativa` (013 aún sin integrar a main: decidir si se integra antes o si 014 sale de la rama 013).
