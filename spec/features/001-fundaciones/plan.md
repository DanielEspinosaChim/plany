# Plan — Fundaciones

## Enfoque técnico

`npx create-expo-app@latest` con plantilla TypeScript + Expo Router (un
solo código para web y móvil). Firebase JS SDK modular (funciona en web y
en React Native); en nativo, Auth con persistencia en AsyncStorage. Las
diferencias de plataforma se resuelven con extensiones `.web.tsx` /
`.native.tsx`, no con `if (Platform.OS)` disperso. Tokens de diseño en un
solo módulo consumido por todos los componentes.

## Archivos a crear/modificar

- `src/app/_layout.tsx` — layout raíz (providers, fuentes, tema)
- `src/app/index.tsx` — pantalla raíz provisional "Plany"
- `src/lib/firebase.ts` — `initFirebase()` lazy e idempotente: app, `auth`, `db`; emulador opcional
- `src/lib/auth-init.ts` / `auth-init.native.ts` — Auth web vs. nativo (AsyncStorage)
- `src/lib/env.ts` — lectura y validación de `EXPO_PUBLIC_FIREBASE_*`
- `src/theme/tokens.ts` — colores, tipografía, espaciado, radios, duraciones/easings de animación
- `src/components/ui/Button.tsx`, `Text.tsx`, `Screen.tsx` — base
- `firebase.json`, `.firebaserc.example`, `firestore.rules`, `firestore.indexes.json`
- `jest.config.js`, `jest.rules.config.js`, `tests/rules/base.rules.test.ts`
- `.env.example`, `README.md` (cómo correr en web y en celular)
- `package.json` — scripts `web`, `test`, `test:rules`, `lint`, `typecheck`

## Endpoints

No aplica (sin servidor propio; Firestore directo con reglas).

## Modelo de datos

Ninguno todavía. `firestore.rules`:
`match /{document=**} { allow read, write: if false; }`

## Flujo técnico paso a paso

1. Crear proyecto Expo (TS + Router) en la raíz del repo, sin pisar `spec/`, `docs/`, `.claude/`.
2. Instalar con `npx expo install`: `firebase`, `@react-native-async-storage/async-storage`, `react-native-reanimated`, `react-native-web`, `react-dom`.
3. Dev deps: `jest-expo`, `@testing-library/react-native`, `@firebase/rules-unit-testing`, `firebase-tools`.
4. Escribir tests de `env.ts`, `tokens.ts`, `Button` y reglas → fallan.
5. Implementar `env.ts`, `firebase.ts`, `tokens.ts`, componentes base.
6. Configurar emulador y `npm run test:rules`.
7. Verificar en web y en Expo Go.

## Verificación por criterio

| Criterio | Test | Tipo |
|---|---|---|
| C001-1 | `e2e/root.spec.ts` (Playwright, "C001-1") | E2E |
| C001-2 | `src/__tests__/index-screen.test.tsx › C001-2` (preset jest-expo/android) + verificación manual en Expo Go | componente + manual |
| C001-3 | `src/lib/env.test.ts › C001-3 falta project id` | unitario |
| C001-4 | `src/lib/firebase.test.ts › C001-4 emulador` | unitario |
| C001-5 | `src/theme/tokens.test.ts › C001-5` | unitario |
| C001-6 | `tests/rules/base.rules.test.ts › C001-6 deny by default` | integración (emulador) |
| C001-7 | `tests/project-scripts.test.ts › C001-7` + CI (`.github/workflows/ci-node.yml`) | unitario + CI |
| C001-8 | `src/components/ui/Button.test.tsx › C001-8` | componente |

## Consideraciones de seguridad específicas de esta feature

- `.env` en `.gitignore`; `.env.example` sin valores.
- Reglas deny-by-default desde el primer commit.
- El error de configuración nombra la variable faltante pero nunca imprime valores.
