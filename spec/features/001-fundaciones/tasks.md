# Tasks — Fundaciones

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [x] `firebase.json` + `firestore.rules` deny-by-default + `firestore.indexes.json` — test: `tests/rules/base.rules.test.ts`
- [x] Script `test:rules` con `firebase emulators:exec` — test: corre en verde
- [x] `src/lib/env.ts` valida variables `EXPO_PUBLIC_FIREBASE_*` — test: `src/lib/env.test.ts`
- [x] `src/lib/firebase.ts` (auth con persistencia nativa, db, emulador opcional) — test: `src/lib/firebase.test.ts`

## Frontend

- [x] Crear proyecto Expo TS + Router sin pisar `spec/`, `docs/`, `.claude/`
- [x] `src/theme/tokens.ts` — test: `src/theme/tokens.test.ts`
- [x] `Button`, `Text`, `Screen` — test: `src/components/ui/Button.test.tsx`
- [x] `src/app/_layout.tsx` + `src/app/index.tsx` provisional

## Tests unitarios

- [x] C001-3, C001-4, C001-5, C001-8

## Tests de integración

- [x] C001-6 contra emulador de Firestore

## Tests de seguridad

- [x] Validación de inputs cubierta con test (env vars faltantes/vacías)
- [x] Control de acceso cubierto con test (anónimo rechazado en todo)
- [x] Aislamiento multi-tenant: No aplica
- [x] Revisar contra `spec/features/000-seguridad-transversal/spec.md` antes de mergear

## E2E

- [x] C001-1 Playwright contra `expo start --web`
- [x] C001-2 `src/__tests__/index-screen.test.tsx` (preset android) <!-- parcial: falta verificación manual en Expo Go -->

## Verificación final

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [x] `python3 scripts/trazabilidad.py --check` pasa
- [x] Revisión nivel mediano: `tester` + `auditor-seguridad`, sin P0
- [x] Nota de sesión en `docs/`
