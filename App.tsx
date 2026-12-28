import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import type { Config } from './src/game';
import { clampConfig, gridLimits, presets } from './src/limits';
import { GameScreen } from './src/screens/GameScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { loadConfig, saveConfig } from './src/storage';
import { colors } from './src/theme';
import { useGame } from './src/useGame';

function Main() {
  const frame = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const screen = {
    width: frame.width - insets.left - insets.right,
    height: frame.height - insets.top - insets.bottom,
  };
  const limits = gridLimits(screen);

  const [playing, setPlaying] = useState(false);
  const [chosen, setChosen] = useState<Config | null>(null);
  const config = clampConfig(chosen ?? presets(limits)[0], limits);
  const { game, dispatch, newGame, seconds, best, newBest } = useGame(playing);

  useEffect(() => {
    loadConfig().then((saved) => saved && setChosen((current) => current ?? saved));
  }, []);

  // Android's back button goes from the board to the setup screen.
  useEffect(() => {
    if (!playing) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPlaying(false);
      return true;
    });
    return () => sub.remove();
  }, [playing]);

  const start = () => {
    saveConfig(config);
    newGame(config);
    setPlaying(true);
  };

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="light" />
      {playing ? (
        <GameScreen
          game={game}
          seconds={seconds}
          newBest={newBest}
          screen={screen}
          dispatch={dispatch}
          onRestart={() => newGame({ cols: game.cols, rows: game.rows, mines: game.mines })}
          onMenu={() => setPlaying(false)}
        />
      ) : (
        <SetupScreen
          config={config}
          limits={limits}
          best={best}
          onChange={setChosen}
          onStart={start}
          onResume={game.status === 'playing' ? () => setPlaying(true) : undefined}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Main />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.desktop },
});
