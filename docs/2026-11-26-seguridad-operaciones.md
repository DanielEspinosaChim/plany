# 2026-11-26 — Seguridad de operaciones (feature 010)

## Qué se hizo
- `main` integrado (merge de 004–008) y publicado en GitHub privado `DanielEspinosaChim/plany`, con `main` protegido (PR obligatorio, sin force push).
- Catálogo demo borrado de Firestore real (venues, experiences, addons).
- Auditoría crítica: RECHAZADO con 4 P0 → cerrados en `firestore.rules` con 12 criterios nuevos (C010-1..12) y tests de abuso.
- CI arreglado: acciones fijadas por SHA, trazabilidad con rutas POSIX (Windows ≠ Linux), scripts de seed demo eliminados (Semgrep HTTP inseguro).

## Qué quedó pendiente
- Merge de `feat/010-seguridad-operaciones` vía PR y despliegue de reglas a `plany-yucatan` (requiere OK).
- Consola Firebase: App Check, email enumeration protection, política de contraseñas.
- Decisión plan Blaze: Cloud Functions para precio completo y expiración de pendientes.
- LFPDPPP: aviso de privacidad y proceso de borrado de cuenta (ARCO).

## Decisiones tomadas
- Precio en reglas con cota inferior (paquete + recargo) y anticipo exacto 30 %; extras sin validar al centavo (riesgo aceptado mientras el anticipo sea manual).
- Fechas en UTC con holgura: reservas > 1 día y ≤ 366; llamadas desde ayer-UTC hasta 61 días, sin domingo.
- Correo verificado obligatorio para reservar y agendar.
