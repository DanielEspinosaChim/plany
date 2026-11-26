# Tasks — Fundaciones

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [ ] `firebase.json` + `firestore.rules` deny-by-default + `firestore.indexes.json` — test: `tests/rules/base.rules.test.ts`
- [ ] Script `test:rules` con `firebase emulators:exec` — test: corre en verde
- [ ] `src/lib/env.ts` valida variables `EXPO_PUBLIC_FIREBASE_*` — test: `src/lib/env.test.ts`
- [ ] `src/lib/firebase.ts` (auth con persistencia nativa, db, emulador opcional) — test: `src/lib/firebase.test.ts`

## Frontend

- [ ] Crear proyecto Expo TS + Router sin pisar `spec/`, `docs/`, `.claude/`
- [ ] `src/theme/tokens.ts` — test: `src/theme/tokens.test.ts`
- [ ] `Button`, `Text`, `Screen` — test: `src/components/ui/Button.test.tsx`
- [ ] `app/_layout.tsx` + `app/index.tsx` provisional

## Tests unitarios

- [ ] C001-3, C001-4, C001-5, C001-8

## Tests de integración

- [ ] C001-6 contra emulador de Firestore

## Tests de seguridad

- [ ] Validación de inputs cubierta con test (env vars faltantes/vacías)
- [ ] Control de acceso cubierto con test (anónimo rechazado en todo)
- [ ] Aislamiento multi-tenant: No aplica
- [ ] Revisar contra `spec/features/000-seguridad-transversal/spec.md` antes de mergear

## E2E

- [ ] C001-1 Playwright contra `expo start --web`
- [ ] C001-2 `app/index.test.tsx` (preset android) + verificación manual en Expo Go (nota en `docs/`)

## Verificación final

- [ ] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [ ] `python3 scripts/trazabilidad.py --check` pasa
- [ ] Revisión nivel mediano: `tester` + `auditor-seguridad`, sin P0
- [ ] Nota de sesión en `docs/`
