import { StyleSheet, View } from 'react-native';

/** Drawn with plain views, so they look the same on every phone. */
export function Mine({ size }: { size: number }) {
  const bar = { width: size, height: size * 0.12, top: size * 0.44 };
  return (
    <View style={{ width: size, height: size }}>
      {[0, 45, 90, 135].map((deg) => (
        <View key={deg} style={[styles.ink, bar, { transform: [{ rotate: `${deg}deg` }] }]} />
      ))}
      <View
        style={[
          styles.ink,
          { left: size * 0.17, top: size * 0.17, width: size * 0.66, height: size * 0.66, borderRadius: size },
        ]}
      />
      <View
        style={[
          styles.shine,
          { left: size * 0.32, top: size * 0.32, width: size * 0.16, height: size * 0.16 },
        ]}
      />
    </View>
  );
}

export function Flag({ size }: { size: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.ink, { left: size * 0.54, top: size * 0.05, width: size * 0.1, height: size * 0.8 }]} />
      <View style={[styles.ink, { left: size * 0.2, top: size * 0.82, width: size * 0.66, height: size * 0.14 }]} />
      <View
        style={[
          styles.pennant,
          {
            left: size * 0.1,
            top: size * 0.05,
            borderTopWidth: size * 0.24,
            borderBottomWidth: size * 0.24,
            borderRightWidth: size * 0.46,
          },
        ]}
      />
    </View>
  );
}

export function Cross({ size }: { size: number }) {
  return (
    <View style={{ position: 'absolute', width: size, height: size }}>
      {[45, -45].map((deg) => (
        <View
          key={deg}
          style={[
            styles.cross,
            { width: size, height: size * 0.12, top: size * 0.44, transform: [{ rotate: `${deg}deg` }] },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ink: { position: 'absolute', backgroundColor: '#111' },
  shine: { position: 'absolute', backgroundColor: '#fff', borderRadius: 99 },
  cross: { position: 'absolute', backgroundColor: '#e00000' },
  pennant: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: '#e00000',
  },
});
