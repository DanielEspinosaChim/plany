import { fireEvent, render, screen } from '@testing-library/react-native';
import { existsSync } from 'fs';
import { join } from 'path';

import Home from '@/app/index';
import { useAuth } from '@/features/auth/AuthProvider';
import type { Venue } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a) } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/features/auth/AuthProvider', () => ({ useAuth: jest.fn() }));
jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ db: {} }) }));
jest.mock('@/features/catalog/repo', () => ({ listVenues: jest.fn() }));
jest.mock('@/features/catalog/useAsync', () => ({ useAsync: jest.fn() }));

const venue = {
  id: 'cenote-homun',
  name: 'Cenote demo Homún',
  slug: 'cenote-homun',
  type: 'cenote',
  zone: 'Mérida',
  eventTypes: ['pedida', 'cumple'],
  imageUrls: ['https://x.mx/a.jpg'],
  featured: true,
  active: true,
} as unknown as Venue;

beforeEach(() => {
  jest.clearAllMocks();
  (useAuth as jest.Mock).mockReturnValue({ user: null, profile: null });
  (useAsync as jest.Mock).mockReturnValue({ status: 'ok', data: [venue] });
});

describe('Landing nativa', () => {
  it('C014-1 portada con logo, titular y Arma tu plan → /plan', async () => {
    await render(<Home />);
    expect(screen.getAllByText('plany').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('header').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getAllByRole('button', { name: 'Arma tu plan' })[0]);
    expect(mockPush).toHaveBeenCalledWith('/plan');
  });

  it('C014-2 sin sesión muestra Entrar; con sesión de admin muestra Mi cuenta y Admin', async () => {
    const view = await render(<Home />);
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
    await view.unmount();
    (useAuth as jest.Mock).mockReturnValue({ user: { uid: 'u1' }, profile: { role: 'admin' } });
    await render(<Home />);
    expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Admin' })).toBeTruthy();
  });

  it('C014-3 eventos con precio desde y navegación por tipo', async () => {
    await render(<Home />);
    expect(screen.getAllByText(/desde \$/).length).toBeGreaterThanOrEqual(3);
    await fireEvent.press(screen.getByRole('button', { name: /^Pedida de mano/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/plan', params: { evento: 'pedida' } });
  });

  it('C014-4 tarjeta de lugar abre /plan con el lugar y su primer evento', async () => {
    await render(<Home />);
    await fireEvent.press(screen.getByRole('button', { name: /^Cenote demo Homún/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/plan', params: { lugar: 'cenote-homun', evento: 'pedida' } });
  });

  it('C014-5 error de lugares no rompe la portada', async () => {
    (useAsync as jest.Mock).mockReturnValue({ status: 'error', message: 'x' });
    await render(<Home />);
    expect(screen.getByText('No pudimos cargar los lugares')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver todos los lugares' }));
    expect(mockPush).toHaveBeenCalledWith('/lugares');
    expect(screen.getAllByRole('button', { name: 'Arma tu plan' }).length).toBeGreaterThan(0);
    expect(screen.getByText('Cómo funciona')).toBeTruthy();
  });

  it('C014-5 sin lugares se omite la sección', async () => {
    (useAsync as jest.Mock).mockReturnValue({ status: 'ok', data: [] });
    await render(<Home />);
    expect(screen.queryByText('Lugares destacados')).toBeNull();
  });

  it('C014-6 cuatro pasos numerados', async () => {
    await render(<Home />);
    for (const n of ['01', '02', '03', '04']) expect(screen.getByText(n)).toBeTruthy();
    expect(screen.getByText('Agenda una llamada')).toBeTruthy();
  });

  it('C014-7 la landing web sigue en index.web.tsx', () => {
    expect(existsSync(join(__dirname, '..', 'app', 'index.web.tsx'))).toBe(true);
  });
});
