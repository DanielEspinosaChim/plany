import { doc, getDoc } from 'firebase/firestore';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Page } from '@/components/ui/Page';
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

  if (state.status === 'loading') return <Page title="Experiencia"><Loading /></Page>;
  if (state.status === 'error' || !state.data)
    return (
      <Page title="Experiencia">
        <Empty text="Experiencia no encontrada" href="/experiencias" cta="Ver experiencias" />
      </Page>
    );

  const x = state.data;
  return (
    <Page kicker={EVENT_LABELS[x.eventType]} title={x.name}>
        <Text variant="serif" style={{ fontSize: 30, lineHeight: 36 }}>{x.description}</Text>
        <View style={styles.tiers}>
          {x.tiers.map((t) => (
            <View key={t.id} style={styles.tier}>
              <Text variant="serif" italic tone="gold">
                {t.name}
              </Text>
              <Text variant="title" tone="bone" style={{ fontSize: 40, lineHeight: 42 }}>{formatMXN(t.price)}</Text>
              {t.includes.map((i) => (
                <Text key={i} tone="bone" style={{ opacity: 0.75 }}>
                  — {i}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <Text tone="graphite" style={{ fontSize: 13 }}>
          Precio base del paquete; el lugar y los extras se suman al armar tu plan.
        </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(6), maxWidth: 1100, width: '100%', alignSelf: 'center' },
  tiers: { flexDirection: 'row', flexWrap: 'wrap', gap: space(4) },
  tier: { flexBasis: 280, flexGrow: 1, gap: space(2), padding: space(8), backgroundColor: colors.night, borderRadius: 28 },
});
