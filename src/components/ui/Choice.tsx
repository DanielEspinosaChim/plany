import { Pressable, View } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { Text } from './Text';

/** Tarjeta seleccionable: blanca con línea fina; negra al elegirla. */
export function Choice({
  on,
  onPress,
  title,
  sub,
  detail,
}: {
  on: boolean;
  onPress: () => void;
  title: string;
  sub?: string;
  detail?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{
        flexBasis: 240,
        flexGrow: 1,
        maxWidth: 380,
        padding: ui.s(5),
        gap: ui.s(1),
        borderRadius: ui.radius.card,
        borderWidth: 1,
        borderColor: on ? colors.black : colors.line,
        backgroundColor: on ? colors.black : colors.white,
      }}
    >
      <Text tone={on ? 'white' : 'black'} style={{ fontSize: ui.font.lg, fontWeight: '500' }}>
        {title}
      </Text>
      {sub ? (
        <Text variant="small" tone={on ? 'white' : 'gray'}>
          {sub}
        </Text>
      ) : null}
      {detail ? (
        <Text variant="small" tone={on ? 'white' : 'gray'} style={{ opacity: 0.85 }}>
          {detail}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** Pills de opción única. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value?: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ui.s(2) }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{
              height: 42,
              paddingHorizontal: ui.s(5),
              borderRadius: ui.radius.pill,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.black,
              backgroundColor: on ? colors.black : 'transparent',
            }}
          >
            <Text variant="small" tone={on ? 'white' : 'black'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
