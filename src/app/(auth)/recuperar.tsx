import { Link } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, FormMessage } from '@/features/auth/components/AuthShell';
import { resetSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { resetPassword } from '@/features/auth/service';

export default function ResetScreen() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' }>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    const v = validate(resetSchema, { email });
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    setBusy(true);
    try {
      setMessage({ text: await resetPassword(v.data.email), tone: 'ok' });
    } catch (e) {
      setMessage({ text: (e as Error).message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell kicker="Sin problema" title="Recupera tu contraseña">
      <TextField label="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={errors.email} />
      <FormMessage text={message?.text} tone={message?.tone} />
      <Button label={busy ? 'Enviando…' : 'Enviar enlace'} onPress={submit} disabled={busy} />
      <Link href="/login">
        <Text>Volver a iniciar sesión</Text>
      </Link>
    </AuthShell>
  );
}
