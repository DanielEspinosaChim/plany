/**
 * Sistema de diseño de Plany — extraído de los sitios de referencia (en vivo, 2026-11-26):
 * - Vero New-York: base #F3F0ED / #181615, serif en mayúsculas mezclada con itálica.
 * - Disrupt: fondo #0D0D0D, display Syne 700/800 con tracking negativo.
 * - FARMform: #EDEBE4, Inter; Lenis.
 * - Vero/Bottega (fotografía): terracota y tierra cálida como acento.
 * Fuentes con licencia libre: Syne e Inter (las mismas de Disrupt/FARMform) e
 * Instrument Serif (equivalente libre de Louize Display / TT Ramillas, que son de pago).
 */
export const colors = {
  bone: '#FBFBFB', // Taras Yareha
  sand: '#F2F1EC', // Of Skin & Souls
  ink: '#111111',
  night: '#000000', // Naba Zabih
  graphite: '#6A6258', // Naba Zabih (taupe)
  clay: '#111111', // acento = negro: las referencias no usan color de UI
  cenote: '#95977F', // Naba Zabih (oliva apagado)
  gold: '#DBD8C7', // Naba Zabih (piedra)
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorName = keyof typeof colors;

/** Escala de 4 en 4: space(1) = 4, space(6) = 24. */
export const space = (n: number): number => n * 4;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
  12: 48,
  16: 64,
  24: 96,
  32: 128,
} as const;

export const radius = { none: 0, sm: 2, md: 16, lg: 28, pill: 999 } as const;

/** Nombres registrados por expo-font (ver src/app/_layout.tsx). */
export const fonts = {
  display: 'EBGaramond_400Regular',
  title: 'EBGaramond_500Medium',
  serif: 'EBGaramond_400Regular',
  serifItalic: 'EBGaramond_400Regular_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
} as const;

export const typeScale = {
  display: { fontSize: 64, lineHeight: 60, letterSpacing: -2.5 },
  title: { fontSize: 32, lineHeight: 34, letterSpacing: -1 },
  serif: { fontSize: 28, lineHeight: 32, letterSpacing: 0 },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 1.5 },
} as const;

export const motion = {
  duration: { fast: 200, base: 600, slow: 1200 },
  /** Curvas cubic-bezier para transiciones editoriales. */
  easing: {
    out: [0.16, 1, 0.3, 1] as const, // expo-out
    inOut: [0.76, 0, 0.24, 1] as const, // quart-in-out
  },
} as const;
