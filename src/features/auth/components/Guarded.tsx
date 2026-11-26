import { Redirect, Stack, usePathname , router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { colors, space } from '@/theme/tokens';

import { useAuth } from '../AuthProvider';
import { resolveGuard } from '../guard';

/** Layout de Stack protegido: 'auth' exige sesión, 'admin' además rol admin. */
export function GuardedStack({ need }: { need: 'auth' | 'admin' }) {
  const { loading, user, profile } = useAuth();
  const path = usePathname();
  const r = resolveGuard({ loading, uid: user?.uid ?? null, role: profile?.role ?? null }, need, path);

  if (r.kind === 'loading')
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bone }}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  if (r.kind === 'redirect') return <Redirect href={r.href as never} />;
  if (r.kind === 'forbidden')
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center', gap: space(6) }}>
          <Text variant="title">No tienes acceso</Text>
          <Text tone="graphite">Esta sección es solo para el equipo de Plany.</Text>
          <Button label="Ir al inicio" onPress={() => router.replace('/')} />
        </View>
      </Screen>
    );
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bone } }} />;
}
