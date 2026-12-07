/** Datos del mapa interactivo de la península: zonas con coordenadas y los lugares del catálogo en cada una. */
import { MAP_PROJECTION } from './yucatanShape';
import { DEMO_VENUES } from '@/features/catalog/demo-data';
import { EVENT_LABELS, VENUE_TYPE_LABELS } from '@/features/catalog/types';

export type LabelSide = 'left' | 'right';

export interface MapZone {
  zone: string;
  lat: number;
  lon: number;
  side: LabelSide;
}

/** Coordenadas aproximadas del centro de cada localidad (grados decimales, WGS84). */
export const MAP_ZONES: readonly MapZone[] = [
  { zone: 'Progreso', lat: 21.283, lon: -89.666, side: 'left' },
  { zone: 'Mérida', lat: 20.967, lon: -89.624, side: 'left' },
  { zone: 'Homún', lat: 20.739, lon: -89.285, side: 'left' },
  { zone: 'Izamal', lat: 20.931, lon: -89.018, side: 'left' },
  { zone: 'Chichén Itzá', lat: 20.683, lon: -88.569, side: 'right' },
  { zone: 'Valladolid', lat: 20.689, lon: -88.201, side: 'right' },
  { zone: 'Tulum', lat: 20.211, lon: -87.466, side: 'right' },
];

export interface Point {
  x: number;
  y: number;
}

/** Misma proyección con la que se generó el contorno (equirectangular con corrección de latitud). */
export function project(lon: number, lat: number): Point {
  const { lon0, lat1, k, scale } = MAP_PROJECTION;
  return { x: (lon - lon0) * k * scale, y: (lat1 - lat) * scale };
}

export interface MapVenue {
  id: string;
  typeLabel: string;
  description: string;
  capacity: number;
  events: string[];
  /** Fotos del lugar (catálogo). */
  images: string[];
}

export interface MapZoneWithVenues extends MapZone, Point {
  venues: MapVenue[];
}

export function mapZonesWithVenues(): MapZoneWithVenues[] {
  return MAP_ZONES.map((z) => ({
    ...z,
    ...project(z.lon, z.lat),
    venues: DEMO_VENUES.filter((v) => v.active && v.zone === z.zone).map((v) => ({
      id: v.id,
      typeLabel: VENUE_TYPE_LABELS[v.type],
      description: v.description,
      capacity: v.capacity,
      events: v.eventTypes.map((e) => EVENT_LABELS[e]),
      images: v.imageUrls.filter((u) => u.startsWith('https://')),
    })),
  })).filter((z) => z.venues.length > 0);
}

/** Siguiente zona del recorrido automático; -1 si no hay zonas. */
export function nextTourIndex(current: number, count: number): number {
  if (count <= 0) return -1;
  return current < 0 ? 0 : (current + 1) % count;
}
