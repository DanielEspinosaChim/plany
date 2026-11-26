# Tasks — Catálogo

Marcar `[x]` solo cuando esté implementado Y verificado. Test primero.

## Backend

- [ ] Reglas `venues`, `experiences`, `addons` (lectura activos pública, escritura admin validada) — test: `tests/rules/catalog.rules.test.ts`
- [ ] Índice compuesto de `venues` en `firestore.indexes.json`
- [ ] `repo.ts` con filtros — test: `src/features/catalog/repo.test.ts`

## Frontend

- [ ] `types.ts` + `schemas.ts` (zod)
- [ ] `pricing.ts` (`quotePrice`, anticipo 30 %) — test: `src/features/catalog/pricing.test.ts`
- [ ] `money.ts` (`formatMXN`) — test: `src/lib/money.test.ts`
- [ ] `/lugares` con filtros zona/tipo/evento — test: `src/__tests__/lugares/index.test.tsx`
- [ ] `/lugares/[slug]` con estado "no encontrado" — test: `src/__tests__/lugares/[slug].test.tsx`
- [ ] `/experiencias` y `/experiencias/[id]` con paquetes por nivel
- [ ] `VenueCard`, `Filters` con tokens del sistema de diseño
- [ ] `demo-data.ts` (sin marcas ni lugares reales)

## Tests unitarios

- [ ] C003-4, C003-5, C003-6, C003-10

## Tests de integración

- [ ] C003-1, C003-2, C003-3 contra emulador

## Tests de seguridad

- [ ] Validación de inputs cubierta con test (C003-9)
- [ ] Control de acceso cubierto con test (C003-8)
- [ ] Aislamiento multi-tenant: No aplica
- [ ] Revisar contra `spec/features/000-seguridad-transversal/spec.md` antes de mergear

## E2E

- [ ] `e2e/catalog.spec.ts`: `/lugares` → filtrar → detalle → precio "desde"

## Verificación final

- [ ] `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:rules` en verde, con la salida pegada
- [ ] `python3 scripts/trazabilidad.py --check` pasa
- [ ] Revisión nivel mediano: `tester` + `auditor-seguridad`, sin P0
- [ ] Nota de sesión en `docs/`
