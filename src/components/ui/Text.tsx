import { Text as RNText, StyleSheet, type TextProps } from 'react-native';

import { colors, fonts, typeScale } from '@/theme/tokens';

type Variant = keyof typeof typeScale;

type Props = TextProps & { variant?: Variant; tone?: 'ink' | 'graphite' | 'bone' };

export function Text({ variant = 'body', tone = 'ink', style, ...rest }: Props) {
  return <RNText style={[styles[variant], { color: colors[tone] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: { ...typeScale.display, fontFamily: fonts.display },
  title: { ...typeScale.title, fontFamily: fonts.display },
  body: { ...typeScale.body, fontFamily: fonts.body },
  caption: { ...typeScale.caption, fontFamily: fonts.body, textTransform: 'uppercase' },
});
