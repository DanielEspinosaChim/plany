import { Link, router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, Page, Row } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { FormMessage } from '@/features/auth/components/AuthShell';
import { resolvePlan } from '@/features/booking/logic';
import { createBooking, listCart, removeFromCart } from '@/features/booking/service';
import { useCatalog } from '@/features/booking/useCatalog';
import { Empty, Loading } from '@/features/catalog/components/States';
import { EVENT_LABELS } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';

export default function CarritoScreen() {
  const { user, profile } = useAuth();
  const [reload, setReload] = useState(0);
  const catalog = useCatalog();
  const cart = useAsync(() => listCart(initFirebase().db, user!.uid), [user?.uid, reload]);
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' }>();
  const [busyId, setBusyId] = useState<string>();

  if (catalog.status === 'loading' || cart.status === 'loading') return <Page title="Carrito"><Loading /></Page>;
  if (catalog.status === 'error' || cart.status === 'error') return <Page title="Carrito"><Empty text="No pudimos cargar tu carrito" /></Page>;
  if (cart.data.length === 0)
    return (
      <Page kicker="Tu selección" title="Carrito">
        <Empty text="Tu carrito está vacío" href="/plan" cta="Arma tu plan" />
      </Page>
    );

  const needsPhone = !profile?.phone;

  return (
    <Page kicker="Tu selección" title="Carrito">
      {needsPhone ? (
        <Card>
          <Text>Para reservar necesitamos tu teléfono.</Text>
          <Link href="/cuenta/perfil">
            <Text variant="caption">Completar perfil →</Text>
          </Link>
        </Card>
      ) : null}
      <FormMessage text={msg?.text} tone={msg?.tone} />
      {cart.data.map((item) => {
        let detail: ReturnType<typeof resolvePlan> | null = null;
        let error: string | null = null;
        try {
          detail = resolvePlan(item, catalog.data);
        } catch (e) {
          error = (e as Error).message;
        }
        return (
          <Card key={item.id} tone="white">
            <Text variant="caption" tone="graphite">
              {EVENT_LABELS[item.eventType]} · {item.date} · {item.guests} personas
            </Text>
            {detail ? (
              <>
                <Text variant="title">{detail.venue.name}</Text>
                <Text tone="graphite">
                  {detail.experience.name} · {detail.tierName}
                  {detail.addons.length ? ` · ${detail.addons.map((a) => a.name).join(', ')}` : ''}
                </Text>
                <Text style={{ fontSize: 20 }}>
                  {formatMXN(detail.quote.subtotal)} · anticipo {formatMXN(detail.quote.deposit)}
                </Text>
              </>
            ) : (
              <Text style={{ color: '#8A1C1C' }}>{error} — elimínalo y vuelve a armarlo.</Text>
            )}
            <Row>
              <Button
                label={busyId === item.id ? 'Reservando…' : 'Reservar'}
                disabled={!detail || needsPhone || !!busyId}
                onPress={async () => {
                  setBusyId(item.id);
                  setMsg(undefined);
                  try {
                    await createBooking(initFirebase().db, user!.uid, profile!, item, catalog.data);
                    router.push('/cuenta/reservas' as never);
                  } catch (e) {
                    setMsg({ text: (e as Error).message, tone: 'error' });
                    setBusyId(undefined);
                  }
                }}
              />
              <Button
                variant="ghost"
                label="Quitar"
                disabled={!!busyId}
                onPress={async () => {
                  await removeFromCart(initFirebase().db, user!.uid, item.id);
                  setReload((r) => r + 1);
                }}
              />
            </Row>
          </Card>
        );
      })}
    </Page>
  );
}
