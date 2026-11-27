# Spec — Cuentas y roles

## Qué hace

Registro, inicio de sesión, cierre de sesión y recuperación de contraseña
con Firebase Auth (email/contraseña). Al registrarse se crea el perfil
`users/{uid}` con rol `client`. Las rutas de cuenta (carrito, reservas,
llamadas) exigen sesión y las de `/admin` exigen rol `admin`. Reglas de
Firestore para `users`.

## Nivel de riesgo

Crítico — autenticación, permisos y datos personales (nombre, correo, teléfono).

## Módulos que toca

- [x] Backend (`firestore.rules` de `users`, tests de reglas)
- [x] Frontend (pantallas auth, contexto de sesión, guards de ruta, perfil)
- [ ] Datos / ML / LLM

## Depende de

- 001-fundaciones

## Fuera de alcance

- Login con Apple y Google en nativo — backlog (Google web incluido, criterio 11).
- Verificación de teléfono por SMS.
- UI para promover admins: el primer admin se asigna a mano en la consola
  de Firebase (`users/{uid}.role = "admin"`); documentado en README.
- Borrado de cuenta self-service <!-- REVISAR: LFPDPPP, derechos ARCO -->

## Criterios de aceptación

1. **Dado** un visitante, **cuando** se registra con nombre "Ana López",
   correo válido, teléfono de 10 dígitos y contraseña ≥ 8 caracteres,
   **entonces** se crea la cuenta, existe `users/{uid}` con
   `role: "client"` y queda con sesión iniciada.
2. **Dado** un correo ya registrado, **cuando** intenta registrarse,
   **entonces** ve "Este correo ya tiene una cuenta" y no se crea nada.
3. **Dado** datos inválidos (correo `ana@`, teléfono `123`, contraseña
   `abc`), **cuando** envía el formulario, **entonces** ve el error en el
   campo correspondiente y no se llama a Firebase.
4. **Dado** un usuario registrado, **cuando** inicia sesión con contraseña
   incorrecta, **entonces** ve "Correo o contraseña incorrectos" (sin
   revelar cuál falló).
5. **Dado** un visitante sin sesión, **cuando** navega a `/cuenta/carrito`,
   **entonces** es redirigido a `/login?next=/cuenta/carrito` y, tras
   entrar, vuelve a esa ruta.
6. **Dado** un usuario `client`, **cuando** navega a `/admin`, **entonces**
   ve "No tienes acceso" y no se carga ningún dato de admin.
7. **Dado** un usuario `client` autenticado, **cuando** intenta escribir
   `role: "admin"` en su propio `users/{uid}`, **entonces** Firestore lo
   rechaza.
8. **Dado** un usuario `client` A, **cuando** intenta leer `users/{uidB}`,
   **entonces** Firestore lo rechaza; un `admin` sí puede leerlo.
9. **Dado** un usuario, **cuando** pide recuperar contraseña con su correo,
   **entonces** se llama `sendPasswordResetEmail` y ve un mensaje neutro
   ("Si el correo existe, te enviamos un enlace") aun si el correo no existe.
10. **Dado** un usuario `client`, **cuando** edita su nombre y teléfono en
    `/cuenta/perfil`, **entonces** se actualizan; los campos `role`,
    `email` y `createdAt` no cambian.
11. **Dado** un visitante en la web, **cuando** elige "Continuar con Google"
    por primera vez, **entonces** se crea `users/{uid}` con `role: "client"`
    y `phone: ""` (lo completa en su perfil); si el perfil ya existía no se
    modifica. En nativo el botón no aparece (OAuth nativo pendiente).
12. **Dada** la política de contraseñas de Firebase Auth (mínimo 8, mayúscula,
    minúscula y número, modo exigir), **cuando** alguien se registra con
    `abcdefgh`, **entonces** la app lo rechaza antes de enviar con "Usa al menos
    una mayúscula, una minúscula y un número"; y si Firebase responde
    `auth/password-does-not-meet-requirements`, se muestra ese mismo mensaje.
