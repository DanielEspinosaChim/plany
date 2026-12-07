import { AuthError } from '@/features/auth/service';
import { BookingError } from '@/features/booking/service';
import { PricingError } from '@/features/catalog/pricing';

import { userMessage } from './userMessage';

jest.mock('@/lib/firebase', () => ({ initFirebase: jest.fn() }));

describe('userMessage', () => {
  it('C013-2 muestra el mensaje de errores ya traducidos', () => {
    expect(userMessage(new AuthError('Correo o contraseña incorrectos'), 'x')).toBe('Correo o contraseña incorrectos');
    expect(userMessage(new BookingError('Fecha ocupada'), 'x')).toBe('Fecha ocupada');
    expect(userMessage(new PricingError('Paquete no disponible'), 'x')).toBe('Paquete no disponible');
  });

  it('C013-2 oculta errores crudos (Firebase, TypeError) detrás del texto genérico', () => {
    expect(userMessage(Object.assign(new Error('FirebaseError: permission-denied'), { code: 'permission-denied' }), 'Algo salió mal')).toBe('Algo salió mal');
    expect(userMessage(new TypeError('x is undefined'), 'Algo salió mal')).toBe('Algo salió mal');
    expect(userMessage('cadena', 'Algo salió mal')).toBe('Algo salió mal');
  });
});
