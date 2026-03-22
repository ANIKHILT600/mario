/**
 * game.js — Game Orchestrator (Main Controller)
 * ============================================================
 * This file sits OUTSIDE Phaser and manages:
 *
 *   1. Screen transitions (title → game → result → leaderboard)
 *   2. Phaser instance lifecycle (create once, reuse for each level)
 *   3. Listening to game events from GameScene via window events
 *   4. Calling the backend API at appropriate moments
 *   5. Displaying the result screen with stats
 *   6. Leaderboard loading + rendering
 *
 * Communication from Phaser → this file: CustomEvents on window
 *   mario:levelComplete  — player reached the goal flag
 *   mario:death          — player fell into a pit
 *   mario:timeUp         — countdown timer expired
 * ============================================================
 */

// ── Global state ─────────────────────────────────────────────
const GameState = {
  playerName:   "",
  currentLevel: 1,
  score:        0,
  totalCoins:   0,
  gameStartTime: null,  // Date of the whole run start
  phaserGame:   null,   // Phaser.Game instance (created once)
};

// ── DOM references ───────────────────────────────────────────
const screens = {
  title:       document.getElementById("title-screen"),
  leaderboard: document.getElementById("leaderboard-screen"),
  game:        document.getElementById("game-screen"),
  result:      document.getElementById("result-screen"),
};

// ══════════════════════════════════════════════════════════════
//  Screen management
// ══════════════════════════════════════════════════════════════
function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
}

// ══════════════════════════════════════════════════════════════
//  Phaser setup
// ══════════════════════════════════════════════════════════════
/**
 * Creates the Phaser.Game instance once and caches it.
 * On subsequent level starts we restart the GameScene instead.
 */
function initPhaser() {
  if (GameState.phaserGame) return; // Already created

  GameState.phaserGame = new Phaser.Game({
    type:   Phaser.AUTO,
    parent: "phaser-container",
    // Width/height are overridden by CSS — Phaser scales to fill container
    width:  window.innerWidth,
    height: window.innerHeight - 50, // -50 for HUD bar
    backgroundColor: "#5c94fc",
    physics: {
      default: "arcade",
      arcade:  { gravity: { y: 600 }, debug: false },
    },
    scene: [BootScene, GameScene],
    scale: {
      mode:             Phaser.Scale.RESIZE,
      autoCenter:       Phaser.Scale.CENTER_BOTH,
      fullscreenTarget: document.getElementById("phaser-container"),
    },
    render: {
      pixelArt:    true,
      antialias:   false,
      roundPixels: true,
    },
  });
}

/** Starts (or restarts) GameScene with current GameState. */
function startLevel(levelNumber) {
  GameState.currentLevel = levelNumber;
  const scene = GameState.phaserGame.scene.getScene("GameScene");

  const sceneData = {
    levelNumber:  GameState.currentLevel,
    playerName:   GameState.playerName,
    score:        GameState.score,
    totalCoins:   GameState.totalCoins,
  };

  if (scene && scene.scene.isActive()) {
    // Resume paused scene then restart
    scene.scene.resume();
    scene.scene.restart(sceneData);
  } else if (scene && scene.scene.isPaused()) {
    scene.scene.resume();
    scene.scene.restart(sceneData);
  } else {
    // GameScene not yet started — just start it
    GameState.phaserGame.scene.start("GameScene", sceneData);
  }
}

// ══════════════════════════════════════════════════════════════
//  Result screen helpers
// ══════════════════════════════════════════════════════════════
function showResultScreen({ icon, title, stats, showNext }) {
  document.getElementById("result-icon").textContent  = icon;
  document.getElementById("result-title").textContent = title;

  // Build stats HTML
  const statsEl = document.getElementById("result-stats");
  statsEl.innerHTML = stats
    .map(([label, value]) => `
      <div class="stat-row">
        <span>${label}</span>
        <span class="stat-value">${value}</span>
      </div>`)
    .join("");

  // Show/hide the "Next Level" button
  const nextBtn = document.getElementById("next-level-btn");
  nextBtn.style.display = showNext ? "block" : "none";

  showScreen("result");
}

// ══════════════════════════════════════════════════════════════
//  Leaderboard
// ══════════════════════════════════════════════════════════════
async function loadAndShowLeaderboard() {
  showScreen("leaderboard");
  const listEl = document.getElementById("leaderboard-list");
  listEl.innerHTML = `<p class="loading-text">⏳ Loading...</p>`;

  const data = await MarioAPI.getLeaderboard(10);
  if (!data || data.length === 0) {
    listEl.innerHTML = `<p class="loading-text">No scores yet — be the first! 🎮</p>`;
    return;
  }

  const medals = ["🥇", "🥈", "🥉"];
  const rowClasses = ["gold", "silver", "bronze"];

  listEl.innerHTML = data
    .map((entry, i) => `
      <div class="lb-row ${rowClasses[i] || ''}">
        <span class="lb-rank">${medals[i] || (i + 1)}</span>
        <span class="lb-name">${entry.player_name}</span>
        <span class="lb-score">${Number(entry.score).toLocaleString()}</span>
        <span class="lb-level">Lvl ${entry.level_reached}</span>
      </div>`)
    .join("");
}

// ══════════════════════════════════════════════════════════════
//  Phaser → JS event handlers
// ══════════════════════════════════════════════════════════════
window.addEventListener("mario:levelComplete", async ({ detail }) => {
  // Sync state from scene result
  GameState.score      = detail.score;
  GameState.totalCoins = detail.totalCoins;

  const isLastLevel = GameState.currentLevel >= 10;

  showResultScreen({
    icon:     isLastLevel ? "🏆" : "⭐",
    title:    isLastLevel ? "GAME COMPLETE!" : "LEVEL COMPLETE!",
    stats: [
      ["Level",        `${detail.levelNumber} / 10`],
      ["Score",        detail.score.toLocaleString()],
      ["Coins",        detail.totalCoins],
      ["Time",         `${detail.timeElapsed}s`],
      ["Time Bonus",   `+${detail.timeBonus}`],
      ["Level Bonus",  `+${detail.levelBonus}`],
    ],
    showNext: !isLastLevel,
  });

  // Submit score to backend
  const timeSinceStart = Math.floor((Date.now() - GameState.gameStartTime) / 1000);
  await MarioAPI.submitScore({
    player_name:         GameState.playerName,
    score:               GameState.score,
    level_reached:       GameState.currentLevel,
    coins_collected:     GameState.totalCoins,
    time_taken_seconds:  timeSinceStart,
  });
  await MarioAPI.updateBestScore(GameState.playerName, GameState.score);
});

window.addEventListener("mario:death", async ({ detail }) => {
  GameState.score      = detail.score;
  GameState.totalCoins = detail.totalCoins;

  showResultScreen({
    icon:  "💀",
    title: "YOU FELL!",
    stats: [
      ["Level",  `${detail.levelNumber} / 10`],
      ["Score",  detail.score.toLocaleString()],
      ["Coins",  detail.totalCoins],
    ],
    showNext: false,
  });

  await MarioAPI.submitScore({
    player_name:         GameState.playerName,
    score:               GameState.score,
    level_reached:       GameState.currentLevel,
    coins_collected:     GameState.totalCoins,
    time_taken_seconds:  Math.floor((Date.now() - GameState.gameStartTime) / 1000),
  });
  await MarioAPI.updateBestScore(GameState.playerName, GameState.score);
});

window.addEventListener("mario:timeUp", async ({ detail }) => {
  GameState.score      = detail.score;
  GameState.totalCoins = detail.totalCoins;

  showResultScreen({
    icon:  "⏰",
    title: "TIME'S UP!",
    stats: [
      ["Level",  `${detail.levelNumber} / 10`],
      ["Score",  detail.score.toLocaleString()],
      ["Coins",  detail.totalCoins],
    ],
    showNext: false,
  });

  await MarioAPI.submitScore({
    player_name:         GameState.playerName,
    score:               GameState.score,
    level_reached:       GameState.currentLevel,
    coins_collected:     GameState.totalCoins,
    time_taken_seconds:  Math.floor((Date.now() - GameState.gameStartTime) / 1000),
  });
  await MarioAPI.updateBestScore(GameState.playerName, GameState.score);
});

// ══════════════════════════════════════════════════════════════
//  Button Event Listeners
// ══════════════════════════════════════════════════════════════

// ── Start Game ────────────────────────────────────────────────
document.getElementById("start-game-btn").addEventListener("click", async () => {
  const nameInput = document.getElementById("player-name-input");
  const name = nameInput.value.trim() || "Anonymous";
  GameState.playerName   = name;
  GameState.score        = 0;
  GameState.totalCoins   = 0;
  GameState.currentLevel = 1;
  GameState.gameStartTime = Date.now();

  // Register / fetch the player in the backend
  await MarioAPI.createOrGetPlayer(name);
  // Ensure levels are seeded on first play
  await MarioAPI.seedLevels();

  // Initialise Phaser (idempotent after first call)
  initPhaser();
  MarioHUD.init();

  showScreen("game");

  // Wait a tick for Phaser to initialise BootScene before starting
  setTimeout(() => startLevel(1), 400);
});

// ── Allow Enter key in name input ────────────────────────────
document.getElementById("player-name-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("start-game-btn").click();
});

// ── Leaderboard ───────────────────────────────────────────────
document.getElementById("view-leaderboard-btn").addEventListener("click", loadAndShowLeaderboard);
document.getElementById("close-leaderboard-btn").addEventListener("click", () => showScreen("title"));

// ── Next Level ────────────────────────────────────────────────
document.getElementById("next-level-btn").addEventListener("click", () => {
  showScreen("game");
  startLevel(GameState.currentLevel + 1);
});

// ── Retry ────────────────────────────────────────────────────
document.getElementById("retry-btn").addEventListener("click", () => {
  // Reset score for this attempt but keep coin total
  GameState.score = 0;
  GameState.gameStartTime = Date.now();
  showScreen("game");
  startLevel(GameState.currentLevel);
});

// ── Back to Menu ─────────────────────────────────────────────
document.getElementById("menu-btn").addEventListener("click", () => {
  showScreen("title");
});

// ── Responsive resize → notify Phaser ────────────────────────
window.addEventListener("resize", () => {
  if (GameState.phaserGame) {
    GameState.phaserGame.scale.resize(window.innerWidth, window.innerHeight - 50);
  }
});

// ══════════════════════════════════════════════════════════════
//  Init: add score-flash animation style dynamically
// ══════════════════════════════════════════════════════════════
(() => {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes score-flash {
      0%   { transform: scale(1.0); }
      40%  { transform: scale(1.3); color: #fff; }
      100% { transform: scale(1.0); }
    }
    .score-flash { animation: score-flash 0.35s ease-out; }
  `;
  document.head.appendChild(style);
})();
