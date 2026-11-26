import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import pkg from '../package.json';

const ci = readFileSync(resolve(__dirname, '../.github/workflows/ci-node.yml'), 'utf8');

describe('scripts de verificación', () => {
  it('C001-7 package.json expone test, lint, typecheck y test:rules no vacíos', () => {
    for (const s of ['test', 'lint', 'typecheck', 'test:rules']) {
      expect(pkg.scripts).toHaveProperty(s);
      expect((pkg.scripts as Record<string, string>)[s].trim().length).toBeGreaterThan(0);
    }
  });

  it('C001-7 el workflow de CI corre lint, typecheck, test y test:rules', () => {
    for (const cmd of ['npm run lint', 'npm run typecheck', 'npm test', 'npm run test:rules']) {
      expect(ci).toContain(cmd);
    }
  });
});
