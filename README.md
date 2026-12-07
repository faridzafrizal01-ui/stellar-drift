# Stellar Drift

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/faridzafrizal01-ui/stellar-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/faridzafrizal01-ui/stellar-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game for [make.fun's best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

**Stellar Drift** — survey the Kestrel system. Fly your ship with W A S D or
arrow keys, harvest resources from five worlds with E, click a world to mark
it as your waypoint, and dock at HOME STATION to refuel. Chart all five
worlds and bring back 60 units of cargo to complete the survey.

The game is plain static files under `game/` — open `game/index.html` in
desktop Chrome and it plays offline. `main.ts` hands it in: it copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `vendor/makefun-game.ts`.
