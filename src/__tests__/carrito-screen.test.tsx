import { render, screen } from '@testing-library/react-native';

import CarritoScreen from '@/app/cuenta/carrito';
import { useAuth } from '@/features/auth/AuthProvider';
import type { Catalog } from '@/features/booking/logic';
import { useCatalog } from '@/features/booking/useCatalog';
import { useAsync } from '@/features/catalog/useAsync';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  usePathname: () => '/cuenta/carrito',
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ db: {} }) }));
jest.mock('@/features/booking/service', () => ({ BookingError: class BookingError extends Error {}, createBooking: jest.fn(), listCart: jest.fn(), removeFromCart: jest.fn() }));
jest.mock('@/features/booking/useCatalog', () => ({ useCatalog: jest.fn() }));
jest.mock('@/features/catalog/useAsync', () => ({ useAsync: jest.fn() }));

const catalog: Catalog = { experiences: [], venues: [], addons: [] };
const item = { id: 'slot1', eventType: 'pedida', experienceId: 'e1', tierId: 'romantico', venueId: 'v1', addonIds: [], date: '2027-01-20', guests: 2 };

beforeEach(() => {
  (useCatalog as jest.Mock).mockReturnValue({ status: 'ok', data: catalog });
  (useAsync as jest.Mock).mockReturnValue({ status: 'ok', data: [item] });
});

describe('Carrito', () => {
  it('C013-7 sin teléfono en el perfil no deja reservar y pide completarlo', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { uid: 'u1' }, profile: { displayName: 'Ana', email: 'a@b.mx', phone: '', role: 'client' } });
    await render(<CarritoScreen />);
    expect(screen.getByText('Para reservar necesitamos tu teléfono.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reservar' })).toBeDisabled();
  });
});
