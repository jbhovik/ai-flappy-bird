import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  SCHEMA_VERSION,
  STORAGE_KEY,
  defaultSave,
  isValidSavePayload,
  loadSave,
  writeSave,
} from "../js/storage.js";

/** @type {Map<string, string>} */
let mockStore;

beforeEach(() => {
  mockStore = new Map();
  globalThis.localStorage = {
    getItem: (k) => mockStore.get(k) ?? null,
    setItem: (k, v) => {
      mockStore.set(k, String(v));
    },
    removeItem: (k) => {
      mockStore.delete(k);
    },
  };
});

describe("storage validation", () => {
  it("accepts minimal valid payload", () => {
    expect(
      isValidSavePayload({
        version: SCHEMA_VERSION,
        highScore: 10,
        savedAt: null,
        gameState: null,
      }),
    ).toBe(true);
  });

  it("rejects wrong version", () => {
    expect(
      isValidSavePayload({
        version: 0,
        highScore: 0,
        savedAt: null,
        gameState: null,
      }),
    ).toBe(false);
  });

  it("rejects invalid gameState shape", () => {
    expect(
      isValidSavePayload({
        version: SCHEMA_VERSION,
        highScore: 0,
        savedAt: null,
        gameState: { birdY: "bad" },
      }),
    ).toBe(false);
  });
});

describe("loadSave with localStorage", () => {
  it("returns default when empty", () => {
    const s = loadSave();
    expect(s.highScore).toBe(0);
    expect(s.gameState).toBeNull();
  });

  it("round-trips valid save", () => {
    const payload = {
      ...defaultSave(),
      highScore: 5,
      savedAt: "2026-03-30T00:00:00.000Z",
      gameState: {
        birdX: 100,
        birdY: 200,
        birdVy: 0,
        pipes: [{ x: 300, gapY: 250, scored: false }],
        score: 1,
        spawnAccumulator: 10,
        rngSeed: 1,
        rngState: 2,
      },
    };
    writeSave(payload);
    const loaded = loadSave();
    expect(loaded.highScore).toBe(5);
    expect(loaded.gameState?.pipes.length).toBe(1);
    expect(loaded.gameState?.rngState).toBe(2);
  });
});
