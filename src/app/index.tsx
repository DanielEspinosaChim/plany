import { Link } from 'expo-router';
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
        <View style={styles.links}>
          <Link href="/lugares">
            <Text variant="caption">Lugares →</Text>
          </Link>
          <Link href="/experiencias">
            <Text variant="caption">Experiencias →</Text>
          </Link>
          <Link href="/cuenta/perfil">
            <Text variant="caption">Mi cuenta →</Text>
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', gap: space(4) },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space(6), marginTop: space(4) },
});
