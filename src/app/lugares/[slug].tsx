import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Page } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { venuePhoto } from '@/features/catalog/photos';
import { Empty, Loading } from '@/features/catalog/components/States';
import { VENUE_TONE } from '@/features/catalog/components/VenueCard';
import { getVenueBySlug } from '@/features/catalog/repo';
import { EVENT_LABELS, VENUE_TYPE_LABELS } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, radius, space } from '@/theme/tokens';

export default function LugarScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const state = useAsync(() => getVenueBySlug(initFirebase().db, String(slug ?? '')), [slug]);

  if (state.status === 'loading') return <Page title="Lugar"><Loading /></Page>;
  if (state.status === 'error' || !state.data)
    return (
      <Page title="Lugar">
        <Empty text="Lugar no encontrado" href="/lugares" cta="Ver todos los lugares" />
      </Page>
    );

  const v = state.data;
  return (
    <Page kicker={`${VENUE_TYPE_LABELS[v.type]} · ${v.zone}`} title={v.name}>
      <View style={[styles.hero, { backgroundColor: VENUE_TONE[v.type] }]}>
        {(Platform.OS === 'web' ? venuePhoto(v) : v.imageUrls[0]) ? (
          <Image source={{ uri: Platform.OS === 'web' ? venuePhoto(v) : v.imageUrls[0] }} style={StyleSheet.absoluteFill} contentFit="cover" transition={500} />
        ) : (
          <Text variant="display" tone="bone" style={{ fontSize: 96, lineHeight: 90 }}>
            {VENUE_TYPE_LABELS[v.type].split(' ')[0]}
          </Text>
        )}
      </View>
      {v.imageUrls.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(3) }}>
          {v.imageUrls.slice(1).map((u) => (
            <Image key={u} source={{ uri: u }} style={styles.thumb} contentFit="cover" />
          ))}
        </ScrollView>
      ) : null}
      <Text variant="serif" style={{ fontSize: 30, lineHeight: 36 }}>
        {v.description}
      </Text>
      <View style={styles.facts}>
        <Fact k="Capacidad" v={`${v.capacity} personas`} />
        <Fact k="Recargo del lugar" v={v.surcharge ? formatMXN(v.surcharge) : 'Sin recargo'} />
        <Fact k="Ideal para" v={v.eventTypes.map((e) => EVENT_LABELS[e]).join(' · ')} />
      </View>
      <Link href={`/plan?lugar=${v.id}&evento=${v.eventTypes[0]}` as never} asChild>
        <Pressable accessibilityRole="link" style={styles.cta}>
          <Text variant="title" tone="bone">
            Arma tu plan aquí →
          </Text>
        </Pressable>
      </Link>
      <Link href="/experiencias">
        <Text variant="caption">Ver experiencias y paquetes →</Text>
      </Link>
    </Page>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.fact}>
      <Text variant="caption" tone="graphite">
        {k}
      </Text>
      <Text style={{ fontSize: 18 }}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { aspectRatio: 16 / 8, overflow: 'hidden', borderRadius: radius.lg, justifyContent: 'flex-end', padding: space(8) },
  thumb: { width: 220, height: 160, borderRadius: radius.md },
  facts: { borderTopWidth: 1, borderColor: colors.ink },
  fact: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: space(4), paddingVertical: space(5), borderBottomWidth: 1, borderColor: 'rgba(24,22,21,0.15)' },
  cta: { backgroundColor: colors.clay, padding: space(8), borderRadius: radius.lg, alignItems: 'center' },
});
