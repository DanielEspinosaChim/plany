# Plan — Cuentas y roles

## Enfoque técnico

Firebase Auth email/contraseña. Rol guardado en `users/{uid}.role` y
validado en reglas con `get()`. Se elige esto sobre custom claims porque
no requiere Admin SDK ni Cloud Functions en el MVP; trade-off: una lectura
extra por regla de admin. Si se agregan Functions, migrar a custom claims.
Sesión expuesta con un `AuthProvider` (React context) que escucha
`onAuthStateChanged` y el documento del perfil. Guards de ruta en los
layouts de Expo Router (`src/app/cuenta/_layout.tsx`, `src/app/admin/_layout.tsx`).
Validación de formularios con `zod` (mismo esquema en cliente; las reglas
replican tipos y longitudes).

## Archivos a crear/modificar

- `src/features/auth/schemas.ts` — zod: registro, login, perfil
- `src/features/auth/service.ts` — `register`, `login`, `logout`, `resetPassword`, `updateProfile`; traduce errores de Firebase
- `src/features/auth/AuthProvider.tsx` + `useAuth.ts`
- `src/app/(auth)/login.tsx`, `src/app/(auth)/registro.tsx`, `src/app/(auth)/recuperar.tsx`
- `src/app/cuenta/_layout.tsx` (requiere sesión), `src/app/cuenta/perfil.tsx`
- `src/app/admin/_layout.tsx` (requiere admin), `src/app/admin/index.tsx` placeholder
- `firestore.rules` — bloque `users`
- `tests/rules/users.rules.test.ts`

## Endpoints

No aplica (Firebase Auth + Firestore directo).

## Modelo de datos

`users/{uid}`

| Campo | Tipo | Notas |
|---|---|---|
| displayName | string | 2–80 caracteres |
| email | string | igual a `request.auth.token.email`; inmutable |
| phone | string | 10 dígitos MX (`^[0-9]{10}$`) |
| role | string | `client` \| `admin`; al crear solo `client`; inmutable por el dueño |
| createdAt | timestamp | `request.time` al crear; inmutable |
| updatedAt | timestamp | `request.time` |

Reglas (resumen):
- `create`: `auth.uid == uid`, `role == "client"`, campos exactos.
- `read`: dueño o admin.
- `update` dueño: solo `displayName`, `phone`, `updatedAt`.
- `update` admin: también `role`.
- `delete`: nadie desde cliente.

## Flujo técnico paso a paso

1. Tests de esquemas zod (C002-3) → implementar.
2. Tests de reglas `users` contra emulador (C002-7, C002-8, C002-10) → implementar reglas.
3. `service.ts` con mapa de errores (`auth/email-already-in-use` → C002-2, `auth/invalid-credential` → C002-4); tests con Auth del emulador.
4. `AuthProvider` + guards (C002-5, C002-6) con tests de componentes.
5. Pantallas con el sistema de diseño.
6. E2E Playwright: registro → perfil → logout → login.

## Verificación por criterio

| Criterio | Test | Tipo |
|---|---|---|
| C002-1 | `src/features/auth/service.test.ts › C002-1` (emulador) | integración |
| C002-2 | `service.test.ts › C002-2` | integración |
| C002-3 | `src/features/auth/schemas.test.ts › C002-3` | unitario |
| C002-4 | `service.test.ts › C002-4` | integración |
| C002-5 | `src/__tests__/cuenta/_layout.test.tsx › C002-5` | componente |
| C002-6 | `src/__tests__/admin/_layout.test.tsx › C002-6` | componente |
| C002-7 | `tests/rules/users.rules.test.ts › C002-7` | reglas |
| C002-8 | `users.rules.test.ts › C002-8` | reglas |
| C002-9 | `service.test.ts › C002-9` | integración |
| C002-10 | `users.rules.test.ts › C002-10` + `e2e/auth.spec.ts` | reglas + E2E |

## Consideraciones de seguridad específicas de esta feature

- Nunca loguear `user` completo, tokens ni contraseñas.
- Mensajes de error genéricos en login y recuperación (sin enumeración de usuarios).
- Escalada de privilegios: prueba explícita de que un `client` no puede
  volverse `admin` (create y update).
- Aviso de privacidad enlazado en registro <!-- REVISAR texto legal -->.
- Antes de producción: Firebase App Check y política de contraseñas en la consola.
