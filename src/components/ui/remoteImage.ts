/** Wikimedia y otros CDN rechazan (403) peticiones de apps Android sin identificación. */
const USER_AGENT = 'Plany/1.0 (mx.plany.app)';

export type RemoteImageSource = { uri: string; headers: Record<string, string> };

/** Primera foto https de la lista, lista para <Image source>; null si no hay ninguna segura. */
export function remoteImage(urls: readonly string[]): RemoteImageSource | null {
  const uri = urls.find((u) => u.startsWith('https://'));
  return uri ? { uri, headers: { 'User-Agent': USER_AGENT } } : null;
}
