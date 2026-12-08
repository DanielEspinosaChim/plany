# Roadmap

Orden de construcción de las features, de la más fundacional a la más
opcional. Los números de feature (00X) corresponden a las carpetas en
`spec/features/`.

## MVP — construir primero

0. **[000-seguridad-transversal]** — checklist de referencia para auditar cada feature.
1. **[001-fundaciones]** ✅ (2026-11-26) — proyecto Expo universal, Expo Router, cliente
   Firebase por env vars, sistema de diseño (tokens de la paleta), Jest y
   emulador. Todo lo demás depende de esto.
2. **[002-cuentas-y-roles]** ✅ (2026-11-26) — registro/login/recuperación con Firebase Auth,
   perfil en `users/{uid}`, roles `client`/`admin`, rutas protegidas y
   reglas de Firestore base. Requisito para carrito, reservas y admin.
3. **[003-catalogo]** ✅ (2026-11-26) — modelo y lectura de lugares, experiencias (paquetes
   por nivel) y extras; listado con filtros (tipo de evento, zona, tipo de
   lugar) y detalle. Base para el configurador y el panel admin.
4. **[004-panel-admin]** 🟡 implementada 2026-11-26, falta spec formal y auditoría — CRUD de lugares/experiencias/extras, gestión de
   reservas (estados, anticipo) y llamadas; dashboard con conteos; carga de
   datos demo.
5. **[005-landing]** 🟡 implementada 2026-11-26, falta spec formal y auditoría — landing editorial con transiciones: scroll
   storytelling, sección horizontal, parallax, cursor propio, menú
   fullscreen, transiciones entre páginas.
6. **[006-configurador-y-carrito]** 🟡 implementada 2026-11-26, falta spec formal y auditoría — armar plan (lugar + paquete + extras +
   fecha + invitados), cálculo de precio, validación de disponibilidad,
   carrito persistido en Firestore.
7. **[007-reservas]** 🟡 implementada 2026-11-26, falta spec formal y auditoría — checkout sin pasarela: reserva con estado
   `pendiente_anticipo → confirmada → realizada / cancelada`, anticipo
   manual confirmado por admin, "Mis reservas".
8. **[008-agendar-llamada]** 🟡 implementada 2026-11-26, falta spec formal y auditoría — el cliente elige horario disponible; el
   admin confirma/reprograma; se ve en el panel y en "Mis llamadas".

12. **[012-landing-videoscroll]** ✅ (2026-12-07, merge local; falta PR en GitHub) — landing web con video-scroll y mapa de la península.
13. **[013-app-funcional]** 🟡 implementada 2026-12-07, en auditoría — cuentas, plan, carrito, reservas, llamada, contacto (WhatsApp/correo) y panel admin con el diseño de la landing.
14. **[014-landing-nativa](../features/014-landing-nativa/spec.md)** 🟡 implementada 2026-12-08, auditada (sin P0/P1) — landing de la app móvil con el diseño de la web, sin video-scroll.
15. **[015-app-web-completa](../features/015-app-web-completa/spec.md)** 🟡 implementada 2026-12-08 — el APK muestra la web publicada idéntica (WebView); reemplaza en nativo a la 014.

## Siguiente etapa

9. **[009-build-y-deploy]** — APK con EAS (perfil preview), web en Firebase
   Hosting, ZIP del código para correr en celular con Expo Go.

## Backlog / ideas futuras (sin priorizar todavía)

- Pago en línea del anticipo (Mercado Pago / Stripe) con Cloud Functions.
- Correos/WhatsApp transaccionales (confirmación de reserva y llamada).
- Reseñas y galería de eventos realizados.
- Cupones y temporadas (precio dinámico por fecha).
- Inglés para turistas (USA).
- Bloqueo de fechas por lugar desde el admin (mantenimiento, temporada).

---

*Este roadmap se ajusta con el tiempo. Antes de reordenar prioridades,
actualízalo aquí primero.*
