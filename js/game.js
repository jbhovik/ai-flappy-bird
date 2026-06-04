import {
  birdHitbox,
  birdHitsPipe,
  birdHitsVerticalBounds,
  incrementScore,
  pipeEligibleForScore,
} from "./physics.js";
import { createRng, randomGapCenter } from "./rng.js";

export const WIDTH = 400;
export const HEIGHT = 600;
const GRAVITY = 2400;
const FLAP_VY = -480;
const PIPE_SPEED = 210;
export const PIPE_WIDTH = 56;
export const GAP_SIZE = 128;
const BIRD_X = 100;
const BIRD_SIZE = 32;
const SPAWN_INTERVAL = 200;
const GAP_MARGIN = 90;

/** @typedef {{ x: number, gapY: number, scored: boolean }} Pipe */

/** @typedef {'menu' | 'playing' | 'paused' | 'gameover'} GamePhase */

/**
 * @typedef {import('./rng.js').Rng} Rng
 */

/**
 * @typedef {object} GameModel
 * @property {GamePhase} phase
 * @property {number} birdY
 * @property {number} birdVy
 * @property {Pipe[]} pipes
 * @property {number} score
 * @property {number} spawnAccumulator
 * @property {Rng} rng
 * @property {number} rngSeed
 */

/**
 * @param {number} seed
 * @returns {GameModel}
 */
export function createGame(seed = Date.now() >>> 0) {
  const rng = createRng(seed);
  return {
    phase: "menu",
    birdY: HEIGHT * 0.45,
    birdVy: 0,
    pipes: [],
    score: 0,
    spawnAccumulator: 0,
    rng,
    rngSeed: seed,
  };
}

/**
 * @param {GameModel} game
 */
export function resetSession(game) {
  game.phase = "playing";
  game.birdY = HEIGHT * 0.45;
  game.birdVy = 0;
  game.pipes = [];
  game.score = 0;
  game.spawnAccumulator = 0;
  game.rngSeed = Date.now() >>> 0;
  game.rng = createRng(game.rngSeed);
}

/**
 * Ensures playing phase after hydrate (RNG already restored in hydrateFromSave).
 * @param {GameModel} game
 */
export function startFromLoadedState(game) {
  game.phase = "playing";
}

/**
 * @param {GameModel} game
 */
function spawnPipe(game) {
  const minY = GAP_MARGIN + GAP_SIZE / 2;
  const maxY = HEIGHT - GAP_MARGIN - GAP_SIZE / 2;
  const gapY = randomGapCenter(game.rng, minY, maxY);
  game.pipes.push({
    x: WIDTH + PIPE_WIDTH,
    gapY,
    scored: false,
  });
}

/**
 * @param {GameModel} game
 * @param {number} dt
 * @param {boolean} flapRequested
 */
export function update(game, dt, flapRequested) {
  if (game.phase !== "playing") return;

  if (flapRequested) {
    game.birdVy = FLAP_VY;
  }

  game.birdVy += GRAVITY * dt;
  game.birdY += game.birdVy * dt;

  const move = PIPE_SPEED * dt;
  for (const p of game.pipes) {
    p.x -= move;
  }
  game.pipes = game.pipes.filter((p) => p.x + PIPE_WIDTH > -20);

  game.spawnAccumulator += move;
  while (game.spawnAccumulator >= SPAWN_INTERVAL) {
    game.spawnAccumulator -= SPAWN_INTERVAL;
    spawnPipe(game);
  }

  const bird = birdHitbox(BIRD_X, game.birdY, BIRD_SIZE);
  if (birdHitsVerticalBounds(bird, HEIGHT)) {
    game.phase = "gameover";
    return;
  }

  for (const p of game.pipes) {
    if (
      birdHitsPipe(bird, p.x, PIPE_WIDTH, p.gapY, GAP_SIZE, HEIGHT)
    ) {
      game.phase = "gameover";
      return;
    }
    if (
      !p.scored &&
      pipeEligibleForScore(p.x, PIPE_WIDTH, BIRD_X)
    ) {
      p.scored = true;
      game.score = incrementScore(game.score, 1);
    }
  }
}

/**
 * @param {import('./storage.js').GameStateSerialized} data
 * @returns {GameModel}
 */
export function hydrateFromSave(data) {
  const game = createGame(data.rngSeed);
  game.phase = "playing";
  game.birdY = data.birdY;
  game.birdVy = data.birdVy;
  game.pipes = data.pipes.map((p) => ({
    x: p.x,
    gapY: p.gapY,
    scored: p.scored,
  }));
  game.score = data.score;
  game.spawnAccumulator = data.spawnAccumulator;
  game.rngSeed = data.rngSeed;
  game.rng = createRng(data.rngSeed);
  game.rng.setState(data.rngState);
  return game;
}

/**
 * @param {GameModel} game
 * @returns {import('./storage.js').GameStateSerialized}
 */
export function serializeGameState(game) {
  return {
    birdX: BIRD_X,
    birdY: game.birdY,
    birdVy: game.birdVy,
    pipes: game.pipes.map((p) => ({
      x: p.x,
      gapY: p.gapY,
      scored: p.scored,
    })),
    score: game.score,
    spawnAccumulator: game.spawnAccumulator,
    rngSeed: game.rngSeed,
    rngState: game.rng.getState(),
  };
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {GameModel} game
 */
export function render(ctx, game) {
  ctx.fillStyle = "#5c6bc0";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "#7cb342";
  ctx.fillRect(0, HEIGHT - 48, WIDTH, 48);

  for (const p of game.pipes) {
    ctx.fillStyle = "#2e7d32";
    const half = GAP_SIZE / 2;
    const topH = Math.max(0, p.gapY - half);
    ctx.fillRect(p.x, 0, PIPE_WIDTH, topH);
    const bottomY = p.gapY + half;
    ctx.fillRect(p.x, bottomY, PIPE_WIDTH, HEIGHT - bottomY);
  }

  ctx.fillStyle = "#ffeb3b";
  ctx.beginPath();
  ctx.arc(BIRD_X, game.birdY, BIRD_SIZE / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f57f17";
  ctx.lineWidth = 2;
  ctx.stroke();
}
