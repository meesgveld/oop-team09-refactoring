import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class Boss extends Enemy {
  private sprite: Sprite;

  private frameTimer: number = 0;

  private readonly frameDuration: number = 0.12;

  private readonly sourceFrameWidth: number = 100;

  private readonly zoomSize: number = 80;

  private currentAction: 'idle' | 'walk' | 'attack' | 'attack02' | 'attack03' | 'hurt' | 'death' = 'idle';

  private currentFrame: number = 0;

  private dashCooldown: number = 5;

  private isDashing: boolean = false;

  private normalSpeed: number = 0.5;

  private dashSpeed: number = 3;

  private hasTriggeredHalfHealth: boolean = false;

  private halfHealthState: 'none' | 'freeze1' | 'attack03' | 'done' = 'none';

  private halfHealthTimer: number = 0;

  private hideEquation: boolean = false;

  private screenShakeActive: boolean = false;

  private screenShakeTimer: number = 0;

  private readonly screenShakeMaxDuration: number = 1.5;

  private screenShakeIntensity: number = 5;

  private facingRight: boolean = false;

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 24, 24, 10, 1, 0.5, 2); // 10 hit points, slow speed
    this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/Boss.png'));
    this.currentFrame = 0;
    this.sprite.x = 0;
    this.sprite.y = 0;
    this.normalSpeed = 0.5;
  }

  /**
   * Updates the boss's position and animation
   * @param deltaTime - Time elapsed since last frame in milliseconds
   */
  public override update(deltaTime: number): void {
    this.updateFreeze(deltaTime);
    this.recalculatePathTimer -= deltaTime / 1000;

    // Update screen shake timer - auto stop after max duration
    if (this.screenShakeActive) {
      this.screenShakeTimer -= deltaTime / 1000;
      if (this.screenShakeTimer <= 0) {
        this.screenShakeActive = false;
      }
    }

    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 50, 53, false);
      return;
    }

    // Update dash cooldown - trigger dash every 5 seconds regardless of state
    if (!this.isFrozen()) {
      this.dashCooldown -= deltaTime / 1000;
      if (this.dashCooldown <= 0) {
        this.triggerDash();
      }
    }

    // Handle attack animation (dash attack with speedboost, no walk animation)
    if (this.currentAction === 'attack') {
      const attackFinished: boolean = this.playAnimation(deltaTime, 15, 23, false);

      // Move at dash speed during attack animation
      const speedThisFrame: number = (this.dashSpeed / 1000) * deltaTime;
      this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);

      if (attackFinished) {
        this.currentAction = 'idle';
        this.currentFrame = 1;
        this.isDashing = false;
      }
      return;
    }

    // Handle attack02 animation (collision with player)
    if (this.currentAction === 'attack02') {
      if (this.playAnimation(deltaTime, 24, 36, false)) {
        this.currentAction = 'idle';
        this.currentFrame = 1;
      }
      return;
    }

    // Handle attack03 animation (half-health special)
    if (this.currentAction === 'attack03') {
      // Delay screen shake until frame 41 (mid-animation)
      if (this.currentFrame >= 41 && !this.screenShakeActive) {
        this.screenShakeActive = true;
        this.screenShakeTimer = this.screenShakeMaxDuration;
      }
      if (this.playAnimation(deltaTime, 37, 45, false)) {
        this.halfHealthState = 'done';
        this.hideEquation = false;
        this.screenShakeActive = false;
        this.currentAction = 'idle';
        this.currentFrame = 1;
      }
      return;
    }

    // Handle half-health sequence
    if (this.halfHealthState !== 'none' && this.halfHealthState !== 'done') {
      this.halfHealthTimer -= deltaTime / 1000;
      if (this.halfHealthState === 'freeze1' && this.halfHealthTimer <= 0) {
        this.currentAction = 'attack03';
        this.frameTimer = 0;
        this.currentFrame = 37;
        this.halfHealthState = 'attack03';
      }
      this.playAnimation(deltaTime, 1, 6, true);
      return;
    }

    // Don't move if frozen, but continue playing idle animation
    if (this.isFrozen()) {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 1, 6, true);
      return;
    }

    const speedThisFrame: number = (this.normalSpeed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowardsWithCollision(
      this.destinationPosition,
      speedThisFrame
    );

    if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 46, 49, false)) {
        this.currentAction = 'idle';
      }
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 7, 14, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 1, 6, true);
    }
  }

  /**
   * Makes the boss pursue a target position
   * @param targetPosition - The position to move towards
   */
  public override pursue(targetPosition: Vector2): void {
    if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.currentAction === 'attack02' || this.isFrozen()) {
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
    return this.currentHealth;
  }

  /**
   * Applies damage to the boss
   * @param amount - Amount of damage to apply
   */
  public override takeDamage(amount: number): void {
    super.takeDamage(amount);

    // Trigger half-health sequence when reaching 5 HP
    if (this.currentHealth <= 5 && !this.hasTriggeredHalfHealth) {
      this.hasTriggeredHalfHealth = true;
      this.halfHealthState = 'freeze1';
      this.halfHealthTimer = 3;
      this.hideEquation = true;
      this.dashCooldown = 5;
      return;
    }

    if (this.isDead) {
      // Ensure screen shake is stopped when boss dies
      this.screenShakeActive = false;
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

    // Boss uses a single horizontal strip, so Y is always 0
    this.sprite.y = 0;

    if (this.currentFrame < startFrame || this.currentFrame > endFrame) {
      this.currentFrame = startFrame;
      this.sprite.x = this.currentFrame * this.sourceFrameWidth;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (this.currentFrame < endFrame) {
        this.currentFrame += 1;
        this.sprite.x = this.currentFrame * this.sourceFrameWidth;
      } else if (loop) {
        this.currentFrame = startFrame;
        this.sprite.x = this.currentFrame * this.sourceFrameWidth;
      } else {
        return true;
      }
    }
    return false;
  }

  /**
   * Renders the boss on the canvas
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

    // Render equation only if not hidden
    if (!this.hideEquation && this.activeEquation && !this.isDead) {
      const tileSize: number = 16;
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.activeEquation.getDisplayString(),
        this.position.x * tileSize + tileSize / 2,
        this.position.y * tileSize - 5
      );
    }
  }

  private renderHealthIndicator(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    const x: number = this.position.x * ts;
    const y: number = this.position.y * ts - 25;

    // Draw 10 hearts for boss
    for (let i: number = 0; i < this.maxHealth; i++) {
      ctx.fillStyle = i < this.currentHealth ? '#ff0000' : '#33333300';
      if (i < 5) {
        ctx.fillRect(x + (i * 5), y, 4, 4);
      } else {
        ctx.fillRect(x + ((i - 5) * 5), y + 5, 4, 4);
      }
    }
  }

  /**
   * Triggers the hurt animation
   */
  public triggerHurt(): void {
    // Stop screen shake if interrupted during attack03
    if (this.currentAction === 'attack03') {
      this.screenShakeActive = false;
      this.halfHealthState = 'done';
      this.hideEquation = false;
    }
    this.currentAction = 'hurt';
    this.frameTimer = 0;
  }


  /**
   * Triggers the dash attack
   */
  private triggerDash(): void {
    this.currentAction = 'attack';
    this.frameTimer = 0;
    this.currentFrame = 15;
    this.isDashing = true;
    this.dashCooldown = 5;
  }

  /**
   * Returns whether screen shake should be active
   * @returns True if screen shake is active
   */
  public isScreenShakeActive(): boolean {
    return this.screenShakeActive;
  }

  /**
   * Returns the screen shake intensity
   * @returns The shake intensity
   */
  public getScreenShakeIntensity(): number {
    return this.screenShakeIntensity;
  }

  /**
   * Triggers the death animation
   */
  public triggerDeath(): void {
    this.currentAction = 'death';
    this.frameTimer = 0;
  }

  /**
   * Triggers the attack02 animation (for collision with player)
   */
  public triggerAttack(): void {
    if (this.currentAction !== 'attack' && this.currentAction !== 'death' && this.currentAction !== 'attack02') {
      this.currentAction = 'attack02';
      this.frameTimer = 0;
      this.currentFrame = 24;
    }
  }
}
