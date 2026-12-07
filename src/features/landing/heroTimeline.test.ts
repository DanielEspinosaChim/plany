import {
  HERO_BEATS,
  HERO_CHAPTERS,
  HERO_DURATION,
  HERO_FRAME_COUNT,
  beatAnchorProgress,
  beatOpacity,
  chapterIndexAt,
  frameIndexAt,
  frameUrl,
  progressFromScroll,
  smoothToward,
  timeAt,
  veilOpacityAt,
} from './heroTimeline';

describe('heroTimeline', () => {
  it('convierte el scroll de la sección en progreso 0..1', () => {
    expect(progressFromScroll(0, 5000, 1000)).toBe(0);
    expect(progressFromScroll(2000, 5000, 1000)).toBe(0.5);
    expect(progressFromScroll(9999, 5000, 1000)).toBe(1);
    expect(progressFromScroll(-300, 5000, 1000)).toBe(0);
    expect(progressFromScroll(100, 800, 1000)).toBe(0);
  });

  it('mapea el progreso al cuadro correcto sin salirse del rango', () => {
    expect(frameIndexAt(0)).toBe(0);
    expect(frameIndexAt(1)).toBe(HERO_FRAME_COUNT - 1);
    expect(frameIndexAt(0.5)).toBe(Math.round((HERO_FRAME_COUNT - 1) / 2));
    expect(frameIndexAt(2)).toBe(HERO_FRAME_COUNT - 1);
    expect(frameIndexAt(-1)).toBe(0);
  });

  it('arma la URL del cuadro con 3 dígitos y base 1', () => {
    expect(frameUrl(0, 'd')).toBe('/hero/d/001.webp');
    expect(frameUrl(239, 'm')).toBe('/hero/m/240.webp');
  });

  it('el velo cubre el corte de 10.8–11.7 s y no aparece fuera de él', () => {
    expect(veilOpacityAt(5)).toBe(0);
    expect(veilOpacityAt(10.2)).toBe(0);
    for (const t of [10.8, 11.0, 11.2, 11.4, 11.7]) {
      expect(veilOpacityAt(t)).toBeGreaterThanOrEqual(0.6);
    }
    expect(veilOpacityAt(11.25)).toBeCloseTo(0.9);
    expect(veilOpacityAt(12.5)).toBe(0);
  });

  it('cada texto aparece solo en su tramo y el último se queda al final', () => {
    const intro = HERO_BEATS[0];
    expect(beatOpacity(1.5, intro)).toBe(1);
    expect(beatOpacity(8, intro)).toBe(0);
    const last = HERO_BEATS[HERO_BEATS.length - 1];
    expect(beatOpacity(HERO_DURATION, last)).toBe(1);
    expect(timeAt(1)).toBe(HERO_DURATION);
  });

  it('el texto del velo está visible mientras el velo tapa el corte', () => {
    const veilBeat = HERO_BEATS.find((b) => b.id === 'velo');
    expect(veilBeat).toBeDefined();
    expect(beatOpacity(11.25, veilBeat!)).toBe(1);
  });

  it('suaviza el progreso hacia el destino sin pasarse y llega a él', () => {
    const next = smoothToward(0, 1, 16);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(0.5);
    let p = 0;
    for (let i = 0; i < 120; i++) p = smoothToward(p, 1, 16);
    expect(p).toBe(1);
    expect(smoothToward(0.5, 0.5, 16)).toBe(0.5);
    expect(smoothToward(0.2, 0, 1000)).toBe(0);
  });

  it('los tramos no se enciman y cada ancla cae donde su texto ya es visible', () => {
    for (let i = 1; i < HERO_BEATS.length; i++) {
      expect(HERO_BEATS[i].start).toBeGreaterThanOrEqual(HERO_BEATS[i - 1].end);
    }
    for (const beat of HERO_BEATS) {
      expect(beatOpacity(timeAt(beatAnchorProgress(beat)), beat)).toBe(1);
    }
  });

  it('marca el capítulo activo según el momento del video', () => {
    expect(HERO_CHAPTERS.map((c) => c.label)).toEqual(['Inicio', 'Experiencias', 'Lugares', 'Cómo funciona', 'Reservar']);
    expect(chapterIndexAt(0)).toBe(0);
    expect(chapterIndexAt(4.5)).toBe(1);
    expect(chapterIndexAt(8)).toBe(2);
    expect(chapterIndexAt(11.2)).toBe(2);
    expect(chapterIndexAt(14)).toBe(3);
    expect(chapterIndexAt(HERO_DURATION)).toBe(4);
  });
});
