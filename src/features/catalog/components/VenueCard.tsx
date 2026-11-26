import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { venuePhoto } from '@/features/catalog/photos';
import { formatMXN } from '@/lib/money';
import { colors, radius, space } from '@/theme/tokens';

import { VENUE_TYPE_LABELS, type Venue, type VenueType } from '../types';

/** Color de respaldo por tipo de lugar mientras el admin no sube fotos. */
export const VENUE_TONE: Record<VenueType, string> = {
  cenote: '#2B2B29',
  hacienda: '#6A6258',
  hotel: '#3A3833',
  playa: '#95977F',
  rooftop: '#111111',
};

export function VenueCard({ venue }: { venue: Venue }) {
  const img = Platform.OS === 'web' ? venuePhoto(venue) : venue.imageUrls[0];
  return (
    <Link href={`/lugares/${venue.slug}` as never} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={venue.name} style={styles.card}>
        {({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => (
          <>
            <View style={[styles.frame]}>
              <View style={[styles.media, { backgroundColor: VENUE_TONE[venue.type] }]}>
                {img ? (
                  <Image
                    source={{ uri: img }}
                    style={[StyleSheet.absoluteFill, { transform: [{ scale: hovered || pressed ? 1.06 : 1 }] }]}
                    contentFit="cover"
                    transition={500}
                  />
                ) : (
                  <Text variant="display" tone="bone" style={styles.art}>
                    {VENUE_TYPE_LABELS[venue.type].split(' ')[0]}
                  </Text>
                )}
                <View style={styles.tags}>
                  <View style={styles.tag}>
                    <Text variant="caption" tone="bone" style={{ fontSize: 10 }}>
                      {venue.zone}
                    </Text>
                  </View>
                  {venue.featured ? (
                    <View style={[styles.tag, { backgroundColor: colors.bone }]}>
                      <Text variant="caption" style={{ fontSize: 10 }}>
                        Destacado
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
            <View style={styles.meta}>
              <Text variant="serif" italic tone="graphite" style={{ fontSize: 20 }}>
                {VENUE_TYPE_LABELS[venue.type]}
              </Text>
              <Text variant="title" style={{ fontSize: 26, lineHeight: 28 }}>
                {venue.name}
              </Text>
              <Text tone="graphite">
                Hasta {venue.capacity} personas · {venue.surcharge ? `+${formatMXN(venue.surcharge)}` : 'Sin recargo'}
              </Text>
            </View>
          </>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { gap: space(4), flexBasis: 320, flexGrow: 1, maxWidth: 560 },
  frame: { backgroundColor: colors.night, padding: space(2), borderRadius: radius.lg },
  media: { aspectRatio: 4 / 5, overflow: 'hidden', borderRadius: radius.md, justifyContent: 'flex-end', padding: space(5) },
  art: { fontSize: 56, lineHeight: 54, letterSpacing: -2, opacity: 0.95 },
  tags: { position: 'absolute', top: space(4), left: space(4), flexDirection: 'row', gap: space(2) },
  tag: {
    borderRadius: radius.pill,
    paddingVertical: space(1),
    paddingHorizontal: space(3),
    backgroundColor: 'rgba(13,13,13,0.45)',
  },
  meta: { gap: space(1), paddingHorizontal: space(1) },
});
