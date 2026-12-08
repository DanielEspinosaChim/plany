import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, runForm } from '@/features/auth/AuthShell';
import { GOOGLE_AVAILABLE, loginWithGoogle } from '@/features/auth/google';
import { safeNext } from '@/features/auth/guard';
import { loginSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { login } from '@/features/auth/service';

/** Sin `next` válido se entra a la app, no a la landing. */
const APP_HOME = '/plan';

export default function LoginScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [isBusy, setBusy] = useState(false);

  function handleSubmit() {
    const v = validate(loginSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    return runForm(setBusy, setMessage, async () => {
      await login(v.data);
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
    <AuthShell kicker="Bienvenida de vuelta" title="Inicia sesión">
      <TextField
        label="Correo"
        value={form.email}
        onChangeText={(email) => setForm((f) => ({ ...f, email }))}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        error={errors.email}
      />
      <TextField
        label="Contraseña"
        value={form.password}
        onChangeText={(password) => setForm((f) => ({ ...f, password }))}
        secureTextEntry
        autoComplete="password"
        error={errors.password}
        onSubmitEditing={handleSubmit}
      />
      <FormMessage text={message} />
      <Button label={isBusy ? 'Entrando…' : 'Entrar'} onPress={handleSubmit} disabled={isBusy} />
      {GOOGLE_AVAILABLE ? <Button variant="ghost" label="Continuar con Google" disabled={isBusy} onPress={handleGoogle} /> : null}
      <Link href="/recuperar">
        <Text variant="small" tone="gray">
          ¿Olvidaste tu contraseña?
        </Text>
      </Link>
      <Link href={{ pathname: '/registro', params: next ? { next: safeNext(next) } : {} }}>
        <Text variant="small">¿Aún no tienes cuenta? Regístrate →</Text>
      </Link>
    </AuthShell>
  );
}
