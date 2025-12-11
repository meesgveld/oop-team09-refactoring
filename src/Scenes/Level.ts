import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Spawner from '../Entities/Spawner.js';

export default class Level extends Scene {
  private player: Player | null;

  private keyListener: KeyListener;

  private enemies: Enemy[];

  private spawner: Spawner;

  private spawner2: Spawner;

  private spawnTimer: number;

  private elapsedTime: number;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.keyListener = new KeyListener();
    this.enemies = [];
    this.spawnTimer = 0;
    this.elapsedTime = 0;

    // Create spawner with player at center and enemies at top-left area
    this.spawner = new Spawner(
      5.0,
      999,
      this.keyListener,
      new Vector2(boardSize.x / 2, boardSize.y / 2), // Player spawns at center
      new Vector2(200, 200) // Enemy spawns at top-left area
    );

    // Create second spawner for top-right area
    this.spawner2 = new Spawner(
      5.0,
      999,
      this.keyListener,
      new Vector2(boardSize.x / 2, boardSize.y / 2), // Player position (not used)
      new Vector2(boardSize.x - 200, 200) // Enemy spawns at top-right area
    );

    // Spawn player
    this.player = this.spawner.spawnPlayer();
  }

  /**
   * Processes input from the keyboard
   * @param keyListener - The keyboard listener
   */
  public processInput(keyListener: KeyListener): void {
    void keyListener;
    void this;
  }

  /**
   * Updates the level
   * @param delta - Time elapsed since last update in milliseconds
   */
  public update(delta: number): void {
    if (!this.player) {
      return;
    }

    // Track elapsed time in seconds
    this.elapsedTime += delta / 1000;

    this.player.update(delta / 1000);

    // Update spawn timer and spawn enemies at intervals
    this.spawnTimer += delta / 1000;
    if (this.spawnTimer >= 5.0) {
      // Spawn blobs from first spawner (top-left)
      const blob1: Enemy | null = this.spawner.spawnBlob();
      if (blob1) {
        this.enemies.push(blob1);
      }
      // Spawn blobs from second spawner (top-right)
      const blob2: Enemy | null = this.spawner2.spawnBlob();
      if (blob2) {
        this.enemies.push(blob2);
      }
      this.spawnTimer = 0;
    }

    // Update enemies
    this.enemies.forEach((enemy: Enemy) => {
      if (this.player) {
        enemy.pursue(this.player.getPosition());
      }
      enemy.update(delta / 1000);
    });

    // Check collisions between player and enemies
    for (let i: number = this.enemies.length - 1; i >= 0; i--) {
      const enemy: Enemy | undefined = this.enemies[i];
      if (enemy && this.player && this.player.checkCollision(enemy)) {
        // Handle collision - player takes damage and enemy dies
        this.player.takeDamage(1);
        enemy.kill();
        this.enemies.splice(i, 1);
        console.log('Player hit enemy! Health:', this.player.getCurrentHealth());
      }
    }

    // Remove dead enemies that died outside of collision (player attacks)
    for (let i: number = this.enemies.length - 1; i >= 0; i--) {
      const enemy: Enemy | undefined = this.enemies[i];
      if (enemy && enemy.getCurrentHealth() <= 0) {
        this.enemies.splice(i, 1);
      }
    }

    return;
  }

  public getNextScene(): Scene | null {
    if (this.player && this.player.getCurrentHealth() <= 0) {
      return new SceneLose(this.boardSize);
    }
    return null;
  }

  /**
   * Renders the level to the canvas
   * @param canvas - The HTML canvas element
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    // Render enemies
    this.enemies.forEach((enemy: Enemy) => {
      enemy.render(ctx);
    });

    // Render player
    if (this.player) {
      this.player.render(ctx);

      // Render UI
      CanvasRenderer.writeText(canvas, 'Time: ' + Math.floor(this.elapsedTime) + 's', this.boardSize.x / 2, this.boardSize.y / 2 - 80);
      CanvasRenderer.writeText(canvas, 'Health: ' + this.player.getCurrentHealth(), this.boardSize.x / 2, this.boardSize.y / 2 - 20);
    }
  }
}
