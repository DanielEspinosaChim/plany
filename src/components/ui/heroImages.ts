import { Platform } from 'react-native';

/** Cuadros del video de la landing (public/hero/d) usados como fondo de cada sección de la app. */
export const HERO_FRAMES = {
  plan: '100',
  lugares: '020',
  contacto: '070',
  cuenta: '235',
  acceso: '200',
  admin: '160',
} as const;

export type HeroKey = keyof typeof HERO_FRAMES;

/** URL del cuadro en web; en nativo no hay carpeta public, así que la banda queda en negro. */
export function heroUri(key: HeroKey): string | null {
  return Platform.OS === 'web' ? `/hero/d/${HERO_FRAMES[key]}.webp` : null;
}
