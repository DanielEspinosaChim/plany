import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import { APP_ROUTES } from './appRoutes';

const APP = join(__dirname, '..', '..', 'app');
const routeFile = (href: string) =>
  [`${href}.tsx`, `${href}/index.tsx`, `/(auth)${href}.tsx`].map((f) => join(APP, f)).find((f) => existsSync(f));

describe('CTAs de la landing', () => {
  it('C013-9 cada CTA apunta a una ruta que existe', () => {
    for (const href of Object.values(APP_ROUTES)) expect(routeFile(href)).toBeDefined();
  });

  it('C013-9 la landing ya no dice «muy pronto» y usa las rutas reales', () => {
    const hero = readFileSync(join(__dirname, 'HeroScroll.web.tsx'), 'utf8');
    const menu = readFileSync(join(__dirname, 'SiteMenu.web.tsx'), 'utf8');
    expect(hero).not.toMatch(/muy pronto/i);
    expect(hero).toContain('APP_ROUTES.plan');
    expect(menu).toContain('APP_ROUTES.plan');
    expect(menu).toContain('APP_ROUTES.login');
  });
});
