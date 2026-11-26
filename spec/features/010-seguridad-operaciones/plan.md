# Plan — Seguridad de operaciones

## Enfoque técnico

Las reglas validan cada escritura contra el catálogo y el perfil con `get()`.
Por reserva hay 5 llamadas (experiencia, lugar, perfil, `exists` y `getAfter`
del día), por debajo del límite de 10. La unicidad de día y horario se exige
con `!exists(...) && getAfter(...).id == id`. Las fechas se validan con
`timestamp.date()`, que además falla si la fecha no existe. El límite del
carrito usa IDs deterministas, porque las reglas no pueden contar documentos.

## Archivos

- `firestore.rules`: utilidades (`dayTs`, `bookingDateOk`, `callDateOk`, `idList`, `nameList`, `tierPrice`, `verified`, `docPath`), `validCartItem`, `validBooking(d, id)`, `validCall(d, id)`, lecturas `get` sin `list` en `venueDays` y `callSlots`, y el guard de admin.
- `src/features/booking/service.ts`: `freeCartSlot`, `addToCart` con `setDoc` en slot, mensajes de error.
- `src/features/booking/logic.ts`: máximo 5 extras.
- `src/features/auth/service.ts`: `sendEmailVerification` al registrarse.
- `src/features/auth/guard.ts`: `safeNext` rechaza caracteres de control.

## Verificación por criterio

| Criterio | Test |
|---|---|
| C010-1 | `tests/rules/operacion.rules.test.ts`, `src/features/booking/logic.test.ts` |
| C010-2 | `operacion.rules.test.ts`, `logic.test.ts` |
| C010-3 a C010-11 | `operacion.rules.test.ts` |
| C010-12 | `tests/rules/users.rules.test.ts` |

## Riesgos aceptados (documentados)

- Los extras solo tienen cota inferior: el subtotal puede inflarse, pero no bajar del paquete + recargo. El admin revisa el desglose antes de confirmar el anticipo.
- Un bot con cuentas verificadas aún puede apartar fechas. Se mitiga con App Check, un tope por usuario y la expiración automática (pendientes).
