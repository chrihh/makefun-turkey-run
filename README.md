[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/chrihh/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/chrihh/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble & Run — The Great Thanksgiving Breakout

An original turkey escape game for the desktop browser. It is Thanksgiving
morning, the oven is lit and the carving knife is out — and Butterball the
turkey has other plans. Sprint 1,000 metres from the coop to the Freedom
Forest gate while Farmer Bramble hunts you with his catching net: leap the
roaring ovens and hay bales, duck the flying carving knives, grab corn for
points, and don't get caught.

## How it plays

- **Space / ↑ / W / click** — jump; press again mid-air to flap for a second,
  weaker hop. **↓ / S** — duck (and fast-fall while airborne). **P** pauses,
  **R** restarts, **M** mutes.
- Four stages that repaint the world and raise the pace: Farmyard Dawn,
  Barnyard Rush, the Kitchen Gauntlet, and the Freedom Forest Run.
- Three lives. Every stumble costs a life and lets the farmer close in — his
  gap meter is on the HUD, and clean running wins the distance back.
- Corn is worth 50, a clean pass by a hazard is a 25-point near miss, and
  reaching the gate pays a 500-point escape bonus.
- Two endings: **ESCAPED!** at the forest gate, or **CAUGHT!** in the net —
  both with your score, distance, corn and near misses, and a restart.
- All art is drawn in code on the canvas and all sound is synthesized with
  WebAudio (gobble, flap, corn chime, a plucked folk loop). No assets, no
  network requests: the game runs offline from its own files.

## Run it

```
node serve.ts            # serves game/ at http://localhost:8080
```

Then open http://localhost:8080 in a desktop browser.

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
(the kit's library, unchanged).

## Layout

- `game/index.html` — the page and canvas.
- `game/style.css` — the page frame around the canvas.
- `game/src/config.js` — tuning constants and the four stages.
- `game/src/world.js` — the simulation: physics, spawning, collisions, the farmer.
- `game/src/render.js` — every drawing: backdrops, turkey, farmer, hazards, HUD, screens.
- `game/src/audio.js` — the WebAudio sound bank and music loop.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/random.js` — the seeded generator runs and screenshots replay by.
- `game/src/shots.js` — the frozen `?shot=` scenes the screenshots were taken from.
- `game/src/main.js` — the frame loop and screen routing.
- `screenshots/` — real renders of the game, listed in `shots.json`.
