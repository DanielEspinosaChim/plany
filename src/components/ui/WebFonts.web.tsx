import { fonts } from '@/theme/tokens';

/** Inter Tight en todas las rutas web (la landing la carga igual; React deduplica el <link>). */
export function WebFonts() {
  return <link rel="stylesheet" href={fonts.webStylesheet} precedence="default" />;
}
