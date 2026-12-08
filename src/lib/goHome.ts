import { router } from 'expo-router';

/** Nativo: la portada es una pantalla más del stack. */
export function goHome(): void {
  router.replace('/');
}
