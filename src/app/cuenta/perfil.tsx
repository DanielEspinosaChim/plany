import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { FormMessage } from '@/features/auth/components/AuthShell';
import { profileSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { logout, updateMyProfile } from '@/features/auth/service';
import { space } from '@/theme/tokens';

export default function ProfileScreen() {
  const { profile } = useAuth();
  if (!profile) return null;
  return <ProfileForm />;
}

function ProfileForm() {
  const { user, profile } = useAuth();
  const [edits, setForm] = useState<{ displayName?: string; phone?: string }>({});
  const form = {
    displayName: edits.displayName ?? profile?.displayName ?? '',
    phone: edits.phone ?? profile?.phone ?? '',
  };
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' }>();

  async function save() {
    const v = validate(profileSchema, form);
    if (!v.ok) return setErrors(v.errors);
    setErrors({});
    try {
      await updateMyProfile(user!.uid, v.data);
      setMessage({ text: 'Perfil actualizado', tone: 'ok' });
    } catch {
      setMessage({ text: 'No pudimos guardar. Intenta de nuevo', tone: 'error' });
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: space(8), gap: space(6), maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <View style={{ gap: space(2) }}>
          <Text variant="caption" tone="graphite">
            Mi cuenta · {profile?.email ?? user?.email}
          </Text>
          <Text variant="title">Perfil</Text>
        </View>
        <TextField label="Nombre" value={form.displayName} onChangeText={(displayName) => setForm({ ...form, displayName })} error={errors.displayName} />
        <TextField label="Teléfono" value={form.phone} onChangeText={(phone) => setForm({ ...form, phone })} keyboardType="phone-pad" maxLength={10} error={errors.phone} />
        <FormMessage text={message?.text} tone={message?.tone} />
        <Button label="Guardar" onPress={save} />
        <Button
          variant="ghost"
          label="Cerrar sesión"
          onPress={async () => {
            await logout();
            router.replace('/');
          }}
        />
      </ScrollView>
    </Screen>
  );
}
