/**
 * api.js — Frontend API Client
 * ============================================================
 * Centralises all HTTP calls to the FastAPI backend.
 * All functions are async and return plain JS objects.
 * The BASE_URL auto-detects dev vs prod by looking at the
 * hostname, but can be overridden via the global constant.
 * ============================================================
 */

const API_BASE =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8000"
    : "/api-backend"; // production reverse-proxy path (nginx)

const MarioAPI = (() => {
  /** Generic fetch wrapper with JSON parsing and basic error handling. */
  async function _request(method, path, body = null) {
    const options = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) options.body = JSON.stringify(body);
    try {
      const res = await fetch(`${API_BASE}${path}`, options);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error(`[API] ${method} ${path} → ${res.status}`, err);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.warn("[API] Network error — running in offline mode?", e.message);
      return null;
    }
  }

  return {
    // ── Players ─────────────────────────────────────────────
    /**
     * Creates a new player or returns the existing one.
     * @param {string} name
     */
    async createOrGetPlayer(name) {
      return _request("POST", "/api/players/", { player_name: name });
    },

    /**
     * Updates the player's best score after a game run.
     * @param {string} name
     * @param {number} score
     */
    async updateBestScore(name, score) {
      return _request("PATCH", `/api/players/${encodeURIComponent(name)}/score?new_score=${score}`);
    },

    // ── Levels ──────────────────────────────────────────────
    /**
     * Fetches the full tile map data for a given level number.
     * @param {number} levelNumber  1‑10
     * @returns {Promise<object|null>}
     */
    async getLevel(levelNumber) {
      return _request("GET", `/api/levels/${levelNumber}`);
    },

    /**
     * Seeds all 10 levels into MongoDB (idempotent).
     * Call once on first deployment.
     */
    async seedLevels() {
      return _request("POST", "/api/levels/seed");
    },

    // ── Scores ──────────────────────────────────────────────
    /**
     * Submits a completed-game score to the backend.
     * @param {object} scoreData
     */
    async submitScore(scoreData) {
      return _request("POST", "/api/scores/", scoreData);
    },

    /**
     * Fetches top-N scores for the leaderboard screen.
     * @param {number} limit Default 10
     */
    async getLeaderboard(limit = 10) {
      return _request("GET", `/api/scores/leaderboard?limit=${limit}`);
    },
  };
})();
