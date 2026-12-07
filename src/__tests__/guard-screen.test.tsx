import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { Guard } from '@/features/auth/Guarded';

let mockRedirect: string | null = null;

jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  usePathname: () => '/cuenta/carrito',
  Redirect: ({ href }: { href: string }) => {
    mockRedirect = href;
    return null;
  },
  Stack: () => null,
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));

const session = (v: object) => (useAuth as jest.Mock).mockReturnValue({ loading: false, user: null, profile: null, ...v });

beforeEach(() => {
  mockRedirect = null;
});

describe('Guard', () => {
  it('C013-4 sin sesión redirige a login con next', async () => {
    session({});
    await render(<Guard need="auth"><Text>privado</Text></Guard>);
    expect(mockRedirect).toBe('/login?next=%2Fcuenta%2Fcarrito');
    expect(screen.queryByText('privado')).toBeNull();
  });

  it('C013-4 cliente en ruta admin ve «No tienes acceso»', async () => {
    session({ user: { uid: 'u1' }, profile: { role: 'client' } });
    await render(<Guard need="admin"><Text>panel</Text></Guard>);
    expect(screen.getByText('No tienes acceso')).toBeTruthy();
    expect(screen.queryByText('panel')).toBeNull();
  });

  it('C013-4 admin ve el contenido', async () => {
    session({ user: { uid: 'a1' }, profile: { role: 'admin' } });
    await render(<Guard need="admin"><Text>panel</Text></Guard>);
    expect(screen.getByText('panel')).toBeTruthy();
  });
});
