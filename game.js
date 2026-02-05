(() => {
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const overlayEl = document.getElementById("overlay");
  const restartBtn = document.getElementById("restart");
  const pauseBtn = document.getElementById("pause");

  const GRID_SIZE = 20;
  const CELL_SIZE = canvas.width / GRID_SIZE;
  const BEST_KEY = "snake_best_score";
  const BASE_TICK_MS = 190;
  const MIN_TICK_MS = 70;
  const SPEED_STEP = 8;

  const DIRS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyW: { x: 0, y: -1 },
    KeyS: { x: 0, y: 1 },
    KeyA: { x: -1, y: 0 },
    KeyD: { x: 1, y: 0 },
  };

  const eq = (a, b) => a && b && a.x === b.x && a.y === b.y;

  function loadBest() {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0);
    } catch {
      return 0;
    }
  }

  function saveBest(best) {
    try {
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // ignore storage errors (private mode)
    }
  }

  function nextSeed(seed) {
    return (seed * 1664525 + 1013904223) >>> 0;
  }

  function randFloat(seed) {
    const next = nextSeed(seed);
    return { seed: next, value: next / 4294967296 };
  }

  function spawnFood(snake, seed, type = "normal") {
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    const empties = [];
    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) {
          empties.push({ x, y });
        }
      }
    }
    if (empties.length === 0) {
      return { food: null, seed };
    }
    const { seed: next, value } = randFloat(seed);
    const idx = Math.floor(value * empties.length);
    return { food: { ...empties[idx], type }, seed: next };
  }

  function createInitialState(seed, best) {
    const mid = Math.floor(GRID_SIZE / 2);
    const snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    const result = spawnFood(snake, seed, "normal");
    return {
      gridSize: GRID_SIZE,
      snake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: result.food,
      seed: result.seed,
      score: 0,
      foodsEaten: 0,
      best,
      paused: false,
      gameOver: false,
    };
  }

  function nextFoodType(foodsEaten) {
    return (foodsEaten + 1) % 5 === 0 ? "bonus" : "normal";
  }

  function getTickMs(state) {
    const steps = Math.floor(state.foodsEaten / 5);
    return Math.max(MIN_TICK_MS, BASE_TICK_MS - steps * SPEED_STEP);
  }

  function setDirection(state, dir) {
    if (!dir) return state;
    const opposite = state.nextDir.x === -dir.x && state.nextDir.y === -dir.y;
    if (opposite) return state;
    return { ...state, nextDir: dir };
  }

  function togglePause(state) {
    if (state.gameOver) return state;
    return { ...state, paused: !state.paused };
  }

  function advanceState(state) {
    if (state.paused || state.gameOver) return state;

    const dir = state.nextDir;
    const head = state.snake[0];
    const nextHead = { x: head.x + dir.x, y: head.y + dir.y };

    const hitWall =
      nextHead.x < 0 ||
      nextHead.y < 0 ||
      nextHead.x >= GRID_SIZE ||
      nextHead.y >= GRID_SIZE;
    if (hitWall) {
      return { ...state, dir, gameOver: true };
    }

    const willGrow = state.food && eq(nextHead, state.food);
    const bodyToCheck = willGrow
      ? state.snake
      : state.snake.slice(0, Math.max(0, state.snake.length - 1));
    const hitSelf = bodyToCheck.some((seg) => eq(seg, nextHead));
    if (hitSelf) {
      return { ...state, dir, gameOver: true };
    }

    const newSnake = [nextHead, ...state.snake];
    if (!willGrow) {
      newSnake.pop();
    }

    let { food, seed, score, foodsEaten } = state;
    if (willGrow) {
      const bonus = state.food && state.food.type === "bonus";
      score += bonus ? 5 : 1;
      foodsEaten += 1;
      const spawned = spawnFood(newSnake, seed, nextFoodType(foodsEaten));
      food = spawned.food;
      seed = spawned.seed;
    }

    return {
      ...state,
      snake: newSnake,
      dir,
      food,
      seed,
      score,
      foodsEaten,
    };
  }

  function roundRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawGrid() {}

  function drawFood(food, time) {
    const isBonus = food.type === "bonus";
    const pulse = 0.6 + 0.4 * Math.sin(time / (isBonus ? 140 : 180));
    const baseRadius = isBonus ? 0.36 : 0.28;
    const radius = CELL_SIZE * (baseRadius + pulse * 0.06);
    const cx = food.x * CELL_SIZE + CELL_SIZE / 2;
    const cy = food.y * CELL_SIZE + CELL_SIZE / 2;

    ctx.save();
    ctx.shadowBlur = 18 + pulse * 10;
    ctx.shadowColor = isBonus
      ? "rgba(255, 193, 7, 0.65)"
      : "rgba(255, 107, 107, 0.7)";
    const grad = ctx.createRadialGradient(
      cx - radius * 0.4,
      cy - radius * 0.4,
      radius * 0.2,
      cx,
      cy,
      radius * 1.2
    );
    if (isBonus) {
      grad.addColorStop(0, "#fff4b1");
      grad.addColorStop(1, "#ffb703");
    } else {
      grad.addColorStop(0, "#ffe3e3");
      grad.addColorStop(1, "#ff6b6b");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = isBonus
      ? "rgba(137, 93, 0, 0.8)"
      : "rgba(120, 24, 24, 0.8)";
    ctx.stroke();

    if (isBonus) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSnake(segments, dir, time) {
    if (!segments.length) return;

    const pulse = 0.5 + 0.5 * Math.sin(time / 160);
    const glow = 8 + pulse * 6;
    const centerSize = CELL_SIZE * 0.7;
    const radius = centerSize * 0.5;
    const outline = "rgba(17, 24, 39, 0.75)";
    const snakeColor = "#2ec4b6";
    const snakeBallColor = "#1e8f86";
    const length = segments.length;

    const head = segments[0];
    const tail = segments[segments.length - 1];
    const headCx = head.x * CELL_SIZE + CELL_SIZE / 2;
    const headCy = head.y * CELL_SIZE + CELL_SIZE / 2;
    const tailCx = tail.x * CELL_SIZE + CELL_SIZE / 2;
    const tailCy = tail.y * CELL_SIZE + CELL_SIZE / 2;

    // Continuous body fill under the circular segments
    ctx.save();
    ctx.lineWidth = centerSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowBlur = glow;
    ctx.shadowColor = "rgba(46, 196, 182, 0.45)";
    ctx.strokeStyle = snakeColor;

    ctx.beginPath();
    ctx.moveTo(headCx, headCy);
    for (let i = 1; i < segments.length; i += 1) {
      const seg = segments[i];
      ctx.lineTo(seg.x * CELL_SIZE + CELL_SIZE / 2, seg.y * CELL_SIZE + CELL_SIZE / 2);
    }
    ctx.stroke();
    ctx.restore();

    for (let i = length - 1; i >= 0; i -= 1) {
      const seg = segments[i];
      const isHead = i === 0;
      const fade = 1 - i / Math.max(1, length);
      const cx = seg.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = seg.y * CELL_SIZE + CELL_SIZE / 2;

      ctx.save();
      if (isHead) {
        ctx.shadowBlur = glow + 4;
        ctx.shadowColor = "rgba(46, 196, 182, 0.7)";
        ctx.fillStyle = snakeBallColor;
      } else {
        ctx.fillStyle = snakeBallColor;
      }

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      if (isHead) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }
      ctx.restore();
    }

    const spread = CELL_SIZE * 0.12;
    const forward = CELL_SIZE * 0.2;
    const eyeRadius = CELL_SIZE * 0.08;

    let e1x = headCx;
    let e1y = headCy;
    let e2x = headCx;
    let e2y = headCy;

    if (dir.x !== 0) {
      e1x = headCx + dir.x * forward;
      e2x = e1x;
      e1y = headCy - spread;
      e2y = headCy + spread;
    } else {
      e1y = headCy + dir.y * forward;
      e2y = e1y;
      e1x = headCx - spread;
      e2x = headCx + spread;
    }

    ctx.fillStyle = "#0d1111";
    ctx.beginPath();
    ctx.arc(e1x, e1y, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(e2x, e2y, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(headCx - eyeRadius, headCy - eyeRadius, eyeRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEffects(state, time) {
    if (time - lastEatAt < 220) {
      const intensity = 1 - (time - lastEatAt) / 220;
      ctx.save();
      ctx.strokeStyle = `rgba(46, 196, 182, ${0.35 * intensity})`;
      ctx.lineWidth = 10 * intensity;
      ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
      ctx.restore();
    }

    if (state.gameOver) {
      const fade = Math.min(1, (time - lastCrashAt) / 260);
      const vignette = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.2,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.7
      );
      vignette.addColorStop(0, `rgba(255, 255, 255, ${0.02 * (1 - fade)})`);
      vignette.addColorStop(1, `rgba(255, 94, 87, ${0.25 * fade})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (state.paused && !state.gameOver) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function getInterpolatedSnake(prevState, nextState, alpha) {
    const prev = prevState.snake;
    const next = nextState.snake;
    const segments = [];
    const count = next.length;

    for (let i = 0; i < count; i += 1) {
      const a = prev[i] || next[i];
      const b = next[i];
      if (!a || !b) continue;
      segments.push({
        x: a.x + (b.x - a.x) * alpha,
        y: a.y + (b.y - a.y) * alpha,
      });
    }

    return segments.length ? segments : next;
  }

  function render(state, segments, time) {
    const background = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, "#fffdf8");
    background.addColorStop(1, "#f1eee7");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    if (state.food) {
      drawFood(state.food, time);
    }

    drawSnake(segments, state.dir, time);
    drawEffects(state, time);
  }

  function updateUi(state) {
    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(state.best);
    pauseBtn.textContent = state.paused ? "Resume (Space)" : "Pause (Space)";

    let message = "";
    if (state.gameOver) {
      message = "Game Over — press R or Restart";
    } else if (state.paused) {
      message = "Paused — press Space to resume";
    }

    if (message) {
      overlayEl.textContent = message;
      overlayEl.classList.add("show");
    } else {
      overlayEl.textContent = "";
      overlayEl.classList.remove("show");
    }
  }

  let state = createInitialState(Date.now() >>> 0, loadBest());
  let intervalId = null;
  let rafId = null;
  let lastEatAt = 0;
  let lastCrashAt = 0;
  let lastState = null;
  let lastTickAt = 0;
  let tickDurationMs = getTickMs(state);

  function restartGame() {
    state = createInitialState(Date.now() >>> 0, state.best);
    lastEatAt = 0;
    lastCrashAt = 0;
    lastState = state;
    lastTickAt = performance.now();
    updateUi(state);
  }

  function tick() {
    const wasGameOver = state.gameOver;
    const beforeScore = state.score;
    lastState = state;
    lastTickAt = performance.now();
    state = advanceState(state);

    if (state.score > beforeScore) {
      lastEatAt = performance.now();
    }

    if (!wasGameOver && state.gameOver) {
      lastCrashAt = performance.now();
      const newBest = Math.max(state.best, state.score);
      if (newBest !== state.best) {
        state = { ...state, best: newBest };
        saveBest(state.best);
      }
    }

    updateUi(state);
  }

  function renderLoop(time) {
    let alpha = tickDurationMs > 0 ? (time - lastTickAt) / tickDurationMs : 1;
    if (!Number.isFinite(alpha)) alpha = 1;
    alpha = Math.max(0, Math.min(1, alpha));
    if (state.paused || state.gameOver || !lastState) alpha = 1;

    const segments = lastState ? getInterpolatedSnake(lastState, state, alpha) : state.snake;
    render(state, segments, time);
    rafId = requestAnimationFrame(renderLoop);
  }

  function scheduleTick() {
    tickDurationMs = getTickMs(state);
    intervalId = setTimeout(() => {
      tick();
      scheduleTick();
    }, tickDurationMs);
  }

  function start() {
    if (intervalId) clearTimeout(intervalId);
    if (rafId) cancelAnimationFrame(rafId);
    lastState = state;
    lastTickAt = performance.now();
    updateUi(state);
    rafId = requestAnimationFrame(renderLoop);
    scheduleTick();
  }

  document.addEventListener("keydown", (event) => {
    const dir = DIRS[event.code];
    if (dir) {
      event.preventDefault();
      state = setDirection(state, dir);
      return;
    }
    if (event.code === "Space") {
      event.preventDefault();
      state = togglePause(state);
    }
    if (event.code === "KeyR") {
      event.preventDefault();
      restartGame();
    }
  });

  restartBtn.addEventListener("click", () => restartGame());
  pauseBtn.addEventListener("click", () => {
    state = togglePause(state);
  });

  document.querySelectorAll(".dir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dirKey = btn.getAttribute("data-dir");
      const map = {
        up: DIRS.ArrowUp,
        down: DIRS.ArrowDown,
        left: DIRS.ArrowLeft,
        right: DIRS.ArrowRight,
      };
      state = setDirection(state, map[dirKey]);
    });
  });

  start();
})();
