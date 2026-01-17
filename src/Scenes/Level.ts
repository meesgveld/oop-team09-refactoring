import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Spawner from '../Entities/Spawner.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';
import Equation from '../MathLogic/Equation.js';
import Key from '../Entities/Key.js';
import Chest from '../Entities/Chest.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';

export default class Level extends Scene {
  private player: Player | null;
  private grid: Grid;
  private floorData: Floor1;
  private keyListener: KeyListener;

  private enemies: Enemy[];

  private spawner: Spawner;

  private spawner2: Spawner;

  private spawnTimer: number;

  private elapsedTime: number;

  private key: Key | null = null;

  private chest: Chest;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.keyListener = new KeyListener();
    this.floorData = new Floor1();

    this.grid = new Grid(
      this.floorData.getColumns(),
      this.floorData.getRows(),
      this.floorData.getCollisions(),
    );

    const spawnGridPos: Vector2 = new Vector2(7, 8);

    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      boardSize,
      3,
      4,
      this.keyListener,
    );

    // Spawn player
    this.player = this.spawner.spawnPlayer();

    this.chest = new Chest(new Vector2(5, 5));
  }

  public override update(delta: number): void {
    if (this.player) {
      this.player.update(delta);
    }
  }

  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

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
      } else {
        // Clear the player's input immediately for correct answers
        this.player.clearInput();
      }
      this.player.resetAnswerSubmitted();

      const spawnedKey: Key | null = this.chest.update(this.player);
      if (spawnedKey && !this.key){
        this.key = spawnedKey;
      }

      if (this.key){
        this.key.update(delta / 1000, this.player);
        if (this.key.isCollected()) {
          this.key = null;
        }
      }
    }
    const bg: HTMLImageElement = this.floorData.getBackground();
    const fg: HTMLImageElement = this.floorData.getForeground();

    const renderW: number = bg.width;
    const renderH: number = bg.height;

    ctx.save();

    const baseZoom: number = Math.min(canvas.width / renderW, canvas.height / renderH);
    const zoom: number = Math.max(1, Math.floor(baseZoom * 1.4));

    ctx.scale(zoom, zoom);

    ctx.imageSmoothingEnabled = false;

  /**
   * Renders the level
   * @param canvas - The canvas to render to
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Render enemies
    this.enemies.forEach((enemy: Enemy) => {
      enemy.render(ctx);
    });
    const tileSize: number = 32;
    // --- POSITION CONTROL ---
    const horizontalShift: number = 87;
    const verticalShift: number = 40;

    const offsetX: number = Math.floor((canvas.width / zoom - renderW) / 2) + horizontalShift;
    const offsetY: number = Math.floor((canvas.height / zoom - renderH) / 2) + verticalShift;

    ctx.translate(offsetX, offsetY);

    // --- DRAWING ---
    ctx.drawImage(bg, 0, 0, renderW, renderH);
    if (this.player) {
      this.player.render(ctx);

      // Render UI
      CanvasRenderer.writeText(canvas, 'Time: ' + Math.floor(this.elapsedTime) + 's', this.boardSize.x / 2, this.boardSize.y / 2 - 80);
      CanvasRenderer.writeText(canvas, 'Health: ' + this.player.getCurrentHealth(), this.boardSize.x / 2, this.boardSize.y / 2 - 20);

      this.chest.render(ctx, tileSize);

      if (this.key){
        this.key.renderWorld(ctx, tileSize);
      }
    }
    ctx.drawImage(fg, 0, 0, renderW, renderH);

    ctx.restore();
  }

  public override processInput(): void { }
  public override getNextScene(): Scene | null { return null; }
}
