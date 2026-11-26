import { AuthError } from './service';

/** En nativo el login con Google requiere configurar OAuth por plataforma (pendiente). */
export const GOOGLE_AVAILABLE = false;

export async function loginWithGoogle(): Promise<never> {
  throw new AuthError('El acceso con Google está disponible en la versión web');
}
