import { quotePrice, PricingError, type Quote } from '@/features/catalog/pricing';
import type { Addon, EventType, Experience, TierId, Venue } from '@/features/catalog/types';

export type PlanInput = {
  eventType: EventType;
  experienceId: string;
  tierId: TierId;
  venueId: string;
  addonIds: string[];
  date: string; // YYYY-MM-DD
  guests: number;
};

export type Catalog = { experiences: Experience[]; venues: Venue[]; addons: Addon[] };

export const BOOKING_STATUS_LABELS = {
  pendiente_anticipo: 'Pendiente de anticipo',
  confirmada: 'Confirmada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
} as const;
export type BookingStatus = keyof typeof BOOKING_STATUS_LABELS;

/** Supuesto: se reserva con al menos 3 días y hasta 1 año de anticipación. <!-- REVISAR --> */
export const MIN_DAYS_AHEAD = 3;
export const MAX_DAYS_AHEAD = 365;

export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseIso(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

/** Devuelve un mensaje de error o null si la fecha sirve. */
export function dateError(s: string, today = new Date(), min = MIN_DAYS_AHEAD, max = MAX_DAYS_AHEAD): string | null {
  const d = parseIso(s);
  if (!d) return 'Fecha inválida (usa AAAA-MM-DD)';
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((d.getTime() - base.getTime()) / 86_400_000);
  if (days < min) return `Reserva con al menos ${min} días de anticipación`;
  if (days > max) return 'Solo aceptamos reservas a un año';
  return null;
}

export type ResolvedPlan = {
  experience: Experience;
  tierName: string;
  venue: Venue;
  addons: Addon[];
  quote: Quote;
};

/** Valida el plan contra el catálogo real y calcula el precio. Nunca confía en precios de la UI. */
export function resolvePlan(p: PlanInput, c: Catalog, today = new Date()): ResolvedPlan {
  const experience = c.experiences.find((e) => e.id === p.experienceId && e.active);
  if (!experience || experience.eventType !== p.eventType) throw new PricingError('Experiencia no disponible');
  const tier = experience.tiers.find((t) => t.id === p.tierId);
  if (!tier) throw new PricingError('Paquete no disponible');
  const venue = c.venues.find((v) => v.id === p.venueId && v.active);
  if (!venue || !venue.eventTypes.includes(p.eventType)) throw new PricingError('Lugar no disponible para este evento');
  if (!Number.isInteger(p.guests) || p.guests < 1) throw new PricingError('Indica cuántas personas');
  if (p.guests > venue.capacity) throw new PricingError(`Este lugar recibe hasta ${venue.capacity} personas`);
  const de = dateError(p.date, today);
  if (de) throw new PricingError(de);
  if (p.addonIds.length > 5) throw new PricingError('Máximo 5 extras por plan');
  const addons = p.addonIds.map((id) => {
    const a = c.addons.find((x) => x.id === id);
    if (!a) throw new PricingError('Extra no disponible');
    return a;
  });
  const quote = quotePrice({ eventType: p.eventType, tier, venue, addons });
  return { experience, tierName: tier.name, venue, addons, quote };
}

/** Horarios de llamada. Supuesto: lun–sáb, 10–13 h y 16–18 h. <!-- REVISAR --> */
export const CALL_SLOTS = ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00'] as const;
export type CallSlot = (typeof CALL_SLOTS)[number];

export function callDateError(s: string, today = new Date()): string | null {
  const d = parseIso(s);
  if (!d) return 'Fecha inválida (usa AAAA-MM-DD)';
  if (d.getDay() === 0) return 'No agendamos llamadas en domingo';
  return dateError(s, today, 1, 60);
}

export const venueDayId = (venueId: string, date: string) => `${venueId}_${date}`;
export const callSlotId = (date: string, slot: string) => `${date}_${slot}`;

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
