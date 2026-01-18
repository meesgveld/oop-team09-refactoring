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
  private readonly zoomSize: number = 64;

  private readonly frameDuration: number = 0.1;
  private frameTimer: number = 0;

  private static readonly ANIMATION_IDLE_START: number = 0;

  private static readonly ANIMATION_IDLE_END: number = 5;

  private static readonly ANIMATION_WALK_START: number = 6;

  private static readonly ANIMATION_WALK_END: number = 13;

  private static readonly destinationWidth: number = 500;

  private static readonly destinationHeight: number = 500;

  private hasKey: boolean = false;

  // Input State Properties
  private keyListener: KeyListener;
  private currentInput: string = '';
  private answerSubmitted: boolean = false;
  private sprite: Sprite;

  private facingRight: boolean = true;
  private currentAction: 'idle' | 'walk' | 'attack' | 'hurt' | 'death' | 'heal' | 'shield' | 'time' = 'idle';

  private immunityTimer: number = 0;
  private readonly immunityDuration: number = 1500; // 1.5 seconds of immunity after taking damage

  private static readonly HITBOX_WIDTH: number = 16;
  private static readonly HITBOX_HEIGHT: number = 16;

  private readonly renderScale: number = 1.0;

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

    this.grid = grid;
    this.moveSpeed = moveSpeed;
    this.keyListener = keyListener;

    this.sprite = new Sprite(
      0, 0,
      this.sourceFrameWidth, 100,
      CanvasRenderer.loadNewImage('assets/Mage-Sheet.png'),
    );
  }

  public update(deltaTime: number): void {
    // Update immunity timer
    if (this.immunityTimer > 0) {
      this.immunityTimer -= deltaTime;
    }

    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 30, 34, false);
      return;
    }

    const speedThisFrame: number = (this.moveSpeed / 1000) * deltaTime;
    const distanceToTarget: number = this.moveTowards(this.destinationPosition, speedThisFrame);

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

  private handleMovementInput(): void {
    let dx: number = 0;
    let dy: number = 0;

    if (this.keyListener.isKeyDown(KeyListener.KEY_W)) dy = -1;
    else if (this.keyListener.isKeyDown(KeyListener.KEY_S)) dy = 1;

    if (this.keyListener.isKeyDown(KeyListener.KEY_A)) {
      dx = -1;
      this.facingRight = false;
    } else if (this.keyListener.isKeyDown(KeyListener.KEY_D)) {
      dx = 1;
      this.facingRight = true;
    }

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
    // Skip rendering every other frame when immune (flicker effect)
    if (this.immunityTimer > 0 && Math.floor(this.immunityTimer / 100) % 2 === 0) {
      return;
    }

    const tileSize: number = this.grid.getTileSize();
    const drawSize: number = Math.floor(this.zoomSize * this.renderScale);

    const padding: number = (this.sourceFrameWidth - this.zoomSize) / 2;

    const drawX: number = Math.floor((this.position.x * tileSize) + (tileSize / 2) - (drawSize / 2));
    const drawY: number = Math.floor((this.position.y * tileSize) + (tileSize / 2) - (drawSize / 2));

    const sourceX: number = Math.floor(this.sprite.x) + padding;
    const sourceY: number = padding;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (!this.facingRight) {
      const centerX: number = drawX + (drawSize / 2);
      const centerY: number = drawY + (drawSize / 2);
      ctx.translate(Math.floor(centerX), Math.floor(centerY));
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        this.zoomSize, this.zoomSize,
        Math.floor(-drawSize / 2), Math.floor(-drawSize / 2),
        drawSize, drawSize
      );
    } else {
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        this.zoomSize, this.zoomSize,
        drawX, drawY,
        drawSize, drawSize
      );
    }

    ctx.restore();

    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.currentInput, drawX + drawSize / 2, drawY - 5);
    }
  }

  public triggerAttack(): void { this.currentAction = 'attack'; this.frameTimer = 0; }
  public triggerHurt(): void { this.currentAction = 'hurt'; this.frameTimer = 0; }
  public triggerHeal(): void { this.currentAction = 'heal'; this.frameTimer = 0; }
  public triggerShield(): void { this.currentAction = 'shield'; this.frameTimer = 0; }
  public triggerTime(): void { this.currentAction = 'time'; this.frameTimer = 0; }

  /**
   * Checks if the player is currently immune to damage
   * @returns true if player has immunity frames active
   */
  public isImmune(): boolean {
    return this.immunityTimer > 0;
  }

  /**
   * Grants immunity frames to the player
   */
  public grantImmunity(): void {
    this.immunityTimer = this.immunityDuration;
  }

  public override getPosition(): Vector2 {
    return this.position;
  }

  /** Collect the key. */
  public collectKey(): void {
    this.hasKey = true;
  }

  /** Check if the key has been collected.
   * @returns true if the key has been collected, false otherwise */
  public hasCollectedKey(): boolean {
    return this.hasKey;
  }

  public applyKnockback(direction: Vector2, force: number = 2.5): void {
    // Apply knockback by moving the player in the opposite direction
    const knockbackX: number = this.position.x + direction.x * force;
    const knockbackY: number = this.position.y + direction.y * force;

    // Check if the knockback position is valid (not a wall)
    const targetTileX: number = Math.round(knockbackX);
    const targetTileY: number = Math.round(knockbackY);

    if (!this.grid.getCollision(targetTileX, targetTileY)) {
      this.position.set(knockbackX, knockbackY);
      this.destinationPosition.set(knockbackX, knockbackY);
    }
  }

  public playHurtAnimation(): void {
    if (this.currentAction !== 'death') {
      this.currentAction = 'hurt';
      this.sprite.x = 26 * this.sourceFrameWidth; // Reset to start of hurt animation
      this.frameTimer = 0;
    }
  }

  public getCurrentInput(): string { return this.currentInput; }
  public clearInput(): void { this.currentInput = ''; }
  public wasAnswerSubmitted(): boolean { return this.answerSubmitted; }
  public resetAnswerSubmitted(): void { this.answerSubmitted = false; }
}
