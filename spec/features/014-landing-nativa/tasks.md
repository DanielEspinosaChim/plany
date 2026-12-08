# Tasks — Landing nativa

Nivel **mediano**. Marcar `[x]` solo cuando esté implementado y verificado. Test primero.

## Lógica pura
- [x] Test `homeCtas` (sin sesión / cliente / admin) — C014-2 → implementar `homeCtas`
- [x] Test `featuredVenues` (recorte a 3, featured primero, lista vacía) — C014-4 → implementar `featuredVenues`

## Recursos
- [x] Agregar clave `home` en `heroImages.ts` (cuadro `120`); el test existente de claves debe pasar

## Pantalla
- [x] Test portada (logo, titular, «Arma tu plan» → `/plan`) — C014-1 → `Hero` + `index.tsx`
- [x] Test eventos («desde», `/plan?evento=`) — C014-3 → `Events`
- [x] Test tarjeta de lugar → `/plan?lugar=&evento=` — C014-4 → `FeaturedVenues`
- [x] Test error y lista vacía de lugares — C014-5 → estados de `FeaturedVenues`
- [x] Test «Cómo funciona» 01–04 — C014-6 → `HowItWorks`
- [x] Test existencia de `index.web.tsx` — C014-7
- [x] Cierre con botones de cuenta y Contacto (`Closing`) usando `homeCtas`

## Verificación
- [x] `npm test`, `npm run lint`, `npm run typecheck`, `python scripts/trazabilidad.py --check`
- [x] `npx expo export -p web` compila y `/` en web sigue siendo la landing de video-scroll (captura)
- [x] APK regenerado (no hay emulador ni dispositivo: sin captura nativa, pendiente de revisión en celular)

## Seguridad (000-seguridad-transversal, puntos que toca)
- [x] 1 Validación de inputs — No aplica (sin entradas del usuario)
- [x] 2 Control de acceso — solo lectura pública `venues active == true`; «Admin» es solo un enlace, la ruta sigue protegida
- [x] 4 Secrets — sin credenciales nuevas
- [x] 6 XSS — imágenes solo `https` vía `remoteImage`; sin HTML crudo
- [x] 8 Logging — sin `console.log`
- [x] 9 Errores — mensaje fijo en español, sin códigos de Firebase
- [x] 10 Dependencias — sin dependencias nuevas
- [x] Auditoría `auditor-seguridad` (nivel mediano: puntos que toca) sin P0
