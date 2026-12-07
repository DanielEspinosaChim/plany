import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, Page } from '@/components/ui/Page';
import { Empty, FormMessage, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { BOOKING_STATUS_LABELS } from '@/features/booking/logic';
import { setBookingStatus, watchMyBookings, type Booking } from '@/features/booking/service';
import { EVENT_LABELS } from '@/features/catalog/types';
import type { AsyncState } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';

export default function ReservasScreen() {
  const { user } = useAuth();
  const [msg, setMsg] = useState<string>();
  const [state, setState] = useState<AsyncState<Booking[]>>({ status: 'loading' });
  const uid = user?.uid;

  // En vivo: cuando el admin confirma o cambia una reserva, el cliente lo ve sin recargar.
  useEffect(() => {
    if (!uid) return;
    return watchMyBookings(
      initFirebase().db,
      uid,
      (data) => setState({ status: 'ok', data }),
      () => setState({ status: 'error', message: 'No pudimos cargar. Intenta de nuevo' }),
    );
  }, [uid]);

  async function handleCancel(b: Booking) {
    setMsg(undefined);
    try {
      await setBookingStatus(initFirebase().db, b, 'cancelada');
    } catch {
      setMsg('No pudimos cancelar. Escríbenos y lo resolvemos');
    }
  }

  if (state.status === 'loading') return <Page hero="cuenta" title="Mis reservas"><Loading /></Page>;
  if (state.status === 'error') return <Page hero="cuenta" title="Mis reservas"><Empty text={state.message} /></Page>;
  if (!state.data.length)
    return (
      <Page hero="cuenta" kicker="Tus celebraciones" title="Mis reservas">
        <Empty text="Aún no tienes reservas" href="/plan" cta="Arma tu plan" />
      </Page>
    );

  return (
    <Page hero="cuenta" kicker="Tus celebraciones" title="Mis reservas">
      <FormMessage text={msg} />
      {state.data.map((b) => (
        <Card key={b.id} tone={b.status === 'cancelada' ? 'line' : 'surface'}>
          <Text variant="label" tone="gray">
            {EVENT_LABELS[b.eventType]} · {b.date} · {BOOKING_STATUS_LABELS[b.status]}
          </Text>
          <Text variant="title">{b.venueName}</Text>
          <Text tone="gray">
            {b.experienceName} · {b.tierName} · {b.guests} personas
            {b.addonNames.length ? ` · ${b.addonNames.join(', ')}` : ''}
          </Text>
          <Text style={{ fontSize: 20 }}>
            Total {formatMXN(b.subtotal)} · Anticipo {formatMXN(b.deposit)}
          </Text>
          {b.status === 'pendiente_anticipo' ? (
            <>
              <Text tone="gray">Tu fecha está apartada. Te contactamos para el anticipo; la reserva se confirma al recibirlo.</Text>
              <Button variant="ghost" label="Cancelar reserva" onPress={() => handleCancel(b)} />
            </>
          ) : null}
        </Card>
      ))}
    </Page>
  );
}
