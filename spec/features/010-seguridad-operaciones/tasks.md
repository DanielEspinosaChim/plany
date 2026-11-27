# Tasks — Seguridad de operaciones

## Backend

- [x] Carrito máximo 10 (slots) — test: `tests/rules/operacion.rules.test.ts`
- [x] `validBooking` contra catálogo, perfil, fechas y precio — test: `operacion.rules.test.ts`
- [x] Unicidad de día y horario sin doble reserva — test: `operacion.rules.test.ts`
- [x] `venueDays` y `callSlots`: solo `get` con sesión — test: `operacion.rules.test.ts`
- [x] Llamadas: fechas, domingo, cancelación solo pendiente — test: `operacion.rules.test.ts`
- [x] Admin no se quita el rol — test: `tests/rules/users.rules.test.ts`

## Lógica

- [x] `freeCartSlot` + `addToCart` con `setDoc` — test: `src/features/booking/logic.test.ts`
- [x] Máximo 5 extras en `resolvePlan` — test: `logic.test.ts`
- [x] `sendEmailVerification` al registrarse — test: `src/features/auth/service.test.ts`
- [x] `safeNext` sin caracteres de control — test: `src/features/auth/guard.test.ts`

## Fuera de esta entrega (manual o pendiente)

- [x] Desplegar `firestore.rules` a `plany-yucatan` (2026-11-26, verificado en producción)
- [ ] App Check en consola + frontend
- [x] Email enumeration protection y política de contraseñas en Firebase Auth (consola, 2026-11-27)
- [x] ~~Cloud Function~~ → decisión: sin Blaze; procedimiento manual del admin (ver plan.md)

## Verificación final

- [x] `npm test` (47), `npm run test:rules` (36), typecheck y lint en verde
- [x] `python3 scripts/trazabilidad.py --check` pasa
- [x] Auditoría de nivel crítico ejecutada; P0 cerrados con tests
- [x] Nota de sesión en `docs/`
