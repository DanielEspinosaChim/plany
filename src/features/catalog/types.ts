export const EVENT_TYPES = ['pedida', 'despedida', 'cumpleanos'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_LABELS: Record<EventType, string> = {
  pedida: 'Pedida de mano',
  despedida: 'Despedida de soltera',
  cumpleanos: 'Cumpleaños',
};

export const VENUE_TYPES = ['cenote', 'hotel', 'hacienda', 'playa', 'rooftop'] as const;
export type VenueType = (typeof VENUE_TYPES)[number];

export const VENUE_TYPE_LABELS: Record<VenueType, string> = {
  cenote: 'Cenote',
  hotel: 'Hotel con vista',
  hacienda: 'Hacienda',
  playa: 'Playa',
  rooftop: 'Rooftop',
};

export const ZONES = [
  'Mérida',
  'Valladolid',
  'Tulum',
  'Izamal',
  'Progreso',
  'Homún',
  'Chichén Itzá',
  'Otra',
] as const;
export type Zone = (typeof ZONES)[number];

export type Venue = {
  id: string;
  name: string;
  slug: string;
  type: VenueType;
  zone: Zone;
  description: string;
  imageUrls: string[];
  capacity: number;
  surcharge: number;
  eventTypes: EventType[];
  featured: boolean;
  active: boolean;
};

export type TierId = 'esencial' | 'romantico' | 'premium';

export type Tier = { id: TierId; name: string; price: number; includes: string[] };

export type Experience = {
  id: string;
  name: string;
  eventType: EventType;
  description: string;
  tiers: Tier[];
  active: boolean;
};

export type Addon = {
  id: string;
  name: string;
  price: number;
  eventTypes: EventType[];
  active: boolean;
};
