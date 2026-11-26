# Spec — Seguridad de operaciones (carrito, reservas, llamadas)

## Qué hace

Cierra los hallazgos de la auditoría de seguridad del 2026-11-26 (resultado
inicial: RECHAZADO, 4 P0). Todo se aplica en `firestore.rules` porque no hay
servidor propio, más ajustes en los servicios para que la app cumpla las reglas.

## Nivel de riesgo

Crítico: precios, reservas, datos personales y abuso de recursos.

## Módulos que toca

- [x] Backend (`firestore.rules`, tests de reglas)
- [x] Lógica (`booking/logic`, `booking/service`, `auth/service`, `auth/guard`)
- [ ] Frontend (no existe por ahora)

## Depende de

- 002-cuentas-y-roles, 003-catalogo, 006–008 (operación)

## Fuera de alcance

- Recalcular el precio completo, extras incluidos, en servidor. Requiere Cloud
  Functions y el plan Blaze. <!-- REVISAR: decisión de negocio -->
- Expirar reservas `pendiente_anticipo` sin pago. También requiere una Cloud
  Function programada.
- App Check (reCAPTCHA Enterprise): se activa en consola y en el frontend nuevo.
- Tope de reservas abiertas por usuario, con un contador por usuario.

## Criterios de aceptación

1. **Dado** un cliente, **cuando** guarda artículos en su carrito, **entonces** solo se aceptan los IDs `slot-0` a `slot-9` (máximo 10) y no se puede sobrescribir un slot ocupado.
2. **Dado** un plan, **cuando** trae más de 5 extras o extras con ID inválido, **entonces** se rechaza en la lógica y en las reglas.
3. **Dado** un día ya reservado, **cuando** alguien crea una reserva sin escribir el bloqueo del día, **entonces** se rechaza.
4. **Dado** el catálogo (Romántico $6,500 + recargo $1,500), **cuando** se crea una reserva con subtotal menor a $8,000 o con un anticipo distinto del 30 % redondeado, **entonces** se rechaza. Ejemplo: subtotal 0 → rechazada; 9,200 con anticipo 2,760 → aceptada.
5. **Dado** un lugar inactivo o inexistente, o un evento incompatible, **cuando** se reserva, **entonces** se rechaza.
6. **Dado** un perfil, **cuando** la reserva trae nombre, correo o teléfono distintos del perfil, campos de texto de más de 80 caracteres, valores que no son texto o campos faltantes, **entonces** se rechaza.
7. **Dada** una fecha pasada, de mañana, a más de un año o inexistente (30 de febrero), **cuando** se reserva, **entonces** se rechaza.
8. **Dado** un usuario con correo sin verificar, **cuando** reserva, **entonces** se rechaza. Al registrarse se envía el correo de verificación.
9. **Dado** cualquier usuario, **cuando** intenta listar `venueDays` o leerlos sin sesión, **entonces** se rechaza. Con sesión solo puede leer un día puntual.
10. **Dada** una llamada en domingo, en fecha pasada o a más de 60 días, o en un horario ya tomado sin escribir su bloqueo, **cuando** se agenda, **entonces** se rechaza.
11. **Dada** una llamada ya confirmada, **cuando** el cliente intenta cancelarla, **entonces** se rechaza.
12. **Dado** un admin, **cuando** intenta quitarse el rol a sí mismo, **entonces** se rechaza.
