import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Arrow from './Arrow.js';

export default class SkeletonArcher extends Enemy {
  private sprite: Sprite;

  private frameTimer: number = 0;

  private readonly frameDuration: number = 0.12;

  private currentAction: 'idle' | 'walk' | 'attack' | 'hurt' | 'death' = 'idle';

  private attackCooldown: number = 4000;

  private lastAttackTime: number = 0;

  private readonly sourceFrameWidth: number = 100;

  private readonly zoomSize: number = 64;

  private currentFrame: number = 0;

  private facingRight: boolean = false;

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 16, 16, 1, 6, 0.75, 1); // attackRange = 6
    this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/Skeleton Archer.png'));
  }

  /**
   * Updates the skeleton archer's position and animation
   * @param deltaTime - Time elapsed since last frame in milliseconds
   */
  public override update(deltaTime: number): void {
    this.updateFreeze(deltaTime);
    this.recalculatePathTimer -= deltaTime / 1000;

    if (this.isDead || this.currentAction === 'death') {
      this.currentAction = 'death';
      this.playAnimation(deltaTime, 0, 3, false);
      return;
    }

    // Don't move if frozen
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

    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime, 0, 5, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'hurt') {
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
   * Makes the skeleton archer pursue a target position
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

  /**
   * Checks if a target position is in line of sight (not blocked by walls)
   * @param targetPosition - The position to check
   * @returns True if there's a clear line of sight
   */
  public isInRange(targetPosition: Vector2): boolean {
    // Infinite range, but check line of sight
    return this.hasLineOfSight(targetPosition);
  }

  /**
   * Checks if there's a clear line of sight to the target (no walls blocking)
   * @param targetPosition - The position to check
   * @returns True if line of sight is clear
   */
  private hasLineOfSight(targetPosition: Vector2): boolean {
    if (!this.grid) {
      return true;
    }

    const dx: number = targetPosition.x - this.position.x;
    const dy: number = targetPosition.y - this.position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) {
      return true;
    }

    // Normalize direction
    const dirX: number = dx / distance;
    const dirY: number = dy / distance;

    // Ray cast to check for walls
    const steps: number = Math.ceil(distance * 2); // Check every 0.5 tiles
    for (let i: number = 1; i < steps; i++) {
      const checkX: number = Math.round(this.position.x + dirX * (i * 0.5));
      const checkY: number = Math.round(this.position.y + dirY * (i * 0.5));

      if (this.grid.getCollision(checkX, checkY)) {
        return false; // Wall blocking line of sight
      }
    }

    return true; // Clear line of sight
  }

  /**
   * Checks if the archer can attack based on cooldown
   * @param currentTime - The current game time in milliseconds
   * @returns True if the cooldown has elapsed
   */
  public canAttack(currentTime: number): boolean {
    return currentTime - this.lastAttackTime >= this.attackCooldown;
  }

  /**
   * Fires an arrow at the target position
   * @param targetPosition - The position to fire at
   * @param currentTime - The current game time in milliseconds
   * @returns A new Arrow instance or null if on cooldown or frozen
   */
  public fireArrow(targetPosition: Vector2, currentTime: number): Arrow | null {
    // Don't shoot while frozen
    if (this.isFrozen()) {
      return null;
    }

    if (!this.canAttack(currentTime)) {
      return null;
    }

    this.lastAttackTime = currentTime;
    this.currentAction = 'attack';
    this.frameTimer = 0;

    const arrow: Arrow = new Arrow(
      new Vector2(this.position.x, this.position.y),
      targetPosition,
      this.damage
    );
    arrow.setSourceEnemy(this);
    return arrow;
  }

  /**
   * Applies damage to the skeleton archer
   * @param amount - Amount of damage to apply
   */
  public override takeDamage(amount: number): void {
    super.takeDamage(amount);
    if (this.isDead) {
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
      row = 2;
    } else if (this.currentAction === 'hurt') {
      row = 3;
    } else if (this.currentAction === 'death') {
      row = 4; // Death animation is on row 4 (5th row), not row 5
    }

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
   * Renders the skeleton archer on the canvas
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

    // Only render equation if not dead
    if (!this.isDead) {
      super.render(ctx);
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
}
