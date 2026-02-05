# Snake Game

A polished, classic Snake game built with plain HTML/CSS/JS. It features grid‑based logic, smooth rendering, food with bonus rounds, scoring, pause/restart, and a modern minimal UI.

## Features
- Classic snake gameplay (grid movement, growth, collision detection).
- Smooth visual movement between grid ticks (interpolated rendering).
- Regular food (+1) and bonus food (+5 every 5 foods eaten).
- Speed increases slightly every 5 foods eaten.
- Score + best score (stored in `localStorage`).
- Keyboard and on‑screen controls for desktop/mobile.

## Tech Stack
- HTML5 Canvas for rendering.
- Vanilla JavaScript for game logic.
- CSS for styling (no frameworks).

## Quick Start
From the project directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

> You can also open `index.html` directly, but a local server is more reliable across browsers.

## Controls
- Move: Arrow keys or WASD
- Pause/Resume: Space
- Restart: R or the Restart button
- On‑screen D‑pad buttons: tap/click to move

## Gameplay Rules
- The snake moves on a 20×20 grid.
- Colliding with the wall or yourself ends the game.
- Food spawns only in empty cells.
- Every 5 foods eaten, the next food is a bonus (larger, worth 5 points).
- Speed increases every 5 foods eaten (up to a cap).

## Configuration (optional tweaks)
Edit these constants in `game.js` if you want to tune gameplay:

```js
const GRID_SIZE = 20;        // Grid width/height
const BASE_TICK_MS = 190;    // Starting speed (lower = faster)
const MIN_TICK_MS = 70;      // Maximum speed cap
const SPEED_STEP = 8;        // Speed increase per 5 foods eaten
```

## Project Structure
- `index.html` – Page layout and canvas.
- `style.css` – Visual styling.
- `game.js` – Game logic + rendering.

## Logic Overview
- **Game state** lives in a single `state` object (snake positions, direction, food, score, etc.).
- **Tick loop** updates state on a fixed timer (with variable speed).
- **Render loop** uses `requestAnimationFrame` to draw smooth in‑between motion.
- **Food spawning** is deterministic using a simple seeded RNG.
- **Best score** is saved in `localStorage` under `snake_best_score`.

## Manual QA Checklist
- Snake moves using keyboard + on‑screen buttons.
- Snake grows after eating food.
- Bonus food appears every 5 foods eaten and grants +5.
- Speed increases slightly every 5 foods eaten.
- Pause/Resume works and doesn’t change direction.
- Restart works from any state.
- Game‑over triggers on wall or self collision.
- Best score persists after refresh.

## Troubleshooting
- **No persistence for best score**: `localStorage` may be blocked (private browsing or strict privacy settings).
- **Canvas looks stretched**: ensure you’re not overriding the canvas CSS size without matching the width/height attributes in `index.html`.

## License
If you want a license added, tell me which one (MIT, Apache‑2.0, etc.) and I’ll include it.
