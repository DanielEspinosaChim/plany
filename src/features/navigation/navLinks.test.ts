import { navLinks } from './navLinks';

const hrefs = (s: Parameters<typeof navLinks>[0]) => navLinks(s).map((l) => l.href);

describe('navLinks', () => {
  it('C013-1 sin sesión muestra Entrar y no rutas privadas', () => {
    const h = hrefs({ signedIn: false, role: null });
    expect(h).toContain('/login');
    expect(h).not.toContain('/cuenta/carrito');
    expect(h).not.toContain('/admin');
  });

  it('C013-1 cliente ve carrito, reservas, llamada y cuenta, pero no admin', () => {
    const h = hrefs({ signedIn: true, role: 'client' });
    expect(h).toEqual(expect.arrayContaining(['/cuenta/carrito', '/cuenta/reservas', '/cuenta/llamada', '/cuenta/perfil']));
    expect(h).not.toContain('/login');
    expect(h).not.toContain('/admin');
  });

  it('C013-1 admin ve además Admin', () => {
    expect(hrefs({ signedIn: true, role: 'admin' })).toContain('/admin');
  });
});
