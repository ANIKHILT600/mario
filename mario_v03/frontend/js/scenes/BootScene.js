/**
 * BootScene.js — Phaser Boot / Preload Scene
 * ============================================================
 * Generates all game assets procedurally using Phaser Graphics.
 * No external image files are needed — everything is drawn
 * programmatically as coloured rectangles and circles.
 *
 * The player uses a simple coloured rectangle (not a spritesheet)
 * for maximum compatibility across all browsers.
 * ============================================================
 */

class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload() {
    // All assets generated in create(); nothing to load from disk.
  }

  create() {
    this._generateAllTextures();
    // Transition to game scene after a short pause
    this.time.delayedCall(200, () => {
      this.scene.start("GameScene");
    });
  }

  // ── Private helpers ──────────────────────────────────────────

  _generateAllTextures() {
    this._makeTile("tile_ground",   0x8b5e3c, 0xa0714e, 0x6b4423);
    this._makeTile("tile_platform", 0x3d6b9e, 0x5a8fc4, 0x2a4f7a);
    this._makePlayerTexture();
    this._makeCoinTexture();
    this._makeGoalTexture();
    this._makeCloudTexture();
    this._makeParticleTexture();
  }

  /**
   * Creates a 48×48 tile texture with a main colour,
   * a lighter top edge, and a darker bottom edge.
   * @param {string} key   Texture key
   * @param {number} base  Base hexadecimal colour
   * @param {number} top   Top highlight colour
   * @param {number} bot   Bottom shadow colour
   */
  _makeTile(key, base, top, bot) {
    const SIZE = 48;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(base).fillRect(0, 0, SIZE, SIZE);
    g.fillStyle(top).fillRect(0, 0, SIZE, 8);
    g.fillStyle(bot).fillRect(0, SIZE - 4, SIZE, 4);
    g.lineStyle(1, 0x000000, 0.15).strokeRect(0, 0, SIZE, SIZE);
    g.generateTexture(key, SIZE, SIZE);
    g.destroy();
  }

  /**
   * Creates the player texture as a simple coloured humanoid
   * sprite (32×44 px). No spritesheet — just a single frame.
   * Uses a static single-key texture for simplicity.
   */
  _makePlayerTexture() {
    const W = 32, H = 44;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Shoes / legs
    g.fillStyle(0x4a2c17).fillRect(6, H - 10, 8, 10);   // left shoe
    g.fillStyle(0x4a2c17).fillRect(18, H - 10, 8, 10);  // right shoe

    // Overalls (lower body)
    g.fillStyle(0x1a4fa8).fillRect(6, H - 20, 20, 12);

    // Shirt / upper body  (Google Blue overalls)
    g.fillStyle(0x1a4fa8).fillRect(4, H - 32, 24, 14);

    // Skin — face
    g.fillStyle(0xf5c17a).fillRect(6, H - 44, 20, 14);

    // Hat (Google Red)
    g.fillStyle(0xc62828).fillRect(4, H - 48, 24, 6);
    g.fillStyle(0xc62828).fillRect(6, H - 52, 20, 6);

    // Eyes
    g.fillStyle(0x000000).fillRect(9,  H - 40, 4, 4);
    g.fillStyle(0x000000).fillRect(19, H - 40, 4, 4);
    // Eye whites / shine
    g.fillStyle(0xffffff).fillRect(9,  H - 40, 2, 2);
    g.fillStyle(0xffffff).fillRect(19, H - 40, 2, 2);

    // Moustache
    g.fillStyle(0x3d2000).fillRect(10, H - 35, 12, 3);

    g.generateTexture("player", W, H);
    g.destroy();
  }

  /** Gold coin texture (circle). */
  _makeCoinTexture() {
    const SIZE = 28;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffd700).fillCircle(SIZE / 2, SIZE / 2, SIZE / 2 - 1);
    g.fillStyle(0xffec80).fillCircle(SIZE / 2 - 3, SIZE / 2 - 3, SIZE / 6);
    g.lineStyle(2, 0xb8860b, 1).strokeCircle(SIZE / 2, SIZE / 2, SIZE / 2 - 1);
    g.generateTexture("coin", SIZE, SIZE);
    g.destroy();
  }

  /** Goal flag (pole + triangular flag). */
  _makeGoalTexture() {
    const W = 24, H = 48;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xcccccc).fillRect(10, 0, 4, H);        // pole
    g.fillStyle(0x34a853)                               // flag (green)
      .fillTriangle(14, 2, 14, 22, 28, 12);
    g.fillStyle(0xffd700).fillRect(8, H - 4, 8, 4);    // base ball
    g.generateTexture("goal_flag", W + 10, H);
    g.destroy();
  }

  /** White fluffy cloud for background. */
  _makeCloudTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 0.85);
    g.fillRoundedRect(0, 20, 80, 28, 14);
    g.fillRoundedRect(18, 4,  50, 28, 14);
    g.generateTexture("cloud", 82, 50);
    g.destroy();
  }

  /** Small square for coin particle effect. */
  _makeParticleTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffd700).fillRect(0, 0, 6, 6);
    g.generateTexture("particle_coin", 6, 6);
    g.destroy();
  }
}
