import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

import { VENUE_TYPE_LABELS, type Venue } from '../types';

export function VenueCard({ venue }: { venue: Venue }) {
  const img = venue.imageUrls[0];
  return (
    <Link href={`/lugares/${venue.slug}` as never} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={venue.name} style={styles.card}>
        <View style={styles.media}>
          {img ? (
            <Image source={{ uri: img }} style={StyleSheet.absoluteFill} contentFit="cover" transition={400} />
          ) : (
            <Text variant="display" tone="bone" style={styles.initial}>
              {venue.name.replace(/^.*demo /i, '').charAt(0)}
            </Text>
          )}
          {venue.featured ? (
            <View style={styles.badge}>
              <Text variant="caption" tone="bone">
                Destacado
              </Text>
            </View>
          ) : null}
        </View>
        <View style={styles.meta}>
          <Text variant="caption" tone="graphite">
            {VENUE_TYPE_LABELS[venue.type]} · {venue.zone}
          </Text>
          <Text variant="title" style={{ fontSize: 24, lineHeight: 28 }}>
            {venue.name}
          </Text>
          <Text tone="graphite">
            Hasta {venue.capacity} personas · {venue.surcharge ? `+${formatMXN(venue.surcharge)}` : 'Sin recargo'}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { gap: space(4), flexBasis: 320, flexGrow: 1, maxWidth: 560 },
  media: {
    aspectRatio: 4 / 5,
    backgroundColor: colors.ink,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: space(6),
  },
  initial: { fontSize: 120, lineHeight: 120, opacity: 0.9 },
  badge: { position: 'absolute', top: space(4), left: space(4) },
  meta: { gap: space(1) },
});
