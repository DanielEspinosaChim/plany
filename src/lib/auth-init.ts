import type { FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

/** Web: persistencia por defecto del navegador (IndexedDB). */
export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
