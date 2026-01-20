import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class ArmoredSkeleton extends Enemy {
  private sprite: Sprite;

  private frameTimer: number = 0;

  private readonly frameDuration: number = 0.12;

  private currentAction: 'idle' | 'walk' | 'attack' | 'hurt' | 'death' = 'idle';

  private hitPoints: number = 3;

  private readonly sourceFrameWidth: number = 100;

  private readonly zoomSize: number = 64;

  private currentFrame: number = 0;

  private facingRight: boolean = false;

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 16, 16, 3, 1, 0.75, 1);
    this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/Armored Skeleton.png'));
  }

  /**
   * Updates the armored skeleton's position and animation
   * @param deltaTime - Time elapsed since last frame in milliseconds
   */
  public override update(deltaTime: number): void {
    this.updateFreeze(deltaTime);
    this.recalculatePathTimer -= deltaTime / 1000;

    if (this.currentAction === 'death') {
      // Play death animation and stay on last frame
      if (!this.playAnimation(deltaTime, 0, 3, false)) {
        // Animation is still playing
        return;
      }
      // Animation finished - stay on the last frame
      this.currentFrame = 3;
      this.sprite.x = this.currentFrame * this.sourceFrameWidth;
      return;
    }

    // Handle attack animation even when frozen
    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime, 0, 5, false)) {
        this.currentAction = 'idle';
        this.currentFrame = 0;
      }
      return;
    }

    // Don't move if frozen, but continue playing idle animation
    if (this.isFrozen()) {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true);
      return;
    }

    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowardsWithCollision(
      this.destinationPosition,
      speedThisFrame
    );

    if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 0, 3, false)) {
        this.currentAction = 'idle';
      }
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 0, 5, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true);
    }
  }

  /**
   * Makes the armored skeleton pursue a target position
   * @param targetPosition - The position to move towards
   */
  public override pursue(targetPosition: Vector2): void {
    if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.isFrozen()) {
      return;
    }

    // Update facing direction based on target position
    if (targetPosition.x < this.position.x) {
      this.facingRight = false;
    } else if (targetPosition.x > this.position.x) {
      this.facingRight = true;
    }

    // Only recalculate path if we've reached current destination or timer expired
    const distToDest: number = Math.sqrt(
      (this.destinationPosition.x - this.position.x) ** 2 +
      (this.destinationPosition.y - this.position.y) ** 2
    );

    if (!this.cachedPathTarget || distToDest < 0.5 || this.recalculatePathTimer <= 0) {
      const nextPos: Vector2 = this.findPathAroundObstacle(targetPosition);
      this.destinationPosition.set(nextPos.x, nextPos.y);
      this.cachedPathTarget = nextPos;
      this.recalculatePathTimer = this.pathRecalculateInterval;
    }
  }

  public getHitPoints(): number {
    return this.hitPoints;
  }

  /**
   * Applies damage to the armored skeleton
   * @param amount - Amount of damage to apply
   */
  public override takeDamage(amount: number): void {
    this.hitPoints -= amount;
    if (this.hitPoints <= 0) {
      this.isDead = true;
      this.currentHealth = 0;
      this.triggerDeath();
    } else {
      this.triggerHurt();
    }
  }

  private playAnimation(
    deltaTime: number,
    startFrame: number,
    endFrame: number,
    loop: boolean
  ): boolean {
    this.frameTimer += (deltaTime / 1000);

    // Determine row based on action
    let row: number = 0;
    if (this.currentAction === 'idle') {
      row = 0;
    } else if (this.currentAction === 'walk') {
      row = 1;
    } else if (this.currentAction === 'attack') {
      row = 3; // 4th row (0-indexed)
    } else if (this.currentAction === 'hurt') {
      row = 4; // 5th row (0-indexed)
    } else if (this.currentAction === 'death') {
      row = 5; // 6th row (0-indexed)
    }

    this.sprite.y = row * 100;

    this.sprite.y = row * 100;

    if (this.currentFrame < startFrame || this.currentFrame > endFrame) {
      this.currentFrame = startFrame;
    }

    this.sprite.x = this.currentFrame * this.sourceFrameWidth;

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (this.currentFrame < endFrame) {
        this.currentFrame += 1;
      } else if (loop) {
        this.currentFrame = startFrame;
      } else {
        return true;
      }
    }
    return false;
  }

  /**
   * Renders the armored skeleton on the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    const drawSize: number = this.zoomSize;
    const padding: number = (this.sourceFrameWidth - this.zoomSize) / 2;
    const drawX: number = (this.position.x * ts) + (ts / 2) - (drawSize / 2);
    const drawY: number = (this.position.y * ts) + (ts / 2) - (drawSize / 2);
    const sourceX: number = Math.floor(this.sprite.x) + padding;
    const sourceY: number = Math.floor(this.sprite.y) + padding;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (!this.facingRight) {
      const centerX: number = drawX + (drawSize / 2);
      const centerY: number = drawY + (drawSize / 2);
      ctx.translate(centerX, centerY);
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        this.zoomSize, this.zoomSize,
        -drawSize / 2, -drawSize / 2,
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

    this.renderHealthIndicator(ctx);
    super.render(ctx);
  }

  private renderHealthIndicator(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    const x: number = this.position.x * ts;
    const y: number = this.position.y * ts - 20;

    for (let i: number = 0; i < 3; i++) {
      ctx.fillStyle = i < this.hitPoints ? '#ff0000' : '#33333300';
      ctx.fillRect(x + 2 + (i * 5), y, 4, 4);
    }
  }

  /**
   * Triggers the hurt animation
   */
  public triggerHurt(): void {
    this.currentAction = 'hurt';
    this.frameTimer = 0;
  }

  /**
   * Triggers the death animation
   */
  public triggerDeath(): void {
    this.currentAction = 'death';
    this.frameTimer = 0;
  }

  /**
   * Triggers the attack animation
   */
  public triggerAttack(): void {
    this.currentAction = 'attack';
    this.frameTimer = 0;
  }
}
