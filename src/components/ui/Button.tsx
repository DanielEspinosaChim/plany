import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, space } from '@/theme/tokens';

import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'accent';
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.85, transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text variant="caption" tone={variant === 'ghost' ? 'ink' : 'bone'} style={{ letterSpacing: 2 }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: space(4),
    paddingHorizontal: space(8),
    borderRadius: radius.pill,
    alignItems: 'center',
    borderWidth: 1,
  },
  primary: { backgroundColor: colors.ink, borderColor: colors.ink },
  accent: { backgroundColor: colors.clay, borderColor: colors.clay },
  ghost: { backgroundColor: 'transparent', borderColor: colors.ink },
});
