import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { colors, space } from '@/theme/tokens';

import { Screen } from './Screen';
import { Text } from './Text';

/** Página estándar: barra superior con navegación + contenido con scroll. */
export function Page({ kicker, title, children, maxWidth = 1100 }: { kicker?: string; title: string; children: ReactNode; maxWidth?: number }) {
  const { user, profile } = useAuth();
  const links = [
    { href: '/lugares', label: 'Lugares' },
    { href: '/plan', label: 'Arma tu plan' },
    ...(user
      ? [
          { href: '/cuenta/carrito', label: 'Carrito' },
          { href: '/cuenta/reservas', label: 'Reservas' },
          { href: '/cuenta/llamada', label: 'Llamada' },
          { href: '/cuenta/perfil', label: 'Cuenta' },
        ]
      : [{ href: '/login', label: 'Entrar' }]),
    ...(profile?.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];
  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.scroll, { maxWidth }]} keyboardShouldPersistTaps="handled">
        <View style={styles.bar}>
          <Link href="/">
            <Text variant="title" style={{ fontSize: 26, lineHeight: 30 }}>
              Plany
            </Text>
          </Link>
          <View style={styles.links}>
            {links.map((l) => (
              <Link key={l.href} href={l.href as never}>
                <Text variant="caption">{l.label}</Text>
              </Link>
            ))}
          </View>
        </View>
        <View style={{ gap: space(2) }}>
          {kicker ? (
            <Text variant="caption" tone="graphite">
              {kicker}
            </Text>
          ) : null}
          <Text variant="display" style={{ fontSize: 48, lineHeight: 50 }}>
            {title}
          </Text>
        </View>
        {children}
      </ScrollView>
    </Screen>
  );
}

export function Card({ children, tone = 'sand' }: { children: ReactNode; tone?: 'sand' | 'white' }) {
  return <View style={[styles.card, { backgroundColor: tone === 'sand' ? colors.sand : colors.white }]}>{children}</View>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(6), gap: space(8), width: '100%', alignSelf: 'center' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space(4), paddingBottom: space(4), borderBottomWidth: 1, borderColor: colors.ink },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space(5) },
  card: { padding: space(6), gap: space(3) },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3), alignItems: 'center' },
});
