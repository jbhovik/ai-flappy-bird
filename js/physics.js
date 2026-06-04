/**
 * Pure helpers for collision and scoring (unit-tested).
 */

/** @typedef {{ x: number, y: number, w: number, h: number }} Rect */

/**
 * @param {Rect} a
 * @param {Rect} b
 * @returns {boolean}
 */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Bird as axis-aligned box centered at (cx, cy).
 * @param {number} cx
 * @param {number} cy
 * @param {number} size
 * @returns {Rect}
 */
export function birdHitbox(cx, cy, size) {
  const half = size / 2;
  return { x: cx - half, y: cy - half, w: size, h: size };
}

/**
 * @param {Rect} bird
 * @param {number} pipeX
 * @param {number} pipeW
 * @param {number} gapY
 * @param {number} gapSize
 * @param {number} worldHeight
 * @returns {boolean}
 */
export function birdHitsPipe(bird, pipeX, pipeW, gapY, gapSize, worldHeight) {
  const half = gapSize / 2;
  const top = { x: pipeX, y: 0, w: pipeW, h: Math.max(0, gapY - half) };
  const bottomY = gapY + half;
  const bottom = {
    x: pipeX,
    y: bottomY,
    w: pipeW,
    h: Math.max(0, worldHeight - bottomY),
  };
  return rectsOverlap(bird, top) || rectsOverlap(bird, bottom);
}

/**
 * @param {Rect} bird
 * @param {number} worldHeight
 * @returns {boolean}
 */
export function birdHitsVerticalBounds(bird, worldHeight) {
  return bird.y < 0 || bird.y + bird.h > worldHeight;
}

/**
 * True when pipe's right edge has passed the score line at birdX (one-shot scoring).
 * @param {number} pipeX
 * @param {number} pipeW
 * @param {number} birdX
 * @returns {boolean}
 */
export function pipeEligibleForScore(pipeX, pipeW, birdX) {
  return pipeX + pipeW < birdX;
}

/**
 * @param {number} current
 * @param {number} delta
 * @returns {number}
 */
export function incrementScore(current, delta) {
  return current + delta;
}
