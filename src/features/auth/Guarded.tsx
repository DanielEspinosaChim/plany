import { Redirect, Stack, usePathname } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { colors, ui } from '@/theme/tokens';

import { useAuth } from './AuthProvider';
import { resolveGuard } from './guard';
import { goHome } from '@/lib/goHome';

/** Contenido según el guard: carga, redirección a login, «sin acceso» o la ruta. Solo es UI: la autorización real vive en firestore.rules. */
export function Guard({ need, children }: { need: 'auth' | 'admin'; children: React.ReactNode }) {
  const { loading, user, profile } = useAuth();
  const path = usePathname();
  const r = resolveGuard({ loading, uid: user?.uid ?? null, role: profile?.role ?? null }, need, path);

  if (r.kind === 'loading') return <Loading />;
  if (r.kind === 'redirect') return <Redirect href={r.href as never} />;
  if (r.kind === 'forbidden')
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: ui.s(8), gap: ui.s(6), backgroundColor: colors.white }}>
        <Text variant="title">No tienes acceso</Text>
        <Text tone="gray">Esta sección es solo para el equipo de Plany.</Text>
        <Button label="Ir al inicio" onPress={goHome} />
      </View>
    );
  return <>{children}</>;
}

export function GuardedStack({ need }: { need: 'auth' | 'admin' }) {
  return (
    <Guard need={need}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
    </Guard>
  );
}
