import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card, Page, Row } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { FormMessage } from '@/features/auth/components/AuthShell';
import { BOOKING_STATUS_LABELS, slugify, type BookingStatus } from '@/features/booking/logic';
import {
  listAll,
  listAllBookings,
  listAllCalls,
  removeDoc,
  saveDoc,
  setBookingStatus,
  setCallStatus,
  type Call,
} from '@/features/booking/service';
import { Chips } from '@/features/catalog/components/Chips';
import { Loading } from '@/features/catalog/components/States';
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
  type VenueType,
  type Zone,
} from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';
import { colors, space } from '@/theme/tokens';

type Tab = 'reservas' | 'llamadas' | 'lugares' | 'experiencias' | 'extras';
const TABS: { value: Tab; label: string }[] = [
  { value: 'reservas', label: 'Reservas' },
  { value: 'llamadas', label: 'Llamadas' },
  { value: 'lugares', label: 'Lugares' },
  { value: 'experiencias', label: 'Experiencias' },
  { value: 'extras', label: 'Extras' },
];

const db = () => initFirebase().db;
const strip = <T extends { id: string }>({ id: _id, ...rest }: T) => rest;

export default function AdminScreen() {
  const [tab, setTab] = useState<Tab>('reservas');
  const [reload, setReload] = useState(0);
  const refresh = () => setReload((r) => r + 1);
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

  if (data.status === 'loading') return <Page title="Admin"><Loading /></Page>;
  if (data.status === 'error') return <Page title="Admin"><Text>{data.message}</Text></Page>;
  const d = data.data;
  const pending = d.bookings.filter((b) => b.status === 'pendiente_anticipo').length;
  const confirmed = d.bookings.filter((b) => b.status === 'confirmada');
  const revenue = confirmed.reduce((s, b) => s + b.subtotal, 0);

  return (
    <Page kicker="Panel" title="Administración">
      <Row>
        <Stat k="Reservas por confirmar" v={String(pending)} />
        <Stat k="Confirmadas" v={String(confirmed.length)} />
        <Stat k="Venta confirmada" v={formatMXN(revenue)} />
        <Stat k="Llamadas pendientes" v={String(d.calls.filter((c) => c.status === 'pendiente').length)} />
        <Stat k="Lugares" v={String(d.venues.length)} />
      </Row>
      {d.venues.length === 0 && d.experiences.length === 0 ? <SeedDemo onDone={refresh} /> : null}
      <Chips label="Sección" options={TABS} value={tab} onChange={(t) => t && setTab(t)} />
      {tab === 'reservas' && <Bookings items={d.bookings} onChange={refresh} />}
      {tab === 'llamadas' && <Calls items={d.calls} onChange={refresh} />}
      {tab === 'lugares' && <Venues items={d.venues} onChange={refresh} />}
      {tab === 'experiencias' && <Experiences items={d.experiences} onChange={refresh} />}
      {tab === 'extras' && <Addons items={d.addons} onChange={refresh} />}
    </Page>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flexBasis: 180, flexGrow: 1, padding: space(5), backgroundColor: colors.ink, gap: space(1) }}>
      <Text variant="caption" tone="bone" style={{ opacity: 0.7 }}>
        {k}
      </Text>
      <Text variant="title" tone="bone">
        {v}
      </Text>
    </View>
  );
}

function SeedDemo({ onDone }: { onDone: () => void }) {
  const [msg, setMsg] = useState<string>();
  return (
    <Card>
      <Text>El catálogo está vacío. Puedes cargar el catálogo de ejemplo (lugares «demo», precios supuestos) y editarlo después.</Text>
      <FormMessage text={msg} />
      <Button
        label="Cargar catálogo de ejemplo"
        onPress={async () => {
          try {
            for (const v of DEMO_VENUES) await saveDoc(db(), 'venues', v.id, strip(v));
            for (const x of DEMO_EXPERIENCES) await saveDoc(db(), 'experiences', x.id, strip(x));
            for (const a of DEMO_ADDONS) await saveDoc(db(), 'addons', a.id, strip(a));
            onDone();
          } catch {
            setMsg('No se pudo cargar. ¿Tu usuario tiene role admin?');
          }
        }}
      />
    </Card>
  );
}

// ---------------- reservas ----------------
function Bookings({ items, onChange }: { items: Awaited<ReturnType<typeof listAllBookings>>; onChange: () => void }) {
  const [filter, setFilter] = useState<BookingStatus | undefined>('pendiente_anticipo');
  const list = items.filter((b) => !filter || b.status === filter);
  return (
    <View style={{ gap: space(4) }}>
      <Chips
        label="Estado"
        options={(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => ({ value: s, label: BOOKING_STATUS_LABELS[s] }))}
        value={filter}
        onChange={setFilter}
      />
      {list.length === 0 ? <Text tone="graphite">Sin reservas en este estado.</Text> : null}
      {list.map((b) => (
        <Card key={b.id} tone="white">
          <Text variant="caption" tone="graphite">
            {b.date} · {EVENT_LABELS[b.eventType]} · {BOOKING_STATUS_LABELS[b.status]}
          </Text>
          <Text variant="title">{b.venueName}</Text>
          <Text>
            {b.customerName} · {b.customerPhone} · {b.customerEmail}
          </Text>
          <Text tone="graphite">
            {b.experienceName} · {b.tierName} · {b.guests} personas{b.addonNames.length ? ` · ${b.addonNames.join(', ')}` : ''}
          </Text>
          <Text style={{ fontSize: 18 }}>
            Total {formatMXN(b.subtotal)} · Anticipo {formatMXN(b.deposit)}
          </Text>
          <Row>
            {b.status === 'pendiente_anticipo' ? (
              <Button label="Anticipo recibido · confirmar" onPress={async () => { await setBookingStatus(db(), b, 'confirmada'); onChange(); }} />
            ) : null}
            {b.status === 'confirmada' ? (
              <Button label="Marcar realizada" onPress={async () => { await setBookingStatus(db(), b, 'realizada'); onChange(); }} />
            ) : null}
            {b.status === 'pendiente_anticipo' || b.status === 'confirmada' ? (
              <Button variant="ghost" label="Cancelar" onPress={async () => { await setBookingStatus(db(), b, 'cancelada'); onChange(); }} />
            ) : null}
          </Row>
        </Card>
      ))}
    </View>
  );
}

// ---------------- llamadas ----------------
function Calls({ items, onChange }: { items: Call[]; onChange: () => void }) {
  const active = items.filter((c) => c.status === 'pendiente' || c.status === 'confirmada');
  const rest = items.filter((c) => !active.includes(c));
  return (
    <View style={{ gap: space(4) }}>
      {items.length === 0 ? <Text tone="graphite">Sin llamadas agendadas.</Text> : null}
      {[...active, ...rest].map((c) => (
        <Card key={c.id} tone={active.includes(c) ? 'white' : 'sand'}>
          <Text variant="caption" tone="graphite">
            {c.date} · {c.slot} · {c.status}
          </Text>
          <Text style={{ fontSize: 18 }}>
            {c.name} · {c.phone} · {c.email}
          </Text>
          {c.topic ? <Text tone="graphite">{c.topic}</Text> : null}
          <Row>
            {c.status === 'pendiente' ? <Button label="Confirmar" onPress={async () => { await setCallStatus(db(), c, 'confirmada'); onChange(); }} /> : null}
            {c.status === 'confirmada' ? <Button label="Realizada" onPress={async () => { await setCallStatus(db(), c, 'realizada'); onChange(); }} /> : null}
            {active.includes(c) ? <Button variant="ghost" label="Cancelar" onPress={async () => { await setCallStatus(db(), c, 'cancelada'); onChange(); }} /> : null}
          </Row>
        </Card>
      ))}
    </View>
  );
}

// ---------------- lugares ----------------
const emptyVenue = (): Omit<Venue, 'id'> => ({
  name: '', slug: '', type: 'cenote', zone: 'Mérida', description: '', imageUrls: [], capacity: 20, surcharge: 0,
  eventTypes: ['pedida'], featured: false, active: true,
});

function Venues({ items, onChange }: { items: Venue[]; onChange: () => void }) {
  const [editing, setEditing] = useState<{ id?: string; v: Omit<Venue, 'id'> } | null>(null);
  if (editing) return <VenueForm initial={editing} onClose={() => { setEditing(null); onChange(); }} />;
  return (
    <View style={{ gap: space(4) }}>
      <Button label="+ Nuevo lugar" onPress={() => setEditing({ v: emptyVenue() })} />
      {items.map((v) => (
        <Card key={v.id} tone="white">
          <Text variant="caption" tone="graphite">
            {VENUE_TYPE_LABELS[v.type]} · {v.zone} · {v.active ? 'Publicado' : 'Oculto'}{v.featured ? ' · Destacado' : ''}
          </Text>
          <Text variant="title">{v.name}</Text>
          <Text tone="graphite">Hasta {v.capacity} personas · recargo {formatMXN(v.surcharge)} · {v.imageUrls.length} fotos</Text>
          <Row>
            <Button variant="ghost" label="Editar" onPress={() => setEditing({ id: v.id, v: strip(v) })} />
            <Button variant="ghost" label={v.active ? 'Ocultar' : 'Publicar'} onPress={async () => { await saveDoc(db(), 'venues', v.id, { ...strip(v), active: !v.active }); onChange(); }} />
            <Button variant="ghost" label="Eliminar" onPress={async () => { await removeDoc(db(), 'venues', v.id); onChange(); }} />
          </Row>
        </Card>
      ))}
    </View>
  );
}

function VenueForm({ initial, onClose }: { initial: { id?: string; v: Omit<Venue, 'id'> }; onClose: () => void }) {
  const [v, setV] = useState(initial.v);
  const [images, setImages] = useState(initial.v.imageUrls.join('\n'));
  const [capacity, setCapacity] = useState(String(initial.v.capacity));
  const [surcharge, setSurcharge] = useState(String(initial.v.surcharge));
  const [err, setErr] = useState<string>();
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => setV({ ...v, [k]: val });

  async function save() {
    const urls = images.split(/\s+/).map((s) => s.trim()).filter(Boolean);
    const data = { ...v, slug: slugify(v.slug || v.name), imageUrls: urls, capacity: Number(capacity), surcharge: Number(surcharge) };
    if (data.name.trim().length < 2) return setErr('Escribe el nombre');
    if (!data.slug) return setErr('Slug inválido');
    if (urls.some((u) => !/^https:\/\/.+/.test(u)) || urls.length > 10) return setErr('Fotos: hasta 10 URLs que empiecen con https://');
    if (!Number.isInteger(data.capacity) || data.capacity < 1 || data.capacity > 500) return setErr('Capacidad entre 1 y 500');
    if (!Number.isInteger(data.surcharge) || data.surcharge < 0 || data.surcharge > 50000) return setErr('Recargo entre $0 y $50,000');
    if (!data.eventTypes.length) return setErr('Elige al menos un tipo de evento');
    try {
      await saveDoc(db(), 'venues', initial.id ?? data.slug, data);
      onClose();
    } catch {
      setErr('No se pudo guardar. Revisa los datos.');
    }
  }

  return (
    <Card tone="white">
      <Text variant="title">{initial.id ? 'Editar lugar' : 'Nuevo lugar'}</Text>
      <TextField label="Nombre" value={v.name} onChangeText={(t) => set('name', t)} maxLength={80} />
      <TextField label="Slug (URL)" value={v.slug} onChangeText={(t) => set('slug', t)} placeholder={slugify(v.name)} />
      <Text variant="caption" tone="graphite">Tipo</Text>
      <Chips label="Tipo" options={VENUE_TYPES.map((t) => ({ value: t, label: VENUE_TYPE_LABELS[t] }))} value={v.type} onChange={(t) => t && set('type', t as VenueType)} />
      <Text variant="caption" tone="graphite">Zona</Text>
      <Chips label="Zona" options={ZONES.map((z) => ({ value: z, label: z }))} value={v.zone} onChange={(z) => z && set('zone', z as Zone)} />
      <Text variant="caption" tone="graphite">Eventos</Text>
      <MultiChips values={v.eventTypes} onChange={(e) => set('eventTypes', e)} />
      <TextField label="Descripción" value={v.description} onChangeText={(t) => set('description', t)} multiline maxLength={2000} />
      <TextField label="Fotos (una URL https:// por línea)" value={images} onChangeText={setImages} multiline autoCapitalize="none" />
      <Row>
        <View style={{ flex: 1, minWidth: 160 }}><TextField label="Capacidad" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" /></View>
        <View style={{ flex: 1, minWidth: 160 }}><TextField label="Recargo MXN" value={surcharge} onChangeText={setSurcharge} keyboardType="number-pad" /></View>
      </Row>
      <Toggle label="Publicado" value={v.active} onChange={(b) => set('active', b)} />
      <Toggle label="Destacado" value={v.featured} onChange={(b) => set('featured', b)} />
      <FormMessage text={err} />
      <Row>
        <Button label="Guardar" onPress={save} />
        <Button variant="ghost" label="Cancelar" onPress={onClose} />
      </Row>
    </Card>
  );
}

// ---------------- experiencias ----------------
function Experiences({ items, onChange }: { items: Experience[]; onChange: () => void }) {
  return (
    <View style={{ gap: space(4) }}>
      {items.map((x) => (
        <ExperienceEditor key={x.id} x={x} onChange={onChange} />
      ))}
    </View>
  );
}

function ExperienceEditor({ x, onChange }: { x: Experience; onChange: () => void }) {
  const [prices, setPrices] = useState(x.tiers.map((t) => String(t.price)));
  const [desc, setDesc] = useState(x.description);
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' }>();
  return (
    <Card tone="white">
      <Text variant="caption" tone="graphite">{EVENT_LABELS[x.eventType]} · {x.active ? 'Publicada' : 'Oculta'}</Text>
      <Text variant="title">{x.name}</Text>
      <TextField label="Descripción" value={desc} onChangeText={setDesc} multiline maxLength={2000} />
      <Row>
        {x.tiers.map((t, i) => (
          <View key={t.id} style={{ flex: 1, minWidth: 160 }}>
            <TextField label={`${t.name} (MXN)`} value={prices[i]} keyboardType="number-pad" onChangeText={(p) => setPrices(prices.map((o, j) => (j === i ? p.replace(/\D/g, '') : o)))} />
          </View>
        ))}
      </Row>
      <FormMessage text={msg?.text} tone={msg?.tone} />
      <Row>
        <Button
          label="Guardar"
          onPress={async () => {
            const tiers = x.tiers.map((t, i) => ({ ...t, price: Number(prices[i]) }));
            if (tiers.some((t) => !Number.isInteger(t.price) || t.price < 0 || t.price > 100000)) return setMsg({ text: 'Precios entre $0 y $100,000', tone: 'error' });
            await saveDoc(db(), 'experiences', x.id, { ...strip(x), description: desc, tiers });
            setMsg({ text: 'Guardado', tone: 'ok' });
            onChange();
          }}
        />
        <Button variant="ghost" label={x.active ? 'Ocultar' : 'Publicar'} onPress={async () => { await saveDoc(db(), 'experiences', x.id, { ...strip(x), active: !x.active }); onChange(); }} />
      </Row>
    </Card>
  );
}

// ---------------- extras ----------------
function Addons({ items, onChange }: { items: Addon[]; onChange: () => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [types, setTypes] = useState<EventType[]>(['pedida']);
  const [err, setErr] = useState<string>();
  return (
    <View style={{ gap: space(4) }}>
      <Card tone="white">
        <Text variant="title">Nuevo extra</Text>
        <TextField label="Nombre" value={name} onChangeText={setName} maxLength={80} />
        <TextField label="Precio MXN" value={price} onChangeText={(p) => setPrice(p.replace(/\D/g, ''))} keyboardType="number-pad" />
        <MultiChips values={types} onChange={setTypes} />
        <FormMessage text={err} />
        <Button
          label="Agregar extra"
          onPress={async () => {
            if (name.trim().length < 2 || !price || !types.length) return setErr('Nombre, precio y al menos un evento');
            await saveDoc(db(), 'addons', slugify(name), { name: name.trim(), price: Number(price), eventTypes: types, active: true });
            setName('');
            setPrice('');
            setErr(undefined);
            onChange();
          }}
        />
      </Card>
      {items.map((a) => (
        <Card key={a.id}>
          <Text style={{ fontSize: 18 }}>
            {a.name} · {formatMXN(a.price)} · {a.active ? 'Activo' : 'Oculto'}
          </Text>
          <Text tone="graphite">{a.eventTypes.map((e) => EVENT_LABELS[e]).join(' · ')}</Text>
          <Row>
            <Button variant="ghost" label={a.active ? 'Ocultar' : 'Activar'} onPress={async () => { await saveDoc(db(), 'addons', a.id, { ...strip(a), active: !a.active }); onChange(); }} />
            <Button variant="ghost" label="Eliminar" onPress={async () => { await removeDoc(db(), 'addons', a.id); onChange(); }} />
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
            accessibilityState={{ checked: on }}
            onPress={() => onChange(on ? values.filter((x) => x !== e) : [...values, e])}
            style={{ borderWidth: 1, borderColor: colors.ink, borderRadius: 999, paddingVertical: space(2), paddingHorizontal: space(4), backgroundColor: on ? colors.ink : 'transparent' }}
          >
            <Text variant="caption" tone={on ? 'bone' : 'ink'}>{EVENT_LABELS[e]}</Text>
          </Pressable>
        );
      })}
    </Row>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <Row>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.ink, false: colors.sand }} />
      <Text>{label}</Text>
    </Row>
  );
}
