# Trazabilidad spec → test

Generado por `scripts/trazabilidad.py`; no editar a mano.
CI falla si está desactualizado.

Criterios: 62 · cubiertos: 62 · sin test en features activas: 0

| Criterio | Feature | Estado | Tests |
|---|---|---|---|
| C001-3 | 001-fundaciones | cubierto | src/lib/env.test.ts, src/lib/firebase.test.ts |
| C001-4 | 001-fundaciones | cubierto | src/lib/env.test.ts, src/lib/firebase.test.ts |
| C001-6 | 001-fundaciones | cubierto | tests/rules/base.rules.test.ts |
| C001-7 | 001-fundaciones | cubierto | tests/project-scripts.test.ts |
| C002-1 | 002-cuentas-y-roles | cubierto | src/features/auth/service.test.ts, tests/rules/users.rules.test.ts |
| C002-2 | 002-cuentas-y-roles | cubierto | src/features/auth/service.test.ts |
| C002-3 | 002-cuentas-y-roles | cubierto | src/features/auth/schemas.test.ts |
| C002-4 | 002-cuentas-y-roles | cubierto | src/features/auth/service.test.ts |
| C002-5 | 002-cuentas-y-roles | cubierto | src/features/auth/guard.test.ts |
| C002-6 | 002-cuentas-y-roles | cubierto | src/features/auth/guard.test.ts |
| C002-7 | 002-cuentas-y-roles | cubierto | tests/rules/users.rules.test.ts |
| C002-8 | 002-cuentas-y-roles | cubierto | tests/rules/users.rules.test.ts |
| C002-9 | 002-cuentas-y-roles | cubierto | src/features/auth/service.test.ts |
| C002-10 | 002-cuentas-y-roles | cubierto | src/features/auth/service.test.ts, tests/rules/users.rules.test.ts |
| C002-11 | 002-cuentas-y-roles | cubierto | src/features/auth/google.web.test.ts, tests/rules/users.rules.test.ts |
| C002-12 | 002-cuentas-y-roles | cubierto | src/features/auth/schemas.test.ts, src/features/auth/service.test.ts |
| C003-1 | 003-catalogo | cubierto | tests/rules/catalog.rules.test.ts |
| C003-2 | 003-catalogo | cubierto | tests/rules/catalog.rules.test.ts |
| C003-3 | 003-catalogo | cubierto | src/features/catalog/pricing.test.ts, tests/rules/catalog.rules.test.ts |
| C003-4 | 003-catalogo | cubierto | src/features/catalog/pricing.test.ts |
| C003-5 | 003-catalogo | cubierto | src/features/catalog/pricing.test.ts |
| C003-6 | 003-catalogo | cubierto | src/features/catalog/pricing.test.ts |
| C003-7 | 003-catalogo | cubierto | tests/rules/catalog.rules.test.ts |
| C003-8 | 003-catalogo | cubierto | tests/rules/catalog.rules.test.ts |
| C003-9 | 003-catalogo | cubierto | tests/rules/catalog.rules.test.ts |
| C003-10 | 003-catalogo | cubierto | src/lib/money.test.ts |
| C010-1 | 010-seguridad-operaciones | cubierto | src/features/booking/logic.test.ts, tests/rules/operacion.rules.test.ts |
| C010-2 | 010-seguridad-operaciones | cubierto | src/features/booking/logic.test.ts, tests/rules/operacion.rules.test.ts |
| C010-3 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-4 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-5 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-6 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-7 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-8 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-9 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-10 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-11 | 010-seguridad-operaciones | cubierto | tests/rules/operacion.rules.test.ts |
| C010-12 | 010-seguridad-operaciones | cubierto | tests/rules/users.rules.test.ts |
| C013-1 | 013-app-funcional | cubierto | src/features/navigation/navLinks.test.ts |
| C013-2 | 013-app-funcional | cubierto | src/__tests__/auth-screens.test.tsx, src/lib/userMessage.test.ts |
| C013-3 | 013-app-funcional | cubierto | src/__tests__/auth-screens.test.tsx |
| C013-4 | 013-app-funcional | cubierto | src/__tests__/guard-screen.test.tsx |
| C013-5 | 013-app-funcional | cubierto | src/__tests__/plan-screen.test.tsx, src/components/ui/Calendar.test.tsx, src/components/ui/calendarGrid.test.ts |
| C013-6 | 013-app-funcional | cubierto | src/__tests__/plan-screen.test.tsx |
| C013-7 | 013-app-funcional | cubierto | src/__tests__/carrito-screen.test.tsx |
| C013-8 | 013-app-funcional | cubierto | src/features/contact/contactLinks.test.ts |
| C013-9 | 013-app-funcional | cubierto | src/features/landing/appRoutes.test.ts, src/features/landing/htmlTemplate.test.ts |
| C013-10 | 013-app-funcional | cubierto | src/__tests__/reservas-screen.test.tsx |
| C013-11 | 013-app-funcional | cubierto | src/components/ui/heroImages.test.ts, src/components/ui/remoteImage.test.ts |
| C013-12 | 013-app-funcional | cubierto | src/components/ui/Page.test.tsx |
| C014-1 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx |
| C014-2 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx, src/features/home/homeContent.test.ts |
| C014-3 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx |
| C014-4 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx, src/features/home/homeContent.test.ts |
| C014-5 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx |
| C014-6 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx |
| C014-7 | 014-landing-nativa | cubierto | src/__tests__/home-screen.test.tsx |
| C015-1 | 015-app-web-completa | cubierto | src/features/webshell/WebShell.test.tsx |
| C015-2 | 015-app-web-completa | cubierto | src/features/webshell/navDecision.test.ts |
| C015-3 | 015-app-web-completa | cubierto | src/features/webshell/WebShell.test.tsx |
| C015-4 | 015-app-web-completa | cubierto | src/features/webshell/WebShell.test.tsx |
| C015-5 | 015-app-web-completa | cubierto | src/features/auth/inApp.test.ts |
