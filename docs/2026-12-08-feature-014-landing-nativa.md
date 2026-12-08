# 2026-12-08 · Feature 014 — Landing nativa

## Qué se hizo
- Rama `feat/014-landing-nativa` (sale de `feat/013-app-funcional`; 013 aún no integrada a `main`, esperando OK explícito del usuario para ese merge).
- `src/app/index.tsx` reescrito: portada a sangre (cuadro 120 empaquetado), titular igual a la web («Celebra donde el tiempo se detiene.»), eventos con precio «desde» (`landingExperiences`), 3 lugares destacados (`listVenues` + `featuredVenues`), «Cómo funciona» (`HOW_IT_WORKS`) y cierre con botones por sesión (`homeCtas`).
- Nuevos: `src/features/home/homeContent.ts`, `HomeSections.tsx`, tests `homeContent.test.ts` y `src/__tests__/home-screen.test.tsx`.
- Roles (nivel mediano): implementación directa (tasks ya ordenadas en tasks.md, sin coordinador); `tester` agregó 6 tests y arregló uno con API inexistente; `auditor-seguridad`: APROBADO, sin P0/P1.
- Verificación: 115 tests, typecheck limpio, lint 0 errores, trazabilidad 56/56, `expo export -p web` OK y captura de `/` web sin cambios. APK regenerado y subido a https://plany.bioviva.world/Plany.apk.

## Pendiente
- Revisión visual en un celular real (no hay emulador ni dispositivo conectado).
- P2 auditoría: lista blanca de hosts de imagen; quitar cast `as never` con rutas tipadas.
- Deuda: `ImageBackground` deprecado en RN → `View` + `Image` absoluta (afecta Page, AuthShell y Hero).
- Spec: aclarar estado `loading` de lugares (hoy muestra spinner + «Ver todos los lugares»).
- Integrar 013 y 014 a `main` (OK explícito por merge).

## 2026-12-08 · Feature 015 — App móvil = web completa

- Usuario: la landing nativa no basta; quiere la web **idéntica** en el celular. Eligió «App completa = tu web» (WebView) sobre «solo landing».
- `react-native-webview` 14.0.1 (instalada con `npx expo install`, aprobada por el usuario). `_layout.tsx`: en nativo renderiza `WebShell` con `APP_URL` (`https://plany.bioviva.world`, override `EXPO_PUBLIC_APP_URL`).
- `navDecision`: propio origen → dentro; https ajeno/mailto/tel/sms/whatsapp → fuera; javascript/data/file/http/intent → bloqueado. Iframes (Firebase Auth) permitidos. Atrás de Android regresa en el WebView. Aviso «Sin conexión» con reintento.
- Google se oculta dentro de la app (`isInApp` por user agent `PlanyApp/`): Google bloquea su login en WebViews embebidos.
- El código nativo de la 014 queda en el repo pero no se usa en el APK.
- Web redesplegada y APK subido (33 MB). 124 tests, tipos y lint en verde. Sin revisión en dispositivo desde aquí.
- Pendiente: probar en celular; `npm audit` tras la nueva dependencia; integrar 013/014/015 a main con OK explícito.

## 2026-12-08 · Menú de la app en celular (C013-12)

- El menú en cápsula de `Page` se cortaba en pantallas angostas. Debajo de 760 px ahora es un botón «Menú» que despliega las opciones en columna (se cierra al elegir una); en pantallas anchas sigue igual. Test `Page.test.tsx` (ancho simulado con mock de `useWindowDimensions`).
- La landing web ya tenía menú móvil (☰); sin cambios.
- Verificado con capturas a 390 px. Web redesplegada; el APK no requiere reinstalar (carga la web).
