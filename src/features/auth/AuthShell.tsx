import type { ReactNode } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { heroSource } from '@/components/ui/heroImages';
import { Text } from '@/components/ui/Text';
import { goHome } from '@/lib/goHome';
import { userMessage } from '@/lib/userMessage';
import { colors, ui } from '@/theme/tokens';

/** Foto del video a sangre (como la landing) con el formulario en un panel blanco redondeado. */
export function AuthShell({ title, kicker, children }: { title: string; kicker: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ImageBackground source={heroSource('acceso')} imageStyle={styles.fill} resizeMode="cover" style={styles.bg} accessibilityIgnoresInvertColors>
      <View style={styles.tint} />
      <Pressable accessibilityRole="link" accessibilityLabel="Plany, inicio" onPress={goHome} style={[styles.corner, { top: insets.top + ui.s(5) }]}>
        <Text tone="white" style={styles.logo}>
          plany
        </Text>
      </Pressable>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.panel}>
            <View style={{ gap: ui.s(3) }}>
              <Text variant="label" tone="gray">
                {kicker}
              </Text>
              <Text variant="display" accessibilityRole="header" style={{ fontSize: 48, lineHeight: 50 }}>
                {title}
              </Text>
            </View>
            <View style={{ gap: ui.s(6) }}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: colors.black },
  fill: { width: '100%', height: '100%' },
  tint: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.heroTint },
  scroll: { flexGrow: 1, padding: ui.s(6), paddingTop: ui.s(20), justifyContent: 'center' },
  corner: { position: 'absolute', left: ui.s(6), zIndex: 1 },
  logo: { fontSize: 26, fontWeight: '600', letterSpacing: -1.3 },
  panel: {
    width: '100%',
    maxWidth: ui.maxWidth.form,
    alignSelf: 'center',
    padding: ui.s(9),
    gap: ui.s(9),
    borderRadius: ui.radius.card,
    backgroundColor: colors.white,
  },
});

/** Ejecuta una acción del formulario con estado ocupado y mensaje de error ya traducido por el service. */
export async function runForm(setBusy: (b: boolean) => void, setMessage: (m?: string) => void, action: () => Promise<void>) {
  setMessage(undefined);
  setBusy(true);
  try {
    await action();
  } catch (e) {
    setMessage(userMessage(e, 'Algo salió mal. Intenta de nuevo'));
  } finally {
    setBusy(false);
  }
}
