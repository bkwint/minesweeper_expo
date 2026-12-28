import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../theme';

type Props = { sunken?: boolean; width?: number; style?: StyleProp<ViewStyle>; children?: ReactNode };

export function bevel(sunken: boolean, width: number): ViewStyle {
  const [topLeft, bottomRight] = sunken
    ? [colors.shadow, colors.light]
    : [colors.light, colors.shadow];
  return {
    borderWidth: width,
    borderTopColor: topLeft,
    borderLeftColor: topLeft,
    borderBottomColor: bottomRight,
    borderRightColor: bottomRight,
  };
}

/** A grey panel with a raised or sunken 3D edge. */
export function Bevel({ sunken = false, width = 3, style, children }: Props) {
  return <View style={[styles.face, bevel(sunken, width), style]}>{children}</View>;
}

type ButtonProps = Omit<Props, 'sunken'> & {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  onPressOut?: () => void;
};

export function BevelButton({
  label, selected, disabled, onPress, onLongPress, onPressOut, width = 3, style, children,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      style={({ pressed }) => [
        styles.face,
        styles.button,
        bevel(pressed || !!selected, width),
        selected && styles.selected,
        style,
      ]}
    >
      {disabled ? <View style={styles.disabled}>{children}</View> : children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { backgroundColor: colors.face },
  button: { alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: '#dcdcdc' },
  disabled: { opacity: 0.35 },
});
