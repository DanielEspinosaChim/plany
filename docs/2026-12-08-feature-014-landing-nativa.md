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
