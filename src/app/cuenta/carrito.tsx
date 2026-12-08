import { Link, router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, Page, Row } from '@/components/ui/Page';
import { Empty, FormMessage, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { resolvePlan, type Catalog, type ResolvedPlan } from '@/features/booking/logic';
import { createBooking, listCart, removeFromCart, type CartItem } from '@/features/booking/service';
import { useCatalog } from '@/features/booking/useCatalog';
import { EVENT_LABELS } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { userMessage } from '@/lib/userMessage';

function resolveItem(item: CartItem, catalog: Catalog): { detail: ResolvedPlan | null; error: string | null } {
  try {
    return { detail: resolvePlan(item, catalog), error: null };
  } catch (e) {
    return { detail: null, error: userMessage(e, 'Plan no válido') };
  }
}

export default function CarritoScreen() {
  const { user, profile } = useAuth();
  const [reload, setReload] = useState(0);
  const catalog = useCatalog();
  const cart = useAsync(() => listCart(initFirebase().db, user!.uid), [user?.uid, reload]);
  const [msg, setMsg] = useState<string>();
  const [busyId, setBusyId] = useState<string>();

  if (catalog.status === 'loading' || cart.status === 'loading') return <Page hero="cuenta" title="Carrito"><Loading /></Page>;
  if (catalog.status === 'error' || cart.status === 'error') return <Page hero="cuenta" title="Carrito"><Empty text="No pudimos cargar tu carrito" /></Page>;
  if (cart.data.length === 0)
    return (
      <Page hero="cuenta" kicker="Tu selección" title="Carrito">
        <Empty text="Tu carrito está vacío" href="/plan" cta="Arma tu plan" />
      </Page>
    );

  const needsPhone = !profile?.phone;

  async function handleBook(item: CartItem) {
    if (!user || !profile) return;
    setBusyId(item.id);
    setMsg(undefined);
    try {
      await createBooking(initFirebase().db, user.uid, profile, item, catalog.status === 'ok' ? catalog.data : { experiences: [], venues: [], addons: [] });
      router.push('/cuenta/reservas' as never);
    } catch (e) {
      setMsg(userMessage(e, 'No pudimos reservar. Revisa que tu correo esté verificado e intenta de nuevo'));
      setBusyId(undefined);
    }
  }

  async function handleRemove(item: CartItem) {
    setMsg(undefined);
    try {
      await removeFromCart(initFirebase().db, user!.uid, item.id);
      setReload((r) => r + 1);
    } catch {
      setMsg('No pudimos quitarlo. Intenta de nuevo');
    }
  }

  return (
    <Page hero="cuenta" kicker="Tu selección" title="Carrito">
      {needsPhone ? (
        <Card tone="line">
          <Text>Para reservar necesitamos tu teléfono.</Text>
          <Link href="/cuenta/perfil">
            <Text variant="small" style={{ textDecorationLine: 'underline' }}>
              Completar perfil →
            </Text>
          </Link>
        </Card>
      ) : null}
      <FormMessage text={msg} />
      {cart.data.map((item) => {
        const { detail, error } = resolveItem(item, catalog.data);
        return (
          <Card key={item.id}>
            <Text variant="label" tone="gray">
              {EVENT_LABELS[item.eventType]} · {item.date} · {item.guests} personas
            </Text>
            {detail ? (
              <>
                <Text variant="title">{detail.venue.name}</Text>
                <Text tone="gray">
                  {detail.experience.name} · {detail.tierName}
                  {detail.addons.length ? ` · ${detail.addons.map((a) => a.name).join(', ')}` : ''}
                </Text>
                <Text style={{ fontSize: 20 }}>
                  {formatMXN(detail.quote.subtotal)} · anticipo {formatMXN(detail.quote.deposit)}
                </Text>
              </>
            ) : (
              <Text tone="danger">{error}. Quítalo y vuelve a armarlo.</Text>
            )}
            <Row>
              <Button
                label={busyId === item.id ? 'Reservando…' : 'Reservar'}
                disabled={!detail || needsPhone || !!busyId}
                onPress={() => handleBook(item)}
              />
              <Button variant="ghost" label="Quitar" disabled={!!busyId} onPress={() => handleRemove(item)} />
            </Row>
          </Card>
        );
      })}
      <Text variant="small" tone="gray">
        Reservar aparta tu fecha. El anticipo (30 %) se paga directo con el equipo de Plany y tu reserva se confirma al recibirlo.
      </Text>
    </Page>
  );
}
