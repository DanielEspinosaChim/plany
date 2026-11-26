# Plan — Catálogo

## Enfoque técnico

Tres colecciones planas en Firestore con lectura pública de documentos
activos y escritura solo admin. La lógica de precio vive en una función
pura `quotePrice` (testeable sin Firebase) que reusarán el configurador
(006) y las reservas (007). Precios en **enteros de pesos MXN** (sin
flotantes). Pantallas con Expo Router; la tarjeta de lugar sigue la
estética editorial (imagen grande, tipografía, mucho aire).

## Archivos a crear/modificar

- `src/features/catalog/types.ts` — `Venue`, `Experience`, `Tier`, `Addon`, enums `EventType`, `VenueType`, `Zone`
- `src/features/catalog/schemas.ts` — zod de cada entidad
- `src/features/catalog/pricing.ts` — `quotePrice`, `PricingError`, `DEPOSIT_RATE`
- `src/features/catalog/repo.ts` — `listVenues(filters)`, `getVenueBySlug`, `listExperiences(eventType)`, `listAddons(eventType)`
- `src/lib/money.ts` — `formatMXN`
- `src/app/lugares/index.tsx`, `src/app/lugares/[slug].tsx`
- `src/app/experiencias/index.tsx`, `src/app/experiencias/[id].tsx`
- `src/features/catalog/components/VenueCard.tsx`, `Filters.tsx`
- `firestore.rules` — bloques `venues`, `experiences`, `addons`
- `firestore.indexes.json` — `venues(active, zone, type, featured desc, name)`
- `src/features/catalog/demo-data.ts` — datos demo (los carga 004)

## Endpoints

No aplica (Firestore directo).

## Modelo de datos

`venues/{id}`

| Campo | Tipo | Notas |
|---|---|---|
| name | string | 2–80 |
| slug | string | único, `^[a-z0-9-]+$` |
| type | string | `cenote` \| `hotel` \| `hacienda` \| `playa` \| `rooftop` |
| zone | string | `Mérida` \| `Valladolid` \| `Tulum` \| `Izamal` \| `Progreso` \| `Homún` \| `Chichén Itzá` \| `Otra` |
| description | string | ≤ 2000 |
| imageUrls | string[] | 0–10, cada una `https://` |
| capacity | int | 1–500 |
| surcharge | int | 0–50000 (MXN) |
| eventTypes | string[] | subconjunto de `pedida`, `despedida`, `cumpleanos` |
| featured | bool | |
| active | bool | |
| updatedAt | timestamp | |

`experiences/{id}`: `name`, `eventType`, `description`, `tiers[]` (`{id: esencial|romantico|premium, name, price:int, includes: string[]}` 1–3), `active`, `updatedAt`.

`addons/{id}`: `name`, `price:int`, `eventTypes[]`, `active`, `updatedAt`.

## Flujo técnico paso a paso

1. Tests de `pricing.ts` (C003-4, 5, 6) y `money.ts` (C003-10) → implementar.
2. Tests de reglas (C003-8, 9) → implementar reglas con `isAdmin()` de 002.
3. `repo.ts` con queries tipadas + índice compuesto; tests contra emulador (C003-1, 2, 3).
4. Pantallas y componentes; test de detalle inexistente (C003-7).
5. Datos demo (`demo-data.ts`) con 6–8 lugares de zonas distintas, 3 experiencias (una por evento) y 6 extras. Supuesto: nombres de lugares genéricos ("Cenote demo Valladolid"), sin marcas reales.

## Verificación por criterio

| Criterio | Test | Tipo |
|---|---|---|
| C003-1 | `src/features/catalog/repo.test.ts › C003-1` | integración |
| C003-2 | `repo.test.ts › C003-2` + `src/__tests__/lugares/index.test.tsx` | integración + componente |
| C003-3 | `repo.test.ts › C003-3` | integración |
| C003-4 | `src/features/catalog/pricing.test.ts › C003-4` | unitario |
| C003-5 | `pricing.test.ts › C003-5` | unitario |
| C003-6 | `pricing.test.ts › C003-6` | unitario |
| C003-7 | `src/__tests__/lugares/[slug].test.tsx › C003-7` | componente |
| C003-8 | `tests/rules/catalog.rules.test.ts › C003-8` | reglas |
| C003-9 | `catalog.rules.test.ts › C003-9` | reglas |
| C003-10 | `src/lib/money.test.ts › C003-10` | unitario |

## Consideraciones de seguridad específicas de esta feature

- Lectura pública solo de documentos `active == true` (las reglas y las
  queries deben coincidir, si no Firestore rechaza la query).
- URLs de imagen validadas `https://` en reglas y cliente (XSS / mixed content).
- Sin `dangerouslySetInnerHTML` para descripciones.
- El precio que se cobra se recalcula siempre con `quotePrice` y datos del
  catálogo, nunca se confía en un precio enviado desde la UI (aplica en 006/007).
