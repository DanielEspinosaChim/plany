import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Chips } from '@/components/ui/Choice';
import { Page } from '@/components/ui/Page';
import { remoteImage } from '@/components/ui/remoteImage';
import { Empty, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { listVenues } from '@/features/catalog/repo';
import { EVENT_LABELS, EVENT_TYPES, VENUE_TYPE_LABELS, type EventType, type Venue } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, ui } from '@/theme/tokens';

type Filter = EventType | 'todos';

export default function LugaresScreen() {
  const [filter, setFilter] = useState<Filter>('todos');
  const state = useAsync(() => listVenues(initFirebase().db, filter === 'todos' ? {} : { eventType: filter }), [filter]);

  return (
    <Page hero="lugares" kicker="Cenotes, haciendas y vistas" title="Lugares">
      <Chips
        label="Evento"
        options={[{ value: 'todos' as Filter, label: 'Todos' }, ...EVENT_TYPES.map((e) => ({ value: e as Filter, label: EVENT_LABELS[e] }))]}
        value={filter}
        onChange={setFilter}
      />
      {state.status === 'loading' ? <Loading /> : null}
      {state.status === 'error' ? <Empty text={state.message} /> : null}
      {state.status === 'ok' && !state.data.length ? <Empty text="Aún no hay lugares publicados" href="/contacto" cta="Escríbenos" /> : null}
      {state.status === 'ok' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(4) }}>
          {state.data.map((v) => (
            <VenueCard key={v.id} v={v} />
          ))}
        </View>
      ) : null}
    </Page>
  );
}

function VenueCard({ v }: { v: Venue }) {
  const photo = remoteImage(v.imageUrls);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Armar plan en ${v.name}`}
      onPress={() => router.push({ pathname: '/plan', params: { lugar: v.id, evento: v.eventTypes[0] } } as never)}
      style={{ flexBasis: 320, flexGrow: 1, maxWidth: 420, borderRadius: ui.radius.card, overflow: 'hidden', backgroundColor: colors.surface }}
    >
      {photo ? <Image source={photo} style={{ width: '100%', aspectRatio: 4 / 3 }} accessibilityIgnoresInvertColors /> : null}
      <View style={{ padding: ui.s(5), gap: ui.s(1) }}>
        <Text variant="label" tone="gray">
          {VENUE_TYPE_LABELS[v.type]} · {v.zone}
        </Text>
        <Text style={{ fontSize: ui.font.lg, fontWeight: '500' }}>{v.name}</Text>
        <Text variant="small" tone="gray">
          Hasta {v.capacity} personas · {v.surcharge ? `recargo ${formatMXN(v.surcharge)}` : 'sin recargo'}
        </Text>
        <Text variant="small" style={{ marginTop: ui.s(2), textDecorationLine: 'underline' }}>
          Armar plan aquí →
        </Text>
      </View>
    </Pressable>
  );
}
