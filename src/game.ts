/** Pure game rules: no React, so they can be unit-tested on their own. */

export type Config = { cols: number; rows: number; mines: number };
export type Status = 'ready' | 'playing' | 'won' | 'lost';
export type Mark = 'hidden' | 'flag' | 'open';
export type Cell = { mine: boolean; adjacent: number; mark: Mark };

export type Game = Config & {
  id: number;
  status: Status;
  cells: Cell[];
  /** Index of the mine that ended the game. */
  hit: number | null;
};

export type Action =
  | { type: 'new'; config: Config }
  | { type: 'reveal'; index: number }
  | { type: 'flag'; index: number };

type Size = Pick<Config, 'cols' | 'rows'>;

export function createGame(config: Config, id = 0): Game {
  return {
    ...config,
    id,
    status: 'ready',
    hit: null,
    cells: Array.from({ length: config.cols * config.rows }, () => ({
      mine: false,
      adjacent: 0,
      mark: 'hidden',
    })),
  };
}

export function neighbours({ cols, rows }: Size, index: number): number[] {
  const x = index % cols;
  const y = Math.floor(index / cols);
  const result: number[] = [];
  for (let ny = Math.max(0, y - 1); ny <= Math.min(rows - 1, y + 1); ny++) {
    for (let nx = Math.max(0, x - 1); nx <= Math.min(cols - 1, x + 1); nx++) {
      if (nx !== x || ny !== y) result.push(ny * cols + nx);
    }
  }
  return result;
}

/**
 * Places the mines at random, after the first tap, keeping the tapped cell and
 * its neighbours clear so that the first tap always opens an area.
 */
export function layMines(game: Game, first: number, random: () => number = Math.random): Game {
  const safe = new Set([first, ...neighbours(game, first)]);
  const spots = game.cells.map((_, i) => i).filter((i) => !safe.has(i));
  const count = Math.min(game.mines, spots.length);

  // Partial Fisher-Yates shuffle: every layout is equally likely.
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (spots.length - i));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const mines = new Set(spots.slice(0, count));

  return {
    ...game,
    mines: count,
    status: 'playing',
    cells: game.cells.map((cell, i) => ({
      ...cell,
      mine: mines.has(i),
      adjacent: neighbours(game, i).filter((n) => mines.has(n)).length,
    })),
  };
}

/** Opens cells, spreading outwards from every cell with no adjacent mines. */
function open(game: Game, targets: number[]): Game {
  const cells = game.cells.slice();
  const stack = targets.slice();

  while (stack.length > 0) {
    const i = stack.pop()!;
    if (cells[i].mark !== 'hidden') continue;
    cells[i] = { ...cells[i], mark: 'open' };
    if (!cells[i].mine && cells[i].adjacent === 0) stack.push(...neighbours(game, i));
  }

  const hit = targets.find((i) => cells[i].mine && cells[i].mark === 'open');
  if (hit !== undefined) return { ...game, cells, status: 'lost', hit };

  if (cells.every((c) => c.mine || c.mark === 'open')) {
    return {
      ...game,
      status: 'won',
      cells: cells.map((c) => (c.mine ? { ...c, mark: 'flag' } : c)),
    };
  }
  return { ...game, cells };
}

function reveal(game: Game, index: number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;
  const cell = game.cells[index];
  if (cell.mark === 'flag') return game;

  if (cell.mark === 'open') {
    // Chording: tapping a number whose flags are all placed opens the rest.
    if (cell.adjacent === 0) return game;
    const around = neighbours(game, index);
    const flags = around.filter((i) => game.cells[i].mark === 'flag').length;
    const hidden = around.filter((i) => game.cells[i].mark === 'hidden');
    return flags === cell.adjacent && hidden.length > 0 ? open(game, hidden) : game;
  }

  return open(game.status === 'ready' ? layMines(game, index) : game, [index]);
}

function flag(game: Game, index: number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;
  const cell = game.cells[index];
  if (cell.mark === 'open') return game;
  const cells = game.cells.slice();
  cells[index] = { ...cell, mark: cell.mark === 'flag' ? 'hidden' : 'flag' };
  return { ...game, cells };
}

export function reducer(game: Game, action: Action): Game {
  switch (action.type) {
    case 'new':
      return createGame(action.config, game.id + 1);
    case 'reveal':
      return reveal(game, action.index);
    case 'flag':
      return flag(game, action.index);
  }
}

export function minesLeft(game: Game): number {
  return game.mines - game.cells.filter((c) => c.mark === 'flag').length;
}
