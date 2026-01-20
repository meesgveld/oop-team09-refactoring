import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';

export default abstract class Entity {
  protected position: Vector2;

  protected velocity: Vector2;

  protected destinationPosition: Vector2;

  protected width: number;

  protected height: number;

  public constructor(position: Vector2, velocity: Vector2, width: number, height: number) {
    this.position = position;
    this.velocity = velocity;
    this.destinationPosition = new Vector2(position.x, position.y);
    this.width = width;
    this.height = height;
  }

  /**
   * Shared movement logic for both Player and Enemies.
   * @returns remaining distance to target.
   */
  public moveTowards(target: Vector2, speed: number): number {
    const dx: number = target.x - this.position.x;
    const dy: number = target.y - this.position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    if (distance <= speed || distance === 0) {
      this.position.set(target.x, target.y);
      return 0;
    }

    this.position.x += (dx / distance) * speed;
    this.position.y += (dy / distance) * speed;
    return distance;
  }

  public abstract render(ctx: CanvasRenderingContext2D): void;

  /**
   * Reusable collision logic.
   * @param other - another entity to check collision against
   * @returns true if collision is detected between this and another entity
   */
  public checkCollision(other: Entity): boolean {
    return CollisionDetection.checkAABBCollision(this.position,
      new Vector2(this.width, this.height), other.position, new Vector2(other.width, other.height));
  }

  public getPosition(): Vector2 {
    return this.position;
  }
}
