import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Bevel, BevelButton } from '../components/Bevel';
import { Board } from '../components/Board';
import { Flag, Mine } from '../components/Icons';
import { Led } from '../components/Led';
import { minesLeft, type Action, type Game } from '../game';
import { cellSize, type Screen } from '../limits';
import { colors } from '../theme';

type Props = {
  game: Game;
  seconds: number;
  newBest: boolean;
  screen: Screen;
  dispatch: Dispatch<Action>;
  onRestart: () => void;
  onMenu: () => void;
};

const quietly = (effect: Promise<void>) => effect.catch(() => {}); // no haptics here: fine

export function GameScreen({ game, seconds, newBest, screen, dispatch, onRestart, onMenu }: Props) {
  const [flagMode, setFlagMode] = useState(false);
  const [touching, setTouching] = useState(false);
  const { status } = game;
  const over = status === 'won' || status === 'lost';

  // Handlers read the latest state from a ref, so the memoised cells never
  // see them change.
  const latest = useRef({ game, flagMode });
  useEffect(() => {
    latest.current = { game, flagMode };
  });

  const act = useCallback(
    (index: number, held: boolean) => {
      const { game: now, flagMode: flagging } = latest.current;
      const isOpen = now.cells[index].mark === 'open';
      if (isOpen && held) return;
      const type = !isOpen && held !== flagging ? 'flag' : 'reveal';
      if (type === 'flag') quietly(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
      dispatch({ type, index });
    },
    [dispatch],
  );
  const onTap = useCallback((index: number) => act(index, false), [act]);
  const onHold = useCallback((index: number) => act(index, true), [act]);

  const previous = useRef(status);
  useEffect(() => {
    if (previous.current === status) return;
    previous.current = status;
    if (status === 'lost') quietly(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
    if (status === 'won') quietly(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }, [status]);

  const face = status === 'won' ? '😎' : status === 'lost' ? '😵' : touching ? '😮' : '🙂';

  return (
    <View style={styles.screen}>
      <Bevel style={styles.window}>
        <Bevel sunken style={styles.header}>
          <Led label="Mines left" value={minesLeft(game)} />
          <BevelButton label="New game on this grid" onPress={onRestart} style={styles.face}>
            <Text allowFontScaling={false} style={styles.emoji}>{face}</Text>
          </BevelButton>
          <Led label="Seconds" value={seconds} />
        </Bevel>
        <Bevel sunken style={styles.board}>
          <Board
            game={game}
            size={cellSize(screen, game)}
            onTap={onTap}
            onHold={onHold}
            onTouch={setTouching}
          />
        </Bevel>
      </Bevel>

      <Text style={styles.message} numberOfLines={2} maxFontSizeMultiplier={1.1} accessibilityLiveRegion="polite">
        {status === 'won'
          ? `Cleared in ${seconds} s${newBest ? '. New best time!' : '!'}`
          : status === 'lost'
            ? 'Boom! Tap the face to try again.'
            : flagMode
              ? 'Tap to flag, hold to dig'
              : 'Tap to dig, hold to flag'}
      </Text>

      <View style={styles.footer}>
        <BevelButton label="Change grid" onPress={onMenu} style={styles.wide}>
          <Text style={styles.buttonText} maxFontSizeMultiplier={1.2}>Change grid</Text>
        </BevelButton>
        <BevelButton label="Tap to dig" selected={!flagMode} disabled={over}
          onPress={() => setFlagMode(false)} style={styles.mode}>
          <Mine size={26} />
        </BevelButton>
        <BevelButton label="Tap to flag" selected={flagMode} disabled={over}
          onPress={() => setFlagMode(true)} style={styles.mode}>
          <Flag size={26} />
        </BevelButton>
      </View>
    </View>
  );
}

// FRAME and CHROME in limits.ts reserve the space these styles take up.
const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  window: { padding: 5, gap: 5 },
  header: {
    height: 62, minWidth: 236, paddingHorizontal: 5,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  face: { width: 48, height: 48 },
  emoji: { fontSize: 28, lineHeight: 36 },
  board: { alignSelf: 'center' },
  message: {
    minHeight: 24, paddingHorizontal: 16, fontSize: 16, fontWeight: '600', color: '#fff', textAlign: 'center',
  },
  footer: { flexDirection: 'row', gap: 8 },
  wide: { height: 52, paddingHorizontal: 18 },
  mode: { width: 60, height: 52 },
  buttonText: { fontSize: 16, fontWeight: '700', color: colors.text },
});
