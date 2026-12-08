import { Link, usePathname } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/AuthProvider';
import { logout } from '@/features/auth/service';
import { navLinks } from '@/features/navigation/navLinks';
import { goHome } from '@/lib/goHome';
import { colors, ui } from '@/theme/tokens';

import { heroSource, type HeroKey } from './heroImages';
import { Text } from './Text';

/** Debajo de este ancho (celular) el menú se pliega. */
const COMPACT_WIDTH = 760;

/** Título display escalado al ancho, como el titular de la landing. */
function displaySize(width: number): number {
  return Math.round(Math.min(104, Math.max(48, width * 0.072)));
}

/**
 * Página de la app con el mismo lenguaje que la landing: banda a sangre con un cuadro del video,
 * header blanco encima (logo, menú en cápsula translúcida, página activa en pill blanco) y titular grande.
 */
export function Page({
  kicker,
  title,
  children,
  hero = 'plan',
  maxWidth = ui.maxWidth.page,
}: {
  kicker?: string;
  title: string;
  children: ReactNode;
  hero?: HeroKey;
  maxWidth?: number;
}) {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { width, height } = useWindowDimensions();
  const links = navLinks({ signedIn: !!user, role: profile?.role ?? null });
  const size = displaySize(width);
  /** En celular el menú en cápsula no cabe: se pliega en un botón «Menú». */
  const compact = width < COMPACT_WIDTH;
  const [open, setOpen] = useState(false);

  /** Cerrar sesión para entrar con otra cuenta; si falla, igual se vuelve al inicio con la sesión intacta. */
  async function handleLogout() {
    try {
      await logout();
    } finally {
      goHome();
    }
  }

  function renderItems(column: boolean) {
    const close = () => setOpen(false);
    return (
      <>
        {links.map((l) => {
          const on = path === l.href;
          return (
            <Link key={l.href} href={l.href as never} aria-current={on ? 'page' : undefined} onPress={close}>
              <View style={[styles.item, column && styles.itemColumn, on && styles.itemOn]}>
                <Text tone={on ? 'black' : 'white'} style={styles.itemText}>
                  {l.label}
                </Text>
              </View>
            </Link>
          );
        })}
        {user ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Salir"
            onPress={handleLogout}
            style={[styles.item, column && styles.itemColumn]}
          >
            <Text style={[styles.itemText, { color: colors.whiteMuted }]}>Salir</Text>
          </Pressable>
        ) : null}
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + ui.s(24) }}>
        <ImageBackground
          source={heroSource(hero)}
          imageStyle={styles.fill}
          resizeMode="cover"
          style={[styles.hero, { minHeight: Math.max(380, Math.min(560, height * 0.58)) }]}
          accessibilityIgnoresInvertColors
        >
          <View style={styles.tint} />
          <View style={[styles.inner, styles.bar, { maxWidth, paddingTop: insets.top + ui.s(5) }]}>
            <Pressable accessibilityRole="link" accessibilityLabel="Plany, inicio" onPress={goHome}>
              <Text tone="white" style={styles.logo}>
                plany
              </Text>
            </Pressable>
            {compact ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={open ? 'Cerrar menú' : 'Abrir menú'}
                accessibilityState={{ expanded: open }}
                onPress={() => setOpen((o) => !o)}
                style={[styles.item, styles.nav, styles.menuButton]}
              >
                <Text tone="white" style={styles.itemText}>
                  {open ? 'Cerrar' : 'Menú'}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.nav}>{renderItems(false)}</View>
            )}
          </View>
          {compact && open ? (
            <View style={[styles.inner, { maxWidth, paddingTop: ui.s(3) }]}>
              <View style={[styles.nav, styles.navColumn]}>{renderItems(true)}</View>
            </View>
          ) : null}
          <View style={[styles.inner, styles.head, { maxWidth }]}>
            {kicker ? (
              <Text variant="label" style={{ color: colors.whiteMuted }}>
                {kicker}
              </Text>
            ) : null}
            <Text
              variant="display"
              tone="white"
              accessibilityRole="header"
              style={{ fontSize: size, lineHeight: size * 1.02, letterSpacing: -size * 0.045 }}
            >
              {title}
            </Text>
          </View>
        </ImageBackground>
        <View style={[styles.inner, styles.body, { maxWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

/** Tarjeta blanca con línea fina; «dark» es la tarjeta negra para resumen o precio. */
export function Card({ children, tone = 'line' }: { children: ReactNode; tone?: 'line' | 'dark' | 'surface' }) {
  return <View style={[styles.card, tone === 'dark' && styles.cardDark]}>{children}</View>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function Section({ n, title, children }: { n?: string; title: string; children: ReactNode }) {
  return (
    <View style={{ gap: ui.s(5) }}>
      <View style={styles.sectionHead}>
        {n ? (
          <Text variant="label" tone="gray">
            {n}
          </Text>
        ) : null}
        <Text variant="title">{title}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', backgroundColor: colors.black, justifyContent: 'space-between' },
  fill: { width: '100%', height: '100%' },
  tint: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.heroTint },
  inner: { width: '100%', alignSelf: 'center', paddingHorizontal: ui.s(6) },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: ui.s(4) },
  logo: { fontSize: 26, fontWeight: '600', letterSpacing: -1.3 },
  nav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ui.s(1),
    padding: 5,
    borderRadius: ui.radius.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassLine,
  },
  item: { height: 44, paddingHorizontal: ui.s(4), borderRadius: ui.radius.pill, justifyContent: 'center' },
  itemOn: { backgroundColor: colors.white },
  itemColumn: { height: 48, alignSelf: 'stretch' },
  navColumn: { flexDirection: 'column', alignItems: 'stretch', borderRadius: ui.radius.card, padding: ui.s(2) },
  menuButton: { padding: 0, paddingHorizontal: ui.s(5), flexWrap: 'nowrap', justifyContent: 'center' },
  itemText: { fontSize: ui.font.md, fontWeight: '500' },
  head: { gap: ui.s(4), paddingTop: ui.s(16), paddingBottom: ui.s(12) },
  body: { gap: ui.s(14), paddingTop: ui.s(14) },
  sectionHead: { gap: ui.s(2), paddingTop: ui.s(6), borderTopWidth: 1, borderColor: colors.line },
  card: {
    padding: ui.s(7),
    gap: ui.s(4),
    borderRadius: ui.radius.card,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardDark: { backgroundColor: colors.black, borderColor: colors.black },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(3), alignItems: 'center' },
});
