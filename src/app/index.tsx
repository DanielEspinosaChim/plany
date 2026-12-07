/** Inicio en móvil nativo: portada simple con acceso a la app. La landing completa vive en index.web.tsx. */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { colors, ui } from '@/theme/tokens';

export default function Home() {
  const { user } = useAuth();
  return (
    <View style={styles.root}>
      <Text style={styles.brand}>plany</Text>
      <Text tone="gray" style={styles.lead}>
        Pedidas, despedidas y cumpleaños en los lugares más bellos de Yucatán.
      </Text>
      <View style={{ gap: ui.s(3), marginTop: ui.s(10) }}>
        <Button label="Arma tu plan" onPress={() => router.push('/plan')} />
        <Button variant="ghost" label="Ver lugares" onPress={() => router.push('/lugares')} />
        <Button variant="ghost" label={user ? 'Mi cuenta' : 'Entrar'} onPress={() => router.push(user ? '/cuenta/reservas' : '/login')} />
        <Button variant="ghost" label="Contacto" onPress={() => router.push('/contacto')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white, justifyContent: 'center', padding: ui.s(8) },
  brand: { fontSize: ui.font.xxl, fontWeight: '600', letterSpacing: -2 },
  lead: { marginTop: ui.s(4), fontSize: 18, lineHeight: 26 },
});
