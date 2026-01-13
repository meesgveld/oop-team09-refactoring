import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';
import Sprite from '../Sprite.js';
import Grid from '../Grid.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class Player extends LivingEntity {
  private grid: Grid;
  private moveSpeed: number;

  private readonly sourceFrameWidth: number = 100;
  private readonly sourceFrameHeight: number = 100;
  private readonly frameDuration: number = 0.1;
  private frameTimer: number = 0;

  private keyListener: KeyListener;
  private currentInput: string = '';
  private answerSubmitted: boolean = false;
  private sprite: Sprite;

  // Animation State Control
  private currentAction: 'idle' | 'walk' | 'attack' | 'hurt' | 'death' | 'heal' | 'shield' | 'time' = 'idle';

  private static readonly HITBOX_WIDTH: number = 16;
  private static readonly HITBOX_HEIGHT: number = 16;

  public constructor(
    grid: Grid,
    position: Vector2,
    velocity: Vector2,
    worldSize: Vector2,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener,
  ) {
    // Calls Entity constructor - handles position, velocity, width, height, and sets destinationPosition
    super(position, velocity, Player.HITBOX_WIDTH, Player.HITBOX_HEIGHT, maxHealth);

    this.grid = grid;
    this.moveSpeed = moveSpeed;
    this.keyListener = keyListener;

    this.sprite = new Sprite(
      0, 0,
      this.sourceFrameWidth, this.sourceFrameHeight,
      CanvasRenderer.loadNewImage('./Assets/Mage-Sheet.png'),
    );
  }

  /**
   * Updates the player's position, animation, and input handling each frame.
   * @param deltaTime - The time elapsed since the last frame in milliseconds
   */
  public update(deltaTime: number): void {
    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 30, 34, false);
      return;
    }

    // Uses the math inherited from Entity.ts
    const speedThisFrame: number = (this.moveSpeed / 1000) * deltaTime;
    const distanceToTarget: number = this.moveTowards(this.destinationPosition, speedThisFrame);

    // Animation Priority Logic
    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime, 14, 25, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 26, 29, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'heal') {
      if (this.playAnimation(deltaTime, 35, 47, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'shield') {
      if (this.playAnimation(deltaTime, 48, 60, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'time') {
      if (this.playAnimation(deltaTime, 61, 73, false)) this.currentAction = 'idle';
    } else if (distanceToTarget > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 6, 13, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true);
      this.handleMovementInput();
    }

    this.handleNumberInput();
  }

  private playAnimation(deltaTime: number, startFrame: number, endFrame: number, loop: boolean): boolean {
    this.frameTimer += (deltaTime / 1000);
    let currentIdx: number = Math.floor(this.sprite.x / this.sourceFrameWidth);

    if (currentIdx < startFrame || currentIdx > endFrame) {
      currentIdx = startFrame;
      this.sprite.x = currentIdx * this.sourceFrameWidth;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (currentIdx < endFrame) {
        currentIdx += 1;
        this.sprite.x = currentIdx * this.sourceFrameWidth;
      } else if (loop) {
        currentIdx = startFrame;
        this.sprite.x = currentIdx * this.sourceFrameWidth;
      } else {
        return true;
      }
    }
    return false;
  }

  // Input processing
  private handleMovementInput(): void {
    let dx: number = 0;
    let dy: number = 0;

    if (this.keyListener.isKeyDown(KeyListener.KEY_W)) dy = -1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_S)) dy = 1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_A)) dx = -1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_D)) dx = 1;

    if (dx !== 0 || dy !== 0) {
      const targetX: number = Math.round(this.position.x) + dx;
      const targetY: number = Math.round(this.position.y) + dy;

      if (!this.grid.getCollision(targetX, targetY)) {
        this.destinationPosition.set(targetX, targetY);
      }
    }
  }

  private handleNumberInput(): void {
    const digitKeys: string[] = [
      KeyListener.KEY_0, KeyListener.KEY_1, KeyListener.KEY_2,
      KeyListener.KEY_3, KeyListener.KEY_4, KeyListener.KEY_5,
      KeyListener.KEY_6, KeyListener.KEY_7, KeyListener.KEY_8, KeyListener.KEY_9,
    ];

    digitKeys.forEach((key: string, index: number): void => {
      if (this.keyListener.keyPressed(key)) {
        this.currentInput += index.toString();
      }
    });

    if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
      this.currentInput = this.currentInput.slice(0, -1);
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_ENTER) && this.currentInput.length > 0) {
      this.answerSubmitted = true;
      this.triggerAttack();
    }
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const tileSize: number = this.grid.getTileSize();
    const drawX: number = this.position.x * tileSize;
    const drawY: number = this.position.y * tileSize;

    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
      this.sprite.image,
      this.sprite.x, 0,
      this.sourceFrameWidth, this.sourceFrameHeight,
      drawX, drawY,
      tileSize, tileSize
    );

    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.currentInput, drawX + tileSize / 2, drawY - 2);
    }
  }

  // Setters/Triggers
  public triggerAttack(): void { this.currentAction = 'attack'; this.frameTimer = 0; }
  public triggerHurt(): void { this.currentAction = 'hurt'; this.frameTimer = 0; }
  public triggerHeal(): void { this.currentAction = 'heal'; this.frameTimer = 0; }
  public triggerShield(): void { this.currentAction = 'shield'; this.frameTimer = 0; }
  public triggerTime(): void { this.currentAction = 'time'; this.frameTimer = 0; }

  // Getters
  public getCurrentInput(): string { return this.currentInput; }
  public clearInput(): void { this.currentInput = ''; }
  public wasAnswerSubmitted(): boolean { return this.answerSubmitted; }
  public resetAnswerSubmitted(): void { this.answerSubmitted = false; }
}
