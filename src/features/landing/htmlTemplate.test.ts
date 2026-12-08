import { readFileSync } from 'fs';
import { join } from 'path';

describe('plantilla web', () => {
  it('C013-9 declara español y desactiva la traducción automática (rompía la navegación)', () => {
    const html = readFileSync(join(__dirname, '..', '..', '..', 'public', 'index.html'), 'utf8');
    expect(html).toMatch(/<html lang="es-MX" translate="no">/);
    expect(html).toContain('<meta name="google" content="notranslate" />');
  });
});
