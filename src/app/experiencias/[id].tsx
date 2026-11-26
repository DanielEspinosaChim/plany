import { doc, getDoc } from 'firebase/firestore';
import { Link, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Empty, Loading } from '@/features/catalog/components/States';
import { EVENT_LABELS, type Experience } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

async function loadExperience(id: string): Promise<Experience | null> {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return null;
  try {
    const snap = await getDoc(doc(initFirebase().db, 'experiences', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Experience) : null;
  } catch {
    return null; // inactiva → las reglas niegan la lectura
  }
}

export default function ExperienciaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(() => loadExperience(String(id ?? '')), [id]);

  if (state.status === 'loading') return <Screen><Loading /></Screen>;
  if (state.status === 'error' || !state.data)
    return (
      <Screen>
        <Empty text="Experiencia no encontrada" href="/experiencias" cta="Ver experiencias" />
      </Screen>
    );

  const x = state.data;
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Link href="/experiencias">
          <Text variant="caption">← Experiencias</Text>
        </Link>
        <Text variant="caption" tone="graphite">
          {EVENT_LABELS[x.eventType]}
        </Text>
        <Text variant="display" style={{ fontSize: 48, lineHeight: 50 }}>
          {x.name}
        </Text>
        <Text style={{ fontSize: 18, lineHeight: 28 }}>{x.description}</Text>
        <View style={styles.tiers}>
          {x.tiers.map((t) => (
            <View key={t.id} style={styles.tier}>
              <Text variant="caption" tone="graphite">
                {t.name}
              </Text>
              <Text variant="title">{formatMXN(t.price)}</Text>
              {t.includes.map((i) => (
                <Text key={i} tone="graphite">
                  — {i}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <Text tone="graphite" style={{ fontSize: 13 }}>
          Precio base del paquete; el lugar y los extras se suman al armar tu plan.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(6), maxWidth: 1100, width: '100%', alignSelf: 'center' },
  tiers: { flexDirection: 'row', flexWrap: 'wrap', gap: space(4) },
  tier: { flexBasis: 280, flexGrow: 1, gap: space(2), padding: space(6), backgroundColor: colors.sand },
});
