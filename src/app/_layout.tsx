import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WebFonts } from '@/components/ui/WebFonts';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { WebShell } from '@/features/webshell/WebShell';
import { APP_URL } from '@/lib/appUrl';
import { colors } from '@/theme/tokens';

export default function RootLayout() {
  // App móvil = la web publicada, idéntica (decisión 2026-12-08, spec 015).
  if (Platform.OS !== 'web') {
    return (
      <SafeAreaProvider>
        <WebShell url={APP_URL} />
      </SafeAreaProvider>
    );
  }
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <WebFonts />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
