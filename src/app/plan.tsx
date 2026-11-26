import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card, Page } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { FormMessage } from '@/features/auth/components/AuthShell';
import { isoDate, resolvePlan, type PlanInput } from '@/features/booking/logic';
import { addToCart, isVenueDayTaken } from '@/features/booking/service';
import { useCatalog } from '@/features/booking/useCatalog';
import { Chips } from '@/features/catalog/components/Chips';
import { Empty, Loading } from '@/features/catalog/components/States';
import { EVENT_LABELS, EVENT_TYPES, type EventType, type TierId } from '@/features/catalog/types';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

const inDays = (n: number) => isoDate(new Date(Date.now() + n * 86_400_000));

export default function PlanScreen() {
  const params = useLocalSearchParams<{ evento?: string; lugar?: string }>();
  const initialEvent = (EVENT_TYPES as readonly string[]).includes(params.evento ?? '') ? (params.evento as EventType) : 'pedida';
  const catalog = useCatalog();
  const { user } = useAuth();
  const [eventType, setEventType] = useState<EventType>(initialEvent);
  const [tierId, setTierId] = useState<TierId>('romantico');
  const [venueId, setVenueId] = useState<string | undefined>(params.lugar);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [date, setDate] = useState(inDays(14));
  const [guests, setGuests] = useState('2');
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' }>();
  const [busy, setBusy] = useState(false);

  const data = catalog.status === 'ok' ? catalog.data : null;
  const experience = data?.experiences.find((e) => e.eventType === eventType);
  const venues = data?.venues.filter((v) => v.eventTypes.includes(eventType)) ?? [];
  const addons = data?.addons.filter((a) => a.eventTypes.includes(eventType)) ?? [];

  const input: PlanInput | null =
    experience && venueId
      ? { eventType, experienceId: experience.id, tierId, venueId, addonIds, date, guests: Number(guests) }
      : null;

  const result = computeResult(input, data);

  if (catalog.status === 'loading') return <Page title="Arma tu plan"><Loading /></Page>;
  if (catalog.status === 'error') return <Page title="Arma tu plan"><Empty text={catalog.message} /></Page>;
  if (!experience) return <Page title="Arma tu plan"><Empty text="Aún no hay experiencias publicadas" /></Page>;

  async function add() {
    if (!input || !data) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent('/plan')}` as never);
      return;
    }
    setBusy(true);
    setMsg(undefined);
    try {
      const { db } = initFirebase();
      if (await isVenueDayTaken(db, input.venueId, input.date)) throw new Error('Ese lugar ya está reservado en esa fecha');
      await addToCart(db, user.uid, input, data);
      setMsg({ text: 'Agregado a tu carrito', tone: 'ok' });
      router.push('/cuenta/carrito' as never);
    } catch (e) {
      setMsg({ text: (e as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  const toggleAddon = (id: string) => setAddonIds((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <Page kicker="Paso a paso" title="Arma tu plan">
      <Section n="01" title="¿Qué celebras?">
        <Chips
          label="Evento"
          options={EVENT_TYPES.map((e) => ({ value: e, label: EVENT_LABELS[e] }))}
          value={eventType}
          onChange={(e) => {
            if (!e) return;
            setEventType(e);
            setVenueId(undefined);
            setAddonIds([]);
          }}
        />
      </Section>

      <Section n="02" title="Elige tu paquete">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
          {experience.tiers.map((t) => (
            <Choice key={t.id} on={t.id === tierId} onPress={() => setTierId(t.id)} title={t.name} sub={formatMXN(t.price)} detail={t.includes.join(' · ')} />
          ))}
        </View>
      </Section>

      <Section n="03" title="Elige el lugar">
        {venues.length === 0 ? (
          <Text tone="graphite">No hay lugares para este evento todavía.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
            {venues.map((v) => (
              <Choice key={v.id} on={v.id === venueId} onPress={() => setVenueId(v.id)} title={v.name} sub={v.surcharge ? `+${formatMXN(v.surcharge)}` : 'Sin recargo'} detail={`${v.zone} · hasta ${v.capacity} personas`} />
            ))}
          </View>
        )}
      </Section>

      <Section n="04" title="Extras (opcional)">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
          {addons.map((a) => (
            <Choice key={a.id} on={addonIds.includes(a.id)} onPress={() => toggleAddon(a.id)} title={a.name} sub={`+${formatMXN(a.price)}`} />
          ))}
        </View>
      </Section>

      <Section n="05" title="Fecha e invitados">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(6) }}>
          <View style={{ minWidth: 220, flex: 1 }}>
            <TextField label="Fecha (AAAA-MM-DD)" value={date} onChangeText={setDate} maxLength={10} />
          </View>
          <View style={{ minWidth: 160, flex: 1 }}>
            <TextField label="Personas" value={guests} onChangeText={(t) => setGuests(t.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={3} />
          </View>
        </View>
      </Section>

      <Card>
        <Text variant="caption" tone="graphite">
          Tu plan
        </Text>
        {result?.ok ? (
          <>
            <Text variant="title">{formatMXN(result.ok.quote.subtotal)}</Text>
            <Text tone="graphite">
              {result.ok.experience.name} · {result.ok.tierName} · {result.ok.venue.name}
              {result.ok.addons.length ? ` · ${result.ok.addons.map((a) => a.name).join(', ')}` : ''}
            </Text>
            <Text>Anticipo para apartar (30 %): {formatMXN(result.ok.quote.deposit)}</Text>
          </>
        ) : (
          <Text tone="graphite">{result?.error ?? 'Elige un lugar para ver el precio'}</Text>
        )}
        <FormMessage text={msg?.text} tone={msg?.tone} />
        <Button label={busy ? 'Agregando…' : user ? 'Agregar al carrito' : 'Entrar para reservar'} onPress={add} disabled={busy || !result?.ok} />
      </Card>
    </Page>
  );
}

function computeResult(input: PlanInput | null, data: Parameters<typeof resolvePlan>[1] | null) {
  if (!input || !data) return null;
  try {
    return { ok: resolvePlan(input, data) } as const;
  } catch (e) {
    return { error: (e as Error).message } as const;
  }
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space(4) }}>
      <Text variant="caption" tone="graphite">
        {n}
      </Text>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}


function Choice({ on, onPress, title, sub, detail }: { on: boolean; onPress: () => void; title: string; sub: string; detail?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ flexBasis: 240, flexGrow: 1, maxWidth: 360, padding: space(5), gap: space(1), borderWidth: 1, borderColor: colors.ink, backgroundColor: on ? colors.ink : 'transparent' }}
    >
      <Text tone={on ? 'bone' : 'ink'} style={{ fontSize: 18 }}>
        {title}
      </Text>
      <Text variant="caption" tone={on ? 'bone' : 'graphite'}>
        {sub}
      </Text>
      {detail ? (
        <Text tone={on ? 'bone' : 'graphite'} style={{ fontSize: 13, opacity: 0.8 }}>
          {detail}
        </Text>
      ) : null}
    </Pressable>
  );
}
