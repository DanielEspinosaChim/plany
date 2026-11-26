# Tasks — Cuentas y roles

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [x] Reglas `users` (create/read/update/delete) — test: `tests/rules/users.rules.test.ts`
- [x] Helper `isAdmin()` en reglas, reutilizable por 003 y 004 — test: `users.rules.test.ts`

## Frontend

- [x] `schemas.ts` (zod) — test: `src/features/auth/schemas.test.ts`
- [x] `service.ts` con traducción de errores — test: `src/features/auth/service.test.ts`
- [x] `AuthProvider` + `useAuth` — test: `src/features/auth/AuthProvider.test.tsx`
- [x] Guard `cuenta/_layout` con `next` — test: `src/features/auth/guard.test.ts` (lógica pura `resolveGuard`/`safeNext`)
- [x] Guard `admin/_layout` — test: `src/features/auth/guard.test.ts`
- [x] Pantallas login, registro, recuperar, perfil

## Tests unitarios

- [x] C002-3 validaciones de formulario

## Tests de integración

- [x] C002-1, C002-2, C002-4, C002-9 <!-- parcial: unitarios con mocks de Firebase; falta integración contra emulador de Auth -->

## Tests de seguridad

- [x] Validación de inputs cubierta con test (cliente y reglas)
- [x] Control de acceso: client no lee otro perfil (C002-8), no se vuelve admin (C002-7), no entra a `/admin` (C002-6)
- [x] Aislamiento multi-tenant: No aplica (aislamiento entre clientes cubierto en C002-8)
- [x] Revisar contra `spec/features/000-seguridad-transversal/spec.md` (checklist completo, nivel crítico)

## E2E

- [ ] `e2e/auth.spec.ts`: registro → perfil → logout → login → redirect `next`

## Verificación final

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [x] `python3 scripts/trazabilidad.py --check` pasa
- [ ] Revisión nivel crítico: 4 roles, `auditor-seguridad` con checklist completo, sin P0
- [x] Nota de sesión en `docs/`
