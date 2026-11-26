# 2026-11-26 — Frontend eliminado

## Qué se hizo
- A petición del usuario se borró todo el frontend: rutas `src/app/*`, componentes, landing, tema, fuentes, fotos locales, AuthProvider, hooks de UI, tests de UI y E2E.
- Se desinstalaron gsap, lenis y @expo-google-fonts/*.
- Se conserva la lógica: Firebase (`src/lib`), auth (schemas, service, guard, google), catálogo (types, pricing, repo, demo-data), reservas y llamadas (`booking/logic`, `booking/service`), `firestore.rules` y sus tests.
- Spec 001: criterios C001-1, C001-2, C001-5 y C001-8 movidos a "Criterios retirados".
- Verificado: Jest 45/45, reglas 24/24, typecheck y lint limpios, trazabilidad 25/25.

## Qué quedó pendiente
- Rehacer el frontend (la app no abre: Expo Router no tiene rutas).
- Lo anterior se recupera con git (commit previo `61e8ec0`).
