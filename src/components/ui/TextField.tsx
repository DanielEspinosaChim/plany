import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { fontFamily, Text } from './Text';

type Props = TextInputProps & { label: string; error?: string };

export function TextField({ label, error, style, ...rest }: Props) {
  return (
    <View style={{ gap: ui.s(2) }}>
      <Text variant="label" tone="gray">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.gray}
        style={[styles.input, error ? { borderColor: ui.danger } : null, style]}
        {...rest}
      />
      {error ? (
        <Text variant="small" tone="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    fontFamily,
    borderBottomWidth: 1,
    borderColor: colors.black,
    paddingVertical: ui.s(3),
    fontSize: ui.font.lg,
    color: colors.black,
  },
});
