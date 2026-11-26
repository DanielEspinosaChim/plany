import { colors, motion, space, spacing } from './tokens';

describe('tokens', () => {
  it('C001-5 paleta base derivada de la inspiración', () => {
    expect(colors.bone).toBe('#F3F0ED');
    expect(colors.ink).toBe('#181615');
    expect(colors.sand).toBe('#ECEAE3');
  });

  it('C001-5 escala de espaciado de 4 en 4', () => {
    expect(space(1)).toBe(4);
    expect(space(6)).toBe(24);
    Object.entries(spacing).forEach(([k, v]) => expect(v).toBe(Number(k) * 4));
  });

  it('expone duraciones y curvas de animación', () => {
    expect(motion.duration.base).toBeGreaterThan(0);
    expect(motion.easing.out).toHaveLength(4);
  });
});
