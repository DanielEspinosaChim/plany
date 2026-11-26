import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { space } from '@/theme/tokens';

export function AuthShell({ title, kicker, children }: { title: string; kicker: string; children: ReactNode }) {
  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Link href="/" accessibilityRole="link">
            <Text variant="caption">← Plany</Text>
          </Link>
          <View style={styles.head}>
            <Text variant="caption" tone="graphite">
              {kicker}
            </Text>
            <Text variant="title">{title}</Text>
          </View>
          <View style={styles.form}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

export function FormMessage({ text, tone = 'error' }: { text?: string; tone?: 'error' | 'ok' }) {
  if (!text) return null;
  return (
    <Text accessibilityRole="alert" style={{ color: tone === 'error' ? '#8A1C1C' : '#2F5D3A' }}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(8), maxWidth: 480, width: '100%', alignSelf: 'center' },
  head: { gap: space(2) },
  form: { gap: space(6) },
});
