import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { setDoc, updateDoc } from 'firebase/firestore';

import { login, register, RESET_MESSAGE, resetPassword, updateMyProfile } from './service';

jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ auth: {}, db: {} }) }));
jest.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  sendEmailVerification: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
}));
jest.mock('firebase/firestore', () => ({
  doc: jest.fn((_db, col, id) => `${col}/${id}`),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  serverTimestamp: jest.fn(() => 'TS'),
}));

const ana = {
  displayName: 'Ana López',
  email: 'ana@mail.com',
  phone: '9991234567',
  password: 'secreta123',
};

beforeEach(() => jest.clearAllMocks());

describe('servicio de auth', () => {
  it('C002-1 registro crea users/{uid} con role client', async () => {
    (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: { uid: 'u1' } });
    await register(ana);
    expect(setDoc).toHaveBeenCalledWith('users/u1', {
      displayName: 'Ana López',
      email: 'ana@mail.com',
      phone: '9991234567',
      role: 'client',
      createdAt: 'TS',
      updatedAt: 'TS',
    });
    expect(sendEmailVerification).toHaveBeenCalledWith({ uid: 'u1' });
  });

  it('C002-2 correo ya registrado → mensaje claro y no crea perfil', async () => {
    (createUserWithEmailAndPassword as jest.Mock).mockRejectedValue({
      code: 'auth/email-already-in-use',
    });
    await expect(register(ana)).rejects.toThrow('Este correo ya tiene una cuenta');
    expect(setDoc).not.toHaveBeenCalled();
  });

  it('C002-4 contraseña incorrecta → mensaje genérico', async () => {
    (signInWithEmailAndPassword as jest.Mock).mockRejectedValue({ code: 'auth/invalid-credential' });
    await expect(login({ email: ana.email, password: 'mala' })).rejects.toThrow(
      'Correo o contraseña incorrectos',
    );
  });

  it('C002-12 contraseña rechazada por la política de Firebase → mensaje claro', async () => {
    (createUserWithEmailAndPassword as jest.Mock).mockRejectedValue({
      code: 'auth/password-does-not-meet-requirements',
    });
    await expect(register(ana)).rejects.toThrow('Usa al menos una mayúscula, una minúscula y un número');
  });

  it('error desconocido no filtra detalles internos', async () => {
    (signInWithEmailAndPassword as jest.Mock).mockRejectedValue(new Error('grpc stack /internal'));
    await expect(login({ email: ana.email, password: 'x' })).rejects.toThrow(
      'Algo salió mal. Intenta de nuevo',
    );
  });

  it('C002-9 recuperación responde neutro aunque el correo no exista', async () => {
    (sendPasswordResetEmail as jest.Mock).mockRejectedValue({ code: 'auth/user-not-found' });
    await expect(resetPassword('nadie@mail.com')).resolves.toBe(RESET_MESSAGE);
    (sendPasswordResetEmail as jest.Mock).mockResolvedValue(undefined);
    await expect(resetPassword('ana@mail.com')).resolves.toBe(RESET_MESSAGE);
  });

  it('C002-10 actualizar perfil solo envía nombre, teléfono y updatedAt', async () => {
    await updateMyProfile('u1', { displayName: 'Ana', phone: '9990000000' });
    expect(updateDoc).toHaveBeenCalledWith('users/u1', {
      displayName: 'Ana',
      phone: '9990000000',
      updatedAt: 'TS',
    });
  });
});
