import { remoteImage } from './remoteImage';

describe('remoteImage', () => {
  it('C013-11 pide fotos https con una identificación de app (Wikimedia bloquea apps sin ella)', () => {
    const src = remoteImage(['http://x.mx/a.jpg', 'https://x.mx/b.jpg']);
    expect(src?.uri).toBe('https://x.mx/b.jpg');
    expect(src?.headers?.['User-Agent']).toMatch(/^Plany\//);
  });

  it('C013-11 sin foto https no devuelve fuente', () => {
    expect(remoteImage(['javascript:alert(1)', 'http://x.mx/a.jpg'])).toBeNull();
    expect(remoteImage([])).toBeNull();
  });
});
