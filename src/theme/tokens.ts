/**
 * Sistema de diseño de Plany, extraído de las referencias del usuario:
 * - pda.archi: foto a sangre, texto blanco neo-grotesco, palabras repartidas a lo ancho, pill oscuro.
 * - wschupfer.com (WSM): fondo blanco puro, negro, wordmark geométrico, collage editorial asimétrico.
 * Sin cremas, sin serif, sin degradados. El único color fuerte es el turquesa del propio video.
 */

export const colors = {
  white: '#FFFFFF',
  black: '#111111',
  gray: '#8C8C8C',
  line: '#E4E4E4',
  /** Fondo de tarjetas (Templatehouse). */
  surface: '#EEEEEE',
  /** Mapa en malla (Susie & Jay): contorno y retícula. */
  mapStroke: '#B5B5B5',
  mapGrid: '#E2E2E2',
  mapBg: '#FAFAFA',
  /** Línea fina sobre video. */
  lineOnVideo: 'rgba(255, 255, 255, 0.35)',
  /** Velo que tapa el corte del video. */
  veil: '#FFFFFF',
  /** Tinte que baja un poco la luz del video para leer texto blanco. */
  videoTint: 'rgba(0, 0, 0, 0.18)',
  textShadow: 'rgba(0, 0, 0, 0.25)',
  /** Menú en cápsula translúcida sobre el video. */
  glass: 'rgba(0, 0, 0, 0.22)',
  glassLine: 'rgba(255, 255, 255, 0.18)',
  /** Banda con foto en las pantallas de la app: tinte para leer texto blanco. */
  heroTint: 'rgba(0, 0, 0, 0.34)',
  whiteMuted: 'rgba(255, 255, 255, 0.75)',
} as const;

export const fonts = {
  sans: "'Inter Tight', 'Helvetica Neue', Arial, sans-serif",
  /** Hoja de Google Fonts (solo web). */
  webStylesheet: 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap',
} as const;

export const type = {
  mega: 'clamp(5rem, 22vw, 24rem)',
  hero: 'clamp(2.6rem, 6.4vw, 7rem)',
  title: 'clamp(1.8rem, 3.4vw, 3.4rem)',
  row: 'clamp(1.3rem, 2.2vw, 2.1rem)',
  body: '0.95rem',
  small: '0.78rem',
  nav: '1rem',
} as const;

export const space = {
  gutter: 'clamp(1rem, 2.2vw, 2rem)',
  section: 'clamp(5rem, 12vw, 10rem)',
} as const;

export const radius = {
  card: '18px',
} as const;

export const motion = {
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeInOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  fast: '250ms',
  base: '600ms',
  slow: '1000ms',
} as const;

/** Alto de la sección del video en múltiplos del viewport (cuánto scroll dura el video). */
export const heroScrollLength = { desktop: 9, mobile: 7 } as const;

/**
 * Escala numérica para pantallas de la app (React Native, web y móvil).
 * Mismo sistema que la landing: blanco, negro, gris, pill oscuro, tarjetas #EEEEEE.
 */
export const ui = {
  /** Paso base de espaciado: ui.s(n) = 4·n px. */
  s: (n: number) => n * 4,
  font: { xs: 12, sm: 14, md: 16, lg: 20, xl: 32, xxl: 56 },
  radius: { card: 18, pill: 999 },
  maxWidth: { form: 480, page: 1180 },
  danger: '#B42318',
  ok: '#1F6F43',
} as const;
