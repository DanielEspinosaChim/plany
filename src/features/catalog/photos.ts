/**
 * Fotos de ejemplo — Wikimedia Commons, licencias libres (créditos en docs/creditos-fotos.md).
 * CC BY / CC BY-SA exigen atribución; se reemplazan por fotos propias desde el panel admin.
 */
const W = 'https://thumb.wikimedia.org/wikipedia/commons/thumb';
const U = 'https://upload.wikimedia.org/wikipedia/commons';

export const PHOTOS = {
  cenoteZaci: `${W}/d/d9/Cenote_Zaci%2C_Valladolid_de_Yucatan%2C_Julio_2012_03.jpg/1920px-Cenote_Zaci%2C_Valladolid_de_Yucatan%2C_Julio_2012_03.jpg`,
  cenoteZaci2: `${W}/c/c9/Cenote_Zaci%2C_Valladolid_de_Yucatan%2C_Julio_2012_01.jpg/1920px-Cenote_Zaci%2C_Valladolid_de_Yucatan%2C_Julio_2012_01.jpg`,
  cenoteSuytun: `${W}/f/f5/Cenote_Suytun_2009_04.jpg/1920px-Cenote_Suytun_2009_04.jpg`,
  cenoteSuytun2: `${W}/6/6d/Cenote_Suytun_2009_06.jpg/1920px-Cenote_Suytun_2009_06.jpg`,
  cenoteIkKil: `${W}/1/14/Cenote_Ik_Kil%2C_Yucatan%2C_Dec_2011_-_06.jpg/1920px-Cenote_Ik_Kil%2C_Yucatan%2C_Dec_2011_-_06.jpg`,
  cenoteIkKil2: `${U}/5/54/Cenote_Ik_Kil%2C_Yucatan%2C_Dec_2011_-_05.jpg`,
  izamal: `${W}/2/21/Izamal_II.jpg/1920px-Izamal_II.jpg`,
  hacienda1924: `${W}/4/41/Hacienda_Chichen%2C_Yucatan%2C_Mexico%2C_Feb_1924.tif/lossy-page1-1920px-Hacienda_Chichen%2C_Yucatan%2C_Mexico%2C_Feb_1924.tif.jpg`,
  valladolid: `${W}/1/16/Calle_37_x_Calle_36_Valladolid%2C_Yucat%C3%A1n.jpg/1920px-Calle_37_x_Calle_36_Valladolid%2C_Yucat%C3%A1n.jpg`,
  meridaNoche: `${U}/a/a6/Catedral_de_M%C3%A9rida%2C_Yucat%C3%A1n_de_noche.jpg`,
  meridaZocalo: `${W}/8/81/Merida_Zocolo_a_noche_Enero_2012.jpg/1920px-Merida_Zocolo_a_noche_Enero_2012.jpg`,
  tulumParaiso: `${W}/9/90/Playa_Paraiso%2C_Tulum_QR_Oct_2023.jpg/1920px-Playa_Paraiso%2C_Tulum_QR_Oct_2023.jpg`,
  tulumRuinas: `${U}/c/cc/Playa_Ruinas_-_Tulum_Maya_site_QR_Feb_2020.jpg`,
  progreso: `${W}/4/4e/Muelle_Altura_Progreso_3.JPG/1920px-Muelle_Altura_Progreso_3.JPG`,
} as const;

/** Copias locales (public/fotos, 1280 px) para la web: no dependen de los límites de Wikimedia. */
export const LOCAL = {
  cenoteSuytun: '/fotos/cenote-suytun.jpg',
  cenoteZaci: '/fotos/cenote-zaci-2.jpg',
  cenoteIkKil: '/fotos/cenote-ikkil.jpg',
  cenoteIkKil2: '/fotos/cenote-ikkil-2.jpg',
  izamal: '/fotos/izamal.jpg',
  valladolid: '/fotos/valladolid.jpg',
  meridaNoche: '/fotos/merida-noche.jpg',
  meridaZocalo: '/fotos/merida-zocalo.jpg',
} as const;

/** Fotos de boda/pedida — Unsplash vía Wikimedia Commons, CC0 (dominio público). */
const B = '/fotos/boda';
export const BODA = {
  parejaAcantilado: `${B}/pareja-acantilado.jpg`,
  novioAnillo: `${B}/novio-anillo.jpg`,
  noviaAbrazo: `${B}/novia-abrazo.jpg`,
  noviaSonrie: `${B}/novia-sonrie.jpg`,
  noviosCaminan: `${B}/novios-caminan.jpg`,
  noviosPasto: `${B}/novios-pasto.jpg`,
  noviaMuelle: `${B}/novia-muelle.jpg`,
  recepcion: `${B}/recepcion.jpg`,
  parejaSentada: `${B}/pareja-sentada.jpg`,
  besoAnillo: `${B}/beso-anillo.jpg`,
  anilloCompromiso: `${B}/anillo-compromiso.jpg`,
  amigasAnillo: `${B}/amigas-anillo.jpg`,
  noviaCascada: `${B}/novia-cascada.jpg`,
} as const;

/** Fotos del hero. */
export const HERO_PHOTOS = [
  BODA.besoAnillo,
  BODA.noviaSonrie,
  LOCAL.cenoteSuytun,
  BODA.parejaAcantilado,
  BODA.anilloCompromiso,
  BODA.noviosCaminan,
  LOCAL.izamal,
  BODA.noviaAbrazo,
];

/** Foto de fondo por momento. */
export const MOMENT_PHOTOS = {
  pedida: BODA.besoAnillo,
  despedida: BODA.amigasAnillo,
  cumpleanos: BODA.recepcion,
} as const;

/** Foto para un lugar: la suya si tiene; si no, una local según su slug o tipo. */
const BY_SLUG: Record<string, string> = {
  'cenote-valladolid': '/fotos/cenote-zaci-2.jpg',
  'cenote-homun': '/fotos/cenote-suytun.jpg',
  'hacienda-izamal': '/fotos/izamal.jpg',
  'rooftop-merida': '/fotos/merida-noche.jpg',
  'playa-progreso': '/fotos/boda/novia-muelle.jpg',
  'hotel-tulum': '/fotos/boda/pareja-acantilado.jpg',
  'hotel-chichen': '/fotos/cenote-ikkil.jpg',
};
const BY_TYPE: Record<string, string> = {
  cenote: '/fotos/cenote-suytun.jpg',
  hacienda: '/fotos/izamal.jpg',
  hotel: '/fotos/boda/pareja-acantilado.jpg',
  playa: '/fotos/boda/novia-muelle.jpg',
  rooftop: '/fotos/merida-noche.jpg',
};
export function venuePhoto(v: { slug: string; type: string; imageUrls: string[] }): string {
  return v.imageUrls[0] ?? BY_SLUG[v.slug] ?? BY_TYPE[v.type] ?? '/fotos/cenote-suytun.jpg';
}
