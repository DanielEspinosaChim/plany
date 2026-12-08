/** URL pública de la web que abre el APK. No es secreto; se puede cambiar con EXPO_PUBLIC_APP_URL. */
const DEFAULT_APP_URL = 'https://plany.bioviva.world';

const fromEnv = process.env.EXPO_PUBLIC_APP_URL?.trim().replace(/\/+$/, '');
export const APP_URL = fromEnv && fromEnv.startsWith('https://') ? fromEnv : DEFAULT_APP_URL;
