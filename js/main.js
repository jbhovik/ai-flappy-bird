import {
  HEIGHT,
  WIDTH,
  createGame,
  hydrateFromSave,
  render,
  resetSession,
  serializeGameState,
  startFromLoadedState,
  update,
} from "./game.js";
import {
  clearInProgressSave,
  loadSave,
  persist,
} from "./storage.js";

const canvas = /** @type {HTMLCanvasElement | null} */ (
  document.getElementById("game")
);
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySub = document.getElementById("overlay-sub");
const hint = document.getElementById("hint");
const highScoreEl = document.getElementById("high-score");
const scoreEl = document.getElementById("score");

const btnStart = document.getElementById("btn-start");
const btnContinue = document.getElementById("btn-continue");
const btnRetry = document.getElementById("btn-retry");
const btnSave = document.getElementById("btn-save");
const btnResume = document.getElementById("btn-resume");
const btnMenu = document.getElementById("btn-menu");
const btnNew = document.getElementById("btn-new");
const btnSaveInline = document.getElementById("btn-save-inline");

if (
  !canvas ||
  !overlay ||
  !overlayTitle ||
  !overlaySub ||
  !hint ||
  !highScoreEl ||
  !scoreEl ||
  !btnStart ||
  !btnContinue ||
  !btnRetry ||
  !btnSave ||
  !btnResume ||
  !btnMenu ||
  !btnNew ||
  !btnSaveInline
) {
  throw new Error("Missing DOM elements");
}

const ctx = canvas.getContext("2d");
if (!ctx) throw new Error("Canvas unsupported");

/** @type {import('./game.js').GameModel} */
let game = createGame();
let saveData = loadSave();
let highScore = saveData.highScore;

let lastTs = 0;
let flapPending = false;

function syncHighScoreDisplay() {
  highScoreEl.textContent = String(highScore);
}

function syncScoreDisplay() {
  scoreEl.textContent = String(game.score);
}

function applyCanvasSize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(WIDTH * dpr);
  canvas.height = Math.floor(HEIGHT * dpr);
  canvas.style.width = `${WIDTH}px`;
  canvas.style.height = `${HEIGHT}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function hideOverlay() {
  overlay.hidden = true;
}

function showOverlay() {
  overlay.hidden = false;
}

function setMenuMode() {
  saveData = loadSave();
  highScore = Math.max(highScore, saveData.highScore);
  syncHighScoreDisplay();

  const hasSave = Boolean(saveData.gameState);
  overlayTitle.textContent = "Flappy Bird";
  overlaySub.textContent = hasSave
    ? "You have a saved game. Continue or start fresh."
    : "Press Start or tap the canvas to play.";
  hint.textContent = "Space / click / tap: flap";

  btnStart.hidden = false;
  btnContinue.hidden = !hasSave;
  btnRetry.hidden = true;
  btnSave.hidden = true;
  btnResume.hidden = true;
  btnMenu.hidden = true;
  btnNew.hidden = !hasSave;
  btnSaveInline.hidden = true;

  showOverlay();
  game.phase = "menu";
}

function setPausedMode(fromSaveAction) {
  overlayTitle.textContent = "Paused";
  overlaySub.textContent = fromSaveAction
    ? "Game saved. You can resume later from the main menu."
    : "Game is paused.";
  hint.textContent = "Resume to keep playing, or return to the menu.";

  btnStart.hidden = true;
  btnContinue.hidden = true;
  btnRetry.hidden = true;
  btnSave.hidden = false;
  btnResume.hidden = false;
  btnMenu.hidden = false;
  btnNew.hidden = true;
  btnSaveInline.hidden = true;

  showOverlay();
  game.phase = "paused";
}

function setGameOverMode() {
  const newBest = game.score > highScore;
  if (newBest) {
    highScore = game.score;
  }
  persist(highScore, null);
  saveData = loadSave();

  overlayTitle.textContent = "Game over";
  overlaySub.textContent = newBest
    ? `New high score: ${game.score}!`
    : `Score: ${game.score}. High score: ${highScore}.`;
  hint.textContent = "";

  btnStart.hidden = true;
  btnContinue.hidden = true;
  btnRetry.hidden = false;
  btnSave.hidden = true;
  btnResume.hidden = true;
  btnMenu.hidden = false;
  btnNew.hidden = true;
  btnSaveInline.hidden = true;

  syncHighScoreDisplay();
  showOverlay();
}

function enterPlayingFromMenu(isContinue) {
  hideOverlay();
  if (isContinue && saveData.gameState) {
    game = hydrateFromSave(saveData.gameState);
    startFromLoadedState(game);
  } else {
    resetSession(game);
  }
  btnSaveInline.hidden = false;
  lastTs = 0;
}

function requestFlap() {
  if (game.phase === "playing") {
    flapPending = true;
  } else if (game.phase === "menu") {
    enterPlayingFromMenu(false);
  }
}

function onFrame(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min((ts - lastTs) / 1000, 0.05);
  lastTs = ts;

  if (game.phase === "playing") {
    const flap = flapPending;
    flapPending = false;
    update(game, dt, flap);
    if (game.phase === "gameover") {
      setGameOverMode();
    }
  }

  render(ctx, game);
  syncScoreDisplay();
  requestAnimationFrame(onFrame);
}

btnStart.addEventListener("click", () => {
  clearInProgressSave(highScore);
  saveData = loadSave();
  enterPlayingFromMenu(false);
});

btnContinue.addEventListener("click", () => {
  enterPlayingFromMenu(true);
});

btnNew.addEventListener("click", () => {
  clearInProgressSave(highScore);
  saveData = loadSave();
  overlaySub.textContent = "Saved game cleared. Press Start to play.";
  btnContinue.hidden = true;
  btnNew.hidden = true;
});

btnRetry.addEventListener("click", () => {
  hideOverlay();
  resetSession(game);
  btnSaveInline.hidden = false;
});

btnSave.addEventListener("click", () => {
  persist(highScore, serializeGameState(game));
  saveData = loadSave();
  setPausedMode(true);
});

btnResume.addEventListener("click", () => {
  hideOverlay();
  game.phase = "playing";
  btnSaveInline.hidden = false;
});

btnMenu.addEventListener("click", () => {
  if (game.phase === "paused") {
    persist(highScore, serializeGameState(game));
  }
  saveData = loadSave();
  setMenuMode();
});

btnSaveInline.addEventListener("click", () => {
  if (game.phase !== "playing") return;
  persist(highScore, serializeGameState(game));
  saveData = loadSave();
  setPausedMode(true);
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    requestFlap();
  }
});

canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  requestFlap();
});

window.addEventListener("resize", () => {
  applyCanvasSize();
});

applyCanvasSize();
syncHighScoreDisplay();
syncScoreDisplay();
setMenuMode();
requestAnimationFrame(onFrame);
