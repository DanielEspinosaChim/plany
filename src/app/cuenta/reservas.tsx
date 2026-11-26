import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, Page } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { BOOKING_STATUS_LABELS } from '@/features/booking/logic';
import { listMyBookings, setBookingStatus } from '@/features/booking/service';
import { Empty, Loading } from '@/features/catalog/components/States';
import { EVENT_LABELS } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';

export default function ReservasScreen() {
  const { user } = useAuth();
  const [reload, setReload] = useState(0);
  const state = useAsync(() => listMyBookings(initFirebase().db, user!.uid), [user?.uid, reload]);

  if (state.status === 'loading') return <Page title="Mis reservas"><Loading /></Page>;
  if (state.status === 'error') return <Page title="Mis reservas"><Empty text={state.message} /></Page>;
  if (!state.data.length)
    return (
      <Page kicker="Tus celebraciones" title="Mis reservas">
        <Empty text="Aún no tienes reservas" href="/plan" cta="Arma tu plan" />
      </Page>
    );

  return (
    <Page kicker="Tus celebraciones" title="Mis reservas">
      {state.data.map((b) => (
        <Card key={b.id} tone={b.status === 'cancelada' ? 'sand' : 'white'}>
          <Text variant="caption" tone="graphite">
            {EVENT_LABELS[b.eventType]} · {b.date} · {BOOKING_STATUS_LABELS[b.status]}
          </Text>
          <Text variant="title">{b.venueName}</Text>
          <Text tone="graphite">
            {b.experienceName} · {b.tierName} · {b.guests} personas
            {b.addonNames.length ? ` · ${b.addonNames.join(', ')}` : ''}
          </Text>
          <Text style={{ fontSize: 20 }}>
            Total {formatMXN(b.subtotal)} · Anticipo {formatMXN(b.deposit)}
          </Text>
          {b.status === 'pendiente_anticipo' ? (
            <>
              <Text tone="graphite">
                Tu fecha está apartada. Te contactaremos para el pago del anticipo; se confirma al recibirlo.
              </Text>
              <Button
                variant="ghost"
                label="Cancelar reserva"
                onPress={async () => {
                  await setBookingStatus(initFirebase().db, b, 'cancelada');
                  setReload((r) => r + 1);
                }}
              />
            </>
          ) : null}
        </Card>
      ))}
    </Page>
  );
}
