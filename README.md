# Plany

Experiencias de pedida, despedida y cumpleaños en cenotes, haciendas y
hoteles con vista en Yucatán. Web + móvil con un solo código (Expo).

## Requisitos

- Node 22+ y npm
- Java 11+ (emulador de Firestore para `npm run test:rules`)
- App **Expo Go** en tu celular (Android/iOS)

## Arranque

```bash
npm install
cp .env.example .env      # llena la config de Firebase (o usa el emulador, abajo)
npx expo start            # escanea el QR con Expo Go; tecla "w" abre la web
```

### Sin proyecto de Firebase (emulador)

```env
EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-plany
EXPO_PUBLIC_USE_EMULATOR=true
EXPO_PUBLIC_EMULATOR_HOST=localhost   # en celular físico: IP LAN de tu PC
```

```bash
npm run emulators      # terminal 1: Auth (9099) + Firestore (8080)
npm run seed           # terminal 2: lugares, experiencias, extras y admin demo
npx expo start         # terminal 2: "w" abre la web, QR para Expo Go
```

Admin demo: `admin@plany.test` / contraseña por defecto del script
(`scripts/seed-emulator.mjs`, o define `SEED_ADMIN_PASSWORD`). Los datos del
emulador se borran al cerrarlo: vuelve a correr `npm run seed`.

### Correr en tu celular desde un ZIP

1. Comprime la carpeta **sin** `node_modules/`, `.expo/` ni `.env`.
2. En la PC de destino: descomprime, `npm install`, crea `.env`, `npx expo start`.
3. Celular y PC en la misma red Wi-Fi → escanea el QR con Expo Go.
   (APK instalable sin PC: feature 009, `eas build -p android --profile preview`.)

## Verificación

```bash
npm test              # Jest (preset Android)
npm run test:rules    # reglas de Firestore contra el emulador
npm run lint
npm run typecheck
npm run test:e2e      # Playwright contra la web
```

## Primer admin

Regístrate en la app y, en Firebase Console → Firestore → `users/{tu uid}`,
cambia `role` a `"admin"` (feature 002).

## Proceso

Spec-Driven Development: ver `CLAUDE.md`, `spec/` y `docs/`.
