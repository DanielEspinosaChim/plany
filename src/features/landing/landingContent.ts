/** Contenido de la landing derivado del catálogo demo (no se duplican textos ni precios). */
import { DEMO_EXPERIENCES, DEMO_VENUES } from '@/features/catalog/demo-data';
import { VENUE_TYPES, VENUE_TYPE_LABELS, type EventType, type VenueType } from '@/features/catalog/types';
import { formatMXN } from '@/lib/money';

export interface LandingExperience {
  eventType: EventType;
  name: string;
  description: string;
  fromPrice: string;
}

export interface LandingPlace {
  type: VenueType;
  label: string;
  zones: string[];
}

export function landingExperiences(): LandingExperience[] {
  return DEMO_EXPERIENCES.filter((e) => e.active).map((e) => ({
    eventType: e.eventType,
    name: e.name,
    description: e.description,
    fromPrice: formatMXN(Math.min(...e.tiers.map((t) => t.price))),
  }));
}

export function landingPlaces(): LandingPlace[] {
  return VENUE_TYPES.map((type) => ({
    type,
    label: VENUE_TYPE_LABELS[type],
    zones: [...new Set(DEMO_VENUES.filter((v) => v.active && v.type === type).map((v) => v.zone))],
  })).filter((p) => p.zones.length > 0);
}

export const HOW_IT_WORKS = [
  { title: 'Arma tu plan', text: 'Elige lugar, paquete, extras, fecha e invitados.' },
  { title: 'Agrégalo al carrito', text: 'Revisa el precio de tu plan antes de reservar.' },
  { title: 'Reserva con anticipo', text: 'Tu fecha se confirma cuando recibimos el anticipo.' },
  { title: 'Agenda una llamada', text: 'Elige un horario y afinamos cada detalle contigo.' },
] as const;
