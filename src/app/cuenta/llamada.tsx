import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card, Page } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { FormMessage } from '@/features/auth/components/AuthShell';
import { CALL_SLOTS, callDateError, isoDate, type CallSlot } from '@/features/booking/logic';
import { listMyCalls, scheduleCall, setCallStatus, takenSlots } from '@/features/booking/service';
import { Chips } from '@/features/catalog/components/Chips';
import { Loading } from '@/features/catalog/components/States';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { space } from '@/theme/tokens';

const STATUS = { pendiente: 'Pendiente', confirmada: 'Confirmada', realizada: 'Realizada', cancelada: 'Cancelada' };

function nextWorkday() {
  const d = new Date(Date.now() + 86_400_000);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return isoDate(d);
}

export default function LlamadaScreen() {
  const { profile } = useAuth();
  if (!profile) return <Page title="Agenda una llamada"><Loading /></Page>;
  return <LlamadaForm />;
}

function LlamadaForm() {
  const { user, profile } = useAuth();
  const [date, setDate] = useState(nextWorkday());
  const [slot, setSlot] = useState<CallSlot>();
  const [topic, setTopic] = useState('');
  const [phoneInput, setPhone] = useState<string>();
  const phone = phoneInput ?? profile?.phone ?? '';
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' }>();
  const [reload, setReload] = useState(0);
  const dateErr = callDateError(date);
  const taken = useAsync(
    () => (dateErr ? Promise.resolve(new Set<string>()) : takenSlots(initFirebase().db, date, CALL_SLOTS)),
    [date, reload],
  );
  const mine = useAsync(() => listMyCalls(initFirebase().db, user!.uid), [user?.uid, reload]);
  const busy = taken.status === 'ok' ? taken.data : new Set<string>();

  async function submit() {
    setMsg(undefined);
    if (dateErr) return setMsg({ text: dateErr, tone: 'error' });
    if (!slot) return setMsg({ text: 'Elige un horario', tone: 'error' });
    if (!/^[0-9]{10}$/.test(phone)) return setMsg({ text: 'Teléfono de 10 dígitos', tone: 'error' });
    try {
      await scheduleCall(initFirebase().db, user!.uid, {
        name: profile?.displayName ?? 'Cliente',
        phone,
        email: profile?.email ?? user!.email ?? '',
        date,
        slot,
        topic: topic.slice(0, 500),
      });
      setMsg({ text: `Listo: te llamamos el ${date} a las ${slot}`, tone: 'ok' });
      setSlot(undefined);
      setReload((r) => r + 1);
    } catch (e) {
      setMsg({ text: (e as Error).message, tone: 'error' });
      setReload((r) => r + 1);
    }
  }

  return (
    <Page kicker="Habla con tu planner" title="Agenda una llamada" maxWidth={820}>
      <Card tone="white">
        <TextField label="Fecha (AAAA-MM-DD) · lunes a sábado" value={date} onChangeText={setDate} maxLength={10} error={dateErr ?? undefined} />
        <Text variant="caption" tone="graphite">
          Horario
        </Text>
        <Chips
          label="Horario"
          options={CALL_SLOTS.filter((s) => !busy.has(s)).map((s) => ({ value: s, label: s }))}
          value={slot}
          onChange={setSlot}
        />
        {busy.size ? <Text tone="graphite">Ocupados: {[...busy].join(', ')}</Text> : null}
        <TextField label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
        <TextField label="¿De qué quieres hablar? (opcional)" value={topic} onChangeText={setTopic} multiline maxLength={500} />
        <FormMessage text={msg?.text} tone={msg?.tone} />
        <Button label="Agendar llamada" onPress={submit} />
      </Card>

      {mine.status === 'ok' && mine.data.length ? (
        <View style={{ gap: space(3) }}>
          <Text variant="title">Mis llamadas</Text>
          {mine.data.map((c) => (
            <Card key={c.id}>
              <Text>
                {c.date} · {c.slot} — {STATUS[c.status]}
              </Text>
              {c.topic ? <Text tone="graphite">{c.topic}</Text> : null}
              {c.status === 'pendiente' ? (
                <Button
                  variant="ghost"
                  label="Cancelar"
                  onPress={async () => {
                    await setCallStatus(initFirebase().db, c, 'cancelada');
                    setReload((r) => r + 1);
                  }}
                />
              ) : null}
            </Card>
          ))}
        </View>
      ) : null}
    </Page>
  );
}
