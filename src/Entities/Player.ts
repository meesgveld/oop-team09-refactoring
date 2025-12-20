import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';
import Sprite from '../Sprite.js';
import Grid from '../Grid.js';
import CanvasRenderer from '../CanvasRenderer.js';

type Reward = unknown;

export default class Player extends LivingEntity {
  private grid: Grid;

  private destinationPosition: Vector2;

  private moveSpeed: number; // Tiles per second

  private readonly sourceFrameWidth: number = 100;

  private readonly sourceFrameHeight: number = 100;

  private readonly frameDuration: number = 0.1;

  private frameTimer: number = 0;

  private static readonly ROW_DOWN: number = 0;

  private static readonly ROW_UP: number = 1;

  private worldWidth: number;

  private worldHeight: number;

  // Collision box dimensions (much smaller than visual sprite)
  private static readonly collisionWidth: number = 80;
  private static readonly ROW_LEFT: number = 2;

  private static readonly ROW_RIGHT: number = 3;

  private collectedRewards: Reward[] = [];

  private keyListener: KeyListener;

  private currentInput: string = '';

  private static readonly HITBOX_WIDTH: number = 48;

  private static readonly HITBOX_HEIGHT: number = 48;

  private answerSubmitted: boolean;

  private sprite: Sprite;

  public constructor(
    grid: Grid,
    position: Vector2,
    velocity: Vector2,
    worldSize: Vector2,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener,
  ) {
    super(position, velocity, Player.HITBOX_WIDTH, Player.HITBOX_HEIGHT, maxHealth);
    this.moveSpeed = moveSpeed;
    this.keyListener = keyListener;
    this.currentInput = '';
    this.answerSubmitted = false;
    this.worldWidth = worldSize.x;
    this.worldHeight = worldSize.y;

    // Load Sprite and Initialize Animation State
    const playerImage: HTMLImageElement = new Image();
    playerImage.src = 'src/Assets/player.png';
    this.destinationPosition = new Vector2(position.x, position.y);
    this.grid = grid;

    this.sprite = new Sprite(
      0,
      0,
      this.sourceFrameWidth,
      this.sourceFrameHeight,
      CanvasRenderer.loadNewImage('src/Assets/player.png'),
    );
  }

  public override update(deltaTime: number): void {
    const speedThisFrame: number = (this.moveSpeed / 1000) * deltaTime;
    const distanceToTarget: number = this.moveTowards(this.destinationPosition, speedThisFrame);

    if (distanceToTarget === 0) {
      this.handleMovementInput();
      this.sprite.x = 0;
    } else {
      this.animate(deltaTime);
    }

    this.handleNumberInput();
  }

  private handleMovementInput(): void {
    let dx: number = 0;
    let dy: number = 0;

    if (this.keyListener.isKeyDown(KeyListener.KEY_W)) dy = -1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_S)) dy = 1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_A)) dx = -1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_D)) dx = 1;

    if (dx !== 0 || dy !== 0) {
      if (dy === -1) {
        this.sprite.y = Player.ROW_UP * this.sourceFrameHeight;
      }
      else if (dy === 1) {
        this.sprite.y = Player.ROW_DOWN * this.sourceFrameHeight;
      }
      else if (dx === -1) {
        this.sprite.y = Player.ROW_LEFT * this.sourceFrameHeight;
      }
      else if (dx === 1) {
        this.sprite.y = Player.ROW_RIGHT * this.sourceFrameHeight;
      }
      const targetX: number = Math.round(this.position.x) + dx;
      const targetY: number = Math.round(this.position.y) + dy;

      if (this.grid.getCollision(targetX, targetY) === false) {
        this.destinationPosition.set(targetX, targetY);
      }
    }
  }

  private moveTowards(target: Vector2, step: number): number {
    const dx: number = target.x - this.position.x;
    const dy: number = target.y - this.position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    if (distance <= step || distance === 0) {
      this.position.set(target.x, target.y);
      return 0;
    }

    this.position.x += (dx / distance) * step;
    this.position.y += (dy / distance) * step;
    return distance;
  }

    super.update(deltaTime);

    const halfWidth: number = Player.HITBOX_WIDTH / 2;
    const halfHeight: number = Player.HITBOX_HEIGHT / 2;

    this.position.x = Math.max(
      halfWidth,
      Math.min(this.position.x, this.worldWidth - halfWidth)
    );
    this.position.y = Math.max(
      halfHeight,
      Math.min(this.position.y, this.worldHeight - halfHeight)
    );
  private animate(deltaTime: number): void {
    this.frameTimer += (deltaTime / 1000);
    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      const maxFrames: number = 4;
      const currentFrame: number = (this.sprite.x / this.sourceFrameWidth + 1) % maxFrames;
      this.sprite.x = currentFrame * this.sourceFrameWidth;
    }
  }

  private handleNumberInput(): void {
    const digitKeys: string[] = [
      KeyListener.KEY_0, KeyListener.KEY_1, KeyListener.KEY_2,
      KeyListener.KEY_3, KeyListener.KEY_4, KeyListener.KEY_5,
      KeyListener.KEY_6, KeyListener.KEY_7, KeyListener.KEY_8,
      KeyListener.KEY_9,
    ];

    digitKeys.forEach((key: string, index: number): void => {
      if (this.keyListener.keyPressed(key)) {
        this.currentInput += index.toString();
      }
    });

    if (this.keyListener.keyPressed(KeyListener.KEY_PERIOD) && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
      this.currentInput = this.currentInput.slice(0, -1);
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_ENTER) && this.currentInput.length > 0) {
      const value: number = parseFloat(this.currentInput);
      if (!isNaN(value)) {
        this.castMathSolution(value);
        this.answerSubmitted = true;
      }
    }
  }

  public castMathSolution(solutionValue: number): void {
    console.log('Answer submitted:', solutionValue);
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const tileSize: number = this.grid.getTileSize();
    const drawX: number = this.position.x * tileSize;
    const drawY: number = this.position.y * tileSize;

    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
      this.sprite.image,
      this.sprite.x,
      this.sprite.y,
      this.sprite.width,
      this.sprite.height,
      drawX,
      drawY,
      tileSize,
      tileSize,
    );

    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'white';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.currentInput, drawX + tileSize / 2, drawY - 10);
    }
  }

  public getCurrentInput(): string {
    return this.currentInput;
  }

  /**
   * Clears the current input string
   */
  public clearInput(): void {
    this.currentInput = '';
  }

  /**   * Checks if an answer has been submitted
   * @returns True if an answer was submitted, false otherwise
   */
  public wasAnswerSubmitted(): boolean {
    return this.answerSubmitted;
  }
  public getPosition(): Vector2 { return this.position; }

  public getCurrentInput(): string { return this.currentInput; }

  public clearInput(): void { this.currentInput = ''; }

  public wasAnswerSubmitted(): boolean { return this.answerSubmitted; }

  public resetAnswerSubmitted(): void { this.answerSubmitted = false; }
}
