import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Empty, Loading } from '@/features/catalog/components/States';
import { getVenueBySlug } from '@/features/catalog/repo';
import { EVENT_LABELS, VENUE_TYPE_LABELS } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

export default function LugarScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const state = useAsync(() => getVenueBySlug(initFirebase().db, String(slug ?? '')), [slug]);

  if (state.status === 'loading') return <Screen><Loading /></Screen>;
  if (state.status === 'error' || !state.data)
    return (
      <Screen>
        <Empty text="Lugar no encontrado" href="/lugares" cta="Ver todos los lugares" />
      </Screen>
    );

  const v = state.data;
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Link href="/lugares">
          <Text variant="caption">← Lugares</Text>
        </Link>
        <Text variant="caption" tone="graphite">
          {VENUE_TYPE_LABELS[v.type]} · {v.zone}
        </Text>
        <Text variant="display" style={{ fontSize: 48, lineHeight: 50 }}>
          {v.name}
        </Text>
        <View style={styles.hero}>
          {v.imageUrls[0] ? (
            <Image source={{ uri: v.imageUrls[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : null}
        </View>
        <Text style={{ fontSize: 18, lineHeight: 28 }}>{v.description}</Text>
        <View style={styles.facts}>
          <Fact k="Capacidad" v={`${v.capacity} personas`} />
          <Fact k="Recargo del lugar" v={v.surcharge ? formatMXN(v.surcharge) : 'Sin recargo'} />
          <Fact k="Ideal para" v={v.eventTypes.map((e) => EVENT_LABELS[e]).join(' · ')} />
        </View>
        <Link href={`/plan?lugar=${v.id}&evento=${v.eventTypes[0]}` as never}>
          <Text variant="title">Arma tu plan aquí →</Text>
        </Link>
        <Link href="/experiencias">
          <Text variant="caption">Ver experiencias y paquetes →</Text>
        </Link>
      </ScrollView>
    </Screen>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.fact}>
      <Text variant="caption" tone="graphite">
        {k}
      </Text>
      <Text>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(6), maxWidth: 960, width: '100%', alignSelf: 'center' },
  hero: { aspectRatio: 16 / 9, backgroundColor: colors.ink, overflow: 'hidden' },
  facts: { borderTopWidth: 1, borderColor: colors.ink },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: space(4), paddingVertical: space(4), borderBottomWidth: 1, borderColor: colors.sand },
});
