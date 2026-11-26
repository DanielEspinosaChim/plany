# Tech Stack

## Lenguaje

TypeScript (modo `strict`).

## Framework / runtime

- **Expo (React Native) + Expo Router** — un solo código para web
  (react-native-web) y móvil (Android/iOS vía Expo Go o APK con EAS Build).
  Versión de SDK: la que instale `npx create-expo-app@latest` al arrancar
  001. <!-- REVISAR: fijar versión de SDK al crear el proyecto -->
- **Landing web:** archivos específicos de plataforma (`*.web.tsx`) con
  GSAP (ScrollTrigger) y/o Framer Motion para transiciones de scroll,
  scroll horizontal, parallax, cursor propio y menú fullscreen. En móvil la
  landing usa `react-native-reanimated`.
- Node 22+ (entorno actual: Node 24, npm 11).

## Base de datos y backend

- **Firebase Authentication** — email/contraseña (obligatorio para comprar
  o agendar).
- **Cloud Firestore** — catálogo, usuarios, carrito, reservas, llamadas.
- **Firestore Security Rules** como capa de autorización (rol `client` /
  `admin` guardado en `users/{uid}.role`).
- **Firebase Hosting** para la web (feature 009).
- Sin Cloud Functions en el MVP (no hay pasarela de pago).
  <!-- REVISAR si se agregan correos transaccionales o pagos -->

## Testing

- **Unit / componentes:** Jest (`jest-expo`) + `@testing-library/react-native`.
- **Reglas de seguridad:** `@firebase/rules-unit-testing` contra el
  Firebase Emulator Suite (requiere Java 11+ instalado).
- **E2E web:** Playwright (MCP disponible) contra `expo start --web`.

## Otras herramientas relevantes

- Lint: `expo lint` (ESLint). Formato: Prettier.
- Gestor de paquetes: npm.
- CI: GitHub Actions (instalado por el arnés) + escaneo de secretos.
- Build móvil: EAS Build (perfil `preview` → APK instalable).

## Comandos de verificación

<!-- REVISAR: propuestos; existen hasta completar 001 -->
- `npm test` — Jest
- `npm run test:rules` — `firebase emulators:exec --only firestore "jest -c jest.rules.config.js"`
- `npm run lint` — `expo lint`
- `npm run typecheck` — `tsc --noEmit`

## Convenciones de versión

Node 22+. Dependencias de Expo se instalan con `npx expo install` para
respetar la compatibilidad con el SDK.

## Variables de entorno

Config pública de Firebase vía `EXPO_PUBLIC_FIREBASE_*` en `.env`
(no se commitea; `.env.example` lista los nombres).

---

*Decidido en la entrevista inicial (2026-11-26). Si se cambia algo del stack más
adelante, actualizar este archivo primero (nivel spec-anchored) antes de
tocar código.*
