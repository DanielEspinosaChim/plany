import { landingExperiences, landingPlaces } from './landingContent';

describe('landingContent', () => {
  it('lista las tres experiencias con su precio de entrada tomado del catálogo', () => {
    const items = landingExperiences();
    expect(items.map((e) => e.eventType)).toEqual(['pedida', 'despedida', 'cumpleanos']);
    for (const e of items) {
      expect(e.fromPrice).toBe('$3,000 MXN');
      expect(e.description.length).toBeGreaterThan(0);
    }
  });

  it('agrupa los lugares por tipo, sin zonas repetidas', () => {
    const places = landingPlaces();
    const cenote = places.find((p) => p.type === 'cenote');
    expect(cenote?.label).toBe('Cenote');
    expect(cenote?.zones).toEqual(['Valladolid', 'Homún']);
    for (const p of places) expect(new Set(p.zones).size).toBe(p.zones.length);
  });
});
