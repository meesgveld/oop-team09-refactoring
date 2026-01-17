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
  private attackCooldown: number = 2000;
  private lastAttackTime: number = 0;
  private readonly sourceFrameWidth: number = 100;
  private readonly zoomSize: number = 64;
  private currentFrame: number = 0;

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 16, 16, 1, 6, 0.75, 1); // attackRange = 6
    this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/Skeleton Archer.png'));
  }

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
      this.playAnimation(deltaTime, 0, 7, true);
      return;
    }

    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);

    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime, 0, 7, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 0, 3, false)) this.currentAction = 'idle';
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 0, 7, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 7, true);
    }
  }

  public override pursue(targetPosition: Vector2): void {
    if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.isFrozen()) {
      return;
    }

    // Only recalculate path if we've reached current destination or timer expired
    const distToDest = Math.sqrt(
      (this.destinationPosition.x - this.position.x) ** 2 +
      (this.destinationPosition.y - this.position.y) ** 2
    );

    if (!this.cachedPathTarget || distToDest < 0.5 || this.recalculatePathTimer <= 0) {
      const nextPos = this.findPathAroundObstacle(targetPosition);
      this.destinationPosition.set(nextPos.x, nextPos.y);
      this.cachedPathTarget = nextPos;
      this.recalculatePathTimer = this.pathRecalculateInterval;
    }
  }

  public isInRange(targetPosition: Vector2): boolean {
    const dx = targetPosition.x - this.position.x;
    const dy = targetPosition.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.attackRange;
  }

  public canAttack(currentTime: number): boolean {
    return currentTime - this.lastAttackTime >= this.attackCooldown;
  }

  public fireArrow(targetPosition: Vector2, currentTime: number): Arrow | null {
    if (!this.canAttack(currentTime)) return null;

    this.lastAttackTime = currentTime;
    this.currentAction = 'attack';
    this.frameTimer = 0;

    return new Arrow(
      new Vector2(this.position.x, this.position.y),
      targetPosition,
      this.damage
    );
  }

  public override takeDamage(amount: number): void {
    super.takeDamage(amount);
    if (this.isDead) {
      this.triggerDeath();
    } else {
      this.triggerHurt();
    }
  }

  private playAnimation(deltaTime: number, startFrame: number, endFrame: number, loop: boolean): boolean {
    this.frameTimer += (deltaTime / 1000);

    // Determine row based on action
    let row: number = 0;
    if (this.currentAction === 'idle') row = 0;
    else if (this.currentAction === 'walk') row = 1;
    else if (this.currentAction === 'attack') row = 2;
    else if (this.currentAction === 'hurt') row = 3;
    else if (this.currentAction === 'death') row = 4; // Death animation is on row 4 (5th row), not row 5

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

  public override render(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    const drawSize: number = this.zoomSize;
    const padding: number = (this.sourceFrameWidth - this.zoomSize) / 2;
    const drawX: number = (this.position.x * ts) + (ts / 2) - (drawSize / 2);
    const drawY: number = (this.position.y * ts) + (ts / 2) - (drawSize / 2);
    const sourceX: number = Math.floor(this.sprite.x) + padding;
    const sourceY: number = Math.floor(this.sprite.y) + padding;

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.sprite.image,
      sourceX, sourceY,
      this.zoomSize, this.zoomSize,
      drawX, drawY,
      drawSize, drawSize,
    );
    // Only render equation if not dead
    if (!this.isDead) {
      super.render(ctx);
    }
  }

  public triggerHurt(): void {
    this.currentAction = 'hurt';
    this.frameTimer = 0;
  }

  public triggerDeath(): void {
    this.currentAction = 'death';
    this.frameTimer = 0;
  }
}
