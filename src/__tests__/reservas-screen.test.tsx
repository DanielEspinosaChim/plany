import { act, render, screen } from '@testing-library/react-native';

import ReservasScreen from '@/app/cuenta/reservas';
import { useAuth } from '@/features/auth/AuthProvider';
import { watchMyBookings, type Booking } from '@/features/booking/service';

jest.mock('expo-router', () => ({
  usePathname: () => '/cuenta/reservas',
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ db: {} }) }));
jest.mock('@/features/booking/service', () => ({ watchMyBookings: jest.fn(), setBookingStatus: jest.fn() }));

const booking: Booking = {
  id: 'b1', uid: 'u1', eventType: 'pedida', experienceId: 'e1', experienceName: 'Pedida de mano', tierId: 'romantico', tierName: 'Romántico',
  venueId: 'v1', venueName: 'Cenote demo', addonIds: [], addonNames: [], date: '2027-01-20', guests: 2, subtotal: 10000, deposit: 3000,
  status: 'pendiente_anticipo',
} as unknown as Booking;

describe('Mis reservas', () => {
  it('C013-10 muestra el nuevo estado en cuanto el admin lo cambia, sin recargar', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { uid: 'u1' }, profile: { role: 'client' } });
    let push: (b: Booking[]) => void = () => undefined;
    const unsubscribe = jest.fn();
    (watchMyBookings as jest.Mock).mockImplementation((_db, _uid, onData: (b: Booking[]) => void) => {
      push = onData;
      return unsubscribe;
    });

    const view = await render(<ReservasScreen />);
    await act(async () => push([booking]));
    expect(screen.getByText(/Pendiente/)).toBeTruthy();

    await act(async () => push([{ ...booking, status: 'confirmada' }]));
    expect(screen.getByText(/Confirmada/)).toBeTruthy();

    await view.unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
