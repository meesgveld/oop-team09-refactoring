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

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 16, 16, 1, 6, 1.5, 1);
    this.sprite = new Sprite(0, 0, 64, 64, CanvasRenderer.loadNewImage('assets/Skeleton Archer.png'));
  }

  public override update(deltaTime: number): void {
    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 32, 35, false);
      return;
    }

    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowards(this.destinationPosition, speedThisFrame);

    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime, 16, 23, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 24, 27, false)) this.currentAction = 'idle';
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 8, 15, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 7, true);
    }
  }

  public override pursue(targetPosition: Vector2): void {
    if (this.currentAction === 'hurt' || this.currentAction === 'death') {
      return;
    }
    this.destinationPosition.set(Math.round(targetPosition.x), Math.round(targetPosition.y));
  }

  public canAttack(currentTime: number): boolean {
    return (currentTime - this.lastAttackTime) >= this.attackCooldown &&
           this.currentAction !== 'death' &&
           this.currentAction !== 'hurt';
  }

  public isInRange(targetPosition: Vector2): boolean {
    const dx = targetPosition.x - this.position.x;
    const dy = targetPosition.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.attackRange;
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

  private playAnimation(deltaTime: number, startFrame: number, endFrame: number, loop: boolean): boolean {
    this.frameTimer += (deltaTime / 1000);
    let currentIdx: number = Math.floor(this.sprite.x / 64);

    if (currentIdx < startFrame || currentIdx > endFrame) {
      currentIdx = startFrame;
      this.sprite.x = currentIdx * 64;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (currentIdx < endFrame) {
        currentIdx += 1;
        this.sprite.x = currentIdx * 64;
      } else if (loop) {
        currentIdx = startFrame;
        this.sprite.x = currentIdx * 64;
      } else {
        return true;
      }
    }
    return false;
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.sprite.image,
      this.sprite.x, 0,
      64, 64,
      this.position.x * ts, this.position.y * ts,
      ts, ts
    );
    super.render(ctx);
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
