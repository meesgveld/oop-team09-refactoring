import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneWin from './SceneWin.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Spawner from '../Entities/Spawner.js';

export default class Level extends Scene {
  private winning: boolean;

  private player: Player | null;

  private keyListener: KeyListener;

  private enemies: Enemy[];

  private spawner: Spawner;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.winning = false;
    this.keyListener = new KeyListener();
    this.enemies = [];

    // Create spawner with player at center and enemies at top-left area
    this.spawner = new Spawner(
      1.0,
      1,
      this.keyListener,
      new Vector2(boardSize.x / 2, boardSize.y / 2), // Player spawns at center
      new Vector2(200, 200) // Enemy spawns at top-left area
    );

    // Spawn player
    this.player = this.spawner.spawnPlayer();

    // Spawn 1 enemy
    const enemy: Enemy | null = this.spawner.spawnEnemy();
    if (enemy) {
      this.enemies.push(enemy);
    }
  }

  /**
   * Processes input from the keyboard
   * @param keyListener - The keyboard listener
   */
  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_X)) {
      this.winning = true;
    }
  }

  /**
   * Updates the level
   * @param delta - Time elapsed since last update in milliseconds
   */
  public update(delta: number): void {
    if (!this.player) {
      return;
    }

    this.player.update(delta / 1000);

    // Update enemies
    this.enemies.forEach((enemy: Enemy) => {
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

    return;
  }

  public getNextScene(): Scene | null {
    if (this.winning) {
      return new SceneWin(this.boardSize);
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
    }

    // Render UI
    CanvasRenderer.writeText(canvas, 'Press X to win', this.boardSize.x / 2, this.boardSize.y / 2 - 80);
    if (this.player) {
      CanvasRenderer.writeText(canvas, 'Health: ' + this.player.getCurrentHealth(), this.boardSize.x / 2, this.boardSize.y / 2 - 20);
    }
  }
}
