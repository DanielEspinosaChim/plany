import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, runForm } from '@/features/auth/AuthShell';
import { GOOGLE_AVAILABLE, loginWithGoogle } from '@/features/auth/google';
import { safeNext } from '@/features/auth/guard';
import { PASSWORD_RULE, registerSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { register } from '@/features/auth/service';

/** Sin `next` válido se entra a la app, no a la landing. */
const APP_HOME = '/plan';

type Form = { displayName: string; email: string; phone: string; password: string };

export default function RegisterScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [form, setForm] = useState<Form>({ displayName: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [isBusy, setBusy] = useState(false);

  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function handleSubmit() {
    const v = validate(registerSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    return runForm(setBusy, setMessage, async () => {
      await register(v.data);
      router.replace(safeNext(next, APP_HOME) as never);
    });
  }

  function handleGoogle() {
    return runForm(setBusy, setMessage, async () => {
      await loginWithGoogle();
      router.replace(safeNext(next, APP_HOME) as never);
    });
  }

  return (
    <AuthShell kicker="Tu celebración empieza aquí" title="Crea tu cuenta">
      <TextField label="Nombre" value={form.displayName} onChangeText={set('displayName')} autoComplete="name" error={errors.displayName} />
      <TextField
        label="Correo"
        value={form.email}
        onChangeText={set('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        error={errors.email}
      />
      <TextField
        label="Teléfono (10 dígitos)"
        value={form.phone}
        onChangeText={set('phone')}
        keyboardType="phone-pad"
        maxLength={10}
        autoComplete="tel"
        error={errors.phone}
      />
      <TextField
        label="Contraseña"
        value={form.password}
        onChangeText={set('password')}
        secureTextEntry
        autoComplete="new-password"
        error={errors.password}
      />
      {errors.password ? null : (
        <Text variant="small" tone="gray">
          Mínimo 8 caracteres. {PASSWORD_RULE}.
        </Text>
      )}
      {/* REVISAR: falta el aviso de privacidad (LFPDPPP); el texto legal debe validarlo un abogado. */}
      <FormMessage text={message} />
      <Button label={isBusy ? 'Creando…' : 'Crear cuenta'} onPress={handleSubmit} disabled={isBusy} />
      {GOOGLE_AVAILABLE ? <Button variant="ghost" label="Continuar con Google" disabled={isBusy} onPress={handleGoogle} /> : null}
      <Link href={{ pathname: '/login', params: next ? { next: safeNext(next) } : {} }}>
        <Text variant="small">¿Ya tienes cuenta? Inicia sesión →</Text>
      </Link>
    </AuthShell>
  );
}
