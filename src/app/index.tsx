/** Inicio en móvil nativo: portada estática mientras se construye la app nativa. La landing completa vive en index.web.tsx. */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/tokens';

export default function Home() {
  return (
    <View style={styles.root}>
      <Text style={styles.brand}>plany</Text>
      <Text style={styles.lead}>Pedidas, despedidas y cumpleaños en los lugares más bellos de Yucatán.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, justifyContent: 'center', padding: 32 },
  brand: { fontSize: 56, fontWeight: '600', letterSpacing: -2, color: colors.black },
  lead: { marginTop: 16, fontSize: 18, lineHeight: 26, color: colors.gray },
});
