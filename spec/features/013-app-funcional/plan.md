# Plan — App funcional

- **Componentes** (`src/components/ui/`): `Text`, `Button`, `TextField`, `Page` (header de la landing + navegación por rol), `States`, `Choice`, `Chips`. Solo colores y tipografía de `tokens.ts` (se agrega `ui`, una escala numérica para RN).
- **Sesión:** `AuthProvider` (onAuthStateChanged + perfil en vivo) y `GuardedStack` sobre `resolveGuard`, recuperados de `61e8ec0`.
- **Navegación:** `navLinks(session)` como función pura, con su test.
- **Contacto:** `contactLinks(env)` como función pura; lee `EXPO_PUBLIC_CONTACT_WHATSAPP` y `EXPO_PUBLIC_CONTACT_EMAIL`.
- **Rutas:** `(auth)/login|registro|recuperar`, `plan`, `contacto`, `lugares/index`, `cuenta/perfil|carrito|reservas|llamada`, `admin/index`.
- **Landing:** las CTAs pasan a rutas con `router.push` (sin recarga). El header muestra «Entrar» o «Mi cuenta».
- **Riesgo:** no se tocan reglas. El precio siempre sale de `resolvePlan`, y Firestore lo vuelve a validar en reglas.
