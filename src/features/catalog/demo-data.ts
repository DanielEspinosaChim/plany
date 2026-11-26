import { PHOTOS } from './photos';
import type { Addon, Experience, Venue } from './types';

/**
 * Datos DEMO (los carga el panel admin en 004). Nombres genéricos, sin
 * marcas ni lugares reales. Supuesto: precios ilustrativos, no tarifas.
 */
type Seed<T> = Omit<T, 'id'> & { id: string };

export const DEMO_VENUES: Seed<Venue>[] = [
  { id: 'cenote-valladolid', name: 'Cenote demo Valladolid', slug: 'cenote-valladolid', type: 'cenote', zone: 'Valladolid', description: 'Cenote abierto con luz natural al atardecer, ideal para una pedida íntima.', imageUrls: [PHOTOS.cenoteZaci, PHOTOS.cenoteZaci2], capacity: 20, surcharge: 1500, eventTypes: ['pedida', 'cumpleanos'], featured: true, active: true },
  { id: 'cenote-homun', name: 'Cenote demo Homún', slug: 'cenote-homun', type: 'cenote', zone: 'Homún', description: 'Caverna semiabierta con reflejos turquesa y velas flotantes.', imageUrls: [PHOTOS.cenoteSuytun, PHOTOS.cenoteSuytun2], capacity: 12, surcharge: 2000, eventTypes: ['pedida'], featured: true, active: true },
  { id: 'hacienda-izamal', name: 'Hacienda demo Izamal', slug: 'hacienda-izamal', type: 'hacienda', zone: 'Izamal', description: 'Patio colonial amarillo y jardines para celebraciones grandes.', imageUrls: [PHOTOS.izamal, PHOTOS.hacienda1924], capacity: 120, surcharge: 3000, eventTypes: ['pedida', 'despedida', 'cumpleanos'], featured: false, active: true },
  { id: 'hotel-merida', name: 'Rooftop demo Mérida', slug: 'rooftop-merida', type: 'rooftop', zone: 'Mérida', description: 'Terraza con vista al centro histórico y catedral iluminada.', imageUrls: [PHOTOS.meridaNoche, PHOTOS.meridaZocalo], capacity: 40, surcharge: 1000, eventTypes: ['despedida', 'cumpleanos'], featured: false, active: true },
  { id: 'playa-progreso', name: 'Playa demo Progreso', slug: 'playa-progreso', type: 'playa', zone: 'Progreso', description: 'Montaje frente al mar con muelle al fondo.', imageUrls: [PHOTOS.progreso], capacity: 60, surcharge: 800, eventTypes: ['pedida', 'despedida', 'cumpleanos'], featured: false, active: true },
  { id: 'hotel-tulum', name: 'Hotel demo Tulum', slug: 'hotel-tulum', type: 'hotel', zone: 'Tulum', description: 'Suite con vista a la selva y alberca privada.', imageUrls: [PHOTOS.tulumParaiso, PHOTOS.tulumRuinas], capacity: 15, surcharge: 2500, eventTypes: ['pedida', 'despedida'], featured: true, active: true },
  { id: 'hotel-chichen', name: 'Hotel demo Chichén Itzá', slug: 'hotel-chichen', type: 'hotel', zone: 'Chichén Itzá', description: 'Jardín con vista lejana a la zona arqueológica.', imageUrls: [PHOTOS.cenoteIkKil, PHOTOS.cenoteIkKil2], capacity: 50, surcharge: 2000, eventTypes: ['pedida', 'cumpleanos'], featured: false, active: true },
];

const includesBy = {
  esencial: ['Montaje básico', 'Coordinador en sitio', '2 horas'],
  romantico: ['Decoración floral', 'Fotógrafo 1 h', 'Brindis', '3 horas'],
  premium: ['Decoración completa', 'Foto y video', 'Música en vivo', 'Cena para dos o grupo', '4 horas'],
};

const tiers = () => [
  { id: 'esencial' as const, name: 'Esencial', price: 3000, includes: includesBy.esencial },
  { id: 'romantico' as const, name: 'Romántico', price: 6500, includes: includesBy.romantico },
  { id: 'premium' as const, name: 'Premium', price: 12000, includes: includesBy.premium },
];

export const DEMO_EXPERIENCES: Seed<Experience>[] = [
  { id: 'pedida', name: 'Pedida de mano', eventType: 'pedida', description: 'Una pregunta, un lugar imposible de olvidar.', tiers: tiers(), active: true },
  { id: 'despedida', name: 'Despedida de soltera', eventType: 'despedida', description: 'La última gran noche, en tu escenario favorito.', tiers: tiers(), active: true },
  { id: 'cumpleanos', name: 'Cumpleaños', eventType: 'cumpleanos', description: 'Celebra otro año en un lugar que se siente único.', tiers: tiers(), active: true },
];

export const DEMO_ADDONS: Seed<Addon>[] = [
  { id: 'fotografo', name: 'Fotógrafo extra (1 h)', price: 1200, eventTypes: ['pedida', 'despedida', 'cumpleanos'], active: true },
  { id: 'trio', name: 'Trío romántico', price: 2500, eventTypes: ['pedida', 'cumpleanos'], active: true },
  { id: 'flores', name: 'Arco floral', price: 1800, eventTypes: ['pedida', 'despedida'], active: true },
  { id: 'drone', name: 'Video con dron', price: 2000, eventTypes: ['pedida', 'despedida', 'cumpleanos'], active: true },
  { id: 'pastel', name: 'Pastel personalizado', price: 800, eventTypes: ['cumpleanos', 'despedida'], active: true },
  { id: 'transporte', name: 'Transporte redondo', price: 1500, eventTypes: ['pedida', 'despedida', 'cumpleanos'], active: true },
];
