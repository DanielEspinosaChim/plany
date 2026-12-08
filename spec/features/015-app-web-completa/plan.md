# Plan — App móvil = web completa

| Archivo | Cambio |
| --- | --- |
| `src/features/webshell/navDecision.ts` (+test) | Función pura `navDecision(url, origin)` → `load` / `external` / `block` (C015-2). |
| `src/features/webshell/WebShell.tsx` | WebView a pantalla completa: safe area, atrás de Android, error con reintento, `applicationNameForUserAgent="PlanyApp/1.0"`. |
| `src/features/webshell/WebShell.test.tsx` | C015-1, C015-3, C015-4 (WebView mockeado). |
| `src/app/_layout.tsx` | En nativo (`Platform.OS !== "web"`) renderiza `WebShell` en lugar del `Stack`. Web sin cambios. |
| `src/features/auth/inApp.ts` (+test) | `isInApp(userAgent)` (C015-5). |
| `src/features/auth/google.web.ts` | `GOOGLE_AVAILABLE = !isInApp(navigator.userAgent)`. |
| `src/lib/env.ts` o constante | `EXPO_PUBLIC_APP_URL`, por defecto `https://plany.bioviva.world` (URL pública, no es secreto). |

Endpoints: ninguno nuevo. Modelo de datos: sin cambios.

Seguridad: el WebView solo carga el origen propio en `https`; todo lo demás sale al sistema o se bloquea; sin `injectedJavaScript`; sin acceso a archivos (`allowFileAccess` falso).

| Criterio | Test |
| --- | --- |
| C015-1 | `WebShell.test.tsx` «C015-1 abre la web en un WebView» |
| C015-2 | `navDecision.test.ts` «C015-2 …» |
| C015-3 | `WebShell.test.tsx` «C015-3 atrás de Android regresa en el WebView» |
| C015-4 | `WebShell.test.tsx` «C015-4 sin conexión muestra aviso y reintenta» |
| C015-5 | `inApp.test.ts` «C015-5 …» |
