import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, ui } from '@/theme/tokens';
import { userMessage } from '@/lib/userMessage';
import { goHome } from '@/lib/goHome';

/** Formulario centrado y angosto sobre blanco, con el logo de la landing. */
export function AuthShell({ title, kicker, children }: { title: string; kicker: string; children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.white }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: ui.s(5), paddingVertical: ui.s(10), gap: ui.s(10), maxWidth: ui.maxWidth.form, width: '100%', alignSelf: 'center' }}
      >
        <Pressable accessibilityRole="link" accessibilityLabel="Plany, inicio" onPress={goHome}>
          <Text style={{ fontSize: 19, fontWeight: '600', letterSpacing: -0.8 }}>plany</Text>
        </Pressable>
        <View style={{ gap: ui.s(3) }}>
          <Text variant="label" tone="gray">
            {kicker}
          </Text>
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </View>
        <View style={{ gap: ui.s(6) }}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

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
