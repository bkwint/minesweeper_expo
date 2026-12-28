import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { Bevel, BevelButton } from './Bevel';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

/** − value + control. Holding a button keeps stepping. */
export function Stepper({ label, value, min, max, onChange }: Props) {
  const latest = useRef({ value, min, max, onChange });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    latest.current = { value, min, max, onChange };
  });

  const step = (by: number) => {
    const now = latest.current;
    const next = now.value + by;
    if (next < now.min || next > now.max) return stop();
    now.onChange(next);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  const repeat = (by: number) => {
    stop();
    timer.current = setInterval(() => step(by), 90);
  };
  useEffect(() => stop, []);

  const button = (by: number, symbol: string, name: string, disabled: boolean) => (
    <BevelButton
      label={`${name} ${label.toLowerCase()}`}
      disabled={disabled}
      onPress={() => step(by)}
      onLongPress={() => repeat(by)}
      onPressOut={stop}
      style={styles.button}
    >
      <Text allowFontScaling={false} style={styles.symbol}>{symbol}</Text>
    </BevelButton>
  );

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.label} maxFontSizeMultiplier={1.3}>{label}</Text>
        <Text style={styles.range} maxFontSizeMultiplier={1.3}>{min} to {max}</Text>
      </View>
      {button(-1, '−', 'Decrease', value <= min)}
      <Bevel sunken width={2} style={styles.value}>
        <Text style={styles.number} maxFontSizeMultiplier={1.2}>{value}</Text>
      </Bevel>
      {button(1, '+', 'Increase', value >= max)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  range: { fontSize: 13, color: colors.muted },
  button: { width: 48, height: 48 },
  symbol: { fontSize: 24, lineHeight: 28, fontWeight: '700', color: colors.text },
  value: { width: 56, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  number: { fontSize: 20, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
});
