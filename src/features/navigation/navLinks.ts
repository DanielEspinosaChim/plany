import type { Role } from '@/features/auth/guard';

export type NavLink = { href: string; label: string };

/** Enlaces de la navegación según la sesión. «Admin» solo con rol admin (la regla real vive en firestore.rules). */
export function navLinks(s: { signedIn: boolean; role: Role | null }): NavLink[] {
  const base: NavLink[] = [
    { href: '/lugares', label: 'Lugares' },
    { href: '/plan', label: 'Arma tu plan' },
    { href: '/contacto', label: 'Contacto' },
  ];
  if (!s.signedIn) return [...base, { href: '/login', label: 'Entrar' }];
  return [
    ...base,
    { href: '/cuenta/carrito', label: 'Carrito' },
    { href: '/cuenta/reservas', label: 'Reservas' },
    { href: '/cuenta/llamada', label: 'Llamada' },
    { href: '/cuenta/perfil', label: 'Cuenta' },
    ...(s.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];
}
