import { HERO_FRAMES, heroSource, type HeroKey } from './heroImages';

describe('heroImages', () => {
  it('C013-11 cada sección tiene su foto de fondo empaquetada en la app (también en nativo)', () => {
    for (const key of Object.keys(HERO_FRAMES) as HeroKey[]) {
      expect(heroSource(key)).toBeTruthy();
    }
  });
});
