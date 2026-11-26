import { View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { space } from '@/theme/tokens';

/** Placeholder: el panel completo llega en la feature 004. */
export default function AdminHome() {
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: space(4) }}>
        <Text variant="caption" tone="graphite">
          Panel
        </Text>
        <Text variant="title">Administración</Text>
        <Text tone="graphite">Lugares, experiencias, reservas y llamadas (feature 004).</Text>
      </View>
    </Screen>
  );
}
