import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class Blob extends Enemy {
  private sprite: Sprite;

  private frameTimer: number = 0;

  private readonly frameDuration: number = 0.12;

  private readonly sourceFrameWidth: number = 100;

  private readonly zoomSize: number;

  private readonly blobSize: 'large' | 'small';

  private childBlobs: Blob[] = []; // Store spawned smaller blobs

  // restored Animation State Control
  private currentAction: 'idle' | 'walk' | 'attack01' | 'attack02' | 'hurt' | 'death' | 'finished' = 'idle';

  private facingRight: boolean = false;

  public constructor(position: Vector2, size: 'large' | 'small' = 'large') {
    super(position, new Vector2(0, 0), 16, 16, 1, 1, 1, 1);
    this.blobSize = size;
    this.zoomSize = size === 'large' ? 32 : 28; // Small blobs are 28x28 for better detail
    this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/slime.png'));
  }

  /**
   * Updates the blob's position and animation
   * @param deltaTime - Time elapsed since last frame in milliseconds
   */
  public override update(deltaTime: number): void {
    this.updateFreeze(deltaTime);
    this.recalculatePathTimer -= deltaTime / 1000;

    // 1. Priority Animation: Death
    if (this.currentAction === 'death') {
      if (this.blobSize === 'large') {
        // Large blobs: play hurt animation and disappear
        if (this.playAnimation(deltaTime, 30, 33, false)) {
          this.currentAction = 'finished';
        }
      } else {
        // Small blobs: play death animation and stay visible
        this.playAnimation(deltaTime, 34, 37, false);
      }
      return;
    }

    // Don't render or update if finished
    if (this.currentAction === 'finished') {
      return;
    }

    // Don't move if frozen, but allow attack animations to finish
    if (this.isFrozen() && this.currentAction !== 'attack01' && this.currentAction !== 'attack02') {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true);
      return;
    }

    // 2. Movement Logic (Inherited from Entity)
    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowardsWithCollision(
      this.destinationPosition,
      speedThisFrame
    );

    // 3. Animation State Priority Logic
    if (this.currentAction === 'attack01') {
      if (this.playAnimation(deltaTime, 12, 17, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'attack02') {
      if (this.playAnimation(deltaTime, 18, 29, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 30, 33, false)) {
        this.currentAction = 'idle';
      }
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 6, 11, true); // Frames 7-12
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true); // Frames 1-6
    }
  }

  /**
   * Makes the blob pursue a target position
   * @param targetPosition - The position to move towards
   */
  public override pursue(targetPosition: Vector2): void {
    // Update facing direction based on target position
    if (targetPosition.x < this.position.x) {
      this.facingRight = false;
    } else if (targetPosition.x > this.position.x) {
      this.facingRight = true;
    }

    // Only pursue if not locked in an animation
    if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.isFrozen()) {
      return;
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
   * Applies damage to the blob
   * @param amount - Amount of damage to apply
   */
  public override takeDamage(amount: number): void {
    super.takeDamage(amount);
    if (this.isDead) {
      this.triggerDeath();
      // Spawn two smaller blobs if this is a large blob
      if (this.blobSize === 'large') {
        const offset1: Vector2 = new Vector2(this.position.x - 0.5, this.position.y - 0.5);
        const offset2: Vector2 = new Vector2(this.position.x + 0.5, this.position.y + 0.5);
        this.childBlobs.push(new Blob(offset1, 'small'));
        this.childBlobs.push(new Blob(offset2, 'small'));
      }
    } else {
      this.triggerHurt();
    }
  }

  public getChildBlobs(): Blob[] {
    const children: Blob[] = [...this.childBlobs];
    this.childBlobs = []; // Clear after retrieving
    return children;
  }

  private playAnimation(
    deltaTime: number,
    startFrame: number,
    endFrame: number,
    loop: boolean
  ): boolean {
    this.frameTimer += (deltaTime / 1000);
    let currentIdx: number = Math.floor(this.sprite.x / 100);

    // Reset frame if state changed
    if (currentIdx < startFrame || currentIdx > endFrame) {
      currentIdx = startFrame;
      this.sprite.x = currentIdx * 100;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (currentIdx < endFrame) {
        currentIdx += 1;
        this.sprite.x = currentIdx * 100;
      } else if (loop) {
        currentIdx = startFrame;
        this.sprite.x = currentIdx * 100;
      } else {
        return true; // Animation finished
      }
    }
    return false;
  }

  /**
   * Renders the blob on the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // Don't render if finished (large blobs after hurt animation)
    if (this.currentAction === 'finished') {
      return;
    }

    const ts: number = 16;
    // Scale up draw size proportionally when using full source frame to maintain visual size
    const drawSize: number = (this.currentAction === 'attack01' || this.currentAction === 'attack02') ? 100 : this.zoomSize;
    // Use full source region for attack animations to capture entire sprite
    const sourceSize: number = this.currentAction === 'attack01' || this.currentAction === 'attack02' ? 100 : 32;
    const padding: number = (this.sourceFrameWidth - sourceSize) / 2;
    const drawX: number = (this.position.x * ts) + (ts / 2) - (drawSize / 2);
    const drawY: number = (this.position.y * ts) + (ts / 2) - (drawSize / 2);
    const sourceX: number = Math.floor(this.sprite.x) + padding;
    const sourceY: number = padding;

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
        sourceSize, sourceSize,
        -drawSize / 2, -drawSize / 2,
        drawSize, drawSize
      );
    } else {
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        sourceSize, sourceSize,
        drawX, drawY,
        drawSize, drawSize
      );
    }

    ctx.restore();
    super.render(ctx);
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
   * Triggers the first attack animation
   */
  public triggerAttack01(): void {
    this.currentAction = 'attack01';
    this.frameTimer = 0;
  }

  /**
   * Triggers the second attack animation
   */
  public triggerAttack02(): void {
    this.currentAction = 'attack02';
    this.frameTimer = 0;
  }
}
