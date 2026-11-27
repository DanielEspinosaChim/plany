import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

import { initFirebase } from '@/lib/firebase';

import type { LoginInput, ProfileInput, RegisterInput } from './schemas';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

const MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'Este correo ya tiene una cuenta',
  'auth/invalid-credential': 'Correo o contraseña incorrectos',
  'auth/wrong-password': 'Correo o contraseña incorrectos',
  'auth/user-not-found': 'Correo o contraseña incorrectos',
  'auth/invalid-email': 'Correo inválido',
  'auth/weak-password': 'La contraseña es muy débil',
  'auth/password-does-not-meet-requirements': 'Usa al menos una mayúscula, una minúscula y un número',
  'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet',
  'auth/popup-blocked': 'Tu navegador bloqueó la ventana de Google. Permite ventanas emergentes',
  cancelled: 'Cancelaste el acceso con Google',
};

/** Traduce errores de Firebase a mensajes en español sin filtrar detalles internos. */
export function translateAuthError(e: unknown): AuthError {
  const code = (e as { code?: string })?.code ?? '';
  return new AuthError(MESSAGES[code] ?? 'Algo salió mal. Intenta de nuevo');
}

export async function register(input: RegisterInput): Promise<User> {
  const { auth, db } = initFirebase();
  try {
    const cred = await createUserWithEmailAndPassword(auth, input.email, input.password);
    await updateProfile(cred.user, { displayName: input.displayName });
    // Las reglas exigen correo verificado para reservar y agendar llamadas.
    await sendEmailVerification(cred.user);
    await setDoc(doc(db, 'users', cred.user.uid), {
      displayName: input.displayName,
      email: input.email,
      phone: input.phone,
      role: 'client',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cred.user;
  } catch (e) {
    throw translateAuthError(e);
  }
}

export async function login(input: LoginInput): Promise<User> {
  const { auth } = initFirebase();
  try {
    const cred = await signInWithEmailAndPassword(auth, input.email, input.password);
    return cred.user;
  } catch (e) {
    throw translateAuthError(e);
  }
}

export async function logout(): Promise<void> {
  await signOut(initFirebase().auth);
}

export const RESET_MESSAGE = 'Si el correo existe, te enviamos un enlace';

/** Siempre responde lo mismo para no revelar si el correo existe. */
export async function resetPassword(email: string): Promise<string> {
  try {
    await sendPasswordResetEmail(initFirebase().auth, email);
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === 'auth/too-many-requests' || code === 'auth/network-request-failed') {
      throw translateAuthError(e);
    }
  }
  return RESET_MESSAGE;
}

export async function updateMyProfile(uid: string, input: ProfileInput): Promise<void> {
  const { db } = initFirebase();
  await updateDoc(doc(db, 'users', uid), {
    displayName: input.displayName,
    phone: input.phone,
    updatedAt: serverTimestamp(),
  });
}
