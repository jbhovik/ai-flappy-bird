import { describe, expect, it } from "vitest";
import {
  birdHitbox,
  birdHitsPipe,
  birdHitsVerticalBounds,
  incrementScore,
  pipeEligibleForScore,
  rectsOverlap,
} from "../js/physics.js";

describe("rectsOverlap", () => {
  it("detects overlap", () => {
    expect(
      rectsOverlap(
        { x: 0, y: 0, w: 10, h: 10 },
        { x: 5, y: 5, w: 10, h: 10 },
      ),
    ).toBe(true);
  });

  it("returns false when separated", () => {
    expect(
      rectsOverlap(
        { x: 0, y: 0, w: 10, h: 10 },
        { x: 20, y: 20, w: 10, h: 10 },
      ),
    ).toBe(false);
  });
});

describe("birdHitsPipe", () => {
  it("hits top segment when bird is in gap upper area", () => {
    const bird = birdHitbox(100, 20, 32);
    expect(birdHitsPipe(bird, 80, 56, 200, 128, 600)).toBe(true);
  });

  it("no hit when bird is in gap", () => {
    const bird = birdHitbox(100, 200, 32);
    expect(birdHitsPipe(bird, 80, 56, 200, 128, 600)).toBe(false);
  });
});

describe("birdHitsVerticalBounds", () => {
  it("detects top exit", () => {
    const bird = birdHitbox(100, 0, 32);
    expect(birdHitsVerticalBounds(bird, 600)).toBe(true);
  });

  it("detects bottom exit", () => {
    const bird = birdHitbox(100, 600, 32);
    expect(birdHitsVerticalBounds(bird, 600)).toBe(true);
  });
});

describe("pipeEligibleForScore", () => {
  it("true when pipe fully left of bird line", () => {
    expect(pipeEligibleForScore(20, 56, 100)).toBe(true);
  });

  it("false when pipe still overlaps x", () => {
    expect(pipeEligibleForScore(90, 56, 100)).toBe(false);
  });
});

describe("incrementScore", () => {
  it("adds delta", () => {
    expect(incrementScore(2, 1)).toBe(3);
  });
});
