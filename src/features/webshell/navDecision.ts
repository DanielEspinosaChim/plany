export type NavDecision = 'load' | 'external' | 'block';

/** Esquemas que el sistema abre fuera de la app (navegador, correo, teléfono, WhatsApp). */
const EXTERNAL = new Set(['https', 'mailto', 'tel', 'sms', 'whatsapp']);

/**
 * Qué hace el WebView con una URL: el propio sitio se carga dentro; https ajeno y apps de contacto
 * se abren fuera; todo lo demás (javascript:, data:, file:, http:, intent:) se bloquea.
 */
export function navDecision(url: string, origin: string): NavDecision {
  if (url === origin || ['/', '?', '#'].some((c) => url.startsWith(origin + c))) return 'load';
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1]?.toLowerCase();
  return scheme && EXTERNAL.has(scheme) ? 'external' : 'block';
}
