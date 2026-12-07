import { fireEvent, render, screen } from '@testing-library/react-native';

import PlanScreen from '@/app/plan';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCatalog } from '@/features/booking/useCatalog';
import type { Catalog } from '@/features/booking/logic';
import { quotePrice } from '@/features/catalog/pricing';
import { formatMXN } from '@/lib/money';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn() },
  useLocalSearchParams: () => ({}),
  usePathname: () => '/plan',
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ db: {} }) }));
jest.mock('@/features/booking/service', () => ({ BookingError: class BookingError extends Error {}, addToCart: jest.fn(), isVenueDayTaken: jest.fn() }));

const venue = {
  id: 'v1', name: 'Cenote Prueba', slug: 'cenote-prueba', type: 'cenote', zone: 'Valladolid', description: '',
  imageUrls: [], capacity: 20, surcharge: 1500, eventTypes: ['pedida'], featured: true, active: true,
} as Catalog['venues'][number];
const experience = {
  id: 'e1', name: 'Pedida', eventType: 'pedida', description: '', active: true,
  tiers: [
    { id: 'esencial', name: 'Esencial', price: 3000, includes: [] },
    { id: 'romantico', name: 'Romántico', price: 6000, includes: [] },
    { id: 'premium', name: 'Premium', price: 9000, includes: [] },
  ],
} as Catalog['experiences'][number];
const catalog: Catalog = { experiences: [experience], venues: [venue], addons: [] };

jest.mock('@/features/booking/useCatalog', () => ({ useCatalog: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  (useAuth as jest.Mock).mockReturnValue({ loading: false, user: null, profile: null });
  (useCatalog as jest.Mock).mockReturnValue({ status: 'ok', data: catalog });
});

describe('Arma tu plan', () => {
  it('C013-5 el total y el anticipo salen de quotePrice', async () => {
    await render(<PlanScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cenote Prueba' }));
    const q = quotePrice({ eventType: 'pedida', tier: experience.tiers[1], venue, addons: [] });
    expect(screen.getByText(formatMXN(q.subtotal))).toBeTruthy();
    expect(screen.getByText(`Anticipo para apartar (30 %): ${formatMXN(q.deposit)}`)).toBeTruthy();
  });

  it('C013-6 sin sesión, agregar al carrito lleva a login con next=/plan', async () => {
    await render(<PlanScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cenote Prueba' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar para reservar' }));
    expect(mockPush).toHaveBeenCalledWith('/login?next=%2Fplan');
  });
});
