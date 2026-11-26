import { Link } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Chips } from '@/features/catalog/components/Chips';
import { Empty, Loading } from '@/features/catalog/components/States';
import { VenueCard } from '@/features/catalog/components/VenueCard';
import { listVenues } from '@/features/catalog/repo';
import { VENUE_TYPES, VENUE_TYPE_LABELS, ZONES, type VenueType, type Zone } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { space } from '@/theme/tokens';

export default function LugaresScreen() {
  const [zone, setZone] = useState<Zone>();
  const [type, setType] = useState<VenueType>();
  const state = useAsync(() => listVenues(initFirebase().db, { zone, type }), [zone, type]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Link href="/">
          <Text variant="caption">← Plany</Text>
        </Link>
        <View style={{ gap: space(2) }}>
          <Text variant="caption" tone="graphite">
            Escenarios en Yucatán
          </Text>
          <Text variant="display" style={{ fontSize: 48, lineHeight: 50 }}>
            Lugares
          </Text>
        </View>
        <View style={{ gap: space(3) }}>
          <Chips label="Zona" options={ZONES.map((z) => ({ value: z, label: z }))} value={zone} onChange={setZone} />
          <Chips
            label="Tipo de lugar"
            options={VENUE_TYPES.map((t) => ({ value: t, label: VENUE_TYPE_LABELS[t] }))}
            value={type}
            onChange={setType}
          />
        </View>
        {state.status === 'loading' && <Loading />}
        {state.status === 'error' && <Empty text={state.message} />}
        {state.status === 'ok' &&
          (state.data.length === 0 ? (
            <Empty text="No hay lugares con esos filtros" />
          ) : (
            <View style={styles.grid}>
              {state.data.map((v) => (
                <VenueCard key={v.id} venue={v} />
              ))}
            </View>
          ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(8) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(8) },
});
