import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/AuthProvider';
import { colors, radius, space } from '@/theme/tokens';

import { Text } from './Text';

/**
 * Página estándar: banda oscura (Disrupt) con navegación en píldoras y título
 * display Syne + subtítulo serif itálica (Vero); contenido en tarjetas sobre hueso.
 */
export function Page({
  kicker,
  title,
  children,
  maxWidth = 1180,
}: {
  kicker?: string;
  title: string;
  children: ReactNode;
  maxWidth?: number;
}) {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const path = usePathname();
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
    <View style={{ flex: 1, backgroundColor: colors.bone }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + space(16) }}>
        <View style={[styles.hero, { paddingTop: insets.top + space(5) }]}>
          <View style={[styles.inner, { maxWidth }]}>
            <View style={styles.bar}>
              <Link href="/">
                <Text variant="title" tone="bone" style={{ fontSize: 24, letterSpacing: -0.5 }}>
                  PLANY
                </Text>
              </Link>
              <View style={styles.links}>
                {links.map((l) => {
                  const on = path === l.href;
                  return (
                    <Link key={l.href} href={l.href as never}>
                      <View style={[styles.pill, on && styles.pillOn]}>
                        <Text variant="caption" tone={on ? 'ink' : 'bone'} style={{ fontSize: 11 }}>
                          {l.label}
                        </Text>
                      </View>
                    </Link>
                  );
                })}
              </View>
            </View>
            <View style={{ gap: space(3), paddingTop: space(14), paddingBottom: space(10) }}>
              {kicker ? (
                <Text variant="serif" italic tone="gold" style={{ fontSize: 26 }}>
                  {kicker}
                </Text>
              ) : null}
              <Text variant="display" tone="bone" style={styles.title}>
                {title}
              </Text>
            </View>
          </View>
        </View>
        <View style={[styles.inner, styles.body, { maxWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function Card({ children, tone = 'sand' }: { children: ReactNode; tone?: 'sand' | 'white' | 'night' }) {
  const bg = tone === 'sand' ? colors.sand : tone === 'night' ? colors.night : colors.white;
  return <View style={[styles.card, { backgroundColor: bg }]}>{children}</View>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.night,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    paddingHorizontal: space(5),
  },
  inner: { width: '100%', alignSelf: 'center' },
  body: { paddingHorizontal: space(5), paddingTop: space(10), gap: space(8) },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space(4) },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  pill: {
    borderWidth: 1,
    borderColor: 'rgba(243,240,237,0.25)',
    backgroundColor: 'rgba(243,240,237,0.06)',
    borderRadius: radius.pill,
    paddingVertical: space(2),
    paddingHorizontal: space(4),
  },
  pillOn: { backgroundColor: colors.bone, borderColor: colors.bone },
  title: { fontSize: 64, lineHeight: 60, letterSpacing: -2.5 },
  card: { padding: space(6), gap: space(3), borderRadius: radius.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3), alignItems: 'center' },
});
