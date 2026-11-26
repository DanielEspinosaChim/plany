import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { AuthShell, FormMessage } from '@/features/auth/components/AuthShell';
import { GOOGLE_AVAILABLE, loginWithGoogle } from '@/features/auth/google';
import { safeNext } from '@/features/auth/guard';
import { registerSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { register } from '@/features/auth/service';

export default function RegisterScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [form, setForm] = useState({ displayName: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  async function submit() {
    setMessage(undefined);
    const v = validate(registerSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    setBusy(true);
    try {
      await register(v.data);
      router.replace(safeNext(next) as never);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell kicker="Tu celebración empieza aquí" title="Crea tu cuenta">
      <TextField label="Nombre" value={form.displayName} onChangeText={set('displayName')} autoComplete="name" error={errors.displayName} />
      <TextField label="Correo" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={errors.email} />
      <TextField label="Teléfono (10 dígitos)" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" maxLength={10} autoComplete="tel" error={errors.phone} />
      <TextField label="Contraseña (mín. 8)" value={form.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" error={errors.password} />
      <Text variant="body" tone="graphite" style={{ fontSize: 13 }}>
        Al registrarte aceptas nuestro aviso de privacidad. {/* REVISAR: texto legal LFPDPPP */}
      </Text>
      <FormMessage text={message} />
      <Button label={busy ? 'Creando…' : 'Crear cuenta'} onPress={submit} disabled={busy} />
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
      <Link href="/login">
        <Text>¿Ya tienes cuenta? Inicia sesión</Text>
      </Link>
    </AuthShell>
  );
}
