# 2026-12-07 — Prompts para el video-scroll del nuevo frontend (Gemini / Veo) · v2

## Decisiones
- El hero del frontend nuevo es un **video-scroll**: un solo plano de cámara continuo que avanza con el scroll.
- Se genera en Gemini: primero las imágenes clave (keyframes) y luego clips de video con cuadro inicial y final, de **10 s como máximo**.
- **v2:** el usuario rechazó el estilo verde y rural. La nueva dirección es un look blanco, marfil, piedra caliza y champán: lujo editorial de hotel boutique. Yucatán se reconoce por la arquitectura (encalado, chukum, arcos coloniales) y por el agua turquesa del cenote, que es el único acento de color. Nada de selva.
- Las transiciones evitan la selva: de la alberca al cenote se pasa **por el agua**, y del cenote a la hacienda con un **fundido a luz blanca**.
- **Alcance final (decisión del usuario):** solo K1, K2 y C1, unos 10 s. El video-scroll es una sección del hero; el resto de la web va en secciones normales. K3 a K5 y C2 a C4 quedan descartados.

## Continuidad
1. Todas las imágenes se generan en el mismo chat de Gemini, adjuntando siempre la anterior.
2. Cada clip va de K(n), cuadro inicial, a K(n+1), cuadro final.
3. Formato 16:9. Las personas aparecen de espaldas o a lo lejos.

## Bloque de estilo (imágenes)
```
STYLE: High-end luxury editorial photography, Mérida and Yucatán, Mexico. Bright, airy, high-key light. Shot on 35mm, Fujifilm Pro 400H look, soft diffused daylight, subtle film grain, shallow depth of field. Palette: ivory white, warm off-white, limestone, sand, champagne gold, natural linen; clear turquoise water as the only accent color. Architecture: whitewashed colonial walls, smooth chukum plaster, stone arches, high ceilings, sheer white curtains. Minimal vegetation: only a few sculptural palms or agaves as accents; no jungle, no dense greenery. Quiet luxury, refined, calm, five-star boutique hotel feel. People only seen from behind or far away. No text, no logos, no watermarks. AVOID: green-dominant frames, rustic or rural look, CGI look, oversaturation, fantasy glow, floating particles, bokeh orbs, heavy lens flares, gradients.
```

## Bloque de estilo (video)
```
STYLE: High-end luxury editorial film, Yucatán, 35mm Fujifilm Pro 400H look, bright airy high-key light, subtle film grain. Palette: ivory, off-white, limestone, sand, champagne gold; turquoise water as the only accent. Whitewashed architecture, minimal vegetation, no jungle. Quiet luxury, calm. No text, no logos. AVOID: green-dominant frames, rural look, CGI look, oversaturation, fantasy glow, floating particles, lens flares, morphing objects.
```

## Keyframes
- **K1 · Hero:** patio de hacienda-hotel encalado con alberca de chukum turquesa.
- **K2 · Pedida:** cenote de piedra clara, plataforma con rosas blancas y velas marfil.
- **K3 · Despedida:** arcos blancos en golden hour, mesa larga con lino blanco y champán.
- **K4 · Cumpleaños:** terraza blanca en Mérida al atardecer. Opcional, todavía sin prompt.
- **K5 · Cierre y CTA:** de noche. Opcional, todavía sin prompt.

## Clips
- **C1 · K1 → K2:** la cámara avanza a la alberca, se sumerge y sale en el cenote.
- **C2 · K2 → K3:** la cámara sube hacia la abertura de luz y un fundido blanco se resuelve en los arcos de la hacienda.

Los prompts completos y listos para pegar se entregaron en el chat del 2026-12-07. Usan los bloques de estilo de arriba.

## Pendiente
- Generar K1 a K3, C1 y C2 (usuario).
- Spec del frontend nuevo (`/nueva-feature`).
- Actualizar CLAUDE.md: rutas y tema borrados, y las referencias visuales que cambiaron.
