import { addMonths, monthGrid, monthLabel } from './calendarGrid';

describe('calendarGrid', () => {
  it('C013-5 arma el mes empezando en lunes con huecos antes del día 1', () => {
    // Diciembre 2026: el día 1 es martes → 1 hueco (lunes).
    const g = monthGrid(2026, 11);
    expect(g[0]).toBeNull();
    expect(g[1]).toBe('2026-12-01');
    expect(g.filter(Boolean)).toHaveLength(31);
    expect(g.length % 7).toBe(0);
  });

  it('C013-5 avanza y retrocede meses cruzando el año', () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
  });

  it('C013-5 nombra el mes en español', () => {
    expect(monthLabel({ year: 2027, month: 0 })).toBe('Enero 2027');
  });
});
