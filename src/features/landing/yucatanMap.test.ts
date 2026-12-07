import { MAP_ZONES, mapZonesWithVenues, nextTourIndex, project } from './yucatanMap';
import { MAP_VIEWBOX, STATE_PATHS } from './yucatanShape';
import { DEMO_VENUES } from '@/features/catalog/demo-data';

describe('yucatanMap', () => {
  it('trae el contorno de los tres estados de la península', () => {
    expect(Object.keys(STATE_PATHS).sort()).toEqual(['campeche', 'quintanaRoo', 'yucatan']);
    for (const d of Object.values(STATE_PATHS)) expect(d.startsWith('M')).toBe(true);
  });

  it('proyecta cada zona dentro del mapa, con Mérida al oeste de Valladolid y Progreso al norte de Mérida', () => {
    for (const z of MAP_ZONES) {
      const { x, y } = project(z.lon, z.lat);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(MAP_VIEWBOX.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(MAP_VIEWBOX.height);
    }
    const at = (name: string) => {
      const z = MAP_ZONES.find((m) => m.zone === name)!;
      return project(z.lon, z.lat);
    };
    expect(at('Mérida').x).toBeLessThan(at('Valladolid').x);
    expect(at('Progreso').y).toBeLessThan(at('Mérida').y);
  });

  it('toda zona con lugares activos del catálogo tiene punto en el mapa', () => {
    const zones = new Set(DEMO_VENUES.filter((v) => v.active).map((v) => v.zone));
    for (const zone of zones) expect(MAP_ZONES.some((m) => m.zone === zone)).toBe(true);
  });

  it('agrupa los lugares y servicios de cada zona para desplegarlos al hacer clic', () => {
    const zones = mapZonesWithVenues();
    const valladolid = zones.find((z) => z.zone === 'Valladolid');
    expect(valladolid?.venues[0]).toMatchObject({ typeLabel: 'Cenote', events: ['Pedida de mano', 'Cumpleaños'] });
    expect(zones.every((z) => z.venues.length > 0)).toBe(true);
  });

  it('cada lugar trae sus fotos para la galería que se despliega', () => {
    for (const z of mapZonesWithVenues()) {
      for (const v of z.venues) {
        expect(v.images.length).toBeGreaterThan(0);
        for (const url of v.images) expect(url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('el recorrido automático avanza zona por zona y vuelve a empezar', () => {
    expect(nextTourIndex(0, 7)).toBe(1);
    expect(nextTourIndex(6, 7)).toBe(0);
    expect(nextTourIndex(-1, 7)).toBe(0);
    expect(nextTourIndex(0, 0)).toBe(-1);
  });
});
