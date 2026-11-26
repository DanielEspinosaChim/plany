import { getDoc, setDoc } from 'firebase/firestore';

import { ensureProfile } from './google.web';

jest.mock('@/lib/firebase', () => ({ initFirebase: () => ({ auth: {}, db: {} }) }));
jest.mock('firebase/auth', () => ({ GoogleAuthProvider: jest.fn(), signInWithPopup: jest.fn() }));
jest.mock('firebase/firestore', () => ({
  doc: jest.fn((_db, col, id) => `${col}/${id}`),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
  serverTimestamp: jest.fn(() => 'TS'),
}));

const user = { uid: 'g1', displayName: 'Ana López', email: 'ana@gmail.com' } as never;

beforeEach(() => jest.clearAllMocks());

describe('login con Google', () => {
  it('C002-11 primer acceso con Google crea perfil client con teléfono vacío', async () => {
    (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
    await ensureProfile({} as never, user);
    expect(setDoc).toHaveBeenCalledWith('users/g1', {
      displayName: 'Ana López',
      email: 'ana@gmail.com',
      phone: '',
      role: 'client',
      createdAt: 'TS',
      updatedAt: 'TS',
    });
  });

  it('C002-11 si el perfil ya existe no lo toca (no pisa el rol admin)', async () => {
    (getDoc as jest.Mock).mockResolvedValue({ exists: () => true });
    await ensureProfile({} as never, user);
    expect(setDoc).not.toHaveBeenCalled();
  });
});
