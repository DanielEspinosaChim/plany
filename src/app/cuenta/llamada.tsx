import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import { Chips } from '@/components/ui/Choice';
import { Card, Page, Section } from '@/components/ui/Page';
import { FormMessage, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { CALL_SLOTS, callDateError, isoDate, type CallSlot } from '@/features/booking/logic';
import { listMyCalls, scheduleCall, setCallStatus, takenSlots, type Call } from '@/features/booking/service';
import { useAsync } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';
import { ui } from '@/theme/tokens';
import { userMessage } from '@/lib/userMessage';

const STATUS: Record<Call['status'], string> = { pendiente: 'Pendiente', confirmada: 'Confirmada', realizada: 'Realizada', cancelada: 'Cancelada' };

function nextWorkday(): string {
  const d = new Date(Date.now() + 86_400_000);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return isoDate(d);
}

export default function LlamadaScreen() {
  const { profile } = useAuth();
  if (!profile) return <Page hero="contacto" title="Agenda una llamada"><Loading /></Page>;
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
  const taken = useAsync(() => (dateErr ? Promise.resolve(new Set<string>()) : takenSlots(initFirebase().db, date, CALL_SLOTS)), [date, reload]);
  const mine = useAsync(() => listMyCalls(initFirebase().db, user!.uid), [user?.uid, reload]);
  const busy = taken.status === 'ok' ? taken.data : new Set<string>();

  async function handleSubmit() {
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
    } catch (e) {
      setMsg({ text: userMessage(e, 'No pudimos agendar. Revisa que tu correo esté verificado e intenta de nuevo'), tone: 'error' });
    }
    setReload((r) => r + 1);
  }

  async function handleCancel(c: Call) {
    try {
      await setCallStatus(initFirebase().db, c, 'cancelada');
      setReload((r) => r + 1);
    } catch {
      setMsg({ text: 'No pudimos cancelar la llamada', tone: 'error' });
    }
  }

  return (
    <Page hero="contacto" kicker="Habla con tu planner" title="Agenda una llamada" maxWidth={820}>
      <Card>
        <Calendar
          label="Día de la llamada · lunes a sábado"
          value={date}
          onChange={(d) => {
            setDate(d);
            setSlot(undefined);
          }}
          disabledReason={(d) => callDateError(d)}
          error={dateErr}
        />
        <Text variant="label" tone="gray">
          Horario
        </Text>
        <Chips label="Horario" options={CALL_SLOTS.filter((s) => !busy.has(s)).map((s) => ({ value: s, label: s }))} value={slot} onChange={setSlot} />
        {busy.size ? <Text variant="small" tone="gray">Ocupados: {[...busy].join(', ')}</Text> : null}
        <TextField label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
        <TextField label="¿De qué quieres hablar? (opcional)" value={topic} onChangeText={setTopic} multiline maxLength={500} />
        <FormMessage text={msg?.text} tone={msg?.tone} />
        <Button label="Agendar llamada" onPress={handleSubmit} />
      </Card>

      {mine.status === 'ok' && mine.data.length ? (
        <Section title="Mis llamadas">
          <View style={{ gap: ui.s(3) }}>
            {mine.data.map((c) => (
              <Card key={c.id} tone="line">
                <Text>
                  {c.date} · {c.slot} — {STATUS[c.status]}
                </Text>
                {c.topic ? <Text tone="gray">{c.topic}</Text> : null}
                {c.status === 'pendiente' ? <Button variant="ghost" label="Cancelar" onPress={() => handleCancel(c)} /> : null}
              </Card>
            ))}
          </View>
        </Section>
      ) : null}
    </Page>
  );
}
