# Spec — Fundaciones (proyecto Expo universal + Firebase + sistema de diseño)

## Qué hace

Crea el proyecto Expo con Expo Router que corre en web y en celular, el
cliente de Firebase inicializado desde variables de entorno, el sistema de
diseño (tokens de color, tipografía y espaciado derivados de la
inspiración) y la infraestructura de pruebas (Jest + emulador de Firestore).

## Nivel de riesgo

Mediano — muchos archivos y decisiones de base, pero sin datos de usuarios
ni permisos todavía.

## Módulos que toca

- [x] Backend (config Firebase, `firestore.rules` inicial cerrada, emulador)
- [x] Frontend (proyecto Expo, layout raíz, tokens, componentes base)
- [ ] Datos / ML / LLM

## Depende de

- Ninguna

## Fuera de alcance

- Pantallas de negocio (catálogo, auth, admin, landing animada).
- Builds de producción (feature 009).
- Fuentes tipográficas finales: se dejan placeholders del sistema
  marcados `<!-- REVISAR -->` hasta confirmar tipografías.

## Criterios de aceptación

3. **Dado** que falta `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, **cuando** se
   llama `initFirebase()` de `src/lib/firebase.ts`, **entonces** lanza
   `ConfigError("Falta EXPO_PUBLIC_FIREBASE_PROJECT_ID")` (sin imprimir
   otros valores).
4. **Dado** `EXPO_PUBLIC_USE_EMULATOR=true`, **cuando** se inicializa
   Firebase, **entonces** Firestore y Auth se conectan a
   `EXPO_PUBLIC_EMULATOR_HOST` (default `localhost`) en 8080 / 9099.
6. **Dado** `firestore.rules` inicial, **cuando** un usuario anónimo
   intenta leer o escribir cualquier colección, **entonces** es rechazado
   (deny-by-default).
7. **Dado** el repo, **cuando** se corren `npm test`, `npm run lint`,
   `npm run typecheck` y `npm run test:rules`, **entonces** los cuatro
   terminan en verde.

## Criterios retirados (frontend eliminado el 2026-11-26)

El frontend se eliminó a petición del usuario para rehacerlo. Se reescriben con la nueva UI.

- C001-1: **Dado** el repo recién clonado con `.env` lleno, **cuando** se corre `npx expo start --web`, **entonces** abre una página raíz con el texto "Plany" sin errores en consola. Ejemplo: `GET /` → título "Plany".
- C001-2: **Dado** el mismo repo, **cuando** se renderiza `src/app/index.tsx` con el preset nativo de `jest-expo` (Android), **entonces** muestra "Plany" sin errores. Además se verifica a mano en Expo Go y se deja evidencia en `docs/`.
- C001-5: **Dado** el módulo `src/theme/tokens.ts`, **cuando** se lee, **entonces** expone `colors.bone = "#F3F0ED"`, `colors.ink = "#181615"`, `colors.sand = "#ECEAE3"` y una escala de espaciado de 4 en 4.
- C001-8: **Dado** un componente `<Button variant="primary">`, **cuando** se presiona, **entonces** llama `onPress` una vez; con `disabled` no la llama.
