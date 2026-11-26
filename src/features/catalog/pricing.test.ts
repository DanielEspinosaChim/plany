import { fromPrice, PricingError, quotePrice } from './pricing';

const extra = (price: number, over = {}) => ({
  price,
  active: true,
  eventTypes: ['pedida' as const],
  ...over,
});

describe('quotePrice', () => {
  it('C003-4 paquete 6500 + recargo 1500 → subtotal 8000, anticipo 2400', () => {
    expect(
      quotePrice({ eventType: 'pedida', tier: { price: 6500 }, venue: { surcharge: 1500 }, addons: [] }),
    ).toEqual({ subtotal: 8000, deposit: 2400 });
  });

  it('C003-5 con extras 1200 y 800 → subtotal 10000, anticipo 3000', () => {
    expect(
      quotePrice({
        eventType: 'pedida',
        tier: { price: 6500 },
        venue: { surcharge: 1500 },
        addons: [extra(1200), extra(800)],
      }),
    ).toEqual({ subtotal: 10000, deposit: 3000 });
  });

  it('C003-6 extra inactivo o de otro tipo de evento → PricingError', () => {
    const base = { eventType: 'pedida' as const, tier: { price: 3000 }, venue: { surcharge: 0 } };
    expect(() => quotePrice({ ...base, addons: [extra(500, { active: false })] })).toThrow(PricingError);
    expect(() =>
      quotePrice({ ...base, addons: [extra(500, { eventTypes: ['cumpleanos'] })] }),
    ).toThrow('Extra no disponible');
  });

  it('anticipo redondea a pesos enteros', () => {
    expect(
      quotePrice({ eventType: 'pedida', tier: { price: 3333 }, venue: { surcharge: 0 }, addons: [] })
        .deposit,
    ).toBe(1000);
  });

  it('C003-3 precio "desde" es el paquete más barato', () => {
    expect(fromPrice([{ price: 12000 }, { price: 3000 }, { price: 6500 }])).toBe(3000);
    expect(fromPrice([])).toBe(0);
  });
});
