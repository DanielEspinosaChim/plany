/** Marca que la app (WebView del APK) agrega al user agent; ver WebShell. */
export const APP_UA_MARK = 'PlanyApp';

/** true si la web corre dentro de la app móvil (Google bloquea su login en WebViews embebidos). */
export function isInApp(userAgent: string | undefined): boolean {
  return !!userAgent && userAgent.includes(`${APP_UA_MARK}/`);
}
