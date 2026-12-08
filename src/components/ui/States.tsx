import { Link } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { Text } from './Text';

export function Loading() {
  return (
    <View style={{ paddingVertical: ui.s(16), alignItems: 'center' }}>
      <ActivityIndicator color={colors.black} accessibilityLabel="Cargando" />
    </View>
  );
}

export function Empty({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <View style={{ paddingVertical: ui.s(12), gap: ui.s(4) }}>
      <Text tone="gray">{text}</Text>
      {href && cta ? (
        <Link href={href as never}>
          <Text style={{ textDecorationLine: 'underline' }}>{cta} →</Text>
        </Link>
      ) : null}
    </View>
  );
}

export function FormMessage({ text, tone = 'error' }: { text?: string; tone?: 'error' | 'ok' }) {
  if (!text) return null;
  return (
    <Text accessibilityRole="alert" tone={tone === 'error' ? 'danger' : 'ok'}>
      {text}
    </Text>
  );
}
