import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore';

import { initFirebase } from '@/lib/firebase';

import { isInApp } from './inApp';
import { translateAuthError } from './service';

/** Google bloquea su login dentro de WebViews: en la app móvil se oculta el botón. */
export const GOOGLE_AVAILABLE = !isInApp(typeof navigator === 'undefined' ? undefined : navigator.userAgent);

/** Crea el perfil la primera vez (rol client; teléfono se completa en /cuenta/perfil). */
export async function ensureProfile(db: Firestore, user: User): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  if ((await getDoc(ref)).exists()) return;
  const name = (user.displayName ?? user.email?.split('@')[0] ?? 'Cliente').slice(0, 80);
  await setDoc(ref, {
    displayName: name.length >= 2 ? name : 'Cliente',
    email: user.email ?? '',
    phone: '',
    role: 'client',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function loginWithGoogle(): Promise<User> {
  const { auth, db } = initFirebase();
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const { user } = await signInWithPopup(auth, provider);
    await ensureProfile(db, user);
    return user;
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw translateAuthError({ code: 'cancelled' });
    }
    throw translateAuthError(e);
  }
}
