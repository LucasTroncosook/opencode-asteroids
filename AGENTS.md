# AGENTS.md

Pure HTML5 Canvas Asteroids clone. **Zero dependencies, no bundler, no build step, no tests, no CI, no `package.json`.** Do not run `npm install`, `npm test`, or `npm run lint` — none exist.

## Run it

- Open `index.html` directly in a browser (double-click works), or:
  ```bash
  npx serve .
  # then http://localhost:3000
  ```

## Architecture

- `index.html` hosts an 800×600 `<canvas id="canvas">` and loads `game.js`.
- All game logic lives in `game.js` (one file): input, entities (`Ship`, `Asteroid`, `Bullet`, `Particle`), collision, and states (`playing` | `dead` | `gameover`).
- Loop in `loop(ts)`: `dt` is clamped to `0.05s`, then `update(dt)` → `draw()` → `requestAnimationFrame(loop)`.
- Coordinates wrap toroidally via `wrap(v, max)`; canvas size is fixed (`W = 800`, `H = 600`).
- Input is `keydown`/`keyup` with `pressed(code)` — a one-shot consumer: holding a key fires only once until released. Arrow keys + Space are `preventDefault`'d.

## Constants (in `game.js`)

- Asteroids indexed by size (1 small … 3 large): `RADII = [0, 16, 30, 50]`, `SPEEDS = [0, 85, 55, 32]`, `POINTS = [0, 100, 50, 20]`.
- Ship: `ROT = 3.5` rad/s, `THRUST = 260` px/s², `DRAG = 0.987`, 3s invincibility on respawn, 0.2s shoot cooldown.
- Bullet: speed 520 px/s, TTL 1.1s.

## Conventions

- Code comments and `README.md` are in Spanish; match existing style and keep new comments in Spanish.
- No formatter/linter configured; use 2-space indentation and `'use strict'`.

## Verification

- Visual only: open the page and play. There are no automated tests.