import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { BackHandler, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView as RNWebView, type WebViewNavigation } from 'react-native-webview';
import type { AndroidWebViewProps, IOSWebViewProps, ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { APP_UA_MARK } from '@/features/auth/inApp';
import { colors, ui } from '@/theme/tokens';

import { navDecision } from './navDecision';

type WebViewHandle = { goBack: () => void; reload: () => void };
/** Los tipos del paquete intersectan props de iOS, Android y Windows y quedan en `never`; aquí solo móvil. */
const WebView = RNWebView as unknown as ComponentType<AndroidWebViewProps & IOSWebViewProps & { ref?: Ref<WebViewHandle> }>;

/** La app móvil muestra la web publicada tal cual (landing, plan, carrito, admin), a pantalla completa. */
export function WebShell({ url }: { url: string }) {
  const insets = useSafeAreaInsets();
  const ref = useRef<WebViewHandle>(null);
  const canGoBack = useRef(false);
  const [offline, setOffline] = useState(false);
  const origin = url.replace(/^(https:\/\/[^/?#]+).*$/, '$1');

  // Botón atrás de Android: regresa dentro de la web antes de cerrar la app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current) return false;
      ref.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, []);

  function handleRequest(req: ShouldStartLoadRequest): boolean {
    if (req.isTopFrame === false) return true; // iframes del propio sitio (p. ej. Firebase Auth)
    const decision = navDecision(req.url, origin);
    if (decision === 'external') {
      // Si no hay app que lo abra (p. ej. WhatsApp no instalado), el usuario simplemente se queda en la web.
      Linking.openURL(req.url).catch(() => undefined);
    }
    return decision === 'load';
  }

  function retry() {
    setOffline(false);
    ref.current?.reload();
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <WebView
        ref={ref}
        source={{ uri: url }}
        applicationNameForUserAgent={`${APP_UA_MARK}/1.0`}
        onShouldStartLoadWithRequest={handleRequest}
        onNavigationStateChange={(s: WebViewNavigation) => {
          canGoBack.current = s.canGoBack;
        }}
        onError={() => setOffline(true)}
        setSupportMultipleWindows={false}
        allowFileAccess={false}
        allowsBackForwardNavigationGestures
        domStorageEnabled
        style={styles.root}
      />
      {offline ? (
        <View style={styles.offline}>
          <Text variant="title">Sin conexión</Text>
          <Text tone="gray">Revisa tu internet e intenta de nuevo.</Text>
          <Button label="Reintentar" onPress={retry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  offline: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: ui.s(4),
    padding: ui.s(8),
  },
});
