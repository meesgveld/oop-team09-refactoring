import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import SceneWin from './SceneWin.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';

export default class Level extends Scene {
  private timer: number;

  private winning: boolean;

  private player: Player;

  private keyListener: KeyListener;

  private enemies: Enemy[];

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.timer = 5000;
    this.winning = false;
    this.keyListener = new KeyListener();
    
    // Create player at center of screen
    this.player = new Player(
      new Vector2(boardSize.x / 2, boardSize.y / 2),
      new Vector2(0, 0),
      0,
      100,
      200,
      this.keyListener
    );

    // Create some enemies for testing collision
    this.enemies = [
      new Enemy(
        new Vector2(200, 200),
        new Vector2(0, 0),
        0,
        48,
        48,
        50,
        100,
        50,
        10
      ),
      new Enemy(
        new Vector2(600, 400),
        new Vector2(0, 0),
        0,
        48,
        48,
        50,
        100,
        50,
        10
      )
    ];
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
    this.timer -= delta;
    this.player.update(delta / 1000);

    // Update enemies
    this.enemies.forEach((enemy: Enemy) => {
      enemy.update(delta / 1000);
    });

    // Check collisions between player and enemies
    this.enemies.forEach((enemy: Enemy) => {
      if (this.player.checkCollision(enemy)) {
        // Handle collision - player takes damage
        this.player.takeDamage(10);
        console.log('Player hit enemy! Health:', this.player.getCurrentHealth());
      }
    });

    return;
  }

  public getNextScene(): Scene | null {
    if (this.winning) {
      return new SceneWin(this.boardSize);
    }
    if (this.timer <= 0) {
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
    this.player.render(ctx);

    // Render UI
    CanvasRenderer.writeText(canvas, 'Press X to win', this.boardSize.x / 2, this.boardSize.y / 2 - 80);
    CanvasRenderer.writeText(canvas, 'Time left: ' + Math.ceil(this.timer / 1000), this.boardSize.x / 2, this.boardSize.y / 2 - 50);
    CanvasRenderer.writeText(canvas, 'Health: ' + this.player.getCurrentHealth(), this.boardSize.x / 2, this.boardSize.y / 2 - 20);
  }
}
