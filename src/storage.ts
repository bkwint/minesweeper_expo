import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Config } from './game';

const CONFIG_KEY = 'minesweeper:config';
const BEST_KEY = 'minesweeper:best';

/** Best time in seconds per board, keyed by `boardKey`. */
export type BestTimes = Record<string, number>;

export const boardKey = ({ cols, rows, mines }: Config) => `${cols}x${rows}x${mines}`;

async function read<T>(key: string): Promise<T | null> {
  try {
    const json = await AsyncStorage.getItem(key);
    return json ? (JSON.parse(json) as T) : null;
  } catch {
    return null; // Unreadable data only costs the saved value.
  }
}

function write(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export const loadConfig = () => read<Config>(CONFIG_KEY);
export const saveConfig = (config: Config) => write(CONFIG_KEY, config);
export const loadBest = async () => (await read<BestTimes>(BEST_KEY)) ?? {};
export const saveBest = (best: BestTimes) => write(BEST_KEY, best);
