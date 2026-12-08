import type { Venue } from '@/features/catalog/types';

export type HomeHref = '/plan' | '/lugares' | '/login' | '/cuenta/reservas' | '/admin' | '/contacto';
export type HomeCta = { label: string; href: HomeHref; primary?: boolean };
type Session = { signedIn: boolean; role: 'client' | 'admin' | null };

/** Botones de la landing nativa según la sesión. «Admin» es solo un enlace: la ruta la protege GuardedStack + reglas. */
export function homeCtas({ signedIn, role }: Session): HomeCta[] {
  const ctas: HomeCta[] = [
    { label: 'Arma tu plan', href: '/plan', primary: true },
    { label: 'Ver lugares', href: '/lugares' },
    signedIn ? { label: 'Mi cuenta', href: '/cuenta/reservas' } : { label: 'Entrar', href: '/login' },
  ];
  if (signedIn && role === 'admin') ctas.push({ label: 'Admin', href: '/admin' });
  ctas.push({ label: 'Contacto', href: '/contacto' });
  return ctas;
}

/** Hasta `max` lugares, primero los destacados; el resto conserva el orden recibido. */
export function featuredVenues(venues: readonly Venue[], max = 3): Venue[] {
  return [...venues.filter((v) => v.featured), ...venues.filter((v) => !v.featured)].slice(0, max);
}
