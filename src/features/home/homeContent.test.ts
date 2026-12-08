import type { Venue } from '@/features/catalog/types';

import { featuredVenues, homeCtas } from './homeContent';

const venue = (id: string, featured = false) => ({ id, name: id, featured }) as unknown as Venue;

describe('homeCtas', () => {
  it('C014-2 sin sesión muestra Entrar → /login y no muestra Admin', () => {
    const ctas = homeCtas({ signedIn: false, role: null });
    expect(ctas).toContainEqual(expect.objectContaining({ label: 'Entrar', href: '/login' }));
    expect(ctas.map((c) => c.label)).not.toContain('Admin');
    expect(ctas.map((c) => c.label)).not.toContain('Mi cuenta');
  });

  it('C014-2 cliente con sesión ve Mi cuenta → /cuenta/reservas, sin Admin', () => {
    const ctas = homeCtas({ signedIn: true, role: 'client' });
    expect(ctas).toContainEqual(expect.objectContaining({ label: 'Mi cuenta', href: '/cuenta/reservas' }));
    expect(ctas.map((c) => c.label)).not.toContain('Admin');
  });

  it('C014-2 admin ve además Admin → /admin', () => {
    const ctas = homeCtas({ signedIn: true, role: 'admin' });
    expect(ctas).toContainEqual(expect.objectContaining({ label: 'Mi cuenta' }));
    expect(ctas).toContainEqual(expect.objectContaining({ label: 'Admin', href: '/admin' }));
  });
});

describe('featuredVenues', () => {
  it('C014-4 máximo 3, featured primero, sin alterar el orden del resto', () => {
    const out = featuredVenues([venue('b'), venue('a', true), venue('c'), venue('d')]);
    expect(out.map((v) => v.id)).toEqual(['a', 'b', 'c']);
  });

  it('C014-4 lista vacía devuelve vacío', () => {
    expect(featuredVenues([])).toEqual([]);
  });
});
