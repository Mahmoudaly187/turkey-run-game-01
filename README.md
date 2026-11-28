# Turkey Trouble — Harvest Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Mahmoudaly187/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Mahmoudaly187/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the [make.fun](https://make.fun/bounty/turkey-run-game-01) bounty: the
turkey runs the length of the farm, jumping the carving knives and the oven and ducking under the
hanging pans, gathering corn, with the farmer chasing behind and closing in every time it is hit.
Three stages — the farmyard, the barn run and the kitchen — then the gate, 1000 m away.

The game is `game/`, plain static files with no build step and no network: open `game/index.html`
in a desktop browser and it plays. `main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the make.fun library in
`vendor/`. The screenshots are the game's own render, taken from the poses at
`?shot=start|play|end`, and `?selftest=1` steps the simulation to check it runs.

Controls: space or click to jump (hold to flap), down arrow to duck, P to pause, R to restart.

SPDX-License-Identifier: MIT
