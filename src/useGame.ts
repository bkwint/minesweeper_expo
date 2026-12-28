import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { createGame, reducer, type Config } from './game';
import { boardKey, loadBest, saveBest, type BestTimes } from './storage';

/** Game state plus the clock, which only runs while the board is on screen. */
export function useGame(visible: boolean) {
  const [game, dispatch] = useReducer(reducer, { cols: 9, rows: 9, mines: 10 }, (c) =>
    createGame(c),
  );
  const [seconds, setSeconds] = useState(0);
  const [foreground, setForeground] = useState(true);
  const [best, setBest] = useState<BestTimes>({});
  const [newBest, setNewBest] = useState(false);
  const banked = useRef(0); // ms played before the current stretch

  useEffect(() => {
    loadBest().then((saved) => setBest((current) => ({ ...saved, ...current })));
    const sub = AppState.addEventListener('change', (s) => setForeground(s === 'active'));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    banked.current = 0;
    setSeconds(0);
    setNewBest(false);
  }, [game.id]);

  const running = game.status === 'playing' && visible && foreground;
  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const played = () => banked.current + Date.now() - start;
    const timer = setInterval(() => setSeconds(Math.floor(played() / 1000)), 200);
    return () => {
      clearInterval(timer);
      banked.current = played();
    };
  }, [running, game.id]);

  // The clock's cleanup above has already banked the final time here.
  useEffect(() => {
    if (game.status !== 'won') return;
    const time = Math.max(1, Math.floor(banked.current / 1000));
    const key = boardKey(game);
    setSeconds(time);
    if (best[key] === undefined || time < best[key]) {
      const next = { ...best, [key]: time };
      setBest(next);
      setNewBest(true);
      saveBest(next);
    }
    // Only the moment of winning matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.status, game.id]);

  const newGame = useCallback((config: Config) => dispatch({ type: 'new', config }), []);

  return { game, dispatch, newGame, seconds, best, newBest };
}
