import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Chips } from '@/features/catalog/components/Chips';
import { Empty, Loading } from '@/features/catalog/components/States';
import { fromPrice } from '@/features/catalog/pricing';
import { listExperiences } from '@/features/catalog/repo';
import { EVENT_LABELS, EVENT_TYPES, type EventType } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

export default function ExperienciasScreen() {
  const params = useLocalSearchParams<{ evento?: string }>();
  const evento = (EVENT_TYPES as readonly string[]).includes(params.evento ?? '')
    ? (params.evento as EventType)
    : undefined;
  const state = useAsync(() => listExperiences(initFirebase().db, evento), [evento]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Link href="/">
          <Text variant="caption">← Plany</Text>
        </Link>
        <Text variant="display" style={{ fontSize: 48, lineHeight: 50 }}>
          Experiencias
        </Text>
        <Chips
          label="Tipo de evento"
          options={EVENT_TYPES.map((e) => ({ value: e, label: EVENT_LABELS[e] }))}
          value={evento}
          onChange={(e) => router.setParams({ evento: e ?? '' })}
        />
        {state.status === 'loading' && <Loading />}
        {state.status === 'error' && <Empty text={state.message} />}
        {state.status === 'ok' &&
          (state.data.length === 0 ? (
            <Empty text="Pronto habrá experiencias aquí" />
          ) : (
            state.data.map((x) => (
              <Link key={x.id} href={`/experiencias/${x.id}` as never} asChild>
                <Pressable accessibilityRole="link" style={styles.row}>
                  <View style={{ flex: 1, gap: space(1) }}>
                    <Text variant="caption" tone="graphite">
                      {EVENT_LABELS[x.eventType]}
                    </Text>
                    <Text variant="title">{x.name}</Text>
                    <Text tone="graphite">{x.description}</Text>
                  </View>
                  <Text variant="caption">Desde {formatMXN(fromPrice(x.tiers))}</Text>
                </Pressable>
              </Link>
            ))
          ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: space(8), gap: space(6), maxWidth: 960, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space(6), paddingVertical: space(6), borderTopWidth: 1, borderColor: colors.ink },
});
