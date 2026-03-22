/**
 * hud.js — HUD (Heads-Up Display) Controller
 * ============================================================
 * Manages all the DOM elements overlaid on top of the
 * Phaser canvas: score, coins, level indicator, and timer.
 * Exported as a plain object singleton (MarioHUD).
 * ============================================================
 */

const MarioHUD = (() => {
  // Cached DOM references (populated on init)
  let _elPlayer, _elScore, _elCoins, _elLevel, _elTimer;

  /** One-time init: cache all HUD DOM elements. */
  function init() {
    _elPlayer = document.getElementById("hud-player");
    _elScore  = document.getElementById("hud-score");
    _elCoins  = document.getElementById("hud-coins");
    _elLevel  = document.getElementById("hud-level");
    _elTimer  = document.getElementById("hud-timer");
  }

  /** @param {string} name */
  function setPlayer(name)  { if (_elPlayer) _elPlayer.textContent = name; }

  /** @param {number} score */
  function setScore(score)  {
    if (!_elScore) return;
    _elScore.textContent = score.toLocaleString();
    // Brief flash animation on score change
    _elScore.classList.remove("score-flash");
    void _elScore.offsetWidth; // force reflow to restart animation
    _elScore.classList.add("score-flash");
  }

  /** @param {number} coins */
  function setCoins(coins)  { if (_elCoins) _elCoins.textContent = `🪙 ${coins}`; }

  /**
   * @param {number} current  current level number (1-indexed)
   * @param {number} total    total levels (10)
   */
  function setLevel(current, total) {
    if (_elLevel) _elLevel.textContent = `${current} / ${total}`;
  }

  /**
   * Updates the timer display.
   * @param {number} secondsRemaining  Negative means no limit.
   */
  function setTimer(secondsRemaining) {
    if (!_elTimer) return;
    if (secondsRemaining < 0) {
      _elTimer.textContent = "∞";
      return;
    }
    const m = Math.floor(secondsRemaining / 60).toString().padStart(2, "0");
    const s = (secondsRemaining % 60).toString().padStart(2, "0");
    _elTimer.textContent = `${m}:${s}`;
    // Flash red when time is low
    _elTimer.style.color = secondsRemaining <= 15 ? "#ea4335" : "";
  }

  return { init, setPlayer, setScore, setCoins, setLevel, setTimer };
})();
