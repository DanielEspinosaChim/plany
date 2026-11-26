import { connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator } from 'firebase/firestore';

import { ConfigError } from './env';
import { initFirebase, resetFirebaseForTests } from './firebase';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => ({ name: '[DEFAULT]' })),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => ({ type: 'firestore' })),
  connectFirestoreEmulator: jest.fn(),
}));
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({ type: 'auth' })),
  initializeAuth: jest.fn(() => ({ type: 'auth' })),
  getReactNativePersistence: jest.fn(),
  connectAuthEmulator: jest.fn(),
}));

const base = {
  apiKey: 'demo-api-key',
  authDomain: 'demo-plany.firebaseapp.com',
  projectId: 'demo-plany',
  storageBucket: 'demo-plany.appspot.com',
  messagingSenderId: '0',
  appId: 'demo-app',
};

describe('initFirebase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetFirebaseForTests();
  });

  it('C001-4 con emulador conecta Firestore (8080) y Auth (9099) al host configurado', () => {
    const { db, auth } = initFirebase({ ...base, useEmulator: true, emulatorHost: 'localhost' });
    expect(connectFirestoreEmulator).toHaveBeenCalledWith(db, 'localhost', 8080);
    expect(connectAuthEmulator).toHaveBeenCalledWith(auth, 'http://localhost:9099', {
      disableWarnings: true,
    });
  });

  it('C001-4 sin emulador no conecta nada local', () => {
    initFirebase({ ...base, useEmulator: false, emulatorHost: 'localhost' });
    expect(connectFirestoreEmulator).not.toHaveBeenCalled();
    expect(connectAuthEmulator).not.toHaveBeenCalled();
  });

  it('es idempotente: la segunda llamada devuelve las mismas instancias', () => {
    const env = { ...base, useEmulator: true, emulatorHost: 'localhost' };
    const a = initFirebase(env);
    const b = initFirebase(env);
    expect(b).toBe(a);
    expect(connectFirestoreEmulator).toHaveBeenCalledTimes(1);
  });

  it('C001-3 initFirebase() sin variables de entorno lanza ConfigError', () => {
    expect(() => initFirebase()).toThrow(ConfigError);
    expect(() => initFirebase()).toThrow('Falta EXPO_PUBLIC_FIREBASE_PROJECT_ID');
  });
});
