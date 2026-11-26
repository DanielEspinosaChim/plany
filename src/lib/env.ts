export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

export type FirebaseEnv = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  useEmulator: boolean;
  emulatorHost: string;
};

type Source = Record<string, string | undefined>;

const REQUIRED = {
  apiKey: 'EXPO_PUBLIC_FIREBASE_API_KEY',
  authDomain: 'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  projectId: 'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  storageBucket: 'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'EXPO_PUBLIC_FIREBASE_APP_ID',
} as const;

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

/** Valida la config. Los errores nombran la variable, nunca su valor. */
export function readFirebaseEnv(source: Source): FirebaseEnv {
  const useEmulator = clean(source.EXPO_PUBLIC_USE_EMULATOR) === 'true';
  if (useEmulator && source.NODE_ENV === 'production') {
    throw new ConfigError('EXPO_PUBLIC_USE_EMULATOR no se permite en producción');
  }
  const projectId = clean(source[REQUIRED.projectId]);
  if (!projectId) throw new ConfigError(`Falta ${REQUIRED.projectId}`);

  const pick = (key: keyof typeof REQUIRED, demo: string): string => {
    const v = clean(source[REQUIRED[key]]);
    if (v) return v;
    if (useEmulator) return demo;
    throw new ConfigError(`Falta ${REQUIRED[key]}`);
  };

  return {
    apiKey: pick('apiKey', 'demo-api-key'),
    authDomain: pick('authDomain', `${projectId}.firebaseapp.com`),
    projectId,
    storageBucket: pick('storageBucket', `${projectId}.appspot.com`),
    messagingSenderId: pick('messagingSenderId', '0'),
    appId: pick('appId', 'demo-app-id'),
    useEmulator,
    emulatorHost: clean(source.EXPO_PUBLIC_EMULATOR_HOST) ?? 'localhost',
  };
}

/** Expo solo inyecta EXPO_PUBLIC_* con acceso estático a process.env. */
export function getFirebaseEnv(): FirebaseEnv {
  return readFirebaseEnv({
    EXPO_PUBLIC_FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    EXPO_PUBLIC_FIREBASE_APP_ID: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    EXPO_PUBLIC_USE_EMULATOR: process.env.EXPO_PUBLIC_USE_EMULATOR,
    EXPO_PUBLIC_EMULATOR_HOST: process.env.EXPO_PUBLIC_EMULATOR_HOST,
    NODE_ENV: process.env.NODE_ENV,
  });
}
