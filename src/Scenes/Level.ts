import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Spawner from '../Entities/Spawner.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';
import Equation from '../MathLogic/Equation.js';

export default class Level extends Scene {
  private player: Player | null;

  private keyListener: KeyListener;

  private enemies: Enemy[];

  private spawner: Spawner;

  private spawner2: Spawner;

  private spawnTimer: number;

  private elapsedTime: number;

  private heartImage: HTMLImageElement;

  private backgroundImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.keyListener = new KeyListener();
    this.enemies = [];
    this.spawnTimer = 0;
    this.elapsedTime = 0;

    // Load heart image for health display
    this.heartImage = CanvasRenderer.loadNewImage('./Assets/pixelHeart.png');

    // Load background image
    this.backgroundImage = CanvasRenderer.loadNewImage('./Assets/Level1Background.png');

    // Create spawner with player at center and enemies at top-left area
    this.spawner = new Spawner(
      5.0,
      999,
      this.keyListener,
      new Vector2(boardSize.x / 2, boardSize.y / 2), // Player spawns at center
      boardSize,
      200, // Minimum spawn distance from player
      400 // Maximum spawn distance from player
    );

    // Create second spawner with different distance ranges
    this.spawner2 = new Spawner(
      5.0,
      999,
      this.keyListener,
      new Vector2(boardSize.x / 2, boardSize.y / 2), // Player spawns at center
      boardSize,
      150, // Minimum spawn distance from player
      350 // Maximum spawn distance from player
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
   * Updates the level state
   * @param delta - Time in milliseconds since last update
   */
  public update(delta: number): void {
    if (!this.player) {
      return;
    }

    // Track elapsed time in seconds
    this.elapsedTime += delta / 1000;

    this.player.update(delta / 1000);

    // Check if player has submitted an answer (after player.update which handles input)
    const currentInput: string = this.player.getCurrentInput();
    if (currentInput.length > 0 && this.player.wasAnswerSubmitted()) {
      // Check answer against all enemies
      let foundMatch: boolean = false;
      for (let i: number = this.enemies.length - 1; i >= 0; i--) {
        const enemy: Enemy | undefined = this.enemies[i];
        if (enemy && enemy.validateAnswer(currentInput)) {
          // Correct answer! Kill the enemy
          enemy.onEquationSolved();
          this.enemies.splice(i, 1);
          foundMatch = true;
          console.log('Correct answer! Enemy defeated.');
          break; // Only kill one enemy per answer
        }
      }
      if (!foundMatch) {
        console.log('Wrong answer!');
        this.player.clearInput();
      } else {
        // Clear the player's input immediately for correct answers
        this.player.clearInput();
      }
      this.player.resetAnswerSubmitted();
    }

    // Update spawn timer and spawn enemies at intervals
    this.spawnTimer += delta / 1000;
    if (this.spawnTimer >= 5.0) {
      // Spawn blobs from first spawner at random positions around player
      const blob1: Enemy | null = this.spawner.spawnBlob(this.player);
      if (blob1) {
        const equation1: Equation = EquationGenerator.generateEquation(1, OPERATORS);
        blob1.assignEquation(equation1);
        this.enemies.push(blob1);
      }
      // Spawn blobs from second spawner at random positions around player
      const blob2: Enemy | null = this.spawner2.spawnBlob(this.player);
      if (blob2) {
        const equation2: Equation = EquationGenerator.generateEquation(1, OPERATORS);
        blob2.assignEquation(equation2);
        this.enemies.push(blob2);
      }
      this.spawnTimer = 0;
    }

    // Cache player position once per frame to avoid repeated method calls
    const playerPosition: Vector2 | null = this.player ? this.player.getPosition() : null;

    // Update enemies
    this.enemies.forEach((enemy: Enemy) => {
      if (playerPosition) {
        enemy.pursue(playerPosition);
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

  /**
   * Gets the next scene to transition to
   * @returns the next scene or null
   */
  public getNextScene(): Scene | null {
    if (this.player && this.player.getCurrentHealth() <= 0) {
      return new SceneLose(this.boardSize);
    }
    return null;
  }

  /**
   * Renders the level
   * @param canvas - The canvas to render to
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    // Render background
    CanvasRenderer.drawImageScaled(canvas, this.backgroundImage, 0, 0, canvas.width, canvas.height);

    // Render enemies
    this.enemies.forEach((enemy: Enemy) => {
      enemy.render(ctx);
    });

    // Render player
    if (this.player) {
      this.player.render(ctx);

      // Render hearts for health display
      this.renderHearts(canvas);

      // Render UI
      CanvasRenderer.writeText(canvas, 'Time: ' + Math.floor(this.elapsedTime) + 's', this.boardSize.x - 20, 30, 'right');
    }
  }

  /**
   * Renders hearts based on player's current health
   * @param canvas - The canvas to render to
   */
  private renderHearts(canvas: HTMLCanvasElement): void {
    if (!this.player) {
      return;
    }

    const currentHealth: number = this.player.getCurrentHealth();
    const heartSize: number = 32; // 32x32 pixels per heart
    const heartSpacing: number = 10; // Space between hearts
    const startX: number = 20; // Starting x position (left margin)
    const startY: number = 10;// Starting y position (top margin)

    // Render hearts for current health
    for (let i: number = 0; i < currentHealth; i++) {
      const heartX: number = startX + (i * (heartSize + heartSpacing));
      CanvasRenderer.drawImageScaled(canvas, this.heartImage, heartX, startY, heartSize, heartSize);
    }
  }
}
