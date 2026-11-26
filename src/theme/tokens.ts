/**
 * Sistema de diseño de Plany.
 * Paleta tomada exclusivamente de los sitios de referencia
 * (Vero New-York, FARMform, Bottega 53, Estudio Niksen): neutros cálidos
 * casi monocromos, mucho aire y tipografía editorial.
 */
export const colors = {
  bone: '#F3F0ED', // fondo principal (Vero)
  sand: '#ECEAE3', // superficies secundarias (FARMform)
  ink: '#181615', // texto y fondos oscuros (Vero)
  graphite: '#404040', // texto secundario (Bottega 53)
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

export const radius = { none: 0, sm: 2, pill: 999 } as const;

// <!-- REVISAR --> Tipografías finales pendientes: las fichas de Awwwards no
// las listan. Mientras tanto, serif del sistema para display y sans para texto.
export const fonts = {
  display: 'serif',
  body: 'System',
} as const;

export const typeScale = {
  display: { fontSize: 64, lineHeight: 64, letterSpacing: -2 },
  title: { fontSize: 32, lineHeight: 36, letterSpacing: -0.5 },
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
