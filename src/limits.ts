import type { Config } from './game';

/**
 * Grid limits. The largest grid is worked out from the screen, so that the
 * whole board is always visible with cells big enough to tap.
 */
export const MIN_CELL = 30; // smallest cell, in dp
export const MAX_CELL = 48;
export const MIN_SIZE = 6;
const MAX_COLS = 16; // upper bounds for tablets
const MAX_ROWS = 24;

/** Space on the game screen that is not board. See GameScreen's styles. */
export const FRAME = 34;
export const CHROME = 230;

export type Screen = { width: number; height: number };
export type Limits = { cols: number; rows: number };
export type Preset = Config & { name: string };

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** `height` must exclude the safe-area insets. */
export function gridLimits({ width, height }: Screen): Limits {
  return {
    cols: clamp(Math.floor((width - FRAME) / MIN_CELL), MIN_SIZE, MAX_COLS),
    rows: clamp(Math.floor((height - CHROME) / MIN_CELL), MIN_SIZE, MAX_ROWS),
  };
}

export function cellSize({ width, height }: Screen, { cols, rows }: Limits): number {
  const fit = Math.min((width - FRAME) / cols, (height - CHROME) / rows);
  return Math.floor(clamp(fit, 16, MAX_CELL));
}

/** Between 10% and 30% of the cells: neither trivial nor hopeless. */
export function mineLimits(cols: number, rows: number) {
  const cells = cols * rows;
  return { min: Math.floor(cells * 0.1), max: Math.floor(cells * 0.3) };
}

export function clampConfig(config: Config, limits: Limits): Config {
  const cols = clamp(config.cols, MIN_SIZE, limits.cols);
  const rows = clamp(config.rows, MIN_SIZE, limits.rows);
  const { min, max } = mineLimits(cols, rows);
  return { cols, rows, mines: clamp(config.mines, min, max) };
}

export function presets(limits: Limits): Preset[] {
  const small = { cols: Math.min(9, limits.cols), rows: Math.min(9, limits.rows) };
  const medium = {
    cols: Math.round((small.cols + limits.cols) / 2),
    rows: Math.round((small.rows + limits.rows) / 2),
  };
  const make = (name: string, size: Limits, density: number): Preset => ({
    name,
    ...size,
    mines: Math.round(size.cols * size.rows * density),
  });
  return [
    make('Beginner', small, 0.123), // 9 × 9 with 10 mines, as in the classic
    make('Intermediate', medium, 0.156),
    make('Expert', limits, 0.206),
  ];
}
