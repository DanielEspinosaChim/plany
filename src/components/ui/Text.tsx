import { Platform, Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts, ui } from '@/theme/tokens';

type Variant = 'body' | 'small' | 'label' | 'title' | 'display';
type Tone = 'black' | 'gray' | 'white' | 'danger' | 'ok';

const SIZE: Record<Variant, TextStyle> = {
  body: { fontSize: ui.font.md, lineHeight: 24 },
  small: { fontSize: ui.font.sm, lineHeight: 20 },
  label: { fontSize: ui.font.xs, lineHeight: 16, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.6 },
  title: { fontSize: ui.font.xl, lineHeight: 36, fontWeight: '500', letterSpacing: -1 },
  display: { fontSize: ui.font.xxl, lineHeight: 58, fontWeight: '500', letterSpacing: -2.5 },
};

const TONE: Record<Tone, string> = { black: colors.black, gray: colors.gray, white: colors.white, danger: ui.danger, ok: ui.ok };

/** Familia de la landing en web; en nativo, la del sistema. */
export const fontFamily = Platform.OS === 'web' ? fonts.sans : undefined;

export function Text({ variant = 'body', tone = 'black', style, ...rest }: TextProps & { variant?: Variant; tone?: Tone }) {
  return <RNText style={[{ fontFamily, color: TONE[tone] }, SIZE[variant], style]} {...rest} />;
}
