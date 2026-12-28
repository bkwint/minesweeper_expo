/**
 * Makes boards that can be finished by logic alone.
 *
 * A random board is played by a solver that never guesses. Where the solver
 * gets stuck, one mine is moved and the board is tried again, until the solver
 * can open every safe cell.
 */

/** neighbours[i] lists the cells around cell i. */
export type Neighbours = number[][];

const UNKNOWN = 0;
const OPEN = 1;
const MINE = 2;

/** With this few covered cells left, every arrangement is checked. */
const ENDGAME = 12;
const MAX_TRIES = 3000;

type Result = { solved: boolean; known: Uint8Array; opened: number };

/** Plays the board from `first`, using only what a player can see. */
export function solve(mines: Uint8Array, neighbours: Neighbours, first: number): Result {
  const size = mines.length;
  const known = new Uint8Array(size);
  const number = new Uint8Array(size); // read only for opened cells
  const queue: number[] = []; // opened numbers that need another look
  const queued = new Uint8Array(size);
  let total = 0;
  for (let i = 0; i < size; i++) total += mines[i];
  let opened = 0;
  let found = 0;

  const enqueue = (i: number) => {
    if (known[i] === OPEN && !queued[i]) {
      queued[i] = 1;
      queue.push(i);
    }
  };
  const settled = (i: number) => {
    enqueue(i);
    for (const n of neighbours[i]) enqueue(n);
  };
  const markMine = (i: number) => {
    if (known[i] !== UNKNOWN) return;
    known[i] = MINE;
    found++;
    settled(i);
  };
  const openCell = (start: number) => {
    const stack = [start];
    while (stack.length > 0) {
      const i = stack.pop()!;
      if (known[i] !== UNKNOWN) continue;
      known[i] = OPEN;
      opened++;
      let count = 0;
      for (const n of neighbours[i]) count += mines[n];
      number[i] = count;
      if (count === 0) stack.push(...neighbours[i]);
      settled(i);
    }
  };
  const covered = (i: number) => neighbours[i].filter((n) => known[n] === UNKNOWN);
  const minesAround = (i: number) => {
    let left = number[i];
    for (const n of neighbours[i]) if (known[n] === MINE) left--;
    return left;
  };

  /** Looks at one number, alone and together with the numbers near it. */
  const examine = (i: number): boolean => {
    const cells = covered(i);
    if (cells.length === 0) return false;
    const left = minesAround(i);
    if (left === 0) {
      cells.forEach(openCell);
      return true;
    }
    if (left === cells.length) {
      cells.forEach(markMine);
      return true;
    }
    const seen = new Set<number>([i]);
    for (const cell of cells) {
      for (const other of neighbours[cell]) {
        if (known[other] !== OPEN || seen.has(other)) continue;
        seen.add(other);
        const theirs = covered(other);
        const difference = left - minesAround(other);
        const onlyMine = cells.filter((c) => !theirs.includes(c));
        const onlyTheirs = theirs.filter((c) => !cells.includes(c));
        if (onlyMine.length + onlyTheirs.length === 0) continue;
        // One side must hold all of the difference: its own cells are mines
        // and the other side's own cells are safe.
        if (difference === onlyMine.length) {
          onlyMine.forEach(markMine);
          onlyTheirs.forEach(openCell);
          return true;
        }
        if (-difference === onlyTheirs.length) {
          onlyTheirs.forEach(markMine);
          onlyMine.forEach(openCell);
          return true;
        }
      }
    }
    return false;
  };

  /** Uses the mine counter, once few cells are left. */
  const endgame = (): boolean => {
    const cells: number[] = [];
    for (let i = 0; i < size; i++) if (known[i] === UNKNOWN) cells.push(i);
    const left = total - found;
    if (cells.length === 0) return false;
    if (left === 0) {
      cells.forEach(openCell);
      return true;
    }
    if (cells.length > ENDGAME) return false;

    const rules: { mask: number; count: number }[] = [];
    const looked = new Set<number>();
    for (const cell of cells) {
      for (const n of neighbours[cell]) {
        if (known[n] !== OPEN || looked.has(n)) continue;
        looked.add(n);
        let mask = 0;
        cells.forEach((c, bit) => {
          if (neighbours[n].includes(c)) mask |= 1 << bit;
        });
        rules.push({ mask, count: minesAround(n) });
      }
    }
    let everMine = 0;
    let alwaysMine = (1 << cells.length) - 1;
    for (let guess = 0; guess < 1 << cells.length; guess++) {
      if (bits(guess) !== left) continue;
      if (!rules.every((rule) => bits(guess & rule.mask) === rule.count)) continue;
      everMine |= guess;
      alwaysMine &= guess;
    }
    const safe = cells.filter((_, bit) => !(everMine & (1 << bit)));
    // Knowing only that a cell is a mine opens nothing at this point.
    safe.forEach(openCell);
    return safe.length > 0;
  };

  openCell(first);
  do {
    while (queue.length > 0) {
      const i = queue.pop()!;
      queued[i] = 0;
      if (examine(i)) enqueue(i);
    }
  } while (opened < size - total && endgame());

  return { solved: opened === size - total, known, opened };
}

function bits(n: number): number {
  let count = 0;
  for (; n; n &= n - 1) count++;
  return count;
}

function pick(list: number[], random: () => number): number {
  return list[Math.floor(random() * list.length)];
}

/** Random mines, none on `first` or next to it. */
export function randomMines(
  count: number, neighbours: Neighbours, first: number, random: () => number,
): Uint8Array {
  const mines = new Uint8Array(neighbours.length);
  const spots: number[] = [];
  for (let i = 0; i < mines.length; i++) {
    if (i !== first && !neighbours[first].includes(i)) spots.push(i);
  }
  // Partial Fisher-Yates shuffle: every layout is equally likely.
  for (let i = 0; i < Math.min(count, spots.length); i++) {
    const j = i + Math.floor(random() * (spots.length - i));
    [spots[i], spots[j]] = [spots[j], spots[i]];
    mines[spots[i]] = 1;
  }
  return mines;
}

export function solvableMines(
  count: number, neighbours: Neighbours, first: number, random: () => number = Math.random,
): { mines: Uint8Array; solved: boolean; tries: number } {
  let mines = randomMines(count, neighbours, first, random);
  let result = solve(mines, neighbours, first);
  let tries = 1;
  let stale = 0;

  while (!result.solved && tries < MAX_TRIES) {
    if (stale > 60) {
      // This board isn't getting any better: start afresh.
      mines = randomMines(count, neighbours, first, random);
      result = solve(mines, neighbours, first);
      stale = 0;
      tries++;
      continue;
    }
    const { known } = result;
    const from: number[] = []; // mines at the edge of the unsolved area
    const far: number[] = []; // free cells deep inside it
    const free: number[] = []; // any other free cell
    for (let i = 0; i < mines.length; i++) {
      const nearOpen = neighbours[i].some((n) => known[n] === OPEN);
      if (mines[i]) {
        const nearUnknown = neighbours[i].some((n) => known[n] === UNKNOWN);
        if (nearOpen && (known[i] === UNKNOWN || nearUnknown)) from.push(i);
      } else if (i !== first && !neighbours[first].includes(i)) {
        (known[i] === UNKNOWN && !nearOpen ? far : free).push(i);
      }
    }
    if (from.length === 0 || far.length + free.length === 0) {
      stale = Infinity;
      continue;
    }
    const to = far.length > 0 && random() < 0.8 ? far : free.length > 0 ? free : far;
    const moved = mines.slice();
    moved[pick(from, random)] = 0;
    moved[pick(to, random)] = 1;
    const next = solve(moved, neighbours, first);
    tries++;
    stale = next.opened > result.opened ? 0 : stale + 1;
    if (next.opened >= result.opened) {
      mines = moved;
      result = next;
    }
  }
  return { mines, solved: result.solved, tries };
}
