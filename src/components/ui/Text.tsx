import { Text as RNText, StyleSheet, type TextProps } from 'react-native';

import { colors, fonts, typeScale } from '@/theme/tokens';

type Variant = keyof typeof typeScale;
type Tone = 'ink' | 'graphite' | 'bone' | 'clay' | 'cenote' | 'gold';

type Props = TextProps & { variant?: Variant; tone?: Tone; italic?: boolean };

export function Text({ variant = 'body', tone = 'ink', italic, style, ...rest }: Props) {
  return (
    <RNText
      style={[styles[variant], italic && variant === 'serif' ? styles.italic : null, { color: colors[tone] }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  display: { ...typeScale.display, fontFamily: fonts.display, textTransform: 'uppercase' },
  title: { ...typeScale.title, fontFamily: fonts.title },
  serif: { ...typeScale.serif, fontFamily: fonts.serif },
  italic: { fontFamily: fonts.serifItalic },
  body: { ...typeScale.body, fontFamily: fonts.body },
  caption: { ...typeScale.caption, fontFamily: fonts.bodyMedium, textTransform: 'uppercase' },
});
