import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { initFirebase } from '@/lib/firebase';

import type { Role } from './guard';

export type Profile = { displayName: string; email: string; phone: string; role: Role };

type AuthState = { loading: boolean; user: User | null; profile: Profile | null };

const AuthContext = createContext<AuthState>({ loading: true, user: null, profile: null });

export function AuthProvider({ children }: { children: ReactNode }) {
  // Sin config de Firebase la app pública sigue funcionando sin sesión.
  const [state, setState] = useState<AuthState>(() => ({
    loading: tryInit() !== null,
    user: null,
    profile: null,
  }));

  useEffect(() => {
    const services = tryInit();
    if (!services) return;
    const { auth, db } = services;
    let stopProfile: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopProfile?.();
      if (!user) {
        setState({ loading: false, user: null, profile: null });
        return;
      }
      setState({ loading: false, user, profile: null });
      stopProfile = onSnapshot(
        doc(db, 'users', user.uid),
        (snap) => setState({ loading: false, user, profile: (snap.data() as Profile) ?? null }),
        () => setState({ loading: false, user, profile: null }),
      );
    });
    return () => {
      stopProfile?.();
      stopAuth();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

function tryInit() {
  try {
    return initFirebase();
  } catch {
    return null;
  }
}
