import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createGame, layMines, minesLeft, neighbours, reducer } from '../src/game.ts';
import { cellSize, clampConfig, gridLimits, MIN_CELL, mineLimits, presets } from '../src/limits.ts';

const config = { cols: 9, rows: 12, mines: 20 };
const minesOf = (g) => g.cells.flatMap((c, i) => (c.mine ? [i] : []));

/** Board from a drawing: * is a mine. */
function draw(...lines) {
  const g = createGame({ cols: lines[0].length, rows: lines.length, mines: 0 });
  const mines = [...lines.join('')].map((c) => c === '*');
  return {
    ...g,
    mines: mines.filter(Boolean).length,
    status: 'playing',
    cells: g.cells.map((c, i) => ({
      ...c, mine: mines[i], adjacent: neighbours(g, i).filter((n) => mines[n]).length,
    })),
  };
}

test('neighbours stay on the board', () => {
  const size = { cols: 3, rows: 3 };
  assert.deepEqual(neighbours(size, 0), [1, 3, 4]);
  assert.equal(neighbours(size, 4).length, 8);
  assert.deepEqual(neighbours(size, 5), [1, 2, 4, 7, 8]);
});

test('every first tap is safe, opens an area and leaves the right number of mines', () => {
  for (let i = 0; i < config.cols * config.rows; i++) {
    const g = reducer(createGame(config), { type: 'reveal', index: i });
    assert.notEqual(g.status, 'lost');
    assert.equal(minesOf(g).length, config.mines);
    assert.equal(g.cells[i].adjacent, 0);
    assert.ok(g.cells.filter((c) => c.mark === 'open').length >= 4);
  }
});

test('layouts are random and spread evenly', () => {
  const hits = new Array(config.cols * config.rows).fill(0);
  const seen = new Set();
  for (let n = 0; n < 4000; n++) {
    const mines = minesOf(layMines(createGame(config), 0));
    seen.add(mines.join());
    mines.forEach((i) => hits[i]++);
  }
  assert.equal(seen.size, 4000);
  const expected = (4000 * config.mines) / (hits.length - 4);
  hits.forEach((h, i) => {
    if ([0, 1, 9, 10].includes(i)) assert.equal(h, 0);
    else assert.ok(Math.abs(h - expected) < expected * 0.2, `cell ${i}: ${h}`);
  });
});

test('opening spreads through empty cells and stops at numbers and flags', () => {
  let g = draw('....*', '.....', '.....', '....*');
  g = reducer(g, { type: 'flag', index: 5 });
  g = reducer(g, { type: 'reveal', index: 0 });
  assert.equal(g.cells[5].mark, 'flag');
  assert.equal(g.cells[3].mark, 'open');
  assert.equal(g.cells[4].mark, 'hidden');
});

test('a mine loses the game, a flagged cell cannot be opened', () => {
  let g = draw('*..', '...', '..*');
  g = reducer(g, { type: 'flag', index: 0 });
  assert.equal(minesLeft(g), 1);
  assert.equal(reducer(g, { type: 'reveal', index: 0 }), g);
  g = reducer(g, { type: 'reveal', index: 8 });
  assert.equal(g.status, 'lost');
  assert.equal(g.hit, 8);
  assert.equal(reducer(g, { type: 'reveal', index: 1 }), g);
});

test('chording opens the rest, or explodes on a wrong flag', () => {
  let g = reducer(draw('*..', '...', '...'), { type: 'reveal', index: 4 });
  assert.equal(reducer(g, { type: 'reveal', index: 4 }), g);
  const right = reducer(reducer(g, { type: 'flag', index: 0 }), { type: 'reveal', index: 4 });
  assert.equal(right.status, 'won');
  const wrong = reducer(reducer(g, { type: 'flag', index: 1 }), { type: 'reveal', index: 4 });
  assert.equal(wrong.status, 'lost');
  assert.equal(wrong.hit, 0);
});

test('opening every safe cell wins and flags the mines', () => {
  let g = reducer(createGame(config), { type: 'reveal', index: 50 });
  g.cells.forEach((c, i) => {
    if (!c.mine && g.cells[i].mark === 'hidden') g = reducer(g, { type: 'reveal', index: i });
  });
  assert.equal(g.status, 'won');
  assert.equal(minesLeft(g), 0);
});

test('every grid allowed on common phones has tappable cells', () => {
  for (const [width, height] of [[320, 548], [360, 590], [375, 647], [360, 716], [393, 759], [412, 850], [430, 839], [800, 1200]]) {
    const screen = { width, height };
    const limits = gridLimits(screen);
    assert.ok(cellSize(screen, limits) >= MIN_CELL, `${width}x${height}`);
    for (const p of presets(limits)) {
      const { name, ...c } = p;
      assert.deepEqual(clampConfig(c, limits), c, `${name} on ${width}x${height}`);
    }
    const { min, max } = mineLimits(6, 6);
    assert.ok(min >= 1 && max <= 27);
  }
});
