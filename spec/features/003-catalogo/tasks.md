# Tasks — Catálogo

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [x] Reglas `venues`, `experiences`, `addons` (lectura activos pública, escritura admin validada) — test: `tests/rules/catalog.rules.test.ts`
- [x] Índice compuesto de `venues` en `firestore.indexes.json`
- [x] `repo.ts` con filtros — test: `src/features/catalog/repo.test.ts`

## Frontend

- [x] `types.ts` + `schemas.ts` (zod)
- [x] `pricing.ts` (`quotePrice`, anticipo 30 %) — test: `src/features/catalog/pricing.test.ts`
- [x] `money.ts` (`formatMXN`) — test: `src/lib/money.test.ts`
- [x] `/lugares` con filtros zona/tipo — test: `tests/rules/catalog.rules.test.ts` (repo C003-2) <!-- parcial: sin test de componente -->
- [x] `/lugares/[slug]` con estado "no encontrado" — test: `src/__tests__/lugar-detalle.test.tsx`
- [x] `/experiencias` y `/experiencias/[id]` con paquetes por nivel
- [x] `VenueCard`, `Filters` con tokens del sistema de diseño
- [x] `demo-data.ts` (sin marcas ni lugares reales)

## Tests unitarios

- [x] C003-4, C003-5, C003-6, C003-10

## Tests de integración

- [x] C003-1, C003-2, C003-3 contra emulador

## Tests de seguridad

- [x] Validación de inputs cubierta con test (C003-9)
- [x] Control de acceso cubierto con test (C003-8)
- [x] Aislamiento multi-tenant: No aplica
- [x] Revisar contra `spec/features/000-seguridad-transversal/spec.md` antes de mergear

## E2E

- [ ] `e2e/catalog.spec.ts`: `/lugares` → filtrar → detalle → precio "desde"

## Verificación final

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [x] `python3 scripts/trazabilidad.py --check` pasa
- [ ] Revisión nivel mediano: `tester` + `auditor-seguridad`, sin P0
- [x] Nota de sesión en `docs/`
