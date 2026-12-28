import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Bevel, BevelButton } from '../components/Bevel';
import { Stepper } from '../components/Stepper';
import type { Config } from '../game';
import { clampConfig, MIN_SIZE, mineLimits, presets, type Limits } from '../limits';
import { boardKey, type BestTimes } from '../storage';
import { colors } from '../theme';

type Props = {
  config: Config;
  limits: Limits;
  best: BestTimes;
  onChange: (config: Config) => void;
  onStart: () => void;
  onResume?: () => void;
};

export function SetupScreen({ config, limits, best, onChange, onStart, onResume }: Props) {
  // Resizing keeps the share of mines, so the difficulty stays about the same.
  const resize = (cols: number, rows: number) => {
    const density = config.mines / (config.cols * config.rows);
    onChange(clampConfig({ cols, rows, mines: Math.round(cols * rows * density) }, limits));
  };
  const mines = mineLimits(config.cols, config.rows);
  const bestTime = best[boardKey(config)];

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Bevel style={styles.window}>
        <View style={styles.titleBar}>
          <Text style={styles.title} maxFontSizeMultiplier={1.2}>Minesweeper</Text>
        </View>
        <View style={styles.body}>
          <View style={styles.presets}>
            {presets(limits).map((preset) => (
              <BevelButton
                key={preset.name}
                label={`${preset.name}, ${preset.cols} by ${preset.rows}, ${preset.mines} mines`}
                selected={boardKey(preset) === boardKey(config)}
                onPress={() => onChange({ cols: preset.cols, rows: preset.rows, mines: preset.mines })}
                style={styles.preset}
              >
                <Text style={styles.presetName} maxFontSizeMultiplier={1.3}>{preset.name}</Text>
                <Text style={styles.presetInfo} maxFontSizeMultiplier={1.3}>
                  {preset.cols} × {preset.rows}, {preset.mines} mines
                </Text>
              </BevelButton>
            ))}
          </View>

          <Stepper label="Columns" value={config.cols} min={MIN_SIZE} max={limits.cols}
            onChange={(cols) => resize(cols, config.rows)} />
          <Stepper label="Rows" value={config.rows} min={MIN_SIZE} max={limits.rows}
            onChange={(rows) => resize(config.cols, rows)} />
          <Stepper label="Mines" value={config.mines} min={mines.min} max={mines.max}
            onChange={(count) => onChange({ ...config, mines: count })} />

          <Text style={styles.best} maxFontSizeMultiplier={1.3}>
            {bestTime === undefined ? 'No best time on this board yet' : `Best time on this board: ${bestTime} s`}
          </Text>

          <BevelButton label="Start new game" onPress={onStart} style={styles.action}>
            <Text style={styles.actionText} maxFontSizeMultiplier={1.3}>Start new game</Text>
          </BevelButton>
          {onResume && (
            <BevelButton label="Resume game" onPress={onResume} style={styles.action}>
              <Text style={styles.actionText} maxFontSizeMultiplier={1.3}>Resume game</Text>
            </BevelButton>
          )}
        </View>
      </Bevel>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 12 },
  window: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  titleBar: { margin: 3, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.title },
  title: { fontSize: 17, fontWeight: '700', color: '#fff' },
  body: { padding: 12, gap: 14 },
  presets: { gap: 6 },
  preset: {
    flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap',
    alignContent: 'center', minHeight: 48, paddingHorizontal: 12, paddingVertical: 6,
  },
  presetName: { fontSize: 16, fontWeight: '700', color: colors.text },
  presetInfo: { fontSize: 15, color: colors.text, fontVariant: ['tabular-nums'] },
  best: { fontSize: 14, color: colors.text },
  action: { minHeight: 52 },
  actionText: { fontSize: 17, fontWeight: '700', color: colors.text },
});
