import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/AuthProvider';
import { logout } from '@/features/auth/service';
import { navLinks } from '@/features/navigation/navLinks';
import { goHome } from '@/lib/goHome';
import { colors, ui } from '@/theme/tokens';

import { Text } from './Text';

/** Página de la app con el header de la landing (logo «plany», enlaces chicos, pill oscuro) sobre blanco. */
export function Page({
  kicker,
  title,
  children,
  maxWidth = ui.maxWidth.page,
}: {
  kicker?: string;
  title: string;
  children: ReactNode;
  maxWidth?: number;
}) {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const links = navLinks({ signedIn: !!user, role: profile?.role ?? null });

  /** Cerrar sesión para entrar con otra cuenta; si falla, igual se vuelve al inicio con la sesión intacta. */
  async function handleLogout() {
    try {
      await logout();
    } finally {
      goHome();
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + ui.s(20) }}>
        <View style={[styles.inner, styles.bar, { maxWidth, paddingTop: insets.top + ui.s(5) }]}>
          <Pressable accessibilityRole="link" accessibilityLabel="Plany, inicio" onPress={goHome}>
            <Text style={styles.logo}>plany</Text>
          </Pressable>
          <View style={styles.links}>
            {links.map((l) => {
              const on = path === l.href;
              const pill = l.href === '/plan';
              return (
                <Link key={l.href} href={l.href as never}>
                  <View style={pill ? [styles.pill, on && styles.pillOn] : undefined}>
                    <Text
                      variant="small"
                      tone={pill ? 'white' : 'black'}
                      style={{ fontWeight: '500', textDecorationLine: on && !pill ? 'underline' : 'none' }}
                    >
                      {l.label}
                    </Text>
                  </View>
                </Link>
              );
            })}
            {user ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Salir" onPress={handleLogout}>
                <Text variant="small" tone="gray" style={{ fontWeight: '500' }}>
                  Salir
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        <View style={[styles.inner, styles.head, { maxWidth }]}>
          {kicker ? (
            <Text variant="label" tone="gray">
              {kicker}
            </Text>
          ) : null}
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </View>
        <View style={[styles.inner, styles.body, { maxWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

/** Tarjeta redondeada #EEEEEE (Templatehouse). */
export function Card({ children, tone = 'surface' }: { children: ReactNode; tone?: 'surface' | 'line' }) {
  return <View style={[styles.card, tone === 'line' && styles.cardLine]}>{children}</View>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function Section({ n, title, children }: { n?: string; title: string; children: ReactNode }) {
  return (
    <View style={{ gap: ui.s(4) }}>
      {n ? (
        <Text variant="label" tone="gray">
          {n}
        </Text>
      ) : null}
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { width: '100%', alignSelf: 'center', paddingHorizontal: ui.s(5) },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: ui.s(4) },
  logo: { fontSize: 19, fontWeight: '600', letterSpacing: -0.8 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ui.s(5) },
  pill: { height: 36, paddingHorizontal: ui.s(4), borderRadius: ui.radius.pill, backgroundColor: colors.black, justifyContent: 'center' },
  pillOn: { opacity: 0.85 },
  head: { gap: ui.s(3), paddingTop: ui.s(16), paddingBottom: ui.s(10) },
  body: { gap: ui.s(10) },
  card: { padding: ui.s(6), gap: ui.s(3), borderRadius: ui.radius.card, backgroundColor: colors.surface },
  cardLine: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(3), alignItems: 'center' },
});
