import Entity from './Entity.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class Arrow extends Entity {
  private sprite: Sprite;
  private targetPosition: Vector2;
  private startPosition: Vector2;
  private speed: number = 8;
  private maxDistance: number = 10;
  private damage: number;
  private distanceTraveled: number = 0;
  private isActive: boolean = true;
  private rotation: number = 0;

  public constructor(position: Vector2, targetPosition: Vector2, damage: number = 1) {
    super(new Vector2(position.x, position.y), new Vector2(0, 0), 0.5, 0.5);
    this.startPosition = new Vector2(position.x, position.y);
    this.targetPosition = new Vector2(targetPosition.x, targetPosition.y);
    this.damage = damage;
    this.sprite = new Sprite(0, 0, 32, 32, CanvasRenderer.loadNewImage('assets/Arrow(projectile)/Arrow03(32x32).png'));
    
    const dx = targetPosition.x - position.x;
    const dy = targetPosition.y - position.y;
    this.rotation = Math.atan2(dy, dx);
  }

  public update(deltaTime: number): void {
    if (!this.isActive) return;

    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    
    const dx = this.targetPosition.x - this.position.x;
    const dy = this.targetPosition.y - this.position.y;
    const distanceToTarget = Math.sqrt(dx * dx + dy * dy);

    if (distanceToTarget <= speedThisFrame || distanceToTarget === 0) {
      this.position.set(this.targetPosition.x, this.targetPosition.y);
      this.isActive = false;
    } else {
      const moveX = (dx / distanceToTarget) * speedThisFrame;
      const moveY = (dy / distanceToTarget) * speedThisFrame;
      this.position.x += moveX;
      this.position.y += moveY;
    }

    const totalDx = this.position.x - this.startPosition.x;
    const totalDy = this.position.y - this.startPosition.y;
    this.distanceTraveled = Math.sqrt(totalDx * totalDx + totalDy * totalDy);

    if (this.distanceTraveled >= this.maxDistance) {
      this.isActive = false;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    const ts: number = 16;
    const centerX = this.position.x * ts + ts / 4;
    const centerY = this.position.y * ts + ts / 4;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.rotation);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.sprite.image,
      0, 0, 32, 32,
      -ts / 4, -ts / 4,
      ts / 2, ts / 2
    );
    ctx.restore();
  }

  public hasReachedTarget(): boolean {
    const dx = this.targetPosition.x - this.position.x;
    const dy = this.targetPosition.y - this.position.y;
    return Math.sqrt(dx * dx + dy * dy) < 0.1;
  }

  public shouldRemove(): boolean {
    return !this.isActive || this.hasReachedTarget() || this.distanceTraveled >= this.maxDistance;
  }

  public getDamage(): number {
    return this.damage;
  }

  public getIsActive(): boolean {
    return this.isActive;
  }

  public deactivate(): void {
    this.isActive = false;
  }
}
