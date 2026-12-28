import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors } from '../theme';
import { bevel } from './Bevel';

const W = 20;
const H = 36;
const T = 4;

// Segments: top, top-left, top-right, middle, bottom-left, bottom-right, bottom.
const SEGMENTS: ViewStyle[] = [
  { left: T, right: T, top: 0, height: T },
  { left: 0, top: T, width: T, height: H / 2 - T - 1 },
  { right: 0, top: T, width: T, height: H / 2 - T - 1 },
  { left: T, right: T, top: H / 2 - T / 2, height: T },
  { left: 0, bottom: T, width: T, height: H / 2 - T - 1 },
  { right: 0, bottom: T, width: T, height: H / 2 - T - 1 },
  { left: T, right: T, bottom: 0, height: T },
];

const LIT: Record<string, string> = {
  '0': '1110111', '1': '0010010', '2': '1011101', '3': '1011011', '4': '0111010',
  '5': '1101011', '6': '1101111', '7': '1010010', '8': '1111111', '9': '1111011',
  '-': '0001000',
};

/** Three-digit seven-segment display. */
export function Led({ value, label }: { value: number; label: string }) {
  const text =
    value < 0
      ? `-${String(Math.min(99, -value)).padStart(2, '0')}`
      : String(Math.min(999, value)).padStart(3, '0');
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.box, bevel(true, 2)]}>
      {[...text].map((char, i) => (
        <View key={i} style={styles.digit}>
          {SEGMENTS.map((segment, s) => (
            <View
              key={s}
              style={[
                styles.segment,
                segment,
                { backgroundColor: LIT[char][s] === '1' ? colors.led : colors.ledOff },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: 5, padding: 4, backgroundColor: '#000' },
  digit: { width: W, height: H },
  segment: { position: 'absolute', borderRadius: 1 },
});
