# Minesweeper

Classic Minesweeper for Android and iOS, built with Expo SDK 58 and TypeScript.

```sh
npm install
npx expo run:android   # or: npx expo start, npx expo run:ios
npm test               # game rules and grid limits
npm run typecheck
```

- `src/game.ts`: the rules (mine placement, opening, flags, chording), without React
- `src/generate.ts`: makes random boards that never need a guess
- `src/limits.ts`: grid and mine limits, presets; change `MIN_CELL` for larger or smaller cells
- `src/useGame.ts`: game state, clock and best times
- `src/screens/`: setup screen and game screen
