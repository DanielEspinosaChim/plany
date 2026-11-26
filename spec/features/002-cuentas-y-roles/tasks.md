# Tasks — Cuentas y roles

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [ ] Reglas `users` (create/read/update/delete) — test: `tests/rules/users.rules.test.ts`
- [ ] Helper `isAdmin()` en reglas, reutilizable por 003 y 004 — test: `users.rules.test.ts`

## Frontend

- [ ] `schemas.ts` (zod) — test: `src/features/auth/schemas.test.ts`
- [ ] `service.ts` con traducción de errores — test: `src/features/auth/service.test.ts`
- [ ] `AuthProvider` + `useAuth` — test: `src/features/auth/AuthProvider.test.tsx`
- [ ] Guard `cuenta/_layout` con `next` — test: `src/__tests__/cuenta/_layout.test.tsx`
- [ ] Guard `admin/_layout` — test: `src/__tests__/admin/_layout.test.tsx`
- [ ] Pantallas login, registro, recuperar, perfil

## Tests unitarios

- [ ] C002-3 validaciones de formulario

## Tests de integración

- [ ] C002-1, C002-2, C002-4, C002-9 contra emulador de Auth + Firestore

## Tests de seguridad

- [ ] Validación de inputs cubierta con test (cliente y reglas)
- [ ] Control de acceso: client no lee otro perfil (C002-8), no se vuelve admin (C002-7), no entra a `/admin` (C002-6)
- [ ] Aislamiento multi-tenant: No aplica (aislamiento entre clientes cubierto en C002-8)
- [ ] Revisar contra `spec/features/000-seguridad-transversal/spec.md` (checklist completo, nivel crítico)

## E2E

- [ ] `e2e/auth.spec.ts`: registro → perfil → logout → login → redirect `next`

## Verificación final

- [ ] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [ ] `python3 scripts/trazabilidad.py --check` pasa
- [ ] Revisión nivel crítico: 4 roles, `auditor-seguridad` con checklist completo, sin P0
- [ ] Nota de sesión en `docs/`
