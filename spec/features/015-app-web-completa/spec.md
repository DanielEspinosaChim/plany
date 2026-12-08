# Spec — App móvil = web completa

## Qué hace

El APK abre la web publicada (`https://plany.bioviva.world`) a pantalla completa dentro de un WebView: la landing con video-scroll, el mapa, el plan, el carrito, las reservas y el admin se ven y funcionan exactamente igual que en el navegador. Decisión del usuario (2026-12-08): «App completa = tu web». Reemplaza en nativo a la landing nativa de la 014, cuyo código queda en el repo sin usarse en el APK.

## Nivel de riesgo

Mediano: dependencia nueva (`react-native-webview`, aprobada por el usuario) y control de navegación del WebView. No toca reglas ni datos.

## Depende de

- Web desplegada (013/014) y `react-native-webview` 14.0.1.

## Fuera de alcance

- Login con Google dentro de la app: Google bloquea su login en WebViews embebidos (política `disallowed_useragent`). En la app se entra con correo; el botón de Google se oculta en la app y se mantiene en la web.
- Modo sin conexión (la app necesita internet).

## Criterios de aceptación

1. **La app abre la web.** En nativo la raíz muestra un WebView con la URL de la app. Ejemplo: render de la raíz nativa → WebView con `source.uri = https://plany.bioviva.world`.
2. **Navegación segura.** Las URLs del propio sitio se cargan dentro; `https` de otros dominios, `mailto:`, `tel:` y WhatsApp se abren fuera (navegador o app); `javascript:`, `data:`, `file:` y `http:` se bloquean. Ejemplo: `navDecision("https://plany.bioviva.world/plan")` → `load`; `navDecision("https://wa.me/529990000000")` → `external`; `navDecision("javascript:alert(1)")` → `block`.
3. **Botón atrás de Android.** Si el WebView puede retroceder, el botón atrás regresa a la página anterior en vez de cerrar la app. Ejemplo: `canGoBack = true` + atrás → `goBack()` y no se cierra la app.
4. **Sin internet hay aviso.** Si la carga falla se muestra «Sin conexión» con el botón «Reintentar». Ejemplo: error de carga → aparece el texto y al tocar «Reintentar» se recarga.
5. **Google oculto dentro de la app.** La web detecta que corre dentro de la app (user agent con `PlanyApp`) y no muestra «Continuar con Google»; en navegador normal sí lo muestra. Ejemplo: `isInApp("… PlanyApp/1.0")` → `true`; `isInApp("Mozilla/5.0 … Chrome")` → `false`.
