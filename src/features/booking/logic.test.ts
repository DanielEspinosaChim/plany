import { DEMO_ADDONS, DEMO_EXPERIENCES, DEMO_VENUES } from '@/features/catalog/demo-data';

import { callDateError, dateError, resolvePlan, slugify, type PlanInput } from './logic';

const today = new Date(2026, 10, 26); // 26-nov-2026
const catalog = { experiences: DEMO_EXPERIENCES, venues: DEMO_VENUES, addons: DEMO_ADDONS };
const plan: PlanInput = {
  eventType: 'pedida',
  experienceId: 'pedida',
  tierId: 'romantico',
  venueId: 'cenote-valladolid',
  addonIds: ['fotografo'],
  date: '2026-12-12',
  guests: 10,
};

describe('armar plan', () => {
  it('C006-1 calcula precio con datos del catálogo: 6500 + 1500 + 1200 = 9200, anticipo 2760', () => {
    expect(resolvePlan(plan, catalog, today).quote).toEqual({ subtotal: 9200, deposit: 2760 });
  });

  it('C006-2 rechaza más invitados que la capacidad del lugar', () => {
    expect(() => resolvePlan({ ...plan, guests: 21 }, catalog, today)).toThrow('hasta 20 personas');
  });

  it('C006-3 rechaza lugar que no aplica para el evento y extras de otro evento', () => {
    expect(() => resolvePlan({ ...plan, venueId: 'hotel-merida' }, catalog, today)).toThrow('Lugar no disponible');
    expect(() => resolvePlan({ ...plan, addonIds: ['pastel'] }, catalog, today)).toThrow('Extra no disponible');
  });

  it('C006-4 fechas: mínimo 3 días, máximo 1 año, formato válido', () => {
    expect(dateError('2026-11-28', today)).toMatch('3 días');
    expect(dateError('2028-01-01', today)).toMatch('un año');
    expect(dateError('2026-02-30', today)).toMatch('inválida');
    expect(dateError('2026-11-29', today)).toBeNull();
  });

  it('C008-2 llamadas: no domingo, desde mañana y hasta 60 días', () => {
    expect(callDateError('2026-11-29', today)).toMatch('domingo');
    expect(callDateError('2026-11-26', today)).toMatch('anticipación');
    expect(callDateError('2026-11-27', today)).toBeNull();
  });

  it('slugify quita acentos y símbolos', () => {
    expect(slugify('  Cenote Ik Kil — Chichén Itzá! ')).toBe('cenote-ik-kil-chichen-itza');
  });
});
