export type Role = 'client' | 'admin';

export type SessionState = {
  loading: boolean;
  uid: string | null;
  role: Role | null;
};

export type GuardResult =
  | { kind: 'loading' }
  | { kind: 'ok' }
  | { kind: 'redirect'; href: string }
  | { kind: 'forbidden' };

/** Decide qué hace una ruta protegida. 'admin' exige además rol admin. */
export function resolveGuard(s: SessionState, need: 'auth' | 'admin', path: string): GuardResult {
  if (s.loading) return { kind: 'loading' };
  if (!s.uid) return { kind: 'redirect', href: `/login?next=${encodeURIComponent(path)}` };
  if (need === 'admin') {
    if (s.role === null) return { kind: 'loading' };
    if (s.role !== 'admin') return { kind: 'forbidden' };
  }
  return { kind: 'ok' };
}

/** Evita open redirect: solo rutas internas ("/x"), nunca "//host" ni URLs. */
export function safeNext(next: unknown, fallback = '/'): string {
  if (typeof next !== 'string') return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  // Caracteres de control (p. ej. "/\t/evil.com") se normalizan en algunos navegadores a "//evil.com".
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f\x7f]/.test(next)) return fallback;
  return next;
}
