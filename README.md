# The Clockwork Lighthouse — a point-and-click tale

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zenryumaken/clockwork-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zenryumaken/clockwork-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockwork Lighthouse** is an original point-and-click adventure.
Wren, a young lighthouse keeper, arrives at her lamp room on a stormy
night to find the great lamp dark — and the ship *Merryweather* running
blind toward the rocks. She has until midnight to light it.

## How to play

Click anywhere on the floor and Wren walks there. Click a glowing
hotspot and she walks over and uses it. Click an inventory item to
select it, then click where to use it.

**The puzzle, in story order:** take the brass oil can from the shelf
and pour it into the great lamp → talk to Captain Bram, who remembers
everything you have done → take the brass key from the hook by the door
→ unlock the oak drawer and take the storm matches → touch a match to
the lamp's wick. The lamp catches, the beam turns, and the
*Merryweather* is safe.

## What is in the room

- **A painted scene:** stone walls, a storm window with rain and the
  ship in the dark, a crackling fire, the great brass lamp.
- **A character who walks:** Wren, in her red coat, walks to whatever
  you click; Captain Bram sits by the fire and his dialogue changes
  with your progress — he remembers what you did.
- **Six hotspots:** the great lamp, Captain Bram, the oak drawer, the
  brass oil can, the brass key, and the storm window — each with a
  label, a glow, and an answer at once.
- **Dialogue and inventory:** every use answers with a spoken line in
  the dialogue box; the inventory strip holds the oil can, the brass
  key, and the storm matches.
- **A win state:** light the lamp and the beam sweeps the sea, with
  your clicks and time on the end screen. **R** plays again.

## How to run

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network requests, no libraries.
Node 22 for `main.ts` (the make.fun entrypoint) and `serve.ts`. The game
is deterministic from `?seed=` (default 1): same seed, same rain, same
fire, same frame.
