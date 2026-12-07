import { fireEvent, render, screen } from '@testing-library/react-native';

import LoginScreen from '@/app/(auth)/login';
import RegisterScreen from '@/app/(auth)/registro';
import { login, register } from '@/features/auth/service';

const mockReplace = jest.fn();
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  router: { replace: (...a: unknown[]) => mockReplace(...a), push: jest.fn() },
  useLocalSearchParams: () => mockParams,
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/features/auth/service', () => ({ AuthError: class AuthError extends Error {}, login: jest.fn(), register: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/google', () => ({ GOOGLE_AVAILABLE: false, loginWithGoogle: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
});

describe('pantallas de acceso', () => {
  it('C013-2 login no llama a Firebase con datos inválidos y muestra errores en español', async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
    expect(login).not.toHaveBeenCalled();
    expect(screen.getByText('Correo inválido')).toBeTruthy();
    expect(screen.getByText('Escribe tu contraseña')).toBeTruthy();
  });

  it('C013-2 registro valida la política de contraseña antes de llamar a Firebase', async () => {
    await render(<RegisterScreen />);
    await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Ana');
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@ejemplo.mx');
    await fireEvent.changeText(screen.getByLabelText('Teléfono (10 dígitos)'), '9991234567');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'abcdefgh');
    await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(register).not.toHaveBeenCalled();
    expect(screen.getByText('Usa al menos una mayúscula, una minúscula y un número')).toBeTruthy();
  });

  it('C013-3 tras login redirige a next interno', async () => {
    mockParams = { next: '/cuenta/carrito' };
    (login as jest.Mock).mockResolvedValue({});
    await render(<LoginScreen />);
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@ejemplo.mx');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'x');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
    expect(mockReplace).toHaveBeenCalledWith('/cuenta/carrito');
  });

  it('C013-3 tras login ignora next externo y entra a la app (no a la landing)', async () => {
    mockParams = { next: '//evil.com' };
    (login as jest.Mock).mockResolvedValue({});
    await render(<LoginScreen />);
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@ejemplo.mx');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'x');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
    expect(mockReplace).toHaveBeenCalledWith('/plan');
  });

  it('C013-3 tras login sin next entra a la app', async () => {
    mockParams = {};
    (login as jest.Mock).mockResolvedValue({});
    await render(<LoginScreen />);
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@ejemplo.mx');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'x');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
    expect(mockReplace).toHaveBeenCalledWith('/plan');
  });
});
