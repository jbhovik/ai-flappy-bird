import { describe, expect, it } from "vitest";
import { createGame, hydrateFromSave, serializeGameState } from "../js/game.js";

describe("serialize / hydrate", () => {
  it("round-trips RNG and pipe state", () => {
    const game = createGame(42);
    game.phase = "playing";
    game.birdY = 222;
    game.birdVy = 100;
    game.pipes.push({ x: 300, gapY: 250, scored: false });
    game.score = 3;
    game.spawnAccumulator = 12.5;

    const data = serializeGameState(game);
    const restored = hydrateFromSave(data);

    expect(restored.birdY).toBe(game.birdY);
    expect(restored.birdVy).toBe(game.birdVy);
    expect(restored.score).toBe(game.score);
    expect(restored.spawnAccumulator).toBe(game.spawnAccumulator);
    expect(restored.pipes.length).toBe(1);
    expect(restored.pipes[0].x).toBe(300);
    expect(restored.rng.getState()).toBe(game.rng.getState());
  });
});
