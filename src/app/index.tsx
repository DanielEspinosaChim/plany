import Head from 'expo-router/head';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { space } from '@/theme/tokens';

/** Pantalla raíz provisional; la landing animada llega en la feature 005. */
export default function HomeScreen() {
  return (
    <Screen>
      <Head>
        <title>Plany — Celebraciones en Yucatán</title>
      </Head>
      <View style={styles.center}>
        <Text variant="caption" tone="graphite">
          Pedidas · Despedidas · Cumpleaños
        </Text>
        <Text variant="display">Plany</Text>
        <Text tone="graphite">Cenotes, haciendas y hoteles con vista en Yucatán.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', gap: space(4) },
});
