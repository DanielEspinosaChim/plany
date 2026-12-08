import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Choice';
import { Card, Page, Row } from '@/components/ui/Page';
import { FormMessage, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { BOOKING_STATUS_LABELS, slugify, type BookingStatus } from '@/features/booking/logic';
import {
  listAll,
  listAllBookings,
  listAllCalls,
  removeDoc,
  saveDoc,
  setBookingStatus,
  setCallStatus,
  type Booking,
  type Call,
} from '@/features/booking/service';
import { DEMO_ADDONS, DEMO_EXPERIENCES, DEMO_VENUES } from '@/features/catalog/demo-data';
import {
  EVENT_LABELS,
  EVENT_TYPES,
  VENUE_TYPES,
  VENUE_TYPE_LABELS,
  ZONES,
  type Addon,
  type EventType,
  type Experience,
  type Venue,
} from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, ui } from '@/theme/tokens';

type Tab = 'reservas' | 'llamadas' | 'lugares' | 'experiencias' | 'extras';
const TABS: { value: Tab; label: string }[] = [
  { value: 'reservas', label: 'Reservas' },
  { value: 'llamadas', label: 'Llamadas' },
  { value: 'lugares', label: 'Lugares' },
  { value: 'experiencias', label: 'Experiencias' },
  { value: 'extras', label: 'Extras' },
];
const CALL_LABELS: Record<Call['status'], string> = { pendiente: 'Pendiente', confirmada: 'Confirmada', realizada: 'Realizada', cancelada: 'Cancelada' };

const db = () => initFirebase().db;
const strip = <T extends { id: string }>({ id: _id, ...rest }: T) => rest;
const stack = { gap: ui.s(4) } as const;

/** Acción de admin con error visible. Firestore rechaza cualquier escritura de un no-admin (firestore.rules). */
type Run = (action: () => Promise<unknown>) => Promise<boolean>;

export default function AdminScreen() {
  const [tab, setTab] = useState<Tab>('reservas');
  const [reload, setReload] = useState(0);
  const [error, setError] = useState<string>();
  const refresh = () => setReload((r) => r + 1);
  const run: Run = async (action) => {
    setError(undefined);
    try {
      await action();
      refresh();
      return true;
    } catch {
      setError('No se pudo guardar el cambio. Revisa los datos o tu conexión.');
      return false;
    }
  };
  const data = useAsync(async () => {
    const [bookings, calls, venues, experiences, addons] = await Promise.all([
      listAllBookings(db()),
      listAllCalls(db()),
      listAll<Omit<Venue, 'id'>>(db(), 'venues'),
      listAll<Omit<Experience, 'id'>>(db(), 'experiences'),
      listAll<Omit<Addon, 'id'>>(db(), 'addons'),
    ]);
    return { bookings, calls, venues, experiences, addons };
  }, [reload]);

  if (data.status === 'loading') return <Page hero="admin" title="Administración"><Loading /></Page>;
  if (data.status === 'error') return <Page hero="admin" title="Administración"><FormMessage text={data.message} /></Page>;
  const d = data.data;
  const pending = d.bookings.filter((b) => b.status === 'pendiente_anticipo').length;
  const confirmed = d.bookings.filter((b) => b.status === 'confirmada');
  const revenue = confirmed.reduce((s, b) => s + b.subtotal, 0);

  return (
    <Page hero="admin" kicker="Panel del equipo" title="Administración">
      <Row>
        <Stat k="Por confirmar anticipo" v={String(pending)} />
        <Stat k="Confirmadas" v={String(confirmed.length)} />
        <Stat k="Venta confirmada" v={formatMXN(revenue)} />
        <Stat k="Llamadas pendientes" v={String(d.calls.filter((c) => c.status === 'pendiente').length)} />
      </Row>
      {d.venues.length === 0 && d.experiences.length === 0 ? <SeedDemo run={run} /> : null}
      <Chips label="Sección" options={TABS} value={tab} onChange={setTab} />
      <FormMessage text={error} />
      {tab === 'reservas' && <Bookings items={d.bookings} run={run} />}
      {tab === 'llamadas' && <Calls items={d.calls} run={run} />}
      {tab === 'lugares' && <Venues items={d.venues} run={run} />}
      {tab === 'experiencias' && <Experiences items={d.experiences} run={run} />}
      {tab === 'extras' && <Addons items={d.addons} run={run} />}
    </Page>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flexBasis: 200, flexGrow: 1, padding: ui.s(5), borderRadius: ui.radius.card, backgroundColor: colors.black, gap: ui.s(2) }}>
      <Text variant="label" tone="white" style={{ opacity: 0.7 }}>
        {k}
      </Text>
      <Text variant="title" tone="white">
        {v}
      </Text>
    </View>
  );
}

function SeedDemo({ run }: { run: Run }) {
  return (
    <Card tone="line">
      <Text>El catálogo está vacío. Puedes cargar el catálogo de ejemplo (lugares «demo», precios supuestos) y editarlo después.</Text>
      <Button
        label="Cargar catálogo de ejemplo"
        onPress={() =>
          run(async () => {
            for (const v of DEMO_VENUES) await saveDoc(db(), 'venues', v.id, strip(v));
            for (const x of DEMO_EXPERIENCES) await saveDoc(db(), 'experiences', x.id, strip(x));
            for (const a of DEMO_ADDONS) await saveDoc(db(), 'addons', a.id, strip(a));
          })
        }
      />
    </Card>
  );
}

// ---------------- reservas ----------------
function Bookings({ items, run }: { items: Booking[]; run: Run }) {
  const [filter, setFilter] = useState<BookingStatus>('pendiente_anticipo');
  const list = items.filter((b) => b.status === filter);
  const set = (b: Booking, s: BookingStatus) => run(() => setBookingStatus(db(), b, s));
  return (
    <View style={stack}>
      <Chips
        label="Estado"
        options={(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => ({ value: s, label: BOOKING_STATUS_LABELS[s] }))}
        value={filter}
        onChange={setFilter}
      />
      {list.length === 0 ? <Text tone="gray">Sin reservas en este estado.</Text> : null}
      {list.map((b) => (
        <Card key={b.id}>
          <Text variant="label" tone="gray">
            {b.date} · {EVENT_LABELS[b.eventType]} · {BOOKING_STATUS_LABELS[b.status]}
          </Text>
          <Text variant="title">{b.venueName}</Text>
          <Text>
            {b.customerName} · {b.customerPhone} · {b.customerEmail}
          </Text>
          <Text tone="gray">
            {b.experienceName} · {b.tierName} · {b.guests} personas{b.addonNames.length ? ` · ${b.addonNames.join(', ')}` : ''}
          </Text>
          <Text style={{ fontSize: 18 }}>
            Total {formatMXN(b.subtotal)} · Anticipo {formatMXN(b.deposit)}
          </Text>
          <Row>
            {b.status === 'pendiente_anticipo' ? <Button label="Anticipo recibido · confirmar" onPress={() => set(b, 'confirmada')} /> : null}
            {b.status === 'confirmada' ? <Button label="Marcar realizada" onPress={() => set(b, 'realizada')} /> : null}
            {b.status === 'pendiente_anticipo' || b.status === 'confirmada' ? <Button variant="ghost" label="Cancelar" onPress={() => set(b, 'cancelada')} /> : null}
          </Row>
        </Card>
      ))}
    </View>
  );
}

// ---------------- llamadas ----------------
function Calls({ items, run }: { items: Call[]; run: Run }) {
  const isActive = (c: Call) => c.status === 'pendiente' || c.status === 'confirmada';
  const ordered = [...items.filter(isActive), ...items.filter((c) => !isActive(c))];
  const set = (c: Call, s: Call['status']) => run(() => setCallStatus(db(), c, s));
  return (
    <View style={stack}>
      {items.length === 0 ? <Text tone="gray">Sin llamadas agendadas.</Text> : null}
      {ordered.map((c) => (
        <Card key={c.id} tone={isActive(c) ? 'surface' : 'line'}>
          <Text variant="label" tone="gray">
            {c.date} · {c.slot} · {CALL_LABELS[c.status]}
          </Text>
          <Text style={{ fontSize: 18 }}>
            {c.name} · {c.phone} · {c.email}
          </Text>
          {c.topic ? <Text tone="gray">{c.topic}</Text> : null}
          <Row>
            {c.status === 'pendiente' ? <Button label="Confirmar" onPress={() => set(c, 'confirmada')} /> : null}
            {c.status === 'confirmada' ? <Button label="Realizada" onPress={() => set(c, 'realizada')} /> : null}
            {isActive(c) ? <Button variant="ghost" label="Cancelar" onPress={() => set(c, 'cancelada')} /> : null}
          </Row>
        </Card>
      ))}
    </View>
  );
}

// ---------------- lugares ----------------
const emptyVenue = (): Omit<Venue, 'id'> => ({
  name: '',
  slug: '',
  type: 'cenote',
  zone: 'Mérida',
  description: '',
  imageUrls: [],
  capacity: 20,
  surcharge: 0,
  eventTypes: ['pedida'],
  featured: false,
  active: true,
});

function Venues({ items, run }: { items: Venue[]; run: Run }) {
  const [editing, setEditing] = useState<{ id?: string; v: Omit<Venue, 'id'> } | null>(null);
  if (editing) return <VenueForm initial={editing} run={run} onClose={() => setEditing(null)} />;
  return (
    <View style={stack}>
      <Button label="+ Nuevo lugar" onPress={() => setEditing({ v: emptyVenue() })} />
      {items.map((v) => (
        <Card key={v.id}>
          <Text variant="label" tone="gray">
            {VENUE_TYPE_LABELS[v.type]} · {v.zone} · {v.active ? 'Publicado' : 'Oculto'}
            {v.featured ? ' · Destacado' : ''}
          </Text>
          <Text variant="title">{v.name}</Text>
          <Text tone="gray">
            Hasta {v.capacity} personas · recargo {formatMXN(v.surcharge)} · {v.imageUrls.length} fotos
          </Text>
          <Row>
            <Button variant="ghost" label="Editar" onPress={() => setEditing({ id: v.id, v: strip(v) })} />
            <Button
              variant="ghost"
              label={v.active ? 'Ocultar' : 'Publicar'}
              onPress={() => run(() => saveDoc(db(), 'venues', v.id, { ...strip(v), active: !v.active }))}
            />
            <Button variant="ghost" label="Eliminar" onPress={() => run(() => removeDoc(db(), 'venues', v.id))} />
          </Row>
        </Card>
      ))}
    </View>
  );
}

function venueError(d: Omit<Venue, 'id'>): string | null {
  if (d.name.trim().length < 2) return 'Escribe el nombre';
  if (!d.slug) return 'Slug inválido';
  if (d.imageUrls.length > 10 || d.imageUrls.some((u) => !/^https:\/\/.+/.test(u))) return 'Fotos: hasta 10 URLs que empiecen con https://';
  if (!Number.isInteger(d.capacity) || d.capacity < 1 || d.capacity > 500) return 'Capacidad entre 1 y 500';
  if (!Number.isInteger(d.surcharge) || d.surcharge < 0 || d.surcharge > 50000) return 'Recargo entre $0 y $50,000';
  if (!d.eventTypes.length) return 'Elige al menos un tipo de evento';
  return null;
}

function VenueForm({ initial, run, onClose }: { initial: { id?: string; v: Omit<Venue, 'id'> }; run: Run; onClose: () => void }) {
  const [v, setV] = useState(initial.v);
  const [images, setImages] = useState(initial.v.imageUrls.join('\n'));
  const [capacity, setCapacity] = useState(String(initial.v.capacity));
  const [surcharge, setSurcharge] = useState(String(initial.v.surcharge));
  const [err, setErr] = useState<string>();
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => setV((cur) => ({ ...cur, [k]: val }));

  async function handleSave() {
    const urls = images.split(/\s+/).map((s) => s.trim()).filter(Boolean);
    const data = { ...v, slug: slugify(v.slug || v.name), imageUrls: urls, capacity: Number(capacity), surcharge: Number(surcharge) };
    const e = venueError(data);
    if (e) return setErr(e);
    if (await run(() => saveDoc(db(), 'venues', initial.id ?? data.slug, data))) onClose();
  }

  return (
    <Card tone="line">
      <Text variant="title">{initial.id ? 'Editar lugar' : 'Nuevo lugar'}</Text>
      <TextField label="Nombre" value={v.name} onChangeText={(t) => set('name', t)} maxLength={80} />
      <TextField label="Slug (URL)" value={v.slug} onChangeText={(t) => set('slug', t)} placeholder={slugify(v.name)} />
      <Text variant="label" tone="gray">Tipo</Text>
      <Chips label="Tipo" options={VENUE_TYPES.map((t) => ({ value: t, label: VENUE_TYPE_LABELS[t] }))} value={v.type} onChange={(t) => set('type', t)} />
      <Text variant="label" tone="gray">Zona</Text>
      <Chips label="Zona" options={ZONES.map((z) => ({ value: z, label: z }))} value={v.zone} onChange={(z) => set('zone', z)} />
      <Text variant="label" tone="gray">Eventos</Text>
      <MultiChips values={v.eventTypes} onChange={(e) => set('eventTypes', e)} />
      <TextField label="Descripción" value={v.description} onChangeText={(t) => set('description', t)} multiline maxLength={2000} />
      <TextField label="Fotos (una URL https:// por línea)" value={images} onChangeText={setImages} multiline autoCapitalize="none" />
      <Row>
        <View style={{ flex: 1, minWidth: 160 }}>
          <TextField label="Capacidad" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1, minWidth: 160 }}>
          <TextField label="Recargo MXN" value={surcharge} onChangeText={setSurcharge} keyboardType="number-pad" />
        </View>
      </Row>
      <Toggle label="Publicado" value={v.active} onChange={(b) => set('active', b)} />
      <Toggle label="Destacado" value={v.featured} onChange={(b) => set('featured', b)} />
      <FormMessage text={err} />
      <Row>
        <Button label="Guardar" onPress={handleSave} />
        <Button variant="ghost" label="Cancelar" onPress={onClose} />
      </Row>
    </Card>
  );
}

// ---------------- experiencias ----------------
function Experiences({ items, run }: { items: Experience[]; run: Run }) {
  return (
    <View style={stack}>
      {items.map((x) => (
        <ExperienceEditor key={x.id} x={x} run={run} />
      ))}
    </View>
  );
}

function ExperienceEditor({ x, run }: { x: Experience; run: Run }) {
  const [prices, setPrices] = useState(x.tiers.map((t) => String(t.price)));
  const [desc, setDesc] = useState(x.description);
  const [err, setErr] = useState<string>();

  function handleSave() {
    const tiers = x.tiers.map((t, i) => ({ ...t, price: Number(prices[i]) }));
    if (tiers.some((t) => !Number.isInteger(t.price) || t.price < 0 || t.price > 100000)) return setErr('Precios entre $0 y $100,000');
    setErr(undefined);
    return run(() => saveDoc(db(), 'experiences', x.id, { ...strip(x), description: desc, tiers }));
  }

  return (
    <Card>
      <Text variant="label" tone="gray">
        {EVENT_LABELS[x.eventType]} · {x.active ? 'Publicada' : 'Oculta'}
      </Text>
      <Text variant="title">{x.name}</Text>
      <TextField label="Descripción" value={desc} onChangeText={setDesc} multiline maxLength={2000} />
      <Row>
        {x.tiers.map((t, i) => (
          <View key={t.id} style={{ flex: 1, minWidth: 160 }}>
            <TextField
              label={`${t.name} (MXN)`}
              value={prices[i]}
              keyboardType="number-pad"
              onChangeText={(p) => setPrices((cur) => cur.map((o, j) => (j === i ? p.replace(/\D/g, '') : o)))}
            />
          </View>
        ))}
      </Row>
      <FormMessage text={err} />
      <Row>
        <Button label="Guardar" onPress={handleSave} />
        <Button
          variant="ghost"
          label={x.active ? 'Ocultar' : 'Publicar'}
          onPress={() => run(() => saveDoc(db(), 'experiences', x.id, { ...strip(x), active: !x.active }))}
        />
      </Row>
    </Card>
  );
}

// ---------------- extras ----------------
function Addons({ items, run }: { items: Addon[]; run: Run }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [types, setTypes] = useState<EventType[]>(['pedida']);
  const [err, setErr] = useState<string>();

  async function handleAdd() {
    const p = Number(price);
    if (name.trim().length < 2 || !price || !types.length) return setErr('Nombre, precio y al menos un evento');
    if (!Number.isInteger(p) || p > 100000) return setErr('Precio entre $0 y $100,000');
    setErr(undefined);
    if (await run(() => saveDoc(db(), 'addons', slugify(name), { name: name.trim(), price: p, eventTypes: types, active: true }))) {
      setName('');
      setPrice('');
    }
  }

  return (
    <View style={stack}>
      <Card tone="line">
        <Text variant="title">Nuevo extra</Text>
        <TextField label="Nombre" value={name} onChangeText={setName} maxLength={80} />
        <TextField label="Precio MXN" value={price} onChangeText={(p) => setPrice(p.replace(/\D/g, ''))} keyboardType="number-pad" />
        <MultiChips values={types} onChange={setTypes} />
        <FormMessage text={err} />
        <Button label="Agregar extra" onPress={handleAdd} />
      </Card>
      {items.map((a) => (
        <Card key={a.id}>
          <Text style={{ fontSize: 18 }}>
            {a.name} · {formatMXN(a.price)} · {a.active ? 'Activo' : 'Oculto'}
          </Text>
          <Text tone="gray">{a.eventTypes.map((e) => EVENT_LABELS[e]).join(' · ')}</Text>
          <Row>
            <Button
              variant="ghost"
              label={a.active ? 'Ocultar' : 'Activar'}
              onPress={() => run(() => saveDoc(db(), 'addons', a.id, { ...strip(a), active: !a.active }))}
            />
            <Button variant="ghost" label="Eliminar" onPress={() => run(() => removeDoc(db(), 'addons', a.id))} />
          </Row>
        </Card>
      ))}
    </View>
  );
}

// ---------------- helpers UI ----------------
function MultiChips({ values, onChange }: { values: EventType[]; onChange: (v: EventType[]) => void }) {
  return (
    <Row>
      {EVENT_TYPES.map((e) => {
        const on = values.includes(e);
        return (
          <Pressable
            key={e}
            accessibilityRole="checkbox"
            accessibilityLabel={EVENT_LABELS[e]}
            accessibilityState={{ checked: on }}
            onPress={() => onChange(on ? values.filter((x) => x !== e) : [...values, e])}
            style={{
              height: 36,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.black,
              borderRadius: ui.radius.pill,
              paddingHorizontal: ui.s(4),
              backgroundColor: on ? colors.black : 'transparent',
            }}
          >
            <Text variant="small" tone={on ? 'white' : 'black'}>
              {EVENT_LABELS[e]}
            </Text>
          </Pressable>
        );
      })}
    </Row>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <Row>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.black, false: colors.line }} accessibilityLabel={label} />
      <Text>{label}</Text>
    </Row>
  );
}
