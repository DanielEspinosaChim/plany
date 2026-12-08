import type { ImageSourcePropType } from 'react-native';

/** Cuadros del video de la landing (public/hero/d) usados como fondo de cada sección de la app. */
export const HERO_FRAMES = {
  home: '120',
  plan: '100',
  lugares: '020',
  contacto: '070',
  cuenta: '235',
  acceso: '200',
  admin: '160',
} as const;

export type HeroKey = keyof typeof HERO_FRAMES;

/** Empaquetados con require para que también existan en el APK (en nativo no hay carpeta public). */
const SOURCES: Record<HeroKey, ImageSourcePropType> = {
  home: require('../../../public/hero/d/120.webp'),
  plan: require('../../../public/hero/d/100.webp'),
  lugares: require('../../../public/hero/d/020.webp'),
  contacto: require('../../../public/hero/d/070.webp'),
  cuenta: require('../../../public/hero/d/235.webp'),
  acceso: require('../../../public/hero/d/200.webp'),
  admin: require('../../../public/hero/d/160.webp'),
};

export function heroSource(key: HeroKey): ImageSourcePropType {
  return SOURCES[key];
}
