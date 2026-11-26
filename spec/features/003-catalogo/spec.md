# Spec — Catálogo (lugares, experiencias, paquetes y extras)

## Qué hace

Define y muestra el catálogo: **lugares** (cenotes, hoteles con vista,
haciendas, playas, rooftops) con zona y recargo; **experiencias** por tipo
de evento (pedida, despedida, cumpleaños) con **paquetes por nivel**
(Esencial / Romántico / Premium); y **extras** (fotógrafo, música,
decoración floral, cena, etc.). Incluye listado con filtros y pantallas de
detalle, públicas (sin sesión) en web y móvil. La escritura es solo de
admin (el CRUD con UI llega en 004).

## Nivel de riesgo

Mediano — lógica de precios y reglas de escritura solo-admin, sin datos personales.

## Módulos que toca

- [x] Backend (colecciones, reglas de lectura pública/escritura admin, índices)
- [x] Frontend (listados, filtros, detalle, tarjeta de lugar)
- [ ] Datos / ML / LLM

## Depende de

- 001-fundaciones
- 002-cuentas-y-roles (helper `isAdmin()` en reglas)

## Fuera de alcance

- UI de alta/edición (004-panel-admin).
- Configurador, carrito y disponibilidad por fecha (006).
- Subida de imágenes a Storage: el MVP usa URLs `https://` capturadas por el admin.
- Precios por temporada.

## Supuestos de negocio (ajustables por el admin)

Supuesto: precios base de paquetes — Esencial $3,000, Romántico $6,500,
Premium $12,000 MXN; el recargo por lugar va de $0 a $3,000 MXN. Son
**datos demo**, no tarifas reales. <!-- REVISAR con el equipo -->

## Criterios de aceptación

1. **Dado** lugares activos e inactivos en Firestore, **cuando** un
   visitante sin sesión abre `/lugares`, **entonces** ve solo los activos,
   ordenados por `featured` y luego por nombre.
2. **Dado** el listado, **cuando** filtra por zona "Valladolid" y tipo
   "cenote", **entonces** solo ve lugares con `zone == "Valladolid"` y
   `type == "cenote"`; sin resultados ve "No hay lugares con esos filtros".
3. **Dado** `/experiencias?evento=pedida`, **cuando** carga, **entonces**
   ve solo experiencias activas con `eventType == "pedida"` y, en cada una,
   el precio "desde" = paquete más barato (ej. `$3,000 MXN`).
4. **Dado** un lugar con `surcharge: 1500` y un paquete de `6500`,
   **cuando** se calcula `quotePrice({tier, venue, addons: []})`,
   **entonces** devuelve `{ subtotal: 8000, deposit: 2400 }`
   (anticipo = 30 % redondeado a pesos). Supuesto: anticipo 30 % <!-- REVISAR -->.
5. **Dado** extras de `$1,200` y `$800`, **cuando** se agregan al ejemplo
   anterior, **entonces** `subtotal = 10000` y `deposit = 3000`.
6. **Dado** un extra inactivo o no permitido para el tipo de evento,
   **cuando** se pasa a `quotePrice`, **entonces** lanza
   `PricingError("Extra no disponible")`.
7. **Dado** `/lugares/{slug}` de un lugar inexistente o inactivo,
   **cuando** se abre, **entonces** muestra "Lugar no encontrado" y un
   enlace a `/lugares`.
8. **Dado** un usuario `client` o anónimo, **cuando** intenta crear,
   editar o borrar en `venues`, `experiences` o `addons`, **entonces**
   Firestore lo rechaza; un `admin` sí puede.
9. **Dado** un admin, **cuando** escribe un lugar con `surcharge` negativo,
   `imageUrls` no `https://` o `name` vacío, **entonces** Firestore lo rechaza.
10. **Dado** precios en MXN, **cuando** se muestran, **entonces** usan
    formato `es-MX` (`$12,000 MXN`).
