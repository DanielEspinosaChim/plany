import { Link } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, runForm } from '@/features/auth/AuthShell';
import { resetSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { resetPassword } from '@/features/auth/service';

export default function ResetScreen() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const [isBusy, setBusy] = useState(false);

  function handleSubmit() {
    const v = validate(resetSchema, { email });
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    setDone(undefined);
    return runForm(setBusy, setError, async () => {
      setDone(await resetPassword(v.data.email));
    });
  }

  return (
    <AuthShell kicker="Sin problema" title="Recupera tu contraseña">
      <TextField
        label="Correo"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        error={errors.email}
      />
      <FormMessage text={error} />
      <FormMessage text={done} tone="ok" />
      <Button label={isBusy ? 'Enviando…' : 'Enviar enlace'} onPress={handleSubmit} disabled={isBusy} />
      <Link href="/login">
        <Text variant="small">← Volver a iniciar sesión</Text>
      </Link>
    </AuthShell>
  );
}
