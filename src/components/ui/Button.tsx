import { Pressable, StyleSheet } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { Text } from './Text';

type Props = { label: string; onPress: () => void; variant?: 'primary' | 'ghost'; disabled?: boolean };

/** Pill oscuro de la landing; «ghost» es el pill con borde. */
export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.ghost,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <Text variant="small" tone={primary ? 'white' : 'black'} style={{ fontWeight: '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: ui.s(5),
    borderRadius: ui.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  primary: { backgroundColor: colors.black, borderColor: colors.black },
  ghost: { backgroundColor: 'transparent', borderColor: colors.black },
});
