import { ConfigError, readFirebaseEnv } from './env';

const full = {
  EXPO_PUBLIC_FIREBASE_API_KEY: 'k',
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'plany.firebaseapp.com',
  EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'plany-dev',
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'plany-dev.appspot.com',
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '123',
  EXPO_PUBLIC_FIREBASE_APP_ID: '1:123:web:abc',
};

describe('readFirebaseEnv', () => {
  it('C001-3 falta project id → ConfigError que nombra la variable sin filtrar valores', () => {
    const { EXPO_PUBLIC_FIREBASE_PROJECT_ID: _omit, ...rest } = full;
    let error: unknown;
    try {
      readFirebaseEnv(rest);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ConfigError);
    expect((error as Error).message).toBe('Falta EXPO_PUBLIC_FIREBASE_PROJECT_ID');
    expect((error as Error).message).not.toContain('plany.firebaseapp.com');
  });

  it('C001-3 variable vacía o solo espacios cuenta como faltante', () => {
    expect(() => readFirebaseEnv({ ...full, EXPO_PUBLIC_FIREBASE_APP_ID: '  ' })).toThrow(
      'Falta EXPO_PUBLIC_FIREBASE_APP_ID',
    );
  });

  it('devuelve la config completa y useEmulator=false por defecto', () => {
    const env = readFirebaseEnv(full);
    expect(env.projectId).toBe('plany-dev');
    expect(env.useEmulator).toBe(false);
    expect(env.emulatorHost).toBe('localhost');
  });

  it('con emulador solo exige project id y rellena el resto con valores demo', () => {
    const env = readFirebaseEnv({
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'demo-plany',
      EXPO_PUBLIC_USE_EMULATOR: 'true',
      EXPO_PUBLIC_EMULATOR_HOST: '192.168.1.50',
    });
    expect(env.useEmulator).toBe(true);
    expect(env.apiKey).toBe('demo-api-key');
    expect(env.emulatorHost).toBe('192.168.1.50');
  });

  it.each(Object.keys(full))('C001-3 sin emulador, falta %s → ConfigError que la nombra', (key) => {
    const src: Record<string, string | undefined> = { ...full, [key]: undefined };
    expect(() => readFirebaseEnv(src)).toThrow(`Falta ${key}`);
  });

  it('C001-3 EXPO_PUBLIC_USE_EMULATOR distinto de "true" no activa el emulador ni relaja la validación', () => {
    const src = { EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'p', EXPO_PUBLIC_USE_EMULATOR: 'false' };
    expect(() => readFirebaseEnv(src)).toThrow('Falta EXPO_PUBLIC_FIREBASE_API_KEY');
  });

  it('C001-4 el emulador está prohibido en builds de producción', () => {
    const src = { EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'demo-plany', EXPO_PUBLIC_USE_EMULATOR: 'true', NODE_ENV: 'production' };
    expect(() => readFirebaseEnv(src)).toThrow('no se permite en producción');
  });
});
