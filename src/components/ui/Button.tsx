import { Pressable, StyleSheet } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { Text } from './Text';

type Props = { label: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'light'; disabled?: boolean };

/** Pill oscuro de la landing; «ghost» con borde; «light» blanco para fondos negros o foto. */
export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const primary = variant === 'primary';
  const light = variant === 'light';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : light ? styles.light : styles.ghost,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <Text tone={primary ? 'white' : 'black'} style={{ fontSize: 15, fontWeight: '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: ui.s(6),
    borderRadius: ui.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  primary: { backgroundColor: colors.black, borderColor: colors.black },
  ghost: { backgroundColor: 'transparent', borderColor: colors.black },
  light: { backgroundColor: colors.white, borderColor: colors.white },
});
