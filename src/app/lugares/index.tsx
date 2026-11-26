import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Page } from '@/components/ui/Page';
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
    <Page kicker="Escenarios en Yucatán" title="Lugares">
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
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(8) },
});
