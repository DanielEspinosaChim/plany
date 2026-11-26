import { Link } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, space } from '@/theme/tokens';

export function Loading() {
  return (
    <View style={{ paddingVertical: space(16), alignItems: 'center' }}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

export function Empty({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <View style={{ paddingVertical: space(16), gap: space(4) }}>
      <Text variant="title">{text}</Text>
      {href && cta ? (
        <Link href={href as never}>
          <Text variant="caption">{cta} →</Text>
        </Link>
      ) : null}
    </View>
  );
}
