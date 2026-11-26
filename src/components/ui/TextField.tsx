import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, space } from '@/theme/tokens';

import { Text } from './Text';

type Props = TextInputProps & { label: string; error?: string };

export function TextField({ label, error, style, ...rest }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" tone="graphite">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.graphite}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...rest}
      />
      {error ? (
        <Text variant="body" style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(2) },
  input: {
    borderBottomWidth: 1,
    borderColor: colors.ink,
    paddingVertical: space(3),
    fontSize: 18,
    color: colors.ink,
  },
  inputError: { borderColor: '#8A1C1C' },
  error: { color: '#8A1C1C', fontSize: 14 },
});
