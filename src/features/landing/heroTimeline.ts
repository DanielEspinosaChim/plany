/**
 * Timeline del hero con video-scroll.
 * El video (20 s, 24 fps) se exportó a 240 cuadros WebP (12 fps) en public/hero/{d,m}/NNN.webp.
 * Entre 10.8 s y 11.7 s el video generado tiene un corte con objetos deformándose:
 * lo tapa un velo de luz blanca más un titular a pantalla completa.
 */

export const HERO_DURATION = 20;
export const HERO_FRAME_COUNT = 240;

export type FrameSet = 'd' | 'm';

export interface HeroBeat {
  id: 'intro' | 'experiencias' | 'lugares' | 'velo' | 'pasos' | 'final';
  start: number;
  end: number;
}

export const HERO_BEATS: readonly HeroBeat[] = [
  { id: 'intro', start: 0, end: 3.3 },
  { id: 'experiencias', start: 3.8, end: 6.5 },
  { id: 'lugares', start: 6.9, end: 9.8 },
  { id: 'velo', start: 10.5, end: 12.4 },
  { id: 'pasos', start: 12.9, end: 16.4 },
  { id: 'final', start: 16.9, end: HERO_DURATION },
];

const FADE = 0.4;
const VEIL = { riseFrom: 10.3, full: 10.75, holdUntil: 11.75, gone: 12.3, max: 0.9 };

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export function progressFromScroll(scrolledPastTop: number, sectionHeight: number, viewportHeight: number): number {
  const range = sectionHeight - viewportHeight;
  if (range <= 0) return 0;
  return clamp01(scrolledPastTop / range);
}

export function timeAt(progress: number): number {
  return clamp01(progress) * HERO_DURATION;
}

export function frameIndexAt(progress: number): number {
  return Math.round(clamp01(progress) * (HERO_FRAME_COUNT - 1));
}

export function frameUrl(index: number, set: FrameSet): string {
  return `/hero/${set}/${String(index + 1).padStart(3, '0')}.webp`;
}

export function veilOpacityAt(t: number): number {
  if (t <= VEIL.riseFrom || t >= VEIL.gone) return 0;
  if (t < VEIL.full) return (VEIL.max * (t - VEIL.riseFrom)) / (VEIL.full - VEIL.riseFrom);
  if (t <= VEIL.holdUntil) return VEIL.max;
  return (VEIL.max * (VEIL.gone - t)) / (VEIL.gone - VEIL.holdUntil);
}

export function beatOpacity(t: number, beat: HeroBeat): number {
  if (t < beat.start || t > beat.end) return 0;
  const fadeIn = beat.start <= 0 ? 1 : clamp01((t - beat.start) / FADE);
  const fadeOut = beat.end >= HERO_DURATION ? 1 : clamp01((beat.end - t) / FADE);
  return Math.min(fadeIn, fadeOut);
}

/** Constante de tiempo de la inercia (ms): más alta = más suave y con más arrastre. */
export const SMOOTH_TAU_MS = 110;
const SNAP = 0.0005;

/** Acerca `current` a `target` con amortiguación exponencial, independiente de los FPS. */
export function smoothToward(current: number, target: number, dtMs: number): number {
  const next = current + (target - current) * (1 - Math.exp(-Math.max(0, dtMs) / SMOOTH_TAU_MS));
  return Math.abs(target - next) < SNAP ? target : next;
}

/** Posición (0..1) del scroll del hero donde un tramo ya se lee completo; sirve para los enlaces del menú. */
export function beatAnchorProgress(beat: HeroBeat): number {
  return clamp01((beat.start + FADE * 2) / HERO_DURATION);
}

export interface HeroChapter {
  label: string;
  href: string;
  beat: HeroBeat['id'];
}

/** Capítulos visibles abajo del video (patrón de navegación de Susie & Jay). */
export const HERO_CHAPTERS: readonly HeroChapter[] = [
  { label: 'Inicio', href: '#top', beat: 'intro' },
  { label: 'Experiencias', href: '#experiencias', beat: 'experiencias' },
  { label: 'Lugares', href: '#lugares', beat: 'lugares' },
  { label: 'Cómo funciona', href: '#como-funciona', beat: 'pasos' },
  { label: 'Reservar', href: '#reservar', beat: 'final' },
];

/** Índice del último capítulo cuyo tramo ya empezó en el segundo `t`. */
export function chapterIndexAt(t: number): number {
  let active = 0;
  HERO_CHAPTERS.forEach((chapter, i) => {
    const beat = HERO_BEATS.find((b) => b.id === chapter.beat);
    if (beat && t >= beat.start) active = i;
  });
  return active;
}
