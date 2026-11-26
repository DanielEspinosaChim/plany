import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';

import { createAuth } from './auth-init';
import { getFirebaseEnv, type FirebaseEnv } from './env';

export type FirebaseServices = { app: FirebaseApp; auth: Auth; db: Firestore };

let services: FirebaseServices | null = null;

/** Inicializa Firebase una sola vez. Lanza ConfigError si falta config. */
export function initFirebase(env: FirebaseEnv = getFirebaseEnv()): FirebaseServices {
  if (services) return services;

  const app = getApps().length ? getApp() : initializeApp(env);
  const auth = createAuth(app);
  const db = getFirestore(app);

  if (env.useEmulator) {
    connectFirestoreEmulator(db, env.emulatorHost, 8080);
    connectAuthEmulator(auth, `http://${env.emulatorHost}:9099`, { disableWarnings: true });
  }

  services = { app, auth, db };
  return services;
}

/** Solo para tests. */
export function resetFirebaseForTests(): void {
  services = null;
}
