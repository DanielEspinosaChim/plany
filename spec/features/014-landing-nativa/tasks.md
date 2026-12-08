# Tasks — Landing nativa

Nivel **mediano**. Marcar `[x]` solo cuando esté implementado y verificado. Test primero.

## Lógica pura
- [ ] Test `homeCtas` (sin sesión / cliente / admin) — C014-2 → implementar `homeCtas`
- [ ] Test `featuredVenues` (recorte a 3, featured primero, lista vacía) — C014-4 → implementar `featuredVenues`

## Recursos
- [ ] Agregar clave `home` en `heroImages.ts` (cuadro `120`); el test existente de claves debe pasar

## Pantalla
- [ ] Test portada (logo, titular, «Arma tu plan» → `/plan`) — C014-1 → `Hero` + `index.tsx`
- [ ] Test eventos («desde», `/plan?evento=`) — C014-3 → `Events`
- [ ] Test tarjeta de lugar → `/plan?lugar=&evento=` — C014-4 → `FeaturedVenues`
- [ ] Test error y lista vacía de lugares — C014-5 → estados de `FeaturedVenues`
- [ ] Test «Cómo funciona» 01–04 — C014-6 → `HowItWorks`
- [ ] Test existencia de `index.web.tsx` — C014-7
- [ ] Cierre con botones de cuenta y Contacto (`Closing`) usando `homeCtas`

## Verificación
- [ ] `npm test`, `npm run lint`, `npm run typecheck`, `python scripts/trazabilidad.py --check`
- [ ] `npx expo export -p web` compila y `/` en web sigue siendo la landing de video-scroll (captura)
- [ ] APK regenerado; captura en emulador o dispositivo si está disponible (si no, decirlo)

## Seguridad (000-seguridad-transversal, puntos que toca)
- [ ] 1 Validación de inputs — No aplica (sin entradas del usuario)
- [ ] 2 Control de acceso — solo lectura pública `venues active == true`; «Admin» es solo un enlace, la ruta sigue protegida
- [ ] 4 Secrets — sin credenciales nuevas
- [ ] 6 XSS — imágenes solo `https` vía `remoteImage`; sin HTML crudo
- [ ] 8 Logging — sin `console.log`
- [ ] 9 Errores — mensaje fijo en español, sin códigos de Firebase
- [ ] 10 Dependencias — sin dependencias nuevas
- [ ] Auditoría `auditor-seguridad` (nivel mediano: puntos que toca) sin P0
