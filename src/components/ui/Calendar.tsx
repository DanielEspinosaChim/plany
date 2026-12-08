import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { colors, ui } from '@/theme/tokens';

import { addMonths, monthGrid, monthLabel, WEEKDAYS, type YearMonth } from './calendarGrid';
import { Text } from './Text';

type Props = {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  /** Devuelve un motivo si el día no se puede elegir (se reutilizan las validaciones de booking/logic). */
  disabledReason: (iso: string) => string | null;
  error?: string | null;
};

function initialMonth(value: string): YearMonth {
  const [y, m] = value.split('-').map(Number);
  if (y && m) return { year: y, month: m - 1 };
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

/** Calendario mensual con el estilo de la app: día elegido en negro, días no disponibles atenuados. */
export function Calendar({ label, value, onChange, disabledReason, error }: Props) {
  const [view, setView] = useState<YearMonth>(() => initialMonth(value));
  const cells = monthGrid(view.year, view.month);

  return (
    <View style={{ gap: ui.s(3), maxWidth: 420 }}>
      <Text variant="label" tone="gray">
        {label}
      </Text>
      <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: ui.radius.card, padding: ui.s(4), gap: ui.s(3) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <NavButton label="Mes anterior" glyph="←" onPress={() => setView((v) => addMonths(v, -1))} />
          <Text style={{ fontSize: ui.font.lg, fontWeight: '500' }}>{monthLabel(view)}</Text>
          <NavButton label="Mes siguiente" glyph="→" onPress={() => setView((v) => addMonths(v, 1))} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAYS.map((d, i) => (
            <Text key={`${d}${i}`} variant="label" tone="gray" style={{ width: `${100 / 7}%`, textAlign: 'center' }}>
              {d}
            </Text>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((iso, i) => {
            if (!iso) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
            const off = disabledReason(iso) !== null;
            const on = iso === value;
            return (
              <View key={iso} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 2 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={iso}
                  accessibilityState={{ selected: on, disabled: off }}
                  disabled={off}
                  onPress={() => onChange(iso)}
                  style={{ flex: 1, borderRadius: ui.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.black : 'transparent' }}
                >
                  <Text tone={on ? 'white' : off ? 'gray' : 'black'} style={{ opacity: off ? 0.35 : 1, fontWeight: on ? '600' : '400' }}>
                    {Number(iso.slice(8))}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
      {error ? (
        <Text variant="small" tone="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function NavButton({ label, glyph, onPress }: { label: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ width: 40, height: 40, borderRadius: ui.radius.pill, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text>{glyph}</Text>
    </Pressable>
  );
}
