import { fireEvent, render, screen } from '@testing-library/react-native';

import { useAuth } from '@/features/auth/AuthProvider';

import { Page } from './Page';

jest.mock('expo-router', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- jest.mock no permite imports dentro de la fábrica */
  const { Pressable } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  return {
    usePathname: () => '/plan',
    Link: ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => (
      <Pressable accessibilityRole="link" onPress={onPress}>
        {children}
      </Pressable>
    ),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/features/auth/service', () => ({ logout: jest.fn() }));
jest.mock('@/lib/goHome', () => ({ goHome: jest.fn() }));

let mockWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 800, scale: 2, fontScale: 1 }),
}));
const setWidth = (width: number) => {
  mockWidth = width;
};

beforeEach(() => {
  (useAuth as jest.Mock).mockReturnValue({ user: null, profile: null });
});

describe('Page · menú', () => {
  it('C013-12 en celular el menú se pliega en un botón y se abre con todas las opciones', async () => {
    setWidth(390);
    await render(<Page title="Arma tu plan">{null}</Page>);
    expect(screen.queryByText('Contacto')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir menú' }));
    for (const l of ['Lugares', 'Arma tu plan', 'Contacto', 'Entrar']) expect(screen.getAllByText(l).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText('Contacto'));
    expect(screen.queryByText('Contacto')).toBeNull();
  });

  it('C013-12 en pantalla ancha el menú se ve completo sin botón', async () => {
    setWidth(1280);
    await render(<Page title="Arma tu plan">{null}</Page>);
    expect(screen.queryByRole('button', { name: 'Abrir menú' })).toBeNull();
    expect(screen.getByText('Contacto')).toBeTruthy();
  });
});
