import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import { Choice, Chips } from '@/components/ui/Choice';
import { Card, Page, Section } from '@/components/ui/Page';
import { Empty, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { dateError, isoDate, resolvePlan, type Catalog, type PlanInput, type ResolvedPlan } from '@/features/booking/logic';
import { addToCart, BookingError, isVenueDayTaken } from '@/features/booking/service';
import { useCatalog } from '@/features/booking/useCatalog';
import { EVENT_LABELS, EVENT_TYPES, type EventType, type TierId } from '@/features/catalog/types';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, ui } from '@/theme/tokens';
import { userMessage } from '@/lib/userMessage';

const inDays = (n: number) => isoDate(new Date(Date.now() + n * 86_400_000));
const grid = { flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(3) } as const;

type Result = { ok: ResolvedPlan } | { error: string } | null;

/** El precio siempre sale de resolvePlan/quotePrice con el catálogo real; las reglas lo vuelven a validar. */
function computeResult(input: PlanInput | null, data: Catalog | null): Result {
  if (!input || !data) return null;
  try {
    return { ok: resolvePlan(input, data) };
  } catch (e) {
    return { error: userMessage(e, 'Plan no válido') };
  }
}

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
  const [isBusy, setBusy] = useState(false);

  const data = catalog.status === 'ok' ? catalog.data : null;
  const experience = data?.experiences.find((e) => e.eventType === eventType);
  const venues = data?.venues.filter((v) => v.eventTypes.includes(eventType)) ?? [];
  const addons = data?.addons.filter((a) => a.eventTypes.includes(eventType)) ?? [];
  const input: PlanInput | null =
    experience && venueId ? { eventType, experienceId: experience.id, tierId, venueId, addonIds, date, guests: Number(guests) } : null;
  const result = computeResult(input, data);

  if (catalog.status === 'loading') return <Page hero="plan" title="Arma tu plan"><Loading /></Page>;
  if (catalog.status === 'error') return <Page hero="plan" title="Arma tu plan"><Empty text={catalog.message} /></Page>;
  if (!experience) return <Page hero="plan" title="Arma tu plan"><Empty text="Aún no hay experiencias publicadas" href="/contacto" cta="Escríbenos" /></Page>;

  async function handleAdd() {
    if (!input || !data) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent('/plan')}` as never);
      return;
    }
    setBusy(true);
    setMsg(undefined);
    try {
      const { db } = initFirebase();
      if (await isVenueDayTaken(db, input.venueId, input.date)) throw new BookingError('Ese lugar ya está reservado en esa fecha');
      await addToCart(db, user.uid, input, data);
      router.push('/cuenta/carrito' as never);
    } catch (e) {
      setMsg({ text: userMessage(e, 'No pudimos agregarlo. Intenta de nuevo'), tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  const toggleAddon = (id: string) => setAddonIds((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const ok = result && 'ok' in result ? result.ok : null;
  const addLabel = isBusy ? 'Agregando…' : user ? 'Agregar al carrito' : 'Entrar para reservar';

  return (
    <Page hero="plan" kicker="Paso a paso" title="Arma tu plan">
      <Section n="01" title="¿Qué celebras?">
        <Chips
          label="Evento"
          options={EVENT_TYPES.map((e) => ({ value: e, label: EVENT_LABELS[e] }))}
          value={eventType}
          onChange={(e) => {
            setEventType(e);
            setVenueId(undefined);
            setAddonIds([]);
          }}
        />
      </Section>

      <Section n="02" title="Elige tu paquete">
        <View style={grid}>
          {experience.tiers.map((t) => (
            <Choice key={t.id} on={t.id === tierId} onPress={() => setTierId(t.id)} title={t.name} sub={formatMXN(t.price)} detail={t.includes.join(' · ')} />
          ))}
        </View>
      </Section>

      <Section n="03" title="Elige el lugar">
        {venues.length === 0 ? (
          <Text tone="gray">No hay lugares para este evento todavía.</Text>
        ) : (
          <View style={grid}>
            {venues.map((v) => (
              <Choice
                key={v.id}
                on={v.id === venueId}
                onPress={() => setVenueId(v.id)}
                title={v.name}
                sub={v.surcharge ? `+${formatMXN(v.surcharge)}` : 'Sin recargo'}
                detail={`${v.zone} · hasta ${v.capacity} personas`}
              />
            ))}
          </View>
        )}
      </Section>

      {addons.length ? (
        <Section n="04" title="Extras (opcional)">
          <View style={grid}>
            {addons.map((a) => (
              <Choice key={a.id} on={addonIds.includes(a.id)} onPress={() => toggleAddon(a.id)} title={a.name} sub={`+${formatMXN(a.price)}`} />
            ))}
          </View>
        </Section>
      ) : null}

      <Section n={addons.length ? '05' : '04'} title="Fecha e invitados">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(6) }}>
          <View style={{ minWidth: 300, flex: 1 }}>
            <Calendar label="Fecha del evento" value={date} onChange={setDate} disabledReason={(d) => dateError(d)} />
          </View>
          <View style={{ minWidth: 160, flex: 1 }}>
            <TextField label="Personas" value={guests} onChangeText={(t) => setGuests(t.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={3} />
          </View>
        </View>
      </Section>

      <Card tone="dark">
        <Text variant="label" style={{ color: colors.whiteMuted }}>
          Tu plan
        </Text>
        {ok ? (
          <>
            <Text variant="display" tone="white">
              {formatMXN(ok.quote.subtotal)}
            </Text>
            <Text style={{ color: colors.whiteMuted }}>
              {ok.experience.name} · {ok.tierName} · {ok.venue.name}
              {ok.addons.length ? ` · ${ok.addons.map((a) => a.name).join(', ')}` : ''}
            </Text>
            <Text tone="white">Anticipo para apartar (30 %): {formatMXN(ok.quote.deposit)}</Text>
          </>
        ) : (
          <Text style={{ color: colors.whiteMuted }}>{result && 'error' in result ? result.error : 'Elige un lugar para ver el precio'}</Text>
        )}
        {msg ? (
          <Text accessibilityRole="alert" tone="white">
            {msg.text}
          </Text>
        ) : null}
        <Button variant="light" label={addLabel} onPress={handleAdd} disabled={isBusy || !ok} />
      </Card>
    </Page>
  );
}
