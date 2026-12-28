import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Cell, Game } from '../game';
import { colors, numberColors } from '../theme';
import { bevel } from './Bevel';
import { Cross, Flag, Mine } from './Icons';

type Handlers = {
  onTap: (index: number) => void;
  onHold: (index: number) => void;
  onTouch: (down: boolean) => void;
};

type Look = 'hidden' | 'flag' | 'wrong' | 'mine' | 'hit' | number;

function lookOf(cell: Cell, index: number, game: Game): Look {
  if (index === game.hit) return 'hit';
  if (game.status === 'lost') {
    if (cell.mark === 'flag' && !cell.mine) return 'wrong';
    if (cell.mark !== 'flag' && cell.mine) return 'mine';
  }
  return cell.mark === 'open' ? cell.adjacent : cell.mark;
}

function describe(look: Look): string {
  if (look === 0) return 'empty';
  if (typeof look === 'number') return `${look} adjacent ${look === 1 ? 'mine' : 'mines'}`;
  return { hidden: 'covered', flag: 'flagged', wrong: 'wrong flag', mine: 'mine', hit: 'exploded mine' }[look];
}

type CellProps = Handlers & {
  index: number;
  row: number;
  col: number;
  size: number;
  look: Look;
  over: boolean;
};

/** Memoised on primitive props: a tap re-renders only the cells it changes. */
const CellView = memo(function CellView({
  index, row, col, size, look, over, onTap, onHold, onTouch,
}: CellProps) {
  const covered = look === 'hidden' || look === 'flag';
  const icon = Math.round(size * 0.6);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Row ${row + 1}, column ${col + 1}, ${describe(look)}`}
      accessibilityActions={[{ name: 'longpress', label: 'Hold' }]}
      onAccessibilityAction={() => onHold(index)}
      disabled={over || look === 0}
      delayLongPress={250}
      onPress={() => onTap(index)}
      onLongPress={() => onHold(index)}
      onPressIn={() => onTouch(true)}
      onPressOut={() => onTouch(false)}
      style={({ pressed }) => [
        styles.cell,
        { width: size, height: size },
        covered && !(pressed && look === 'hidden')
          ? bevel(false, Math.max(2, Math.round(size / 11)))
          : styles.open,
        look === 'hit' && styles.hit,
      ]}
    >
      {typeof look === 'number' && look > 0 && (
        <Text
          allowFontScaling={false}
          style={[
            styles.number,
            { color: numberColors[look], fontSize: size * 0.66, lineHeight: size * 0.86 },
          ]}
        >
          {look}
        </Text>
      )}
      {look === 'flag' && <Flag size={icon} />}
      {(look === 'mine' || look === 'hit' || look === 'wrong') && <Mine size={icon} />}
      {look === 'wrong' && <Cross size={size * 0.85} />}
    </Pressable>
  );
});

export const Board = memo(function Board({ game, size, ...handlers }: Handlers & { game: Game; size: number }) {
  const over = game.status === 'won' || game.status === 'lost';
  return (
    <View>
      {Array.from({ length: game.rows }, (_, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: game.cols }, (_, col) => {
            const index = row * game.cols + col;
            return (
              <CellView
                key={col}
                index={index}
                row={row}
                col={col}
                size={size}
                look={lookOf(game.cells[index], index, game)}
                over={over}
                {...handlers}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.face },
  open: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: '#8c8c8c' },
  hit: { backgroundColor: colors.hit },
  number: { fontWeight: '900', textAlign: 'center', includeFontPadding: false },
});
