/**
 * Versioned localStorage persistence for Flappy Bird.
 */

export const STORAGE_KEY = "flappyBird_v1";
export const SCHEMA_VERSION = 1;

/**
 * @typedef {object} PipeSerialized
 * @property {number} x
 * @property {number} gapY
 * @property {boolean} scored
 */

/**
 * @typedef {object} GameStateSerialized
 * @property {number} birdX
 * @property {number} birdY
 * @property {number} birdVy
 * @property {PipeSerialized[]} pipes
 * @property {number} score
 * @property {number} spawnAccumulator
 * @property {number} rngSeed
 * @property {number} rngState internal PRNG state for resume
 */

/**
 * @typedef {object} SavePayload
 * @property {number} version
 * @property {number} highScore
 * @property {string | null} savedAt
 * @property {GameStateSerialized | null} gameState
 */

/**
 * @returns {SavePayload}
 */
export function defaultSave() {
  return {
    version: SCHEMA_VERSION,
    highScore: 0,
    savedAt: null,
    gameState: null,
  };
}

/**
 * @param {unknown} raw
 * @returns {raw is SavePayload}
 */
export function isValidSavePayload(raw) {
  if (raw === null || typeof raw !== "object") return false;
  const o = /** @type {Record<string, unknown>} */ (raw);
  if (o.version !== SCHEMA_VERSION) return false;
  if (typeof o.highScore !== "number" || !Number.isFinite(o.highScore)) return false;
  if (o.savedAt !== null && typeof o.savedAt !== "string") return false;
  if (o.gameState !== null && !isValidGameState(o.gameState)) return false;
  return true;
}

/**
 * @param {unknown} g
 * @returns {g is GameStateSerialized}
 */
export function isValidGameState(g) {
  if (g === null || typeof g !== "object") return false;
  const o = /** @type {Record<string, unknown>} */ (g);
  if (typeof o.birdX !== "number" || !Number.isFinite(o.birdX)) return false;
  if (typeof o.birdY !== "number" || !Number.isFinite(o.birdY)) return false;
  if (typeof o.birdVy !== "number" || !Number.isFinite(o.birdVy)) return false;
  if (!Array.isArray(o.pipes)) return false;
  for (const p of o.pipes) {
    if (!isValidPipe(p)) return false;
  }
  if (typeof o.score !== "number" || !Number.isFinite(o.score)) return false;
  if (typeof o.spawnAccumulator !== "number" || !Number.isFinite(o.spawnAccumulator)) return false;
  if (typeof o.rngSeed !== "number" || !Number.isFinite(o.rngSeed)) return false;
  if (typeof o.rngState !== "number" || !Number.isFinite(o.rngState)) return false;
  return true;
}

/**
 * @param {unknown} p
 * @returns {p is PipeSerialized}
 */
function isValidPipe(p) {
  if (p === null || typeof p !== "object") return false;
  const o = /** @type {Record<string, unknown>} */ (p);
  return (
    typeof o.x === "number" &&
    Number.isFinite(o.x) &&
    typeof o.gapY === "number" &&
    Number.isFinite(o.gapY) &&
    typeof o.scored === "boolean"
  );
}

/**
 * @returns {SavePayload}
 */
export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    if (!isValidSavePayload(parsed)) return defaultSave();
    return parsed;
  } catch {
    return defaultSave();
  }
}

/**
 * @param {SavePayload} payload
 */
export function writeSave(payload) {
  const body = JSON.stringify(payload);
  localStorage.setItem(STORAGE_KEY, body);
}

/**
 * @param {number} highScore
 * @param {GameStateSerialized | null} gameState
 */
export function persist(highScore, gameState) {
  /** @type {SavePayload} */
  const payload = {
    version: SCHEMA_VERSION,
    highScore,
    savedAt: gameState ? new Date().toISOString() : null,
    gameState,
  };
  writeSave(payload);
}

/**
 * Clears in-progress game only; keeps high score unless merged by caller.
 * @param {number} highScore
 */
export function clearInProgressSave(highScore) {
  persist(highScore, null);
}
