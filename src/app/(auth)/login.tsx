import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, FormMessage } from '@/features/auth/components/AuthShell';
import { GOOGLE_AVAILABLE, loginWithGoogle } from '@/features/auth/google';
import { safeNext } from '@/features/auth/guard';
import { loginSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { login } from '@/features/auth/service';

export default function LoginScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    setMessage(undefined);
    const v = validate(loginSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    setBusy(true);
    try {
      await login(v.data);
      router.replace(safeNext(next) as never);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell kicker="Bienvenida de vuelta" title="Inicia sesión">
      <TextField
        label="Correo"
        value={form.email}
        onChangeText={(email) => setForm({ ...form, email })}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        error={errors.email}
      />
      <TextField
        label="Contraseña"
        value={form.password}
        onChangeText={(password) => setForm({ ...form, password })}
        secureTextEntry
        autoComplete="password"
        error={errors.password}
      />
      <FormMessage text={message} />
      <Button label={busy ? 'Entrando…' : 'Entrar'} onPress={submit} disabled={busy} />
      {GOOGLE_AVAILABLE ? (
        <Button
          variant="ghost"
          label="Continuar con Google"
          disabled={busy}
          onPress={async () => {
            setMessage(undefined);
            setBusy(true);
            try {
              await loginWithGoogle();
              router.replace(safeNext(next) as never);
            } catch (e) {
              setMessage((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : null}
      <Link href="/recuperar">
        <Text tone="graphite">¿Olvidaste tu contraseña?</Text>
      </Link>
      <Link href={{ pathname: '/registro', params: next ? { next } : {} }}>
        <Text>¿Aún no tienes cuenta? Regístrate</Text>
      </Link>
    </AuthShell>
  );
}
