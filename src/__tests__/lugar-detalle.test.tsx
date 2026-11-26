import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LugarScreen from '@/app/lugares/[slug]';
import { getVenueBySlug } from '@/features/catalog/repo';

jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ db: {} }) }));
jest.mock('@/features/catalog/repo', () => ({ getVenueBySlug: jest.fn() }));
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ slug: 'no-existe' }),
  usePathname: () => '/lugares/no-existe',
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe('detalle de lugar', () => {
  it('C003-7 lugar inexistente muestra "Lugar no encontrado" y enlace a /lugares', async () => {
    (getVenueBySlug as jest.Mock).mockResolvedValue(null);
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <LugarScreen />
      </SafeAreaProvider>,
    );
    expect(await screen.findByText('Lugar no encontrado')).toBeTruthy();
    expect(screen.getByText(/Ver todos los lugares/)).toBeTruthy();
  });
});
