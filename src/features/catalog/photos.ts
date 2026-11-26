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
