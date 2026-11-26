import { resolveGuard, safeNext } from './guard';

describe('guards de ruta', () => {
  it('C002-5 sin sesión en /cuenta/carrito redirige a login con next', () => {
    expect(resolveGuard({ loading: false, uid: null, role: null }, 'auth', '/cuenta/carrito')).toEqual(
      { kind: 'redirect', href: '/login?next=%2Fcuenta%2Fcarrito' },
    );
  });

  it('C002-5 tras login vuelve a la ruta next (solo internas)', () => {
    expect(safeNext('/cuenta/carrito')).toBe('/cuenta/carrito');
    expect(safeNext('//evil.com')).toBe('/');
    expect(safeNext('https://evil.com')).toBe('/');
    expect(safeNext(undefined)).toBe('/');
    expect(safeNext('/\t/evil.com')).toBe('/');
  });

  it('C002-6 client en /admin → sin acceso', () => {
    expect(resolveGuard({ loading: false, uid: 'u1', role: 'client' }, 'admin', '/admin')).toEqual({
      kind: 'forbidden',
    });
  });

  it('C002-6 admin entra y mientras carga el rol no se muestra nada', () => {
    expect(resolveGuard({ loading: false, uid: 'u1', role: 'admin' }, 'admin', '/admin').kind).toBe(
      'ok',
    );
    expect(resolveGuard({ loading: false, uid: 'u1', role: null }, 'admin', '/admin').kind).toBe(
      'loading',
    );
    expect(resolveGuard({ loading: true, uid: null, role: null }, 'auth', '/x').kind).toBe('loading');
  });
});
