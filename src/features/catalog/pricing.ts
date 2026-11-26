import type { Addon, EventType, Tier, Venue } from './types';

/** Supuesto de negocio: anticipo del 30 % para confirmar. <!-- REVISAR --> */
export const DEPOSIT_RATE = 0.3;

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PricingError';
  }
}

export type Quote = { subtotal: number; deposit: number };

/**
 * Precio en enteros MXN. Fuente de verdad para configurador y reservas:
 * nunca se confía en un precio enviado desde la UI.
 */
export function quotePrice(args: {
  eventType: EventType;
  tier: Pick<Tier, 'price'>;
  venue: Pick<Venue, 'surcharge'>;
  addons: Pick<Addon, 'price' | 'active' | 'eventTypes'>[];
}): Quote {
  const { eventType, tier, venue, addons } = args;
  let subtotal = tier.price + venue.surcharge;
  for (const a of addons) {
    if (!a.active || !a.eventTypes.includes(eventType)) throw new PricingError('Extra no disponible');
    subtotal += a.price;
  }
  return { subtotal, deposit: Math.round(subtotal * DEPOSIT_RATE) };
}

/** Precio "desde" de una experiencia: su paquete más barato. */
export function fromPrice(tiers: Pick<Tier, 'price'>[]): number {
  return tiers.length ? Math.min(...tiers.map((t) => t.price)) : 0;
}
