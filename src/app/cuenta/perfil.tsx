import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, Page, Row } from '@/components/ui/Page';
import { FormMessage, Loading } from '@/components/ui/States';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { profileSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { logout, updateMyProfile } from '@/features/auth/service';
import { goHome } from '@/lib/goHome';

export default function ProfileScreen() {
  const { profile } = useAuth();
  if (!profile) return <Page hero="cuenta" title="Mi cuenta"><Loading /></Page>;
  return <ProfileForm />;
}

function ProfileForm() {
  const { user, profile } = useAuth();
  const [edits, setEdits] = useState<{ displayName?: string; phone?: string }>({});
  const form = { displayName: edits.displayName ?? profile?.displayName ?? '', phone: edits.phone ?? profile?.phone ?? '' };
  const [errors, setErrors] = useState<FieldErrors>({});
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' }>();

  async function handleSave() {
    const v = validate(profileSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    try {
      await updateMyProfile(user!.uid, v.data);
      setMsg({ text: 'Perfil actualizado', tone: 'ok' });
    } catch {
      setMsg({ text: 'No pudimos guardar. Intenta de nuevo', tone: 'error' });
    }
  }

  async function handleLogout() {
    try {
      await logout();
      goHome();
    } catch {
      setMsg({ text: 'No pudimos cerrar la sesión', tone: 'error' });
    }
  }

  return (
    <Page hero="cuenta" kicker={`Mi cuenta · ${profile?.email ?? user?.email ?? ''}`} title="Perfil" maxWidth={720}>
      <Card>
        <TextField label="Nombre" value={form.displayName} onChangeText={(displayName) => setEdits((e) => ({ ...e, displayName }))} error={errors.displayName} />
        <TextField
          label="Teléfono"
          value={form.phone}
          onChangeText={(phone) => setEdits((e) => ({ ...e, phone }))}
          keyboardType="phone-pad"
          maxLength={10}
          error={errors.phone}
        />
        <FormMessage text={msg?.text} tone={msg?.tone} />
        <Row>
          <Button label="Guardar" onPress={handleSave} />
          <Button variant="ghost" label="Cerrar sesión" onPress={handleLogout} />
        </Row>
      </Card>
    </Page>
  );
}
