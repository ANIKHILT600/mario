/**
 * GameScene.js — Main Phaser Game Scene
 * ============================================================
 * This is the core gameplay scene. Responsibilities:
 *
 *   1. Load the current level's tile_map from the backend API
 *   2. Build the static tile map into Phaser StaticGroups
 *   3. Spawn coins and the goal flag from the map data
 *   4. Create and control the player character (physics body)
 *   5. Handle collisions (player ↔ tiles, player ↔ coins, player ↔ goal)
 *   6. Manage the level timer
 *   7. Handle falling off the map (player death)
 *   8. Emit game events (level complete / fail) back to game.js
 *
 * Physics: Phaser Arcade Physics (simple AABB — perfect for platformers)
 * Camera: Follows the player horizontally
 * ============================================================
 */

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });

    // ── State ────────────────────────────────────────────────
    this.levelData    = null;   // JSON from backend
    this.currentLevel = 1;      // which level number to load
    this.score        = 0;      // running score this run
    this.coins        = 0;      // coins collected this level
    this.totalCoins   = 0;      // coins collected across all levels
    this.playerName   = "";     // set by game.js before scene starts
    this.startTime    = 0;      // Date.now() when level started
    this.timerSeconds = 0;      // countdown (from levelData.time_limit_seconds)
    this._timerEvent  = null;   // Phaser TimerEvent reference

    // ── Phaser Groups ────────────────────────────────────────
    this.groundGroup   = null;  // StaticGroup for type-1 tiles
    this.platformGroup = null;  // StaticGroup for type-2 tiles
    this.coinsGroup    = null;  // Group for coin sprites
    this.goalSprite    = null;  // Goal flag sprite

    // ── Player ───────────────────────────────────────────────
    this.player        = null;
    this.cursors       = null;  // Phaser cursor keys
    this.wasdKeys      = null;  // WASD alternative controls
    this.spaceKey      = null;
    this.canDoubleJump = false; // double-jump state flag
    this.hasDoubleJumped = false;

    // ── Camera ───────────────────────────────────────────────
    this.worldWidth    = 0;     // computed from level tile map
  }

  // ════════════════════════════════════════════════════════════
  //  Phaser lifecycle: init — called before create with scene data
  // ════════════════════════════════════════════════════════════
  init(data) {
    // game.js passes { levelNumber, playerName, score, totalCoins }
    this.currentLevel = data.levelNumber  || 1;
    this.playerName   = data.playerName   || "Player";
    this.score        = data.score        || 0;
    this.totalCoins   = data.totalCoins   || 0;
    this.coins        = 0; // reset per-level coin count

    // Reset interaction state flags for the new level
    this._goalReached = false;
    this._died        = false;
  }

  // ════════════════════════════════════════════════════════════
  //  Phaser lifecycle: create
  // ════════════════════════════════════════════════════════════
  async create() {
    // ── 1. Fetch level data ──────────────────────────────────
    this.levelData = await MarioAPI.getLevel(this.currentLevel);

    // Fallback: If API is down, use a hardcoded minimal level so
    // the game remains playable even without a backend connection.
    if (!this.levelData) {
      console.warn("[GameScene] API unavailable — using fallback level");
      this.levelData = this._getFallbackLevel(this.currentLevel);
    }

    const { tile_map, map_width, map_height, tile_size = 48, background_color,
            player_start_x, player_start_y, goal_x, goal_y,
            time_limit_seconds, score_multiplier } = this.levelData;

    this.worldWidth = map_width * tile_size;
    const worldHeight = map_height * tile_size;
    const cameraHeight = this.cameras.main.height;

    // ── 2. Background color ──────────────────────────────────
    this.cameras.main.setBackgroundColor(background_color || "#5c94fc");

    // ── 3. Set world + camera bounds ─────────────────────────
    // Allow player to fall well below the map without immediately disappearing
    this.physics.world.setBounds(0, 0, this.worldWidth, worldHeight + 600);
    this.cameras.main.setBounds(0, 0, this.worldWidth, Math.max(worldHeight + 200, cameraHeight));

    // ── 4. Build tile map ────────────────────────────────────
    this.groundGroup   = this.physics.add.staticGroup();
    this.platformGroup = this.physics.add.staticGroup();
    this.coinsGroup    = this.physics.add.group();

    for (let row = 0; row < map_height; row++) {
      for (let col = 0; col < map_width; col++) {
        const tile = tile_map[row][col];
        const x = col * tile_size + tile_size / 2;
        const y = row * tile_size + tile_size / 2;

        if (tile === 1) {
          // Solid ground
          const t = this.groundGroup.create(x, y, "tile_ground");
          t.setDisplaySize(tile_size, tile_size).refreshBody();
        } else if (tile === 2) {
          // Floating platform
          const t = this.platformGroup.create(x, y, "tile_platform");
          t.setDisplaySize(tile_size, tile_size).refreshBody();
        } else if (tile === 3) {
          // Coin — added to physics group for overlap detection
          const coin = this.coinsGroup.create(x, y, "coin");
          coin.setDisplaySize(28, 28);
          coin.body.allowGravity = false;
          // Floating bob animation
          this.tweens.add({
            targets: coin, y: y - 8, duration: 800,
            yoyo: true, repeat: -1, ease: "Sine.easeInOut",
            delay: (row * 100 + col * 50) % 600, // stagger per tile
          });
        } else if (tile === 4) {
          // Goal flag
          this.goalSprite = this.physics.add.sprite(x, y, "goal_flag");
          this.goalSprite.body.allowGravity = false;
          
          // Set a huge vertical physics bounding box so the player hits it 
          // whether they jump over it or just walk near its base.
          this.goalSprite.body.setSize(32, tile_size * 8);
          this.goalSprite.body.setOffset(0, -tile_size * 6);

          // Wave animation
          this.tweens.add({
            targets: this.goalSprite, scaleX: 0.9,
            duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
          });
        }
      }
    }

    // ── 5. Spawn player ──────────────────────────────────────
    const px = player_start_x * tile_size + tile_size / 2;
    const py = player_start_y * tile_size;

    this.player = this.physics.add.sprite(px, py, "player");
    this.player.setDisplaySize(28, 44);
    this.player.setBounce(0.05);
    this.player.setCollideWorldBounds(true);
    this.player.setGravityY(100); // extra gravity for snappier feel

    // ── 6. Player visual effects (tween-based, no spritesheet needed) ──
    // Slight scale pulse when walking — gives the feel of animation
    // without needing multiple frames.

    // ── 7. Colliders ──────────────────────────────────────────
    this.physics.add.collider(this.player, this.groundGroup);
    this.physics.add.collider(this.player, this.platformGroup, this._onPlatformCollide, null, this);
    this.physics.add.overlap(this.player, this.coinsGroup, this._collectCoin, null, this);
    if (this.goalSprite) {
      this.physics.add.overlap(this.player, this.goalSprite, this._reachGoal, null, this);
    }

    // ── 8. Camera follow ─────────────────────────────────────
    // Note: vertical lerp (0.08) added so the camera tracks jumps and falls!
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // ── 9. Input keys ─────────────────────────────────────────
    this.cursors  = this.input.keyboard.createCursorKeys();
    this.wasdKeys = this.input.keyboard.addKeys({ up: "W", left: "A", right: "D" });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // ── 10. Decorative clouds (parallax) ─────────────────────
    this._spawnClouds();

    // ── 11. Timer ─────────────────────────────────────────────
    this.timerSeconds = time_limit_seconds || 120;
    this.startTime    = Date.now();
    this._startTimer();

    // ── 12. Update HUD ────────────────────────────────────────
    MarioHUD.setPlayer(this.playerName);
    MarioHUD.setScore(this.score);
    MarioHUD.setCoins(this.totalCoins);
    MarioHUD.setLevel(this.currentLevel, 10);
    MarioHUD.setTimer(this.timerSeconds);

    // ── 13. Particle emitter for coin collection ──────────────
    this._coinParticles = this.add.particles(0, 0, "particle_coin", {
      speed: { min: 80, max: 180 },
      angle: { min: 240, max: 300 },
      scale: { start: 1.0, end: 0 },
      lifespan: 500,
      gravityY: 400,
      emitting: false,
    });

    // ── 14. Level title banner ────────────────────────────────
    this._showLevelBanner();
  }

  // ════════════════════════════════════════════════════════════
  //  Phaser lifecycle: update — runs every frame (~60fps)
  // ════════════════════════════════════════════════════════════
  update() {
    if (!this.player || !this.player.active) return;

    const onGround = this.player.body.blocked.down;
    const leftKey  = this.cursors.left.isDown  || this.wasdKeys.left.isDown;
    const rightKey = this.cursors.right.isDown || this.wasdKeys.right.isDown;
    const jumpKey  = Phaser.Input.Keyboard.JustDown(this.cursors.up)
                  || Phaser.Input.Keyboard.JustDown(this.wasdKeys.up)
                  || Phaser.Input.Keyboard.JustDown(this.spaceKey)
                  || Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('W'));

    // ── Reset double-jump when landing ───────────────────────
    if (onGround) {
      this.hasDoubleJumped = false;
      this.canDoubleJump   = true;
    }

    // ── Horizontal movement ───────────────────────────────────
    const SPEED = 220;
    if (leftKey) {
      this.player.setVelocityX(-SPEED);
      this.player.setFlipX(true);
      // Squish/stretch walking effect
      if (onGround) this.player.setScale(0.95 + Math.sin(this.time.now / 80) * 0.05, 1.0);
    } else if (rightKey) {
      this.player.setVelocityX(SPEED);
      this.player.setFlipX(false);
      if (onGround) this.player.setScale(0.95 + Math.sin(this.time.now / 80) * 0.05, 1.0);
    } else {
      this.player.setVelocityX(0);
      if (onGround) this.player.setScale(1.0, 1.0);
    }

    // ── Jump + Double-jump ────────────────────────────────────
    const JUMP_VEL = -520;
    if (jumpKey) {
      if (onGround) {
        this.player.setVelocityY(JUMP_VEL);
        // Squash on jump (stretch vertically)
        this.player.setScale(0.85, 1.15);
        this.time.delayedCall(100, () => { if (this.player?.active) this.player.setScale(1, 1); });
      } else if (this.canDoubleJump && !this.hasDoubleJumped) {
        // Double jump — slightly weaker
        this.player.setVelocityY(JUMP_VEL * 0.85);
        this.hasDoubleJumped = true;
        this.canDoubleJump   = false;
        // Visual flash feedback + spin
        this.cameras.main.flash(80, 255, 255, 100);
        this.player.setScale(1.1, 0.9);
        this.time.delayedCall(100, () => { if (this.player?.active) this.player.setScale(1, 1); });
      }
    }

    // ── Visual tilt feedback for jump ─────────────────────────
    // Tilt sprite slightly when in the air for visual polish
    if (!onGround) {
      this.player.setAngle(this.player.body.velocity.x > 0 ? 8 : (this.player.body.velocity.x < 0 ? -8 : 0));
    } else {
      this.player.setAngle(0);
    }

    // ── Death: fell below the world ───────────────────────────
    const worldBottom = this.levelData.map_height * (this.levelData.tile_size || 48);
    // Player dies if they fall off the map (giving them 200px of grace area)
    if (this.player.y > worldBottom + 200) {
      this._onPlayerDied();
    }
  }

  // ════════════════════════════════════════════════════════════
  //  Event Handlers
  // ════════════════════════════════════════════════════════════

  /**
   * Platform one-way collision — player can jump up through platforms
   * from below (classic Mario behaviour).
   */
  _onPlatformCollide(player, platform) {
    // Only block when player is coming FROM above (falling down)
    if (player.body.velocity.y < 0) {
      platform.body.checkCollision.down = false;
    } else {
      platform.body.checkCollision.down = true;
    }
  }

  /**
   * Called when the player overlaps a coin object.
   * Destroys the coin, adds score, fires particles, updates HUD.
   */
  _collectCoin(player, coin) {
    // Burst particle effect at the coin's position
    this._coinParticles.emitParticleAt(coin.x, coin.y, 6);
    coin.destroy();
    this.coins++;
    this.totalCoins++;
    // Score: 100 × level multiplier per coin
    const coinScore = Math.floor(100 * (this.levelData.score_multiplier || 1));
    this.score += coinScore;
    MarioHUD.setScore(this.score);
    MarioHUD.setCoins(this.totalCoins);
    // Floating "+100" text effect
    this._showFloatingText(coin.x, coin.y, `+${coinScore}`, "#ffd700");
  }

  /** Called when the player reaches the goal flag. */
  _reachGoal(player, goal) {
    if (this._goalReached) return; // prevent double-trigger
    this._goalReached = true;

    // Stop the timer
    if (this._timerEvent) this._timerEvent.remove();

    // Time bonus: remaining seconds × multiplier × 10
    const timeElapsed  = Math.floor((Date.now() - this.startTime) / 1000);
    const timeBonus    = Math.max(0, this.timerSeconds - timeElapsed) * 10 * (this.levelData.score_multiplier || 1);
    this.score        += Math.floor(timeBonus);

    // Level completion score bonus
    const levelBonus = 500 * this.currentLevel;
    this.score += levelBonus;

    // Win effect
    this.cameras.main.flash(300, 255, 215, 0);
    this.cameras.main.shake(200, 0.01);

    // Pause briefly then show result
    this.time.delayedCall(600, () => {
      this.scene.pause();
      // Dispatch a custom event picked up by game.js
      window.dispatchEvent(new CustomEvent("mario:levelComplete", {
        detail: {
          levelNumber:  this.currentLevel,
          score:        this.score,
          totalCoins:   this.totalCoins,
          timeElapsed,
          timeBonus:    Math.floor(timeBonus),
          levelBonus,
        },
      }));
    });
  }

  /** Called when the player falls into a pit. */
  _onPlayerDied() {
    if (this._died) return;
    this._died = true;
    if (this._timerEvent) this._timerEvent.remove();

    this.cameras.main.shake(300, 0.02);
    this.cameras.main.flash(300, 255, 0, 0);
    this.player.setActive(false).setVisible(false);

    this.time.delayedCall(700, () => {
      this.scene.pause();
      window.dispatchEvent(new CustomEvent("mario:death", {
        detail: {
          levelNumber: this.currentLevel,
          score:       this.score,
          totalCoins:  this.totalCoins,
        },
      }));
    });
  }

  /** Called when the countdown hits zero. */
  _onTimeUp() {
    if (this._died || this._goalReached) return;
    this._died = true;
    this.cameras.main.shake(400, 0.015);
    this.time.delayedCall(800, () => {
      this.scene.pause();
      window.dispatchEvent(new CustomEvent("mario:timeUp", {
        detail: { levelNumber: this.currentLevel, score: this.score, totalCoins: this.totalCoins },
      }));
    });
  }

  // ════════════════════════════════════════════════════════════
  //  Timer
  // ════════════════════════════════════════════════════════════
  _startTimer() {
    this._timerEvent = this.time.addEvent({
      delay: 1000,
      repeat: this.timerSeconds - 1,
      callback: () => {
        this.timerSeconds--;
        MarioHUD.setTimer(this.timerSeconds);
        if (this.timerSeconds <= 0) this._onTimeUp();
      },
    });
  }

  // ════════════════════════════════════════════════════════════
  //  Visual Extras
  // ════════════════════════════════════════════════════════════

  /** Floating score text that rises and fades out. */
  _showFloatingText(x, y, text, color = "#fff") {
    const txt = this.add
      .text(x, y - 16, text, { fontFamily: "'Press Start 2P'", fontSize: "10px", color })
      .setOrigin(0.5)
      .setDepth(100);
    this.tweens.add({
      targets: txt, y: y - 60, alpha: 0,
      duration: 900, ease: "Cubic.easeOut",
      onComplete: () => txt.destroy(),
    });
  }

  /** Decorative cloud sprites for the background. */
  _spawnClouds() {
    // "cloud" texture was already created in BootScene._makeCloudTexture()
    const numClouds = Math.floor(this.worldWidth / 300);
    for (let i = 0; i < numClouds; i++) {
      const cx = Phaser.Math.Between(50, this.worldWidth - 50);
      const cy = Phaser.Math.Between(20, 120);
      const cloud = this.add.image(cx, cy, "cloud").setScrollFactor(0.3).setAlpha(0.7);
      this.tweens.add({
        targets: cloud, x: cx + 40,
        duration: Phaser.Math.Between(8000, 14000),
        yoyo: true, repeat: -1, ease: "Sine.easeInOut",
      });
    }
  }

  /** Banner showing the level title at the start. */
  _showLevelBanner() {
    const { width, height } = this.scale;
    const bg = this.add
      .rectangle(width / 2, height / 2, 400, 80, 0x000000, 0.7)
      .setScrollFactor(0).setDepth(200);
    const text = this.add
      .text(width / 2, height / 2, `LEVEL ${this.currentLevel}: ${this.levelData.title}`, {
        fontFamily: "'Press Start 2P'",
        fontSize:   "11px",
        color:      "#fbbc04",
        align:      "center",
      })
      .setOrigin(0.5).setScrollFactor(0).setDepth(201);

    this.time.delayedCall(2200, () => {
      this.tweens.add({
        targets: [bg, text], alpha: 0, duration: 600,
        onComplete: () => { bg.destroy(); text.destroy(); },
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  //  Offline Fallback Level
  // ════════════════════════════════════════════════════════════
  /**
   * Returns a minimal hardcoded level when the API is unreachable.
   * Ensures the game is always playable even without a backend.
   */
  _getFallbackLevel(levelNum) {
    const W = 20, H = 14, TS = 48;
    const map = Array.from({ length: H }, () => Array(W).fill(0));
    // Ground rows
    for (let c = 0; c < W; c++) { map[H - 1][c] = 1; map[H - 2][c] = 1; }
    // Gaps
    [6, 7, 12, 13].forEach(c => { map[H - 1][c] = 0; map[H - 2][c] = 0; });
    // Platform
    [8, 9, 10].forEach(c => map[H - 6][c] = 2);
    // Coins
    [[H - 3, 3], [H - 3, 10], [H - 3, 16]].forEach(([r, c]) => map[r][c] = 3);
    // Goal
    map[H - 3][W - 2] = 4;

    return {
      level_number: levelNum,
      title: `Level ${levelNum} (Offline)`,
      background_color: "#5c94fc",
      tile_size: TS,
      map_width: W,
      map_height: H,
      player_start_x: 1,
      player_start_y: H - 3,
      goal_x: W - 2,
      goal_y: H - 2,
      score_multiplier: levelNum * 0.5,
      time_limit_seconds: Math.max(60, 200 - levelNum * 10),
      tile_map: map,
    };
  }
}
