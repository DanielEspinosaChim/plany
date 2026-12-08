# Plan — Landing nativa

## Archivos

| Archivo | Cambio |
| --- | --- |
| `src/features/home/homeContent.ts` | Nuevo. Funciones puras `homeCtas(session)` y `featuredVenues(venues, max = 3)`. |
| `src/features/home/homeContent.test.ts` | Nuevo. C014-2, C014-4. |
| `src/features/home/HomeSections.tsx` | Nuevo. `Hero`, `Events`, `FeaturedVenues`, `HowItWorks`, `Closing` (presentacionales; reciben datos y callbacks). |
| `src/app/index.tsx` | Reescrito. Contenedor: `useAuth`, `useAsync(listVenues)`, navegación; compone las secciones en un `ScrollView`. |
| `src/__tests__/home-screen.test.tsx` | Nuevo. C014-1, C014-3, C014-4 (navegación), C014-5, C014-6, C014-7. |
| `src/components/ui/heroImages.ts` | Agrega la clave `home` (cuadro `120`, `require`). Su test ya recorre todas las claves. |
| `src/app/index.web.tsx` | Sin cambios (C014-7). |

## Endpoints

No hay API HTTP propia. Única lectura:

| Operación | Ruta Firestore | Descripción |
| --- | --- | --- |
| `getDocs` (vía `listVenues`) | `venues where active == true` | Lectura pública ya permitida y probada en `tests/rules/` (003). |

## Modelo de datos

Sin colecciones ni campos nuevos. Se usa `Venue` (003): `id: string`, `name: string`,
`slug: string`, `type: VenueType`, `zone: Zone`, `eventTypes: EventType[]`,
`imageUrls: string[]`, `featured: boolean`, `active: boolean`.

Tipos nuevos (solo cliente):

```ts
type HomeHref = '/plan' | '/lugares' | '/login' | '/cuenta/reservas' | '/admin' | '/contacto';
type HomeCta = { label: string; href: HomeHref; primary?: boolean };
function homeCtas(s: { signedIn: boolean; role: 'client' | 'admin' | null }): HomeCta[];
function featuredVenues(venues: Venue[], max?: number): Venue[];
```

## Flujo técnico

1. `index.tsx` lee sesión (`useAuth`) y carga lugares con `useAsync(() => listVenues(db), [])`.
2. `homeCtas` decide los botones; `featuredVenues` recorta a 3 (featured primero).
3. `Hero` usa `heroSource('home')` a sangre con `heroTint`; titular escalado al ancho (misma fórmula que `Page`).
4. `Events` usa `landingExperiences()`; `HowItWorks` usa `HOW_IT_WORKS`.
5. Navegación con `router.push` (en nativo no hay CSS global que limpiar, a diferencia de la web).
6. Estados de lugares: `loading` → `Loading`; `error` → mensaje + «Ver todos los lugares»; lista vacía → se omite la sección.

## Seguridad

- Solo lectura pública ya cubierta por reglas; no se agregan escrituras.
- Imágenes remotas solo `https` (`remoteImage`), sin `javascript:`/`data:`.
- Sin secretos nuevos; sin `console.log`; errores de Firestore no se muestran crudos (mensaje fijo en español).
- Datos personales: ninguno (solo `role` para decidir el enlace «Admin»; el acceso real lo sigue protegiendo `GuardedStack` + reglas).

## Criterio → test

| Criterio | Test |
| --- | --- |
| C014-1 | `src/__tests__/home-screen.test.tsx` — «C014-1 portada con logo, titular y Arma tu plan → /plan» |
| C014-2 | `src/features/home/homeContent.test.ts` — «C014-2 botones según sesión y rol» |
| C014-3 | `src/__tests__/home-screen.test.tsx` — «C014-3 eventos con precio desde y navegación por tipo» |
| C014-4 | `src/features/home/homeContent.test.ts` — «C014-4 máximo 3, featured primero» + `home-screen` «C014-4 tarjeta abre /plan con el lugar» |
| C014-5 | `src/__tests__/home-screen.test.tsx` — «C014-5 error de lugares no rompe la portada» y «C014-5 sin lugares se omite la sección» |
| C014-6 | `src/__tests__/home-screen.test.tsx` — «C014-6 cuatro pasos numerados» |
| C014-7 | `src/__tests__/home-screen.test.tsx` — «C014-7 la landing web sigue en index.web.tsx» + verificación con `npx expo export -p web` y captura |
