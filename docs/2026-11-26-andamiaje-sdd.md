# 2026-11-26 — Andamiaje SDD inicial

## Qué se hizo
- Entrevista SDD y constitución (`spec/constitution/`: misión, stack, roadmap 000–009).
- Specs completas (spec + plan + tasks): 001-fundaciones, 002-cuentas-y-roles, 003-catalogo; 000 checklist de seguridad.
- Arnés instalado (base + dev, ligero, CI node): 9 hooks, 8 comandos, 5 skills, guards 57/57 ok, pre-commit activo.
- Subagentes: coordinador, implementador, tester, auditor-seguridad (+ code-reviewer del paquete dev), con contexto de Plany.
- `.mcp.json` con Firebase MCP y Playwright; Context7 ya estaba a nivel usuario.
- `git init` (rama `main`, sin remoto).

## Qué quedó pendiente
- Revisar specs 001–003 hasta "LISTO PARA IMPLEMENTAR".
- Crear proyecto en Firebase Console y llenar `.env`.
- Confirmar tipografías (Awwwards no las lista en las fichas de los 5 sitios).
- Instalar Java 11+ para el emulador de Firestore.
- Validar supuestos de negocio: precios de paquetes demo, anticipo 30 %, aviso de privacidad (LFPDPPP).

## Decisiones tomadas
- Expo universal (un código web + móvil) en vez de Next.js + Expo o Flutter: menos superficie; landing con `*.web.tsx` + GSAP/Framer Motion.
- Anticipo manual confirmado por admin; sin pasarela en el MVP.
- Rol en `users/{uid}.role` (no custom claims) para no requerir Cloud Functions; migrar si se agregan.
- Inspiración visual exclusiva: bottega53.com, verostudio.com, madetodisrupt.com, farmform.be, estudioniksen.com — paleta #F3F0ED / #181615 / #ECEAE3.
- Flujo git en modo local (`merge --no-ff`).
