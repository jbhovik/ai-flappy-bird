/**
 * Deterministic PRNG for pipe gaps (save/resume friendly).
 * Mulberry32 — public domain.
 */

/**
 * @param {number} seed
 */
export function createRng(seed) {
  let a = seed >>> 0;
  return {
    /** @returns {number} [0, 1) */
    next() {
      a += 0x6d2b79f5;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** @returns {number} */
    getState() {
      return a >>> 0;
    },
    /** @param {number} s */
    setState(s) {
      a = s >>> 0;
    },
  };
}

/**
 * @typedef {{ next: () => number, getState: () => number, setState: (s: number) => void }} Rng
 */

/**
 * @param {Rng} rng
 * @param {number} minY
 * @param {number} maxY
 * @returns {number}
 */
export function randomGapCenter(rng, minY, maxY) {
  return minY + rng.next() * (maxY - minY);
}
